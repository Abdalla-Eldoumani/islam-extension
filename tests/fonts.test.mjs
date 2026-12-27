import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { brotliDecompressSync } from 'node:zlib';
import { dhikrCollection, SHAHADA } from '../shared/dhikr.js';
import { I18N } from '../shared/i18n.js';

// Reads which characters a WOFF2 file can draw, from its cmap table. A browser
// takes a missing one from another font without a word, and in Arabic text a
// bracket from another font can come out turned around.
function charactersOf(file) {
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
  const characters = new Set();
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
        const glyph = offset ? table.readUInt16BE(offsetAt + offset + (c - first) * 2) : c;
        if (glyph && (glyph + delta) & 0xffff) characters.add(String.fromCharCode(c));
      }
    }
  }
  return characters;
}

const missing = (characters, text) => [...new Set(text)].filter((c) => !characters.has(c));

for (const build of ['chrome', 'firefox']) {
  for (const weight of [400, 700]) {
    test(`${build}: Amiri ${weight} draws Arabic text with its punctuation`, async () => {
      const amiri = charactersOf(await readFile(new URL(`../${build}/assets/fonts/amiri-${weight}.woff2`, import.meta.url)));
      assert.deepEqual(missing(amiri, '()[]{}«»".:*-–…،؛؟'), []);
      const adhkar = dhikrCollection.flatMap((d) => [d.arabic, d.virtue?.ar ?? '', d.when?.ar ?? '']);
      assert.deepEqual(missing(amiri, [...adhkar, SHAHADA.ar].join('')), []);
      const labels = Object.values(I18N.ar).join('').replace(/[\w{}'-]/g, '');
      assert.deepEqual(missing(amiri, labels), []);
    });
  }
}
