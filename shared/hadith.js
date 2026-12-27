// Random hadith from Sahih al-Bukhari and Sahih Muslim in the popup's
// language, read from the fawazahmed0/hadith-api dataset at one pinned
// commit. Religious content: the text is shown exactly as fetched.

import { browser } from './browser.js';

// A moving branch or tag could let a compromised upstream serve altered text.
const HADITH_PIN = 'df57907be35291c91ad6a6691180e22ca9920784';
const COLLECTIONS = ['bukhari', 'muslim'];
// Both editions number their entries 1 to 7563 in the dataset's own order.
const LAST_ENTRY = 7563;
const EDITION_PREFIX = { en: 'eng', fr: 'fra', ar: 'ara' };
const CACHE_KEYS = { en: 'hadithCacheEn', fr: 'hadithCacheFr', ar: 'hadithCacheAr' };
const TARGET_CACHE_SIZE = 30;
const MAX_ATTEMPTS = 8;
const HADITH_TRUNCATE_AT = 800;
const HADITH_MAX_LENGTH = 4096;

// The same files at the same commit. jsDelivr answers 403 for part of them,
// because the dataset is over its size limit, so GitHub is asked first.
const EDITION_HOSTS = [
  `https://raw.githubusercontent.com/fawazahmed0/hadith-api/${HADITH_PIN}/editions`,
  `https://cdn.jsdelivr.net/gh/fawazahmed0/hadith-api@${HADITH_PIN}/editions`
];

async function fetchEntry(edition, entryNumber) {
  for (const host of EDITION_HOSTS) {
    try {
      const res = await fetch(`${host}/${edition}/${entryNumber}.min.json`, { cache: 'force-cache' });
      if (res.ok) return (await res.json()).hadiths?.[0] ?? null;
    } catch (_) {
      // Unreachable or not JSON: the next host has the same file.
    }
  }
  return null;
}

// The dataset names who translated the two English editions. It names nobody
// for the French ones, and the popup says that instead.
const ENGLISH_TRANSLATORS = { bukhari: 'Muhsin Khan', muslim: 'Abdul Hamid Siddiqui' };

export function englishTranslator(collection) {
  return ENGLISH_TRANSLATORS[collection];
}

// Cuts long text at a word boundary for display; the full text stays available.
export function truncateHadith(text) {
  if (typeof text !== 'string' || text.length <= HADITH_TRUNCATE_AT) {
    return { truncated: false, short: text, full: text };
  }
  let cut = text.lastIndexOf(' ', HADITH_TRUNCATE_AT);
  if (cut <= 0) cut = HADITH_TRUNCATE_AT;
  return { truncated: true, short: text.slice(0, cut).trimEnd() + '…', full: text };
}

// The English editions run the narrator line into the text with no space
// ("Narrated X:The Prophet said"). This finds that first colon so the popup
// can show the two parts on separate lines; the stored text is not changed.
// A colon followed by a digit (a verse reference) or preceded by a quotation
// mark is not a narrator line.
const NARRATOR_LINE = /^([^:\n"]{1,200}:)(?=[^\s\d])/;

export function splitNarrator(text) {
  const match = typeof text === 'string' ? NARRATOR_LINE.exec(text) : null;
  return match
    ? { narrator: match[1], body: text.slice(match[1].length) }
    : { narrator: '', body: text };
}

// English and French entries carry Arabic inline, such as the honorific after
// the Prophet's name. The popup marks those runs lang="ar" so screen readers
// pronounce them; the text itself is returned unchanged.
const ARABIC_RUN = /[\u0600-\u06FF\u0750-\u077F\uFB50-\uFDFF\uFE70-\uFEFF]+(?:\s+[\u0600-\u06FF\u0750-\u077F\uFB50-\uFDFF\uFE70-\uFEFF]+)*/g;

export function splitArabicRuns(text) {
  const parts = [];
  let last = 0;
  for (const match of text.matchAll(ARABIC_RUN)) {
    if (match.index > last) parts.push({ text: text.slice(last, match.index), arabic: false });
    parts.push({ text: match[0], arabic: true });
    last = match.index + match[0].length;
  }
  if (last < text.length) parts.push({ text: text.slice(last), arabic: false });
  return parts;
}

// Structural guard on third-party text before it reaches the DOM. 32 Arabic
// entries have a replacement character where a letter was lost, so they are
// never shown.
export function isSafeHadithText(text) {
  return typeof text === 'string'
    && text.trim().length > 0
    && text.length <= HADITH_MAX_LENGTH
    && !/[\uFFFC\uFFFD]/.test(text)
    && !/<script|<iframe|<object|<embed/i.test(text);
}

// sunnah.com numbers Bukhari as the dataset does. For Muslim it follows the
// dataset's arabicnumber: 408 stays 408 and 2708.01 becomes 2708a. Higher
// decimals are mostly chain-only follow-ups, and entries without an
// arabicnumber are the introduction, so both are skipped.
export function sunnahNumber(collection, entry) {
  if (collection === 'bukhari') {
    return Number.isInteger(entry?.hadithnumber) ? String(entry.hadithnumber) : null;
  }
  if (collection === 'muslim') {
    const match = /^(\d+)(\.01)?$/.exec(String(entry?.arabicnumber ?? ''));
    return match ? match[1] + (match[2] ? 'a' : '') : null;
  }
  return null;
}

// Cache entries come from storage, so their shape is checked on every read.
export function isUsableHadith(hadith) {
  return !!hadith
    && isSafeHadithText(hadith.text)
    && COLLECTIONS.includes(hadith.collection)
    && /^\d+a?$/.test(String(hadith.number));
}

export async function fetchRandomHadith(lang) {
  const prefix = EDITION_PREFIX[lang] || EDITION_PREFIX.en;
  for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt++) {
    const collection = COLLECTIONS[Math.floor(Math.random() * COLLECTIONS.length)];
    const entryNumber = 1 + Math.floor(Math.random() * LAST_ENTRY);
    const entry = await fetchEntry(`${prefix}-${collection}`, entryNumber);
    const hadith = { text: entry?.text, collection, number: sunnahNumber(collection, entry) };
    if (isUsableHadith(hadith)) return hadith;
  }
  return null;
}

async function readCache(key) {
  const stored = (await browser.storage.local.get(key))[key];
  return Array.isArray(stored) ? stored.filter(isUsableHadith) : [];
}

async function refillCache(key, lang, needed) {
  for (let i = 0; i < needed; i++) {
    const hadith = await fetchRandomHadith(lang);
    if (!hadith) break;
    // Saved one by one, because closing the popup stops this loop.
    const current = await readCache(key);
    await browser.storage.local.set({ [key]: [...current, hadith].slice(0, TARGET_CACHE_SIZE) });
  }
}

// Serves the next cached hadith (or a live one when the cache is empty) and
// tops the cache up in the background. Returns null when nothing loads.
export async function getHadith(lang) {
  const key = CACHE_KEYS[lang] || CACHE_KEYS.en;
  const cache = await readCache(key);
  const hadith = cache.shift() || await fetchRandomHadith(lang);
  await browser.storage.local.set({ [key]: cache });
  if (cache.length < TARGET_CACHE_SIZE - 5) {
    refillCache(key, lang, TARGET_CACHE_SIZE - cache.length).catch(() => {});
  }
  return hadith;
}
