// Renders one dhikr and its source line. Used by the popup and by the
// reminder window so both show the same text the same way.

import { meaningFor, virtueFor } from '../dhikr.js';
import { translate } from '../i18n.js';
import { gradeLabel, sourceLabel, sourceUrl } from '../sources.js';

function quote(text, lang) {
  if (lang === 'ar') return `«${text}»`;
  return lang === 'fr' ? `«\u00a0${text}\u00a0»` : `“${text}”`;
}

function sourceLink(source, lang) {
  const link = document.createElement('a');
  link.href = sourceUrl(source);
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
  link.textContent = sourceLabel(source, lang);
  return link;
}

// The link to the source, then its grading and whose translation it is.
export function fillSource(el, source, lang, credit) {
  el.replaceChildren(sourceLink(source, lang));
  const comma = lang === 'ar' ? '، ' : ', ';
  for (const note of [gradeLabel(source, lang), credit]) {
    if (note) el.append(comma, note);
  }
  el.hidden = false;
}

// Longer texts step down in size so the full dua fits without a tall popup.
function sizeTier(text) {
  if (text.length > 200) return 'xl';
  if (text.length > 100) return 'l';
  return text.length > 40 ? 'm' : 's';
}

// els: { arabic, translit, meaning, virtue, source } elements.
export function fillDhikr(els, dhikr, lang) {
  const latin = lang !== 'ar';
  els.arabic.textContent = dhikr.arabic;
  els.arabic.dataset.size = sizeTier(dhikr.arabic);
  els.translit.hidden = !latin;
  els.translit.textContent = dhikr.transliteration;
  els.meaning.hidden = !latin;
  const meaning = meaningFor(dhikr, lang);
  els.meaning.textContent = meaning.text;
  els.meaning.lang = meaning.lang;

  const virtue = virtueFor(dhikr, lang);
  els.virtue.hidden = !virtue;
  if (virtue) {
    els.virtue.textContent = virtue.quoted ? quote(virtue.text, virtue.lang) : virtue.text;
    els.virtue.lang = virtue.lang;
    els.virtue.dir = virtue.lang === 'ar' ? 'rtl' : 'ltr';
  }
  const credit = latin ? translate(lang, meaning.credit, { name: meaning.name }) : '';
  fillSource(els.source, dhikr.source, lang, credit);
  // The virtue can come from another hadith than the dhikr itself.
  if (dhikr.virtue?.source) els.source.append(lang === 'ar' ? '؛ ' : '; ', sourceLink(dhikr.virtue.source, lang));
}
