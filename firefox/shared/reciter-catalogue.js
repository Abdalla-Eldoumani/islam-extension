// Reciter catalogue from three providers, limited to recordings of whole
// surahs. Each entry carries what audio-urls.js needs to build a URL, so no
// provider is asked again at play time except Quran.com.

import { browser } from './browser.js';
import { translate } from './i18n.js';

const QURAN_COM_RECITERS = 'https://api.quran.com/api/qdc/audio/reciters?locale=';
const MP3QURAN_RECITERS = 'https://www.mp3quran.net/api/';
const ALQURAN_CLOUD_EDITIONS = 'https://api.alquran.cloud/v1/edition/format/audio';
// Edition to bitrate, written by scripts/update-editions.mjs.
const EDITION_BITRATES = browser.runtime.getURL('shared/editions.json');

const CACHE_KEY = 'reciterCatalog';
const CACHE_TTL_MS = 6 * 60 * 60 * 1000;

async function getJson(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
  return res.json();
}

// The same list with the names in Arabic, by id, for the Arabic interface. Its
// absence costs only the names.
async function arabicEntries(url, arabic) {
  if (!arabic) return new Map();
  const { reciters = [] } = await getJson(url).catch(() => ({}));
  return new Map(reciters.map((r) => [r.id, r]));
}

// Quran.com's chapter-reciter list: these ids are the ones
// /chapter_recitations/{id}/{surah} accepts.
export async function fetchQuranComReciters(arabic) {
  const [{ reciters }, inArabic] = await Promise.all([
    getJson(`${QURAN_COM_RECITERS}en`),
    arabicEntries(`${QURAN_COM_RECITERS}ar`, arabic)
  ]);
  return reciters.map((r) => ({
    id: `qc:${r.id}`,
    reciter_name: r.translated_name?.name || r.name,
    arabic_name: inArabic.get(r.id)?.translated_name?.name,
    style: r.style?.name || '',
    source: 'qurancom'
  }));
}

// surahs is null when every surah is recorded, otherwise the sorted list.
export function parseSurahList(value) {
  const numbers = [...new Set(String(value || '').split(',').map(Number))]
    .filter((n) => Number.isInteger(n) && n >= 1 && n <= 114)
    .sort((a, b) => a - b);
  return numbers.length === 114 ? null : numbers;
}

export async function fetchMp3QuranReciters(arabic) {
  const [data, inArabic] = await Promise.all([
    getJson(`${MP3QURAN_RECITERS}_english.json`),
    arabicEntries(`${MP3QURAN_RECITERS}_arabic.json`, arabic)
  ]);
  return (data.reciters || [])
    .filter((r) => typeof r.Server === 'string' && r.Server.startsWith('https://'))
    .map((r) => ({
      id: `mp3:${r.id}`,
      reciter_name: r.name,
      arabic_name: inArabic.get(r.id)?.name,
      style: r.rewaya || '',
      arabic_style: inArabic.get(r.id)?.rewaya,
      source: 'mp3quran',
      server: r.Server.endsWith('/') ? r.Server : `${r.Server}/`,
      surahs: parseSurahList(r.suras)
    }))
    .filter((r) => r.surahs === null || r.surahs.length > 0);
}

// Al-Quran Cloud lists many verse-by-verse editions; only the ones the CDN
// serves as whole surahs are offered.
export async function fetchAlquranCloudReciters() {
  const [editions, bitrates] = await Promise.all([
    getJson(ALQURAN_CLOUD_EDITIONS),
    getJson(EDITION_BITRATES)
  ]);
  return (editions.data || [])
    .filter((e) => e.format === 'audio' && Object.hasOwn(bitrates, e.identifier))
    .map((e) => ({
      id: `islamic:${e.identifier}`,
      reciter_name: e.englishName || e.identifier,
      arabic_name: e.name,
      style: '',
      source: 'alquran-cloud',
      bitrate: bitrates[e.identifier]
    }));
}

export async function fetchReciters(arabic) {
  // One failing provider must not empty the whole catalogue.
  const settled = await Promise.allSettled([
    fetchQuranComReciters(arabic),
    fetchMp3QuranReciters(arabic),
    fetchAlquranCloudReciters()
  ]);
  const deduped = new Map();
  for (const r of settled.flatMap((s) => (s.status === 'fulfilled' ? s.value : []))) {
    const key = `${r.reciter_name.toLowerCase()}|${r.style.toLowerCase()}`;
    if (deduped.has(key)) deduped.get(key).altIds.push(r.id);
    else deduped.set(key, { ...r, altIds: [] });
  }
  return [...deduped.values()].sort((a, b) => a.reciter_name.localeCompare(b.reciter_name));
}

// Shared by the popup and the background: a fresh cached copy when there is
// one, otherwise a new fetch. An empty result is never cached. With
// allowStale the background can resolve a reciter offline from an old copy.
// arabic asks for the Arabic names too, which a copy made in English lacks.
export async function loadReciters({ allowStale = false, arabic = false } = {}) {
  const { [CACHE_KEY]: cached } = await browser.storage.local.get(CACHE_KEY);
  const usable = Array.isArray(cached?.reciters) && cached.reciters.length > 0;
  const fresh = usable && Date.now() - cached.timestamp < CACHE_TTL_MS && (cached.arabic || !arabic);
  if (fresh || (usable && allowStale)) return cached.reciters;
  const reciters = await fetchReciters(arabic);
  if (reciters.length > 0) {
    await browser.storage.local.set({ [CACHE_KEY]: { reciters, arabic, timestamp: Date.now() } });
    return reciters;
  }
  return usable ? cached.reciters : [];
}

const STYLE_KEYS = {
  Murattal: 'styleMurattal', Mujawwad: 'styleMujawwad', Muallim: 'styleMuallim', 'Kids repeat': 'styleKids'
};

// The name and the style in the language of the interface, from the providers'
// own lists. Quran.com gives its four styles only in English.
export function reciterName(reciter, lang) {
  return (lang === 'ar' && reciter.arabic_name) || reciter.reciter_name;
}

export function reciterStyle(reciter, lang) {
  if (STYLE_KEYS[reciter.style]) return translate(lang, STYLE_KEYS[reciter.style]);
  return (lang === 'ar' && reciter.arabic_style) || reciter.style;
}

export function findReciter(reciters, key) {
  return reciters.find((r) => r.id === key || r.altIds?.includes(key)) || null;
}
