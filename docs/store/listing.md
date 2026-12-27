# Chrome Web Store listing

The texts and pictures for the store page. The store takes the short description from the manifest.

## Short description

Opens on a hadith from Sahih al-Bukhari or Sahih Muslim, or on a dhikr. Plays the Qur'an, and reminds you to make dhikr.

## Description

The popup is one page, as in a small book. Each time you open it you get another page, a hadith or a dhikr.

Hadith
The hadith come from Sahih al-Bukhari and Sahih Muslim, in English, French or Arabic. Under the text is a footnote with the collection and the number, linked to the page on sunnah.com, and the name of the translator. The dataset doesn't name who made the French translation, and the footnote says so.

Dhikr
There are 28 adhkar in Arabic, with a transliteration, the meaning in English or French, and a link to the hadith or the verses each one comes from. A hadith from outside al-Bukhari and Muslim shows how al-Albani graded it, and all of them are sahih or hasan. Some have their virtue under the meaning, quoted from the hadith.

Qur'an
The line at the foot of the page is the player. Press it, pick a surah and a reciter, and press Play. The reciters come from Quran.com, MP3Quran and Al-Quran Cloud, over 400 entries you can search. The recitation keeps playing after you close the popup, and you can resume it after the browser restarts. Autoplay goes on to the next surah, and the sleep timer stops it after 15, 30, 45 or 60 minutes. Some reciters recorded only part of the Qur'an, and the list says how many surahs those have.

Reminders
A dhikr can come up by itself, as a notification or in a small window. It comes every 15 minutes, or at any interval from 30 seconds to one hour, and closes after a minute. Reminders are off until you turn them on.

Languages
English, French and Arabic. In Arabic the whole page is mirrored, and numbers have Arabic digits. The page is dark when your browser is.

Privacy
There are no accounts, ads or tracking, and it can't see the pages you visit. What you pick stays in your browser. The adhkar work without a connection. The hadith, the lists and the recitations come from the services named in docs/PRIVACY.md in the repository. They see your IP address and what is asked for, like any website.

It's open source under the MIT licence: https://github.com/Abdalla-Eldoumani/islam-extension
If something doesn't work, open an issue there or email me.

## New in 2.3.0

The popup has a new look. It's one page now, with a hadith or a dhikr on it, and the source as a footnote. The player is a line at the foot, and the reminders open from the top.

You can turn to the next hadith yourself, and a long one is shown whole. The verses are spelled as in the mushaf. In Arabic, numbers have Arabic digits and the reciters have their Arabic names. Chrome no longer asks for access to any website when you install it, and reminders come every 15 minutes unless you pick another interval.

Fixed: some hadith didn't load, opening brackets in Arabic text were drawn turned around, and 32 Arabic hadith that lost a letter in the dataset are skipped.

## Pictures

| file | shows |
| --- | --- |
| `1-page.png` | a hadith |
| `2-source.png` | a dhikr with its meaning and source |
| `3-quran.png` | the player with a surah playing |
| `4-languages.png` | the page in Arabic, on dark paper |
| `5-reminders.png` | the reminder window |
| `tile-440x280.png` | the small tile |

The five pictures are 1280 by 800 and are taken from the popup itself. `icon.svg` is the drawing of the icon.
