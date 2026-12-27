// The small reminder window opened by shared/reminders.js. The dhikr comes
// from the ?dhikr= index in the URL; the language is the popup's.

import { browser } from '../browser.js';
import { dhikrCollection } from '../dhikr.js';
import { LANG_STORAGE_KEY, resolveLang, translate } from '../i18n.js';
import { dhikrPage, drawPage, fitPage, fontsReady, settle } from './page.js';

const $ = (id) => document.getElementById(id);

async function show() {
  const { [LANG_STORAGE_KEY]: saved } = await browser.storage.local.get(LANG_STORAGE_KEY);
  const lang = resolveLang(saved, browser.i18n?.getUILanguage?.() || navigator.language);
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  document.title = translate(lang, 'reminderTitle');
  $('page-title').textContent = document.title;
  $('close-button').textContent = translate(lang, 'close');

  const index = Number(new URLSearchParams(location.search).get('dhikr'));
  const dhikr = Number.isInteger(index) ? dhikrCollection[index] : undefined;
  if (dhikr) {
    const leaf = { leaf: $('leaf'), text: $('text'), notes: $('notes') };
    await fontsReady();
    drawPage(leaf, dhikrPage(dhikr, lang), lang);
    window.addEventListener('resize', () => fitPage(leaf));
    leaf.text.addEventListener('scrollend', () => settle(leaf));
  }
  document.body.dataset.ready = '';
}

$('close-button').addEventListener('click', () => window.close());
show();
