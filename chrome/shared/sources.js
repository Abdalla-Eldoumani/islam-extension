// Display label and link for a cited source: a sunnah.com hadith
// ({ collection, number }) or Qur'an verses ({ quran: '20:25-26' }).

import { translate } from './i18n.js';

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
  if (source.quran) return translate(lang, 'quranRef', { ref: source.quran });
  return `${translate(lang, COLLECTION_KEYS[source.collection])} ${source.number}`;
}

// Who graded the hadith and how. Empty for al-Bukhari, Muslim and the Qur'an.
export function gradeLabel(source, lang) {
  return source.grade ? translate(lang, GRADE_KEYS[source.grade]) : '';
}

export function sourceUrl(source) {
  if (source.quran) return `https://quran.com/${source.quran.replace(':', '/')}`;
  return `https://sunnah.com/${source.collection}:${source.number}`;
}
