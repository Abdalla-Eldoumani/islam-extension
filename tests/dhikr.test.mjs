import { test } from 'node:test';
import assert from 'node:assert/strict';
import { dhikrCollection, meaningFor, randomDhikrIndex, virtueFor, SHAHADA } from '../shared/dhikr.js';
import { I18N } from '../shared/i18n.js';
import { gradeLabel, sourceLabel, sourceUrl } from '../shared/sources.js';

// Structure only: these tests never compare or reproduce the religious text.

const COLLECTIONS = ['bukhari', 'muslim', 'abudawud', 'tirmidhi', 'nasai', 'ibnmajah'];
const LANGUAGES = ['en', 'fr', 'ar'];
const nonEmpty = (s) => typeof s === 'string' && s.trim().length > 0;

test('every dhikr has arabic, transliteration, english and french text', () => {
  assert.ok(dhikrCollection.length > 0);
  dhikrCollection.forEach((d, i) => {
    assert.ok(nonEmpty(d.arabic), `entry ${i} arabic`);
    assert.ok(nonEmpty(d.transliteration), `entry ${i} transliteration`);
    assert.ok(nonEmpty(d.english), `entry ${i} english`);
    assert.ok(nonEmpty(d.french), `entry ${i} french`);
  });
});

test('every dhikr names a hadith or a Qur\'an reference with its translations', () => {
  dhikrCollection.forEach((d, i) => {
    const s = d.source;
    if (s?.quran) {
      assert.match(s.quran, /^\d{1,3}:\d{1,3}(-\d{1,3})?$/, `entry ${i} quran ref`);
      assert.equal(s.translation, 'Saheeh International', `entry ${i} translation`);
      assert.equal(s.translationFr, 'Muhammad Hamidullah', `entry ${i} french translation`);
    } else {
      assert.ok(COLLECTIONS.includes(s?.collection), `entry ${i} collection`);
      assert.match(String(s.number), /^\d+[a-z]?$/, `entry ${i} number`);
    }
  });
});

test('every source renders a label and a quran.com or sunnah.com link', () => {
  for (const d of dhikrCollection) {
    for (const lang of LANGUAGES) assert.ok(nonEmpty(sourceLabel(d.source, lang)));
    assert.match(sourceUrl(d.source), /^https:\/\/(quran\.com\/\d+\/[\d-]+|sunnah\.com\/[a-z]+:\d+[a-z]?)$/);
  }
});

test('the Arabic label has Arabic digits and the number of the book, and the link stays as it is', () => {
  const source = { collection: 'muslim', number: '2137a' };
  assert.equal(sourceLabel(source, 'en'), 'Sahih Muslim 2137a');
  assert.match(sourceLabel(source, 'ar'), /^[^\da-z]+ \u0662\u0661\u0663\u0667$/);
  assert.equal(sourceUrl(source), 'https://sunnah.com/muslim:2137a');
  assert.match(sourceLabel({ quran: '9:129' }, 'ar'), /\u0669:\u0661\u0662\u0669$/);
});

test('a hadith from outside the two Sahihs carries its grading, in every language', () => {
  dhikrCollection.flatMap((d) => [d.source, d.virtue?.source ?? []].flat()).forEach((s) => {
    const sahihayn = ['bukhari', 'muslim'].includes(s.collection) || s.quran;
    for (const lang of LANGUAGES) assert.equal(gradeLabel(s, lang) === '', Boolean(sahihayn), sourceLabel(s, lang));
  });
});

test('Qur\'an entries carry no virtue line', () => {
  for (const d of dhikrCollection.filter((x) => x.source.quran)) assert.equal(d.virtue, undefined);
});

test('every virtue and every moment has text in the three languages', () => {
  dhikrCollection.flatMap((d) => [d.virtue ?? [], d.when ?? []].flat()).forEach((line) => {
    for (const lang of LANGUAGES) assert.ok(nonEmpty(line[lang]));
  });
});

test('the flags for published words are true, and only hadith entries carry them', () => {
  for (const flag of ['englishFromSunnah', 'frenchFromDataset']) {
    for (const d of dhikrCollection.filter((x) => flag in x)) {
      assert.equal(d[flag], true);
      assert.equal(d.source.quran, undefined);
    }
  }
});

test('meaningFor gives the line of the UI language and says whose words it is', () => {
  const verse = { english: 'e', french: 'f', source: { quran: '1:1', translation: 'A', translationFr: 'B' } };
  const hadith = { english: 'e', french: 'f', englishFromSunnah: true, source: { collection: 'muslim', number: '1' } };
  assert.deepEqual(meaningFor(verse, 'en'), { text: 'e', lang: 'en', credit: 'translationName', name: 'A' });
  assert.deepEqual(meaningFor(verse, 'fr'), { text: 'f', lang: 'fr', credit: 'translationName', name: 'B' });
  assert.deepEqual(meaningFor(hadith, 'en'), { text: 'e', lang: 'en', credit: 'englishFrom' });
  assert.deepEqual(meaningFor(hadith, 'fr'), { text: 'f', lang: 'fr', credit: 'ownWording' });
  assert.equal(meaningFor({ ...hadith, frenchFromDataset: true }, 'fr').credit, 'frenchFrom');
  for (const d of dhikrCollection) for (const lang of LANGUAGES) assert.ok(meaningFor(d, lang).credit in I18N.en);
});

test('virtueFor picks the UI language, and quotes only the words of the hadith', () => {
  const quoted = { virtue: { en: 'e', ar: 'a', fr: 'f' }, when: { en: 'w' } };
  const ours = { virtue: { en: 'e', ar: 'a', fr: 'f', frenchIsOurs: true } };
  assert.deepEqual(virtueFor(quoted, 'ar'), { text: 'a', lang: 'ar', quoted: true });
  assert.deepEqual(virtueFor(quoted, 'fr'), { text: 'f', lang: 'fr', quoted: true });
  assert.deepEqual(virtueFor(ours, 'fr'), { text: 'f', lang: 'fr', quoted: false });
  assert.deepEqual(virtueFor(ours, 'en'), { text: 'e', lang: 'en', quoted: true });
  assert.deepEqual(virtueFor({ when: { en: 'w', fr: 'v' } }, 'fr'), { text: 'v', lang: 'fr', quoted: false });
  assert.deepEqual(virtueFor({ when: { en: 'w' } }, 'fr'), { text: 'w', lang: 'en', quoted: false });
  assert.equal(virtueFor({}, 'en'), null);
});

test('randomDhikrIndex stays inside the collection', () => {
  for (let i = 0; i < 200; i++) {
    const n = randomDhikrIndex();
    assert.ok(Number.isInteger(n) && n >= 0 && n < dhikrCollection.length);
  }
});

test('the shahada fallback has all three languages and both halves', () => {
  for (const lang of LANGUAGES) assert.ok(nonEmpty(SHAHADA[lang]));
  assert.match(SHAHADA.ar.normalize('NFD').replace(/[\u064b-\u065f]/g, ''), /\u0645\u062d\u0645\u062f/);
  for (const lang of ['en', 'fr']) assert.match(SHAHADA[lang], /Muhammad/);
});
