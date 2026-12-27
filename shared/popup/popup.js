// The popup: one page of the book, a hadith or a dhikr, with the player as a
// line at its foot. Audio and reminders run in the background context; this
// page renders state and sends commands.

import { browser } from '../browser.js';
import { createCombobox } from '../combobox.js';
import { dhikrCollection } from '../dhikr.js';
import { getHadith, stockHadith } from '../hadith.js';
import { LANG_STORAGE_KEY, digits, getCurrentLang, plainDigits, resolveLang, setCurrentLang, t } from '../i18n.js';
import { getSuraAudioUrl, hasSurah } from '../audio-urls.js';
import { findReciter, loadReciters, reciterName, reciterStyle } from '../reciter-catalogue.js';
import { DEFAULT_REMINDERS, isValidInterval } from '../reminders.js';
import { dhikrPage, drawPage, fitPage, fontsReady, hadithPage, settle, shahadaPage, waitingPage } from './page.js';
import { isSelection, mainAction, nextDhikr, nextHadith, pageOnOpening } from './turn.js';

const MESSAGE_TIMEOUT_MS = 5000;
// Starting a surah waits for the file's metadata, which the player allows 15 s.
const PLAY_TIMEOUT_MS = 20000;
const POLL_MS = 1000;
// A stored hadith is there at once. Only a wait longer than this says so.
const LOADING_AFTER_MS = 200;

const $ = (id) => document.getElementById(id);

const view = {
  page: null,
  // undefined while one is on its way, null when none could be loaded.
  hadith: undefined,
  open: null,
  suras: [],
  reciters: [],
  suraId: null,
  reciterKey: null,
  autoplay: false,
  audio: null,
  catalogLoaded: false,
  busy: false,
  seeking: false,
  reminders: DEFAULT_REMINDERS
};

let suraBox = null;
let reciterBox = null;
let pollTimer = null;
let hadithRequest = 0;

// ---- messaging ---------------------------------------------------------

async function send(message, timeoutMs = MESSAGE_TIMEOUT_MS) {
  let timer;
  const timeout = new Promise((_, reject) => {
    timer = setTimeout(() => reject(new Error('timeout')), timeoutMs);
  });
  try {
    const response = await Promise.race([browser.runtime.sendMessage(message), timeout]);
    if (!response?.success) throw new Error(response?.error || 'no-response');
    return response;
  } finally {
    clearTimeout(timer);
  }
}

function errorText(error) {
  const message = String(error?.message || '');
  if (message === 'notifications-blocked') return t('notificationsBlocked');
  if (message === 'timeout') return t('requestTimedOut');
  if (/context invalidated/i.test(message)) return t('extensionReloaded');
  return t('notificationError');
}

// Takes the place of the names in the player's line until something else happens.
function setPlayerMessage(text, { spokenOnly = false } = {}) {
  const el = $('player-message');
  el.textContent = text;
  el.classList.toggle('visually-hidden', spokenOnly || !text);
  renderPlayback();
}

// ---- surahs and reciters ----------------------------------------------

async function fetchSuras(lang) {
  try {
    const res = await fetch(`https://api.quran.com/api/v4/chapters?language=${lang}`);
    if (res.ok) {
      const { chapters } = await res.json();
      if (Array.isArray(chapters) && chapters.length) return chapters;
    }
  } catch (_) {
    // Fall through to Al-Quran Cloud, which needs no key either.
  }
  try {
    const res = await fetch('https://api.alquran.cloud/v1/surah');
    if (res.ok) {
      const { data } = await res.json();
      if (Array.isArray(data) && data.length) {
        return data.map((s) => ({ id: s.number, name_simple: s.englishName, name_arabic: s.name }));
      }
    }
  } catch (_) {
    // Both providers unreachable; the picker says so.
  }
  return [];
}

function suraName(sura) {
  return getCurrentLang() === 'ar' ? sura.name_arabic : sura.name_simple;
}

// In Arabic a full stop after the number reads as another digit, since the zero
// is a dot.
function suraLabel(sura) {
  const lang = getCurrentLang();
  return `${digits(lang, sura.id)}${lang === 'ar' ? '' : '.'} ${suraName(sura)}`;
}

function findSura(id) {
  return view.suras.find((s) => String(s.id) === String(id)) || null;
}

function reciterLabel(reciter) {
  const lang = getCurrentLang();
  const name = reciterName(reciter, lang);
  const count = reciter.surahs && t('reciterSurahCount', { count: digits(lang, reciter.surahs.length) });
  const details = [reciterStyle(reciter, lang), count].filter(Boolean);
  return details.length ? `${name} (${details.join(lang === 'ar' ? '، ' : ', ')})` : name;
}

async function loadReciterList() {
  const lang = getCurrentLang();
  const reciters = await loadReciters({ arabic: lang === 'ar' }).catch(() => []);
  return reciters.toSorted((a, b) => reciterName(a, lang).localeCompare(reciterName(b, lang), lang));
}

function currentReciter() {
  return findReciter(view.reciters, view.reciterKey);
}

// Typed text counts as a selection when it is an exact label, or for surahs
// a bare number from 1 to 114.
function suraFromText(text) {
  const value = text.trim();
  const byLabel = view.suras.find((s) => suraLabel(s) === value);
  if (byLabel) return String(byLabel.id);
  const n = Number(plainDigits(value));
  return Number.isInteger(n) && n >= 1 && n <= 114 ? String(n) : null;
}

function reciterFromText(text) {
  const value = text.trim();
  return view.reciters.find((r) => reciterLabel(r) === value)?.id || null;
}

function refreshClearButtons() {
  $('clear-sura').dataset.visible = String(!!$('sura-input').value);
  $('clear-reciter').dataset.visible = String(!!$('reciter-input').value);
}

// The chosen surah's name, shown large. It repeats what the field already says,
// so it is hidden from assistive technology.
function renderSurahName() {
  $('surah-name').textContent = findSura(view.suraId)?.name_arabic ?? '';
}

function showSelection() {
  if (view.suraId && suraBox) suraBox.setValue(view.suraId);
  if (view.reciterKey && reciterBox) reciterBox.setValue(view.reciterKey);
  refreshClearButtons();
  renderSurahName();
}

async function saveSelections() {
  await browser.storage.local.set({
    userSelections: {
      suraId: view.suraId,
      reciterKey: view.reciterKey,
      autoplayEnabled: view.autoplay,
      timestamp: Date.now()
    }
  });
}

function selectionChanged() {
  refreshClearButtons();
  renderSurahName();
  const reciter = currentReciter();
  const missing = view.suraId && reciter && !hasSurah(reciter, view.suraId);
  setPlayerMessage(missing ? t('surahNotAvailable') : '');
  saveSelections().catch(() => {});
}

function setupComboboxes() {
  suraBox = createCombobox({
    inputEl: $('sura-input'),
    panelEl: $('sura-panel'),
    name: 'sura',
    getOptions: () => view.suras.map((s) => ({
      id: String(s.id),
      label: suraLabel(s),
      number: digits(getCurrentLang(), s.id),
      name: suraName(s),
      secondary: getCurrentLang() === 'ar' ? s.name_simple : s.name_arabic
    })),
    onSelect: (option) => { view.suraId = option.id; selectionChanged(); },
    onClear: () => { view.suraId = null; selectionChanged(); }
  });
  reciterBox = createCombobox({
    inputEl: $('reciter-input'),
    panelEl: $('reciter-panel'),
    name: 'reciter',
    // A reciter is found by his Latin name in the Arabic list too.
    getOptions: () => view.reciters.map((r) => ({ id: r.id, label: reciterLabel(r), also: r.reciter_name })),
    onSelect: (option) => { view.reciterKey = option.id; selectionChanged(); },
    onClear: () => { view.reciterKey = null; selectionChanged(); }
  });
}

// ---- playback ---------------------------------------------------------

function formatTime(seconds) {
  if (!Number.isFinite(seconds) || seconds < 0) return formatTime(0);
  const minutes = Math.floor(seconds / 60);
  return digits(getCurrentLang(), `${minutes}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`);
}

function selectionMatchesAudio() {
  return isSelection(view.audio, view);
}

function setSwitch(id, on) {
  $(`${id}-toggle`).setAttribute('aria-checked', String(on));
  $(`${id}-state`).textContent = t(on ? 'on' : 'off');
}

const ACTIONS = {
  play: { icon: '#icon-play', label: () => t('play') },
  choose: { icon: '#icon-play', label: () => t('chooseSurah') },
  pause: { icon: '#icon-pause', label: () => t('pause') },
  resume: { icon: '#icon-play', label: () => `${t('resume')} (${formatTime(view.audio.currentTime)})` }
};

// The names in the closed line: what you will hear when you press play.
function selectionText() {
  const sura = findSura(view.suraId);
  const reciter = currentReciter();
  if (!sura || !reciter) return [view.catalogLoaded ? t('chooseSurah') : ''];
  const name = document.createElement('bdi');
  name.textContent = reciterName(reciter, getCurrentLang());
  return [suraName(sura), getCurrentLang() === 'ar' ? '، ' : ', ', name];
}

function renderPlayback() {
  const { audio } = view;
  const open = view.open === 'player';
  const reciter = currentReciter();
  const playable = !!view.suraId && !!reciter && hasSurah(reciter, view.suraId);
  const action = mainAction({ open, playable, audio, suraId: view.suraId, reciterKey: view.reciterKey });

  $('play-button').dataset.action = action;
  $('play-button').disabled = view.busy || (action === 'play' && !playable);
  $('play-button-icon').setAttribute('href', ACTIONS[action].icon);
  $('play-button-label').textContent = view.busy ? t('loading') : ACTIONS[action].label();
  $('play-button-label').classList.toggle('visually-hidden', !open);

  const heard = !open && (action === 'pause' || action === 'resume');
  const time = audio ? `${formatTime(audio.currentTime)} / ${formatTime(audio.duration)}` : '';
  $('line-text').replaceChildren(...(open ? [t('close')] : heard ? [time] : selectionText()));
  $('line-text').classList.toggle('line__time', heard);
  $('line-surah').textContent = heard ? findSura(audio.suraId)?.name_arabic ?? '' : '';
  const at = audio?.duration > 0 ? audio.currentTime / audio.duration : 0;
  $('player-line').style.setProperty('--at', heard ? at : 0);

  setSwitch('autoplay', view.autoplay);

  const showProgress = selectionMatchesAudio() && audio.duration > 0;
  $('progress').hidden = !showProgress;
  if (showProgress && !view.seeking) {
    const bar = $('progress-bar');
    bar.value = String(at * 100);
    bar.setAttribute('aria-valuetext', time);
    $('progress').style.setProperty('--at', at);
    $('current-time').textContent = formatTime(audio.currentTime);
    $('total-time').textContent = formatTime(audio.duration);
  }

  const elsewhere = !!audio?.isPlaying && !selectionMatchesAudio();
  $('playing-banner').hidden = !elsewhere;
  if (elsewhere) {
    const sura = findSura(audio.suraId);
    const playingReciter = findReciter(view.reciters, audio.reciterKey);
    $('playing-banner-label').textContent = t('playingBannerLabel', {
      surah: sura ? suraLabel(sura) : audio.suraId,
      reciter: playingReciter ? reciterName(playingReciter, getCurrentLang()) : ''
    });
  }
}

function syncPolling() {
  const wanted = !!view.audio?.isPlaying;
  if (wanted && !pollTimer) pollTimer = setInterval(() => { refreshAudio().catch(() => {}); }, POLL_MS);
  if (!wanted && pollTimer) {
    clearInterval(pollTimer);
    pollTimer = null;
  }
}

// adopt: on open, point the pickers at audio the background is holding.
// While polling, follow autoplay when the selection was on the old surah.
async function refreshAudio({ adopt = false } = {}) {
  let state;
  try {
    state = (await send({ action: 'getAudioState' })).state || null;
  } catch (_) {
    return;
  }
  const followed = selectionMatchesAudio();
  const previous = view.audio;
  view.audio = state;
  const advanced = followed && state?.audioUrl && state.reciterKey === previous.reciterKey
    && state.suraId !== previous.suraId;
  if (state?.audioUrl && ((adopt && state.live) || advanced)) {
    view.suraId = state.suraId;
    view.reciterKey = state.reciterKey;
    showSelection();
  }
  if (!state?.isPlaying && $('player-message').textContent === t('statusPlaying')) setPlayerMessage('');
  renderPlayback();
  syncPolling();
}

async function play() {
  const reciter = currentReciter();
  const audioUrl = await getSuraAudioUrl(reciter, view.suraId);
  const { state } = await send({ action: 'playAudio', audioUrl, suraId: view.suraId, reciterKey: reciter.id }, PLAY_TIMEOUT_MS);
  view.audio = state;
}

async function onPlayButton() {
  const { action } = $('play-button').dataset;
  if (action === 'choose') {
    openSheet('player');
    $('sura-input').focus();
    return;
  }
  view.busy = true;
  setPlayerMessage('');
  try {
    if (action === 'pause') {
      await pause();
    } else {
      if (action === 'resume') view.audio = (await send({ action: 'resumeAudio' }, PLAY_TIMEOUT_MS)).state;
      else await play();
      setPlayerMessage(t('statusPlaying'), { spokenOnly: true });
    }
  } catch (error) {
    setPlayerMessage(action === 'pause' ? errorText(error) : t('statusReciterUnavailable'));
  } finally {
    view.busy = false;
    renderPlayback();
    syncPolling();
  }
}

async function pause() {
  view.audio = (await send({ action: 'pauseAudio' })).state;
  $('sleep-timer').value = '0';
}

async function stopPlayingElsewhere() {
  try {
    await pause();
  } catch (error) {
    setPlayerMessage(errorText(error));
  }
  renderPlayback();
  syncPolling();
}

async function seekTo(percent) {
  const audio = view.audio;
  if (!audio?.duration) return;
  try {
    view.audio = (await send({ action: 'seekAudio', time: (percent / 100) * audio.duration })).state;
  } catch (_) {
    // The next poll shows the real position.
  }
  renderPlayback();
}

// ---- the page -------------------------------------------------------------

function renderPage({ turn = false } = {}) {
  const lang = getCurrentLang();
  let page = waitingPage(lang);
  if (view.page.kind === 'dhikr') page = dhikrPage(dhikrCollection[view.page.dhikr], lang);
  else if (view.hadith) page = hadithPage(view.hadith, lang);
  else if (view.hadith === null) page = shahadaPage(lang);
  drawPage(leafParts(), page, lang, { turn });
  renderTitle();
}

function renderTitle() {
  const page = view.page?.kind === 'hadith' ? 'hadith' : 'dhikr';
  $('page-title').textContent = t({ player: 'quran', reminders: 'reminders' }[view.open] ?? page);
}

function leafParts() {
  return { leaf: $('leaf'), text: $('text'), notes: $('notes') };
}

function turnTo(page) {
  view.page = page;
  browser.storage.local.set({ lastPage: page }).catch(() => {});
}

async function turnToHadith() {
  turnTo(nextHadith(view.page));
  view.hadith = undefined;
  const { page } = view;
  const wait = setTimeout(renderPage, LOADING_AFTER_MS, { turn: true });
  const hadith = await getHadith(getCurrentLang()).catch(() => null);
  clearTimeout(wait);
  // The page was turned again, or the language changed, before this one came.
  if (page !== view.page) return;
  view.hadith = hadith;
  renderPage({ turn: true });
}

// ---- the two sheets --------------------------------------------------------

const SHEETS = { player: 'player-open', reminders: 'reminders-open' };

// One sheet at a time lies over the page. The page behind it can't be reached.
function openSheet(name) {
  view.open = name;
  for (const [id, opener] of Object.entries(SHEETS)) {
    $(id).toggleAttribute('data-open', id === name);
    $(opener).setAttribute('aria-expanded', String(id === name));
  }
  $('leaf').inert = !!name;
  renderTitle();
  $('reminders-open-label').textContent = t(name === 'reminders' ? 'close' : 'reminders');
  renderPlayback();
}

function toggleSheet(name) {
  openSheet(view.open === name ? null : name);
}

// ---- reminders ------------------------------------------------------------

function renderReminders() {
  const settings = view.reminders;
  setSwitch('reminders', settings.notificationsEnabled);
  $('reminder-interval').value = digits(getCurrentLang(), settings.interval);
  $('reminder-mode').value = settings.mode;
  document.querySelectorAll('.preset').forEach((button) => {
    button.setAttribute('aria-pressed', String(Number(button.dataset.seconds) === settings.interval));
  });
}

// A text field, because a number field takes no Arabic digits.
function typedInterval() {
  return Number(plainDigits($('reminder-interval').value));
}

function intervalIsValid() {
  const valid = isValidInterval(typedInterval());
  $('reminder-interval').setAttribute('aria-invalid', String(!valid));
  $('interval-error').hidden = valid;
  $('interval-error').textContent = valid ? '' : t('invalidInterval');
  return valid;
}

async function updateReminders(changes) {
  const toggle = $('reminders-toggle');
  toggle.disabled = true;
  try {
    const { settings } = await send({ action: 'updateReminders', settings: { ...view.reminders, ...changes } });
    view.reminders = settings;
    $('reminder-status').textContent = '';
  } catch (error) {
    $('reminder-status').textContent = errorText(error);
  } finally {
    toggle.disabled = false;
    renderReminders();
  }
}

// ---- language -----------------------------------------------------------

function renderPlaceholders() {
  const failed = (list) => view.catalogLoaded && list.length === 0;
  $('sura-input').placeholder = failed(view.suras) ? t('surahsUnavailable') : t('searchSura');
  $('reciter-input').placeholder = failed(view.reciters) ? t('recitersUnavailable') : t('reciterPlaceholder');
}

function renderStaticText() {
  const lang = getCurrentLang();
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  document.title = t('appTitle');
  const text = {
    'app-title': 'appTitle',
    'language-label': 'languageLabel',
    'next-hadith': 'nextHadith',
    'next-dhikr': 'nextDhikr',
    'sura-label': 'surahLabel',
    'reciter-label': 'reciterLabel',
    'autoplay-label': 'autoplay',
    'progress-label': 'positionLabel',
    'sleep-timer-label': 'sleepTimerLabel',
    'playing-banner-stop': 'stopPlaying',
    'reminders-hint': 'remindersHint',
    'reminder-interval-label': 'reminderLabel',
    'presets-label': 'presetsLabel',
    'reminder-mode-label': 'reminderStyle'
  };
  for (const [id, key] of Object.entries(text)) $(id).textContent = t(key);
  renderPlaceholders();
  $('clear-sura').setAttribute('aria-label', t('clearSurah'));
  $('clear-reciter').setAttribute('aria-label', t('clearReciter'));
  const sleepKeys = { 0: 'off', 15: 'sleepTimer15', 30: 'sleepTimer30', 45: 'sleepTimer45', 60: 'sleepTimer60' };
  for (const option of $('sleep-timer').options) option.textContent = t(sleepKeys[option.value]);
  for (const button of document.querySelectorAll('.preset')) button.textContent = t(`preset${button.dataset.seconds}`);
  $('reminder-mode').options[0].textContent = t('modeNotification');
  $('reminder-mode').options[1].textContent = t('modePopup');
  $('language-select').value = lang;
}

async function changeLanguage(lang) {
  setCurrentLang(lang);
  await browser.storage.local.set({ [LANG_STORAGE_KEY]: lang });
  renderStaticText();
  renderReminders();
  openSheet(view.open);
  if (!$('interval-error').hidden) intervalIsValid();
  if (view.page.kind === 'hadith') {
    turnToHadith();
  } else {
    renderPage();
    stockHadith(lang).catch(() => {});
  }
  const [suras, reciters] = await Promise.all([fetchSuras(lang), loadReciterList()]);
  if (suras.length) view.suras = suras;
  if (reciters.length) view.reciters = reciters;
  showSelection();
  suraBox.refresh();
  reciterBox.refresh();
}

// ---- wiring -------------------------------------------------------------

function bindEvents() {
  $('language-select').addEventListener('change', (e) => { changeLanguage(e.target.value).catch(() => {}); });

  $('sura-input').addEventListener('input', (e) => {
    view.suraId = suraFromText(e.target.value);
    selectionChanged();
  });
  $('reciter-input').addEventListener('input', (e) => {
    view.reciterKey = reciterFromText(e.target.value);
    selectionChanged();
  });
  $('clear-sura').addEventListener('click', () => { suraBox.clear(); $('sura-input').focus(); });
  $('clear-reciter').addEventListener('click', () => { reciterBox.clear(); $('reciter-input').focus(); });

  $('play-button').addEventListener('click', onPlayButton);
  $('playing-banner-stop').addEventListener('click', stopPlayingElsewhere);
  $('autoplay-toggle').addEventListener('click', () => {
    view.autoplay = !view.autoplay;
    saveSelections().catch(() => {});
    renderPlayback();
  });

  const bar = $('progress-bar');
  bar.addEventListener('input', () => {
    view.seeking = true;
    $('progress').style.setProperty('--at', bar.value / 100);
  });
  bar.addEventListener('change', () => {
    view.seeking = false;
    seekTo(Number(bar.value));
  });

  $('sleep-timer').addEventListener('change', (e) => {
    send({ action: 'setSleepTimer', minutes: Number(e.target.value) })
      .catch((error) => setPlayerMessage(errorText(error)));
  });

  $('next-hadith').addEventListener('click', turnToHadith);
  $('next-dhikr').addEventListener('click', () => {
    turnTo(nextDhikr(view.page));
    renderPage({ turn: true });
  });
  $('text').addEventListener('scrollend', () => settle(leafParts()));
  // The browser cuts the popup short after the first drawing when it's zoomed.
  window.addEventListener('resize', () => fitPage(leafParts()));

  for (const [name, opener] of Object.entries(SHEETS)) $(opener).addEventListener('click', () => toggleSheet(name));
  // A picker that is open takes Escape first and says so.
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape' || e.defaultPrevented || !view.open) return;
    e.preventDefault();
    $(SHEETS[view.open]).focus();
    openSheet(null);
  });

  $('reminders-toggle').addEventListener('click', () => {
    const enabling = !view.reminders.notificationsEnabled;
    if (enabling && !intervalIsValid()) {
      $('reminder-interval').focus();
      return;
    }
    updateReminders({ notificationsEnabled: enabling });
  });
  $('reminder-interval').addEventListener('change', () => {
    if (intervalIsValid()) updateReminders({ interval: typedInterval() });
  });
  document.querySelectorAll('.preset').forEach((button) => {
    button.addEventListener('click', () => {
      $('reminder-interval').value = digits(getCurrentLang(), button.dataset.seconds);
      intervalIsValid();
      updateReminders({ interval: Number(button.dataset.seconds) });
    });
  });
  $('reminder-mode').addEventListener('change', (e) => { updateReminders({ mode: e.target.value }); });
}

async function init() {
  const stored = await browser.storage.local.get([LANG_STORAGE_KEY, 'lastPage', 'userSelections', 'dhikrSettings', 'sleepTimer']);
  const lang = resolveLang(stored[LANG_STORAGE_KEY], browser.i18n?.getUILanguage?.() || navigator.language);
  setCurrentLang(lang);
  view.autoplay = stored.userSelections?.autoplayEnabled === true;
  view.reminders = { ...view.reminders, ...stored.dhikrSettings };
  const sleepMinutes = String(stored.sleepTimer?.minutes ?? 0);
  $('sleep-timer').value = [...$('sleep-timer').options].some((o) => o.value === sleepMinutes) ? sleepMinutes : '0';

  setupComboboxes();
  bindEvents();
  renderStaticText();
  renderReminders();
  openSheet(null);

  // The adhkar are part of the package, so only a hadith's turn looks for one.
  if (stored.lastPage?.kind === 'dhikr') view.hadith = await getHadith(lang, { storedOnly: true });
  else stockHadith(lang).catch(() => {});
  await fontsReady();
  turnTo(pageOnOpening(stored.lastPage, !!view.hadith));
  renderPage();
  document.body.dataset.ready = '';

  const [suras, reciters] = await Promise.all([
    fetchSuras(getCurrentLang()),
    loadReciterList()
  ]);
  view.suras = suras;
  view.reciters = reciters;
  view.catalogLoaded = true;
  renderPlaceholders();

  const saved = stored.userSelections;
  if (findSura(saved?.suraId)) view.suraId = String(saved.suraId);
  const savedReciter = findReciter(reciters, saved?.reciterKey);
  if (savedReciter) view.reciterKey = savedReciter.id;
  showSelection();
  renderPlayback();
  await refreshAudio({ adopt: true });
}

init();
