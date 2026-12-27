// What stands on a page of the book: the lines of the text in order, and the
// footnotes under them. The popup and the reminder window draw the same page.

import { SHAHADA, meaningFor, virtueFor } from '../dhikr.js';
import { englishTranslator, splitArabic, splitArabicRuns, splitLatin, splitNarrator } from '../hadith.js';
import { digits, quote, translate } from '../i18n.js';
import { gradeLabel, sourceLabel, sourceUrl } from '../sources.js';

// Quran.com writes a space before a pause mark, and the mark belongs over the word.
const overTheWord = (verse) => verse.replace(/ (?=[\u06D6-\u06DC])/g, '');

// Each line is { kind, text, lang, note }. note is the footnote its mark points to.
export function dhikrPage(dhikr, lang) {
  const latin = lang !== 'ar';
  const lines = [];
  const meaning = meaningFor(dhikr, lang);
  const credit = latin ? translate(lang, meaning.credit, { name: meaning.name }) : '';
  const notes = [{ source: dhikr.source, credit }];
  const line = virtueFor(dhikr, lang);
  const moment = line && !dhikr.virtue;

  if (moment) lines.push({ kind: 'moment', text: line.text, lang: line.lang });
  lines.push({
    kind: dhikr.source.quran ? 'verse' : 'dhikr',
    text: dhikr.source.quran ? overTheWord(dhikr.arabic) : dhikr.arabic,
    lang: 'ar',
    note: latin ? 0 : 1
  });
  if (latin) {
    lines.push({ kind: 'translit', text: dhikr.transliteration, lang: 'ar-Latn' });
    lines.push({ kind: 'meaning', text: meaning.text, lang: meaning.lang, note: 1 });
  }
  if (line && !moment) {
    // The virtue can come from another hadith than the dhikr itself.
    if (dhikr.virtue.source) notes.push({ source: dhikr.virtue.source, credit: '' });
    lines.push({ kind: 'virtue', text: line.quoted ? quote(line.text, line.lang) : line.text, lang: line.lang, note: notes.length });
  }
  return { lines, notes };
}

// "Narrated so-and-so:" is set apart from the text. A longer opening already
// tells the story, so it's a paragraph like the rest.
const NARRATOR_LENGTH = 120;

export function hadithPage({ text, collection, number }, lang) {
  const { narrator, body } = splitNarrator(text);
  const credit = {
    en: translate('en', 'translationName', { name: englishTranslator(collection) }),
    fr: translate('fr', 'frenchFrom')
  }[lang];
  const lines = [{ kind: 'hadith', text: body, lang, note: 1 }];
  if (narrator) lines.unshift({ kind: narrator.length > NARRATOR_LENGTH ? 'hadith' : 'narrator', text: narrator, lang });
  return { lines, notes: [{ source: { collection, number }, credit }] };
}

// Shown when no hadith can be loaded, and labelled as the shahada.
export function shahadaPage(lang) {
  const lines = [{ kind: 'dhikr', text: SHAHADA.ar, lang: 'ar', note: lang === 'ar' ? 1 : 0 }];
  if (lang !== 'ar') lines.push({ kind: 'meaning', text: SHAHADA[lang], lang, note: 1 });
  lines.push({ kind: 'notice', text: translate(lang, 'hadithUnavailable'), lang });
  return { lines, notes: [{ source: SHAHADA.source, credit: translate(lang, 'shahada') }] };
}

// Shown while a hadith is on its way.
export function waitingPage(lang) {
  return { lines: [{ kind: 'notice', text: translate(lang, 'loading'), lang }], notes: [] };
}

// ---- drawing ------------------------------------------------------------

// The text is measured to set its size, so the fonts have to be there first.
export function fontsReady() {
  const fonts = ['17px "Companion Serif"', 'italic 17px "Companion Serif"', '17px "Amiri"', '17px "Amiri Quran"'];
  return Promise.allSettled(fonts.map((font) => document.fonts.load(font, 'a\u0627')));
}

function partNode({ text, arabic, glued, spare }) {
  if (!arabic && !glued && !spare) return text;
  const span = document.createElement('span');
  span.textContent = text;
  if (arabic) Object.assign(span, { lang: 'ar', dir: 'rtl' });
  if (glued) span.className = 'glued';
  if (spare) span.hidden = true;
  return span;
}

// The text as nodes, with every character in its place. Arabic inside English
// and French, such as the honorific after the Prophet's name, carries its own
// language and direction. Words and signs that belong together stay on a line.
function textNodes(text, lang) {
  if (lang === 'ar') return splitArabic(text).map(partNode);
  return splitArabicRuns(text).flatMap((run) => (run.arabic ? run : splitLatin(run.text))).map(partNode);
}

// Arabic books put the number in brackets, because a bare 1 next to Arabic
// letters looks like an alif.
function mark(note, lang) {
  const el = document.createElement('sup');
  el.className = 'mark';
  el.textContent = lang === 'ar' ? `(${digits(lang, note)})` : note;
  return el;
}

function lineElement({ kind, text, lang, note }) {
  const p = document.createElement('p');
  p.className = `line-${kind}`;
  p.classList.toggle('hangs', /^["“]/.test(text));
  p.lang = lang;
  p.dir = lang === 'ar' ? 'rtl' : 'ltr';
  p.append(...textNodes(text, lang));
  // The joiner before the mark keeps it on the line of the last word.
  if (note) p.append(lang === 'ar' ? '\u00a0' : '\u2060', mark(note, lang));
  return p;
}

function noteElement({ source, credit }, number, lang) {
  const p = document.createElement('p');
  p.className = 'note';
  const link = document.createElement('a');
  link.href = sourceUrl(source);
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
  link.textContent = sourceLabel(source, lang);
  p.append(mark(number, lang), link);
  const comma = lang === 'ar' ? '، ' : ', ';
  const grade = gradeLabel(source, lang);
  if (grade) p.append(comma, partNode({ text: grade, glued: true }));
  if (credit) p.append(comma, ...textNodes(credit, lang));
  return p;
}

// The type sizes in styles.css, from the largest to the one for long texts.
const FITS = 6;

// Sets the text as large as its page allows. A dhikr goes one size smaller when
// that saves it a line. What is still too long at the smallest size scrolls.
export function fitPage(els) {
  const { text } = els;
  const dhikr = text.querySelector('.line-dhikr, .line-verse');
  const set = (step) => {
    text.dataset.fit = step;
    return dhikr ? Math.round(dhikr.offsetHeight / parseFloat(getComputedStyle(dhikr).lineHeight)) : 0;
  };
  text.style.height = '';
  text.style.setProperty('--bar', `${text.offsetWidth - text.clientWidth}px`);
  let step = 0;
  let lines = set(0);
  while (step < FITS - 1 && text.scrollHeight > text.clientHeight) lines = set(++step);
  if (step < FITS - 1 && set(step + 1) >= lines) set(step);
  settle(els);
}

// A long text comes to rest with whole lines at the top and the bottom, so no
// letter is ever left cut in half. The rule above the footnotes runs the full
// width while there is more below.
export function settle({ leaf, text }) {
  text.style.height = '';
  const room = text.clientHeight;
  const end = text.scrollHeight;
  if (end > room) {
    const starts = [...text.children].flatMap((p) => {
      const height = parseFloat(getComputedStyle(p).lineHeight);
      return Array.from({ length: Math.round(p.offsetHeight / height) }, (_, i) => p.offsetTop + i * height);
    });
    starts[0] = 0;
    const last = starts.find((y) => end - y <= room);
    const nearest = starts.reduce((a, b) => (Math.abs(b - text.scrollTop) < Math.abs(a - text.scrollTop) ? b : a));
    const top = Math.min(nearest, last);
    const bottom = top === last ? end : starts.findLast((y) => y <= top + room);
    text.style.height = `${bottom - top}px`;
    text.scrollTop = top;
  }
  leaf.toggleAttribute('data-more', end - text.scrollTop - text.clientHeight > 2);
}

// A page turns towards the spine, which is on the left in English and on the
// right in Arabic, and the next one lies under it.
function turnAway({ leaf, text }) {
  const old = leaf.cloneNode(true);
  old.classList.add('turning');
  old.inert = true;
  for (const el of [old, ...old.querySelectorAll('[id]')]) el.removeAttribute('id');
  leaf.append(old);
  old.firstElementChild.scrollTop = text.scrollTop;
  const away = getComputedStyle(leaf).direction === 'rtl' ? 90 : -90;
  old.animate(
    { transform: ['perspective(1600px) rotateY(0)', `perspective(1600px) rotateY(${away}deg)`] },
    { duration: 320, easing: 'cubic-bezier(0.3, 0.5, 0.6, 1)', fill: 'forwards' }
  ).finished.finally(() => old.remove());
}

// els: { leaf, text, notes }, where the leaf holds the other two.
export function drawPage(els, page, lang, { turn = false } = {}) {
  const { text, notes } = els;
  if (turn && matchMedia('(prefers-reduced-motion: no-preference)').matches) turnAway(els);
  text.replaceChildren(...page.lines.map(lineElement));
  notes.replaceChildren(...page.notes.map((note, i) => noteElement(note, i + 1, lang)));
  text.scrollTop = 0;
  fitPage(els);
}
