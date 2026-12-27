// Display label and link for a cited source: a sunnah.com hadith
// ({ collection, number }) or Qur'an verses ({ quran: '20:25-26' }).

import { digits, translate } from './i18n.js';

const COLLECTION_KEYS = {
  bukhari: 'collectionBukhari',
  muslim: 'collectionMuslim',
  abudawud: 'collectionAbudawud',
  tirmidhi: 'collectionTirmidhi',
  nasai: 'collectionNasai',
  ibnmajah: 'collectionIbnmajah'
};

const GRADE_KEYS = { sahih: 'gradeSahih', hasan: 'gradeHasan', 'hasan sahih': 'gradeHasanSahih' };

export function sourceLabel(source, lang) {
  if (source.quran) return translate(lang, 'quranRef', { ref: digits(lang, source.quran) });
  // The letter in 2137a is sunnah.com's own. Arabic gives the number of the book.
  const number = lang === 'ar' ? digits(lang, parseInt(source.number, 10)) : source.number;
  return `${translate(lang, COLLECTION_KEYS[source.collection])} ${number}`;
}

// Who graded the hadith and how. Empty for al-Bukhari, Muslim and the Qur'an.
export function gradeLabel(source, lang) {
  return source.grade ? translate(lang, GRADE_KEYS[source.grade]) : '';
}

export function sourceUrl(source) {
  if (source.quran) return `https://quran.com/${source.quran.replace(':', '/')}`;
  return `https://sunnah.com/${source.collection}:${source.number}`;
}
