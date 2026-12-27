// Which page of the book comes next, and what the line at the foot does.

import { dhikrCollection } from '../dhikr.js';

// The adhkar go in order and start again, so every one of them comes round.
export function nextDhikr(last) {
  const dhikr = Number.isInteger(last?.dhikr) ? (last.dhikr + 1) % dhikrCollection.length : 0;
  return { kind: 'dhikr', dhikr };
}

// A hadith keeps the place in the adhkar.
export function nextHadith(last) {
  return { ...last, kind: 'hadith' };
}

// Opening the popup turns the page: a dhikr, then a hadith, by turns. A dhikr
// also comes when no hadith is stored yet, so the popup never opens on a wait.
export function pageOnOpening(last, hadithStored) {
  return last?.kind === 'dhikr' && hadithStored ? nextHadith(last) : nextDhikr(last);
}

export function isSelection(audio, { suraId, reciterKey }) {
  return !!audio?.audioUrl && audio.suraId === suraId && audio.reciterKey === reciterKey;
}

// Closed, the player's line is about what you hear. Open, its button follows
// what you picked, so you can start another surah while one is playing.
export function mainAction({ open, playable, audio, ...picked }) {
  const same = isSelection(audio, picked);
  if (audio?.isPlaying && (same || !open)) return 'pause';
  const ended = audio?.duration > 0 && audio.currentTime >= audio.duration - 1;
  if (same && audio.currentTime > 0 && !ended) return 'resume';
  return playable || open ? 'play' : 'choose';
}
