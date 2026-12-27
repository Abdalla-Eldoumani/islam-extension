import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import {
  englishTranslator, fetchRandomHadith, isSafeHadithText, isUsableHadith, splitArabic, splitArabicRuns, splitLatin,
  splitNarrator, sunnahNumber
} from '../shared/hadith.js';

// Religious-content test discipline: every fixture here is synthetic
// non-religious filler. No real hadith wording is reproduced. The helpers
// under test are display/validation logic only; we assert structural
// invariants, never the content of any verse.

test('both collections name their English translator', () => {
  for (const collection of ['bukhari', 'muslim']) assert.match(englishTranslator(collection), /\w/);
});

test('sunnahNumber keeps Bukhari numbering as the dataset gives it', () => {
  assert.equal(sunnahNumber('bukhari', { hadithnumber: 6405 }), '6405');
  assert.equal(sunnahNumber('bukhari', { hadithnumber: 12.5 }), null);
  assert.equal(sunnahNumber('bukhari', {}), null);
});

test('sunnahNumber maps Muslim to the arabicnumber, with .01 as the a suffix', () => {
  assert.equal(sunnahNumber('muslim', { hadithnumber: 1, arabicnumber: 8 }), '8');
  assert.equal(sunnahNumber('muslim', { arabicnumber: 2708.01 }), '2708a');
  assert.equal(sunnahNumber('muslim', { arabicnumber: '2721.01' }), '2721a');
});

test('sunnahNumber skips Muslim entries it cannot map to one sunnah.com page', () => {
  assert.equal(sunnahNumber('muslim', { arabicnumber: 2708.02 }), null);
  assert.equal(sunnahNumber('muslim', {}), null);
  assert.equal(sunnahNumber('muslim', null), null);
  assert.equal(sunnahNumber('nasai', { hadithnumber: 1 }), null);
});

test('isUsableHadith accepts the cached shape', () => {
  assert.equal(isUsableHadith({ text: 'synthetic filler', collection: 'bukhari', number: '1' }), true);
  assert.equal(isUsableHadith({ text: 'synthetic filler', collection: 'muslim', number: '2708a' }), true);
});

test('isUsableHadith rejects other collections, bad numbers and unsafe text', () => {
  const ok = { text: 'synthetic filler', collection: 'bukhari', number: '1' };
  assert.equal(isUsableHadith({ ...ok, collection: 'tirmidhi' }), false);
  assert.equal(isUsableHadith({ ...ok, number: null }), false);
  assert.equal(isUsableHadith({ ...ok, number: '12.3' }), false);
  assert.equal(isUsableHadith({ ...ok, text: '   ' }), false);
  assert.equal(isUsableHadith({ ...ok, text: '<script>x</script>' }), false);
  for (const text of [null, undefined, 123, {}, []]) assert.equal(isUsableHadith({ ...ok, text }), false);
  assert.equal(isUsableHadith('synthetic filler'), false);
  assert.equal(isUsableHadith(null), false);
});

test('isSafeHadithText rejects markup-shaped strings (case-insensitive)', () => {
  assert.equal(isSafeHadithText('<script>doStuff()</script>'), false);
  assert.equal(isSafeHadithText('<SCRIPT>doStuff()</SCRIPT>'), false);
  assert.equal(isSafeHadithText('text with <iframe src=x>'), false);
  assert.equal(isSafeHadithText('text with <OBJECT data=x>'), false);
  assert.equal(isSafeHadithText('text with <embed src=x>'), false);
});

test('isSafeHadithText rejects empty, non-string, and over-length input', () => {
  assert.equal(isSafeHadithText(''), false);
  assert.equal(isSafeHadithText(null), false);
  assert.equal(isSafeHadithText(undefined), false);
  assert.equal(isSafeHadithText(123), false);
  assert.equal(isSafeHadithText('y'.repeat(4097)), false);
});

test('isSafeHadithText rejects text with a letter lost to a bad encoding', () => {
  assert.equal(isSafeHadithText('synthetic fil\uFFFDer'), false);
  assert.equal(isSafeHadithText('synthetic \uFFFC filler'), false);
});

test('isSafeHadithText accepts ordinary synthetic text within bounds', () => {
  assert.equal(isSafeHadithText('an ordinary line of synthetic filler text'), true);
  assert.equal(isSafeHadithText('z'.repeat(4096)), true);
});

test('splitNarrator separates a narrator line glued to the text by a colon', () => {
  const text = 'Narrated Some Narrator:synthetic body line';
  const { narrator, body } = splitNarrator(text);
  assert.equal(narrator, 'Narrated Some Narrator:');
  assert.equal(body, 'synthetic body line');
  assert.equal(narrator + body, text, 'the two parts rejoin to the original text');
});

test('splitNarrator also splits "reported:" lines and keeps a leading quote in the body', () => {
  const { narrator, body } = splitNarrator('Some Narrator reported:"synthetic body line"');
  assert.equal(narrator, 'Some Narrator reported:');
  assert.equal(body, '"synthetic body line"');
});

test('splitNarrator knows the opening words where the colon is spaced', () => {
  for (const [narrator, body] of [
    ['Narrated Some Narrator:', ' synthetic body line'],
    ['Rapport\u00e9 par Quelqu\u2019un :', ' synthetic body line'],
    ['Narrated Some Narrator:', '\nsynthetic body line']
  ]) assert.deepEqual(splitNarrator(narrator + body), { narrator, body });
});

test('splitNarrator leaves text alone when there is nothing to split', () => {
  const cases = [
    'synthetic text with no colon at all',
    'Some Narrator reported: spaced like any other colon',
    'a reference like 2:255 is not a narrator line',
    'he said "x:y" and left',
    'z'.repeat(300) + ':glued after a very long head'
  ];
  for (const text of cases) assert.deepEqual(splitNarrator(text), { narrator: '', body: text });
  assert.deepEqual(splitNarrator(null), { narrator: '', body: null });
});

// The parts a text is drawn in, with [ ] round what stays on one line.
const drawn = (parts) => parts.map((part) => (part.glued ? `[${part.text}]` : part.text)).join('');
const joined = (parts) => parts.map((part) => part.text).join('');

test('splitLatin keeps the French signs and the hyphenated names on one line', () => {
  for (const [text, expected] of [
    ['il dit : \u00ab mots de texte \u00bb et fin', 'il [dit :] [\u00ab mots] de [texte \u00bb] et fin'],
    ['est-ce vrai ? Oui !', '[est-ce] [vrai ?] [Oui !]'],
    ['sahih (al-Name), next', 'sahih [(al-Name),] next'],
    ['a plain line of filler', 'a plain line of filler']
  ]) {
    assert.equal(drawn(splitLatin(text)), expected);
    assert.equal(joined(splitLatin(text)), text);
  }
});

test('splitArabic keeps a quotation mark with the word it opens or closes', () => {
  // Two letters stand for a word. The dataset has a space on both sides of a mark.
  const text = '\u0628\u062a " \u062b\u062c \u062d\u062e \u062f\u0630 " \u0631\u0632';
  assert.equal(drawn(splitArabic(text)), '\u0628\u062a [" \u062b\u062c] \u062d\u062e [\u062f\u0630 "] \u0631\u0632');
  assert.equal(joined(splitArabic(text)), text);
  assert.equal(drawn(splitArabic('\u0628 " \u062a " .')), '\u0628 [" \u062a][ " .]', 'a full stop comes along');
});

test('splitArabic keeps the word for "no" and a pause sign with the word beside them', () => {
  const no = '\u0644\u0627';
  const word = '\u0628\u062a';
  assert.equal(drawn(splitArabic(`${word} ${no} ${word} ${word}`)), `${word} [${no} ${word}] ${word}`);
  assert.equal(drawn(splitArabic(`${word} \u06d6 ${word}`)), `[${word} \u06d6] ${word}`);
});

test('the space after what stays on one line is a part of its own', () => {
  for (const parts of [splitLatin('a b-c d e'), splitArabic('\u0628 \u06d6 \u062a \u062b')]) {
    const after = parts[parts.findIndex((part) => part.glued) + 1];
    assert.equal(after.text, ' ');
  }
});

test('splitArabicRuns marks Arabic-script runs and keeps every character', () => {
  const text = 'synthetic line (\u0643\u062A\u0627\u0628 \u0642\u0644\u0645) and more';
  const parts = splitArabicRuns(text);
  assert.deepEqual(parts.map((p) => p.arabic), [false, true, false]);
  assert.equal(parts[1].text, '\u0643\u062A\u0627\u0628 \u0642\u0644\u0645');
  assert.equal(parts.map((p) => p.text).join(''), text, 'the parts rejoin to the original text');
});

test('splitArabicRuns treats a presentation-form ligature as an Arabic run and passes plain text through', () => {
  assert.deepEqual(splitArabicRuns('name (\uFDFA) said'), [
    { text: 'name (', arabic: false },
    { text: '\uFDFA', arabic: true },
    { text: ') said', arabic: false }
  ]);
  assert.deepEqual(splitArabicRuns('plain synthetic text'), [{ text: 'plain synthetic text', arabic: false }]);
  assert.deepEqual(splitArabicRuns(''), []);
});

// Answers every request the way the given function says, and keeps the addresses.
function mockFetch(t, answer) {
  const asked = [];
  t.mock.method(globalThis, 'fetch', async (url, options) => {
    asked.push(new URL(url));
    return answer(new URL(url), options);
  });
  return asked;
}

const entry = { ok: true, json: async () => ({ hadiths: [{ hadithnumber: 7, arabicnumber: 7, text: 'synthetic filler' }] }) };

test('a hadith comes from GitHub with one request', async (t) => {
  const asked = mockFetch(t, () => entry);
  assert.equal((await fetchRandomHadith('fr')).text, 'synthetic filler');
  assert.deepEqual(asked.map((url) => url.hostname), ['raw.githubusercontent.com']);
});

test('when GitHub refuses, fails or never answers, the same file comes from jsDelivr', async (t) => {
  const never = ({ signal }) => new Promise((_, reject) => { signal.onabort = () => reject(signal.reason); });
  for (const refuse of [() => ({ ok: false, status: 429 }), () => { throw new TypeError('Failed to fetch'); }, never]) {
    t.mock.method(AbortSignal, 'timeout', () => {
      const soon = new AbortController();
      setTimeout(() => soon.abort(), 5);
      return soon.signal;
    });
    const asked = mockFetch(t, (url, options) => (url.hostname === 'raw.githubusercontent.com' ? refuse(options) : entry));
    assert.equal((await fetchRandomHadith('ar')).text, 'synthetic filler');
    const [github, jsdelivr] = asked;
    assert.equal(jsdelivr.hostname, 'cdn.jsdelivr.net');
    assert.equal(jsdelivr.pathname.split('/editions/')[1], github.pathname.split('/editions/')[1]);
    const commit = /[0-9a-f]{40}/;
    assert.equal(jsdelivr.pathname.match(commit)[0], github.pathname.match(commit)[0]);
    t.mock.restoreAll();
  }
});

test('both builds may read from every hadith host', async (t) => {
  const asked = mockFetch(t, () => ({ ok: false, status: 403 }));
  assert.equal(await fetchRandomHadith('en'), null);
  const hosts = new Set(asked.map((url) => url.origin));
  assert.equal(hosts.size, 2);
  for (const build of ['chrome', 'firefox']) {
    const manifest = JSON.parse(await readFile(new URL(`../${build}/manifest.json`, import.meta.url), 'utf8'));
    const policy = manifest.content_security_policy.extension_pages ?? manifest.content_security_policy;
    const allowed = policy.split(';').find((rule) => rule.trim().startsWith('connect-src')).split(' ');
    for (const host of hosts) assert.ok(allowed.includes(host), `${build}: ${host}`);
  }
});
