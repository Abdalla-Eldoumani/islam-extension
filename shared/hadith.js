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
const HADITH_MAX_LENGTH = 4096;

// The same files at the same commit. jsDelivr answers 403 for part of them,
// because the dataset is over its size limit, so GitHub is asked first.
const EDITION_HOSTS = [
  `https://raw.githubusercontent.com/fawazahmed0/hadith-api/${HADITH_PIN}/editions`,
  `https://cdn.jsdelivr.net/gh/fawazahmed0/hadith-api@${HADITH_PIN}/editions`
];

// Some networks block a host without an answer, which would hold the page up.
const HOST_TIMEOUT_MS = 5000;

async function fetchEntry(edition, entryNumber) {
  for (const host of EDITION_HOSTS) {
    try {
      const res = await fetch(`${host}/${edition}/${entryNumber}.min.json`, {
        cache: 'force-cache',
        signal: AbortSignal.timeout(HOST_TIMEOUT_MS)
      });
      if (res.ok) return (await res.json()).hadiths?.[0] ?? null;
    } catch (_) {
      // Too slow, unreachable or not JSON: the next host has the same file.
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

// The narrator line stands on a line of its own. The English editions mostly run
// it into the text with no space ("Narrated X:The Prophet said"), so a first
// colon with a letter right after it ends that line. A colon before a digit (a
// verse reference) or after a quotation mark doesn't. Where the colon is spaced
// like any other, only the opening words tell. The stored text is not changed.
const NARRATOR_LINE = /^([^:\n"]{1,200}:)(?=[^\s\d])|^((?:Narrated|Rapporté par) [^:\n"«“]{1,200}:)(?=\s)/;

export function splitNarrator(text) {
  const narrator = typeof text === 'string' ? NARRATOR_LINE.exec(text)?.[0] ?? '' : '';
  return { narrator, body: narrator ? text.slice(narrator.length) : text };
}

// Cuts a text at the given pattern and marks each match as glued: it is drawn
// without a line break in it. The parts join to the original text.
function glue(text, pattern) {
  const parts = [];
  let last = 0;
  for (const match of text.matchAll(pattern)) {
    parts.push({ text: text.slice(last, match.index) }, { text: match[0], glued: true });
    last = match.index + match[0].length;
  }
  parts.push({ text: text.slice(last) });
  return freeSpaces(parts);
}

// The space after a glued part becomes a part of its own. In one part with the
// words that follow, Chrome moves the glued part down when the line is full.
function freeSpaces(parts) {
  return parts.flatMap((part, i) => {
    const space = parts[i - 1]?.glued && !part.glued && /^\s/.test(part.text);
    return space ? [{ text: part.text[0] }, { ...part, text: part.text.slice(1) }] : part;
  }).filter((part) => part.text);
}

// Words of Arabic that stay on one line: "no" with the word it denies, the whole
// of "there is no god but Allah" and "He has no partner", and a word with the
// pause sign after it. The letters are matched with any vowels on them.
const letters = (word) => [...word].map((c) => `${c}\\p{M}*`).join('');
const DENIAL = `(?<![\\p{L}\\p{M}])[\u0648\u0641]?\\p{M}*${letters('\u0644\u0627')}\\s+`
  + `(?:${letters('\u0625\u0644\u0647')}\\s+${letters('\u0625\u0644\u0627')}\\s+)?[^\\s"]+`
  + `(?:\\s+${letters('\u0644\u0647')}(?![\\p{L}\\p{M}])[^\\s"]*)?`;
const PAUSE = '\\s+[\u06D6-\u06DC]';
const ARABIC_UNIT = new RegExp(`(?:${DENIAL}|[^\\s"]+(?=${PAUSE}))(?:${PAUSE})?`, 'gu');

// In the Arabic editions a quotation mark stands between two spaces, so it could
// be left alone at the end of a line. Each mark stays with the word it opens or
// closes, and they open and close by turns. spare is the second of the two
// spaces that half of them have in front.
export function splitArabic(text) {
  const [first, ...rest] = text.split('"');
  const parts = [{ text: first }];
  rest.forEach((after, i) => {
    const before = parts.at(-1);
    let glued = '"';
    if (i % 2 === 0) {
      const spare = /(?<=\s)\u200f\s$/.exec(before.text)?.[0] ?? '';
      before.text = before.text.slice(0, before.text.length - spare.length);
      parts.push({ text: spare, spare: true });
      const word = /^[\s\u200f]*\S*/.exec(after)[0];
      glued += word;
      after = after.slice(word.length);
    } else {
      const word = /\S*[\s\u200f]*$/.exec(before.text)[0];
      const stop = /^[\s\u200f]*[.،]/.exec(after)?.[0] ?? '';
      before.text = before.text.slice(0, before.text.length - word.length);
      glued = word + glued + stop;
      after = after.slice(stop.length);
    }
    parts.push({ text: glued, glued: true }, { text: after });
  });
  return freeSpaces(parts.flatMap((part) => (part.glued || part.spare ? part : glue(part.text, ARABIC_UNIT))));
}

// French puts a space before : ; ! ? » and after «. In the dataset it's mostly an
// ordinary space, so the sign could be left alone on a line. A name such as
// al-Albani isn't cut at its hyphen either.
const LATIN_UNIT = /«\s*\S+(?:\s+[»:;!?]+\S*)?|\S+\s+[»:;!?]+\S*|\S+-\S{1,20}/g;

export function splitLatin(text) {
  return glue(text, LATIN_UNIT);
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

// Tops the store up in the background once a few hadith are gone from it.
export async function stockHadith(lang) {
  const key = CACHE_KEYS[lang] || CACHE_KEYS.en;
  const { length } = await readCache(key);
  if (length < TARGET_CACHE_SIZE - 5) await refillCache(key, lang, TARGET_CACHE_SIZE - length);
}

// Takes the next stored hadith, or fetches one when the store is empty. With
// storedOnly it never waits for the network. Returns null when there is none.
export async function getHadith(lang, { storedOnly = false } = {}) {
  const key = CACHE_KEYS[lang] || CACHE_KEYS.en;
  const cache = await readCache(key);
  const hadith = cache.shift() || (storedOnly ? null : await fetchRandomHadith(lang));
  await browser.storage.local.set({ [key]: cache });
  stockHadith(lang).catch(() => {});
  return hadith;
}
