import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';
import { brotliDecompressSync } from 'node:zlib';
import { dhikrCollection, SHAHADA } from '../shared/dhikr.js';
import { I18N } from '../shared/i18n.js';

// Reads which characters a WOFF2 file can draw and with which glyph, from its
// cmap table. A browser takes a missing one from another font without a word,
// and in Arabic text a bracket from another font can come out turned around.
function glyphsOf(file) {
  let at = 48;
  const base128 = () => {
    let value = 0;
    for (;;) {
      const byte = file[at++];
      value = value * 128 + (byte & 127);
      if (byte < 128) return value;
    }
  };
  let cmapAt = 0;
  for (let i = 0, end = 0; i < file.readUInt16BE(12); i++) {
    const flags = file[at++];
    const tag = flags & 63;
    if (tag === 63) at += 4;
    const length = base128();
    // glyf (10) and loca (11) are stored transformed unless the version is 3.
    const transformed = tag === 10 || tag === 11 ? flags >> 6 !== 3 : flags >> 6 !== 0;
    if (tag === 0) cmapAt = end;
    end += transformed ? base128() : length;
  }
  const cmap = brotliDecompressSync(file.subarray(at, at + file.readUInt32BE(20))).subarray(cmapAt);
  const glyphs = new Map();
  for (let i = 0; i < cmap.readUInt16BE(2); i++) {
    const table = cmap.subarray(cmap.readUInt32BE(8 + i * 8));
    if (table.readUInt16BE(0) !== 4) continue;
    const segments = table.readUInt16BE(6) / 2;
    for (let s = 0; s < segments; s++) {
      const last = table.readUInt16BE(14 + s * 2);
      const first = table.readUInt16BE(16 + (segments + s) * 2);
      const delta = table.readUInt16BE(16 + (segments * 2 + s) * 2);
      const offsetAt = 16 + (segments * 3 + s) * 2;
      const offset = table.readUInt16BE(offsetAt);
      for (let c = first; c <= last && c < 0xffff; c++) {
        const at = offset ? table.readUInt16BE(offsetAt + offset + (c - first) * 2) : c;
        if (at && (at + delta) & 0xffff) glyphs.set(String.fromCharCode(c), (at + delta) & 0xffff);
      }
    }
  }
  return glyphs;
}

const missing = (glyphs, text) => [...new Set(text)].filter((c) => !glyphs.has(c));
const texts = (...parts) => parts.flat(3).filter((part) => typeof part === 'string').join('');
const folder = (build) => new URL(`../${build}/assets/fonts/`, import.meta.url);

for (const build of ['chrome', 'firefox']) {
  const font = async (name) => glyphsOf(await readFile(new URL(`${name}.woff2`, folder(build))));

  test(`${build}: Amiri draws Arabic text with its punctuation and digits`, async () => {
    const amiri = await font('amiri-400');
    assert.deepEqual(missing(amiri, '()[]{}«»".:*-–…،؛؟٠١٢٣٤٥٦٧٨٩\u00a0'), []);
    assert.deepEqual(missing(amiri, texts(dhikrCollection.map((d) => [d.arabic, d.virtue?.ar, d.when?.ar]), SHAHADA.ar)), []);
    const labels = texts(Object.values(I18N.ar)).replace(/[\w{}'-]/g, '');
    assert.deepEqual(missing(amiri, labels), []);
  });

  test(`${build}: Amiri Quran draws every verse, with the sukoon of the mushaf`, async () => {
    const quran = await font('amiri-quran-400');
    assert.deepEqual(missing(quran, texts(dhikrCollection.filter((d) => d.source.quran).map((d) => d.arabic))), []);
    // In a mushaf the small circle marks a letter that isn't read.
    assert.equal(quran.get('\u0652'), quran.get('\u06e1'));
    assert.notEqual(quran.get('\u0652'), quran.get('\u06df'));
  });

  for (const cut of ['400', '400-italic']) {
    test(`${build}: Companion Serif ${cut} draws the English and the French`, async () => {
      const serif = await font(`companion-serif-${cut}`);
      const adhkar = dhikrCollection.map((d) => [
        d.transliteration, d.english, d.french, d.virtue?.en, d.virtue?.fr, d.when?.en, d.when?.fr
      ]);
      const latin = texts(adhkar, SHAHADA.en, SHAHADA.fr, Object.values(I18N.en), Object.values(I18N.fr));
      // The honorific ﷺ is one Arabic sign and comes from Amiri.
      assert.deepEqual(missing(serif, latin.replaceAll('\ufdfa', '')), []);
    });
  }

  test(`${build}: every font in the package is used and has its licence`, async () => {
    const css = await readFile(new URL('../shared/popup/styles.css', import.meta.url), 'utf8');
    const used = [...css.matchAll(/assets\/fonts\/([\w-]+\.woff2)/g)].map((match) => match[1]);
    const files = await readdir(folder(build));
    assert.deepEqual(files.filter((file) => file.endsWith('.woff2')).sort(), used.sort());
    assert.deepEqual(files.filter((file) => file.endsWith('.txt')).sort(), ['OFL-Amiri.txt', 'OFL-GentiumBookPlus.txt']);
  });
}
