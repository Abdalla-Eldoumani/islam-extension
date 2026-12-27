import { test } from 'node:test';
import assert from 'node:assert/strict';
import { dhikrCollection } from '../shared/dhikr.js';
import { isSelection, mainAction, nextDhikr, nextHadith, pageOnOpening } from '../shared/popup/turn.js';

test('the adhkar go in order, and every one of them comes round', () => {
  const seen = [];
  let page;
  for (let i = 0; i <= dhikrCollection.length; i++) {
    page = nextDhikr(page);
    seen.push(page.dhikr);
  }
  assert.deepEqual(seen, [...dhikrCollection.keys(), 0]);
});

test('the popup opens on a dhikr and a hadith by turns', () => {
  const kinds = [];
  let page;
  for (let i = 0; i < 5; i++) {
    page = pageOnOpening(page, true);
    kinds.push(`${page.kind} ${page.dhikr}`);
  }
  assert.deepEqual(kinds, ['dhikr 0', 'hadith 0', 'dhikr 1', 'hadith 1', 'dhikr 2']);
});

test('with no hadith stored the popup opens on the next dhikr', () => {
  assert.deepEqual(pageOnOpening({ kind: 'dhikr', dhikr: 4 }, false), { kind: 'dhikr', dhikr: 5 });
  assert.deepEqual(pageOnOpening(undefined, false), { kind: 'dhikr', dhikr: 0 });
});

test('a hadith keeps the place in the adhkar', () => {
  assert.deepEqual(nextDhikr(nextHadith(nextHadith({ kind: 'dhikr', dhikr: 9 }))), { kind: 'dhikr', dhikr: 10 });
  assert.deepEqual(nextDhikr(nextHadith(undefined)), { kind: 'dhikr', dhikr: 0 });
});

const picked = { suraId: '67', reciterKey: 'qc:7' };
const audio = { ...picked, audioUrl: 'https://example.com/67.mp3', isPlaying: false, currentTime: 0, duration: 400 };

test('isSelection says whether the audio is what the pickers show', () => {
  assert.equal(isSelection(audio, picked), true);
  assert.equal(isSelection(audio, { ...picked, suraId: '2' }), false);
  assert.equal(isSelection({ ...audio, audioUrl: '' }, picked), false);
  assert.equal(isSelection(null, picked), false);
});

test('the play button follows what plays, what is paused and what is picked', () => {
  const action = (state) => mainAction({ open: false, playable: true, audio: null, ...picked, ...state });
  assert.equal(action({}), 'play');
  assert.equal(action({ audio: { ...audio, isPlaying: true } }), 'pause');
  assert.equal(action({ audio: { ...audio, currentTime: 30 } }), 'resume');
  assert.equal(action({ audio: { ...audio, currentTime: 399.5 } }), 'play', 'a surah that ended starts again');
});

test('closed, the button pauses whatever plays; open, it plays what was picked', () => {
  const other = { ...audio, suraId: '2', isPlaying: true };
  assert.equal(mainAction({ open: false, playable: true, audio: other, ...picked }), 'pause');
  assert.equal(mainAction({ open: true, playable: true, audio: other, ...picked }), 'play');
});

test('with nothing to play, the closed line leads to the pickers', () => {
  const none = { suraId: null, reciterKey: null, playable: false, audio: null };
  assert.equal(mainAction({ ...none, open: false }), 'choose');
  assert.equal(mainAction({ ...none, open: true }), 'play');
});
