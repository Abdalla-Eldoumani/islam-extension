// Saves which Al-Quran Cloud editions the Islamic Network CDN holds as whole
// surahs, and at what bitrate, in shared/editions.json. The CDN's own list is
// 750 KB and cannot be read from a page without a host permission.
//
// Usage: node scripts/update-editions.mjs, then npm run sync

import { writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const LISTING = 'https://cdn.islamic.network/quran/info/by-surah/info.json';
const TARGET = new URL('../shared/editions.json', import.meta.url);

// Every edition with all 114 files, at its highest bitrate.
export function surahAudioBitrates(listing) {
  const root = Array.isArray(listing) ? listing.find((node) => node.type === 'directory') : null;
  const bitrates = {};
  for (const rate of root?.contents || []) {
    if (!/^\d+$/.test(rate.name)) continue;
    for (const edition of rate.contents || []) {
      const files = (edition.contents || []).filter((f) => /^\d+\.mp3$/.test(f.name));
      const bitrate = Number(rate.name);
      if (files.length === 114 && (bitrates[edition.name] || 0) < bitrate) bitrates[edition.name] = bitrate;
    }
  }
  return bitrates;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const res = await fetch(LISTING);
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${LISTING}`);
  const bitrates = surahAudioBitrates(await res.json());
  const names = Object.keys(bitrates).sort();
  // A moved or reshaped listing must not empty the reciter list.
  if (names.length === 0) throw new Error(`no whole-surah editions in ${LISTING}`);
  await writeFile(TARGET, `${JSON.stringify(Object.fromEntries(names.map((n) => [n, bitrates[n]])), null, 2)}\n`);
  console.log(`${names.length} editions in shared/editions.json`);
}
