import { test } from 'node:test';
import assert from 'node:assert/strict';
import { SHAHADA, dhikrCollection, meaningFor, virtueFor } from '../shared/dhikr.js';
import { englishTranslator } from '../shared/hadith.js';
import { I18N } from '../shared/i18n.js';
import { dhikrPage, hadithPage, shahadaPage, waitingPage } from '../shared/popup/page.js';

// Structure only: the hadith here are synthetic filler, and the adhkar are
// compared with their own entry, never written out.

const LANGUAGES = ['en', 'fr', 'ar'];
const hadith = (text, collection = 'bukhari') => ({ text, collection, number: '7' });
const words = (page, kind) => page.lines.filter((line) => line.kind === kind).map((line) => line.text);

test('every mark in the text has its footnote, and every footnote its mark', () => {
  for (const lang of LANGUAGES) {
    const pages = [...dhikrCollection.map((d) => dhikrPage(d, lang)), hadithPage(hadith('synthetic filler'), lang), shahadaPage(lang)];
    for (const { lines, notes } of pages) {
      const marks = new Set(lines.map((line) => line.note).filter(Boolean));
      assert.deepEqual([...marks].sort(), notes.map((_, i) => i + 1));
    }
  }
});

test('a dhikr stands on its page in the words of its entry', () => {
  for (const d of dhikrCollection) {
    for (const lang of LANGUAGES) {
      const page = dhikrPage(d, lang);
      const [arabic] = [...words(page, 'verse'), ...words(page, 'dhikr')];
      assert.equal(arabic.replace(/(?=[\u06D6-\u06DC])/g, ' '), d.arabic);
      // The Arabic page has no use for the Latin letters or a meaning.
      assert.deepEqual(words(page, 'translit'), lang === 'ar' ? [] : [d.transliteration]);
      assert.deepEqual(words(page, 'meaning'), lang === 'ar' ? [] : [meaningFor(d, lang).text]);
    }
  }
});

test('a verse of the Qur\'an is told apart, so it gets the font made for it', () => {
  for (const d of dhikrCollection) {
    assert.equal(words(dhikrPage(d, 'en'), 'verse').length, d.source.quran ? 1 : 0);
  }
});

test('the moment comes first and the virtue after the dhikr, quoted when it is the words of the hadith', () => {
  const source = { collection: 'muslim', number: '1' };
  const entry = { arabic: 'a', transliteration: 't', english: 'e', french: 'f', source };
  const kinds = (d) => dhikrPage(d, 'en').lines.map((line) => line.kind);
  assert.deepEqual(kinds({ ...entry, when: { en: 'w' } }), ['moment', 'dhikr', 'translit', 'meaning']);
  const virtue = { en: 'v', fr: 'v', frenchIsOurs: true };
  assert.deepEqual(kinds({ ...entry, virtue }), ['dhikr', 'translit', 'meaning', 'virtue']);
  assert.deepEqual(words(dhikrPage({ ...entry, virtue }, 'en'), 'virtue'), ['“v”']);
  assert.deepEqual(words(dhikrPage({ ...entry, virtue }, 'fr'), 'virtue'), ['v']);
});

test('a virtue from another hadith has a footnote of its own', () => {
  const others = dhikrCollection.filter((d) => d.virtue?.source);
  assert.ok(others.length > 0);
  for (const d of others) {
    const { lines, notes } = dhikrPage(d, 'en');
    assert.deepEqual(notes.map((note) => note.source), [d.source, d.virtue.source]);
    assert.equal(lines.find((line) => line.kind === 'virtue').note, 2);
  }
  for (const d of dhikrCollection.filter((x) => virtueFor(x, 'en') && !x.virtue?.source)) {
    assert.equal(dhikrPage(d, 'en').notes.length, 1);
  }
});

test('a hadith stands on its page whole, however long it is', () => {
  for (const length of [22, 799, 800, 801, 4096]) {
    const text = 'Narrated Someone:' + 'filler '.repeat(600).slice(0, length - 17);
    for (const lang of LANGUAGES) {
      const { lines } = hadithPage(hadith(text), lang);
      assert.deepEqual(lines.map((line) => line.kind), ['narrator', 'hadith']);
      assert.equal(lines.map((line) => line.text).join(''), text);
    }
  }
});

test('only a short opening is set apart as the line of the narrator', () => {
  const opening = (length) => hadithPage(hadith('x'.repeat(length - 1) + ':synthetic filler'), 'en').lines.map((line) => line.kind);
  assert.deepEqual(opening(120), ['narrator', 'hadith']);
  assert.deepEqual(opening(121), ['hadith', 'hadith']);
});

test('the footnote of a hadith says whose translation it is', () => {
  const credit = (lang, collection) => hadithPage(hadith('synthetic filler', collection), lang).notes[0].credit;
  for (const collection of ['bukhari', 'muslim']) {
    assert.ok(credit('en', collection).includes(englishTranslator(collection)));
    assert.equal(credit('fr', collection), I18N.fr.frenchFrom);
    assert.equal(credit('ar', collection), undefined);
  }
});

test('the page without a connection shows the shahada, names it, and says why', () => {
  for (const lang of LANGUAGES) {
    const page = shahadaPage(lang);
    assert.deepEqual(words(page, 'dhikr'), [SHAHADA.ar]);
    assert.deepEqual(words(page, 'notice'), [I18N[lang].hadithUnavailable]);
    assert.deepEqual(page.notes, [{ source: SHAHADA.source, credit: I18N[lang].shahada }]);
    assert.deepEqual(words(waitingPage(lang), 'notice'), [I18N[lang].loading]);
  }
});
