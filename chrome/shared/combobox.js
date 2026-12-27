// The surah and reciter pickers. Owns open/close, filter, keyboard nav, ARIA,
// and outside-click handling. Does not own data: callers supply options
// via getOptions(). Religious-content rule: labels are rendered as-is via
// textContent; the filter normalises a comparison key only, never the display.

import { plainDigits } from './i18n.js';

const ARABIC_RANGE = /[؀-ۿݐ-ݿﭐ-﷿ﹰ-﻿]/;
const ARABIC_TASHKEEL = /[ً-ْٰ]/g;
const TATWEEL = /ـ/g;

let openInstance = null;
let outsideClickRegistered = false;

function handleDocumentMouseDown(event) {
  if (!openInstance) return;
  const { inputEl, panelEl } = openInstance;
  if (!inputEl || !panelEl) return;
  if (inputEl.contains(event.target) || panelEl.contains(event.target)) return;
  openInstance.close();
}

function ensureOutsideClickListener() {
  if (outsideClickRegistered) return;
  document.addEventListener('mousedown', handleDocumentMouseDown);
  outsideClickRegistered = true;
}

function normaliseForCompare(s) {
  if (!s) return '';
  return plainDigits(s)
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .replace(ARABIC_TASHKEEL, '')
    .replace(TATWEEL, '')
    .toLowerCase()
    .trim();
}

// Exported pure detector so callers and tests can reuse the single ARABIC_RANGE
// without duplicating the unicode range. dir="auto" handles bidi ordering; this
// gates the lang="ar" font/RTL switch on actual Arabic script.
export function isArabicText(s) {
  return typeof s === 'string' && ARABIC_RANGE.test(s);
}

function hasArabic(s) {
  return isArabicText(s);
}

function matchesQuery(option, normQuery) {
  if (!normQuery) return true;
  if (normaliseForCompare(option.label).includes(normQuery)) return true;
  if (option.secondary && normaliseForCompare(option.secondary).includes(normQuery)) return true;
  if (option.also && normaliseForCompare(option.also).includes(normQuery)) return true;
  if (option.id && normaliseForCompare(String(option.id)).includes(normQuery)) return true;
  return false;
}

export function createCombobox({ inputEl, panelEl, getOptions, onSelect, onClear, name }) {
  if (!inputEl || !panelEl) {
    throw new Error('createCombobox: inputEl and panelEl are required');
  }
  if (typeof getOptions !== 'function') {
    throw new Error('createCombobox: getOptions must be a function');
  }
  const instanceName = name || panelEl.id || 'combobox';

  inputEl.setAttribute('role', 'combobox');
  inputEl.setAttribute('aria-expanded', 'false');
  inputEl.setAttribute('aria-controls', panelEl.id || '');
  inputEl.setAttribute('aria-autocomplete', 'list');
  panelEl.setAttribute('role', 'listbox');

  let highlightedIndex = -1;
  let filtered = [];
  let selectedId = null;
  // The whole list opens, with the choice in view. Only typing narrows it.
  let typed = false;

  function optionElementId(id) {
    return `combobox-${instanceName}-option-${String(id).replace(/[^a-zA-Z0-9_-]/g, '_')}`;
  }

  function renderPanel() {
    const query = typed ? normaliseForCompare(inputEl.value) : '';
    const all = getOptions() || [];
    filtered = all.filter((o) => matchesQuery(o, query));

    panelEl.replaceChildren();
    filtered.forEach((option, index) => {
      const li = document.createElement('li');
      li.setAttribute('role', 'option');
      li.id = optionElementId(option.id);
      li.className = 'combobox__option';
      li.dataset.optionId = String(option.id);
      if (hasArabic(option.label)) {
        li.setAttribute('lang', 'ar');
      }
      // Unconditional: bidi-isolate every option so mixed Latin+Arabic names
      // shape and order correctly even when lang="ar" is not set.
      li.setAttribute('dir', 'auto');
      const cell = (part, text) => {
        const span = document.createElement('span');
        span.className = `combobox__option__${part}`;
        span.textContent = text;
        // A Latin name in the Arabic list is set and read as Latin.
        if (hasArabic(text)) span.lang = 'ar';
        else if (panelEl.matches(':lang(ar)')) span.lang = 'en';
        li.appendChild(span);
      };
      if (option.number) cell('number', String(option.number));
      cell('label', option.name || option.label);
      if (option.secondary) cell('secondary', option.secondary);
      const isSelected = option.id === selectedId;
      li.setAttribute('aria-selected', isSelected ? 'true' : 'false');
      if (index === highlightedIndex) {
        li.dataset.highlighted = 'true';
      }
      li.addEventListener('mousedown', (e) => {
        e.preventDefault();
        commit(option);
      });
      panelEl.appendChild(li);
    });

    const activeId = highlightedIndex >= 0 && filtered[highlightedIndex]
      ? optionElementId(filtered[highlightedIndex].id)
      : '';
    inputEl.setAttribute('aria-activedescendant', activeId);
  }

  function open() {
    if (openInstance && openInstance !== api) {
      openInstance.close();
    }
    panelEl.hidden = false;
    inputEl.setAttribute('aria-expanded', 'true');
    openInstance = api;
    ensureOutsideClickListener();
    // The arrows start from the choice, and the list opens three rows before it.
    highlightedIndex = (getOptions() || []).findIndex((o) => o.id === selectedId);
    renderPanel();
    if (highlightedIndex > 0) panelEl.scrollTop = panelEl.children[Math.max(0, highlightedIndex - 3)].offsetTop;
  }

  function close() {
    panelEl.hidden = true;
    inputEl.setAttribute('aria-expanded', 'false');
    highlightedIndex = -1;
    typed = false;
    if (openInstance === api) openInstance = null;
  }

  function commit(option) {
    selectedId = option.id;
    inputEl.value = option.label;
    close();
    if (typeof onSelect === 'function') onSelect(option);
  }

  function moveHighlight(delta) {
    if (filtered.length === 0) return;
    if (highlightedIndex === -1) {
      highlightedIndex = delta > 0 ? 0 : filtered.length - 1;
    } else {
      highlightedIndex = (highlightedIndex + delta + filtered.length) % filtered.length;
    }
    renderPanel();
    scrollHighlightedIntoView();
  }

  function scrollHighlightedIntoView() {
    if (highlightedIndex < 0) return;
    const child = panelEl.children[highlightedIndex];
    if (child && typeof child.scrollIntoView === 'function') {
      child.scrollIntoView({ block: 'nearest' });
    }
  }

  function handleInput() {
    if (panelEl.hidden) open();
    typed = true;
    selectedId = null;
    highlightedIndex = 0;
    renderPanel();
    panelEl.scrollTop = 0;
  }

  function handleKeyDown(event) {
    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault();
        if (panelEl.hidden) open();
        else moveHighlight(1);
        break;
      case 'ArrowUp':
        event.preventDefault();
        if (panelEl.hidden) open();
        else moveHighlight(-1);
        break;
      case 'Enter':
        if (!panelEl.hidden && highlightedIndex >= 0 && filtered[highlightedIndex]) {
          event.preventDefault();
          commit(filtered[highlightedIndex]);
        }
        break;
      case 'Escape':
        if (!panelEl.hidden) {
          event.preventDefault();
          close();
        }
        break;
      case 'Tab':
        if (!panelEl.hidden) {
          if (highlightedIndex >= 0 && filtered[highlightedIndex]) {
            commit(filtered[highlightedIndex]);
          } else {
            close();
          }
        }
        break;
      default:
        break;
    }
  }

  function handleFocus() {
    inputEl.select();
    if (panelEl.hidden) open();
  }

  function handleClick() {
    if (panelEl.hidden) open();
  }

  inputEl.addEventListener('input', handleInput);
  inputEl.addEventListener('keydown', handleKeyDown);
  inputEl.addEventListener('focus', handleFocus);
  inputEl.addEventListener('click', handleClick);

  const api = {
    inputEl,
    panelEl,
    setValue(id) {
      const all = getOptions() || [];
      const found = all.find((o) => o.id === id);
      if (!found) return false;
      selectedId = found.id;
      inputEl.value = found.label;
      return true;
    },
    clear() {
      selectedId = null;
      inputEl.value = '';
      if (!panelEl.hidden) renderPanel();
      if (typeof onClear === 'function') onClear();
    },
    refresh() {
      if (!panelEl.hidden) renderPanel();
    },
    open,
    close,
    destroy() {
      inputEl.removeEventListener('input', handleInput);
      inputEl.removeEventListener('keydown', handleKeyDown);
      inputEl.removeEventListener('focus', handleFocus);
      inputEl.removeEventListener('click', handleClick);
      close();
    }
  };

  return api;
}
