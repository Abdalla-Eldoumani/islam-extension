# Changelog

## 2.3.0 (27 December 2026)

- The popup is one page of a small book now, with a hadith or a dhikr on it, and it turns to another page each time you open it. Where the text comes from is a footnote under it, with who graded it and whose translation it is. A long hadith is shown whole and scrolls, so "See full hadith" is gone.
- The player is a line at the foot of the page. Press it to choose the surah and the reciter, and to set autoplay or the sleep timer. While a surah plays, the line has its name in Arabic, the time and a pause button.
- "Next hadith" gives you another hadith without closing the popup.
- The reminders open from the top of the page. The small reminder window looks like the page, and the notification has its lines in the same order.
- The lists of surahs and reciters open whole, at the one you chose. Before, you saw only that one until you cleared it.
- In Arabic, numbers have Arabic digits, and the reciters have their Arabic names, as Quran.com, MP3Quran and Al-Quran Cloud write them. You can type an interval in Arabic digits too.
- The verses are spelled as in the mushaf. They're Quran.com's Uthmani text now, copied word for word, where the old ones had the modern spelling. They're set in Amiri Quran with the sukoon a mushaf has, a pause sign stands over its word, and no line ends on the word for "no".
- English and French are set in a cut of Gentium Book Plus. The fonts take 200 KB instead of 315.
- The icon is a small book.
- Chrome no longer asks for access to any website when you install the extension. The one list that needed it, which Al-Quran Cloud editions exist as whole surahs, now ships with the extension in `shared/editions.json`. The Firefox build dropped its host permissions too.
- Reminders come every 15 minutes unless you choose otherwise. The old default was every minute, and since a reminder stays for a minute there was always one on the screen. An interval you already saved is kept.
- On Chrome, the small reminder window no longer takes the keyboard while you type.
- Hadith are saved one by one, so closing the popup early keeps the ones already fetched.
- Hadith come from GitHub first, and from jsDelivr when GitHub doesn't answer. It's the same dataset at the same commit. The dataset is over jsDelivr's size limit, so jsDelivr refuses part of the files.
- 32 of the Arabic hadith have a broken character in the dataset where a letter was lost. The popup skips them.
- In a notification, the English and French lines read from left to right. The Arabic above them used to turn them round, with the full stop on the left.
- Brackets, quotation marks and full stops in Arabic text come from Amiri like the letters. The opening round bracket used to be drawn turned around.
- The surah numbers are readable. 112 looked like II2.
- Offline, the two pickers say "No connection". The old message was cut off.
- Dhikr. The Arabic of each dhikr is now copied from the hadith it names, and the English is the wording on sunnah.com, or marked as this project's own. In French the meanings and the virtues are in French, and the Qur'anic adhkar use Muhammad Hamidullah's translation.
- Dhikr. Four were cut short and are complete now: the salawat, the qunut of the witr, 27:19, and 71:28 up to the believing men and women. The source line gives al-Albani's grading for every hadith from outside al-Bukhari and Muslim, and six adhkar say when they are said, like between the two prostrations.
- Dhikr. Allahu akbar now comes from Sahih Muslim 2137a. Its old source, Tirmidhi 3519, is graded da'if by al-Albani.
- When no hadith loads, the popup shows the whole shahada, from Sahih al-Bukhari 831. It used to stop after the first half.
- The hadith names its translator, and says so where the French edition doesn't name one.
- In French and Arabic, the labels of the two clear buttons say that they clear your choice.

## 2.2.1

- Hadith. The narrator line ("Narrated Abu Huraira:") now sits on its own line above the text. The dataset runs the two together; the stored text is unchanged and only the display splits it.
- Dhikr. Wording checked against the sunnah.com page each entry names. The paired tasbih now follows Bukhari 6406 and quotes its reward sentence, in English and Arabic. The salawat quotes its reward from Muslim 408, and the Sayyid al-Istighfar (Bukhari 6306) is the full supplication in the hadith's Arabic with sunnah.com's English, credited in its source line. The reward line under Allahu Akbar is removed: its hadith (Tirmidhi 3519) is graded hasan on sunnah.com and da'if by al-Albani, and the line was a paraphrase. Subhan Allah and al-Hamdu Lillah now quotes Muslim 223.
- Firefox. The minimum version is 140 (142 on Android), the first release that reads the data-collection declaration in the manifest.
- Design. A slate and sage palette in the light and dark schemes, 16 px body text, the selected surah's name set large above the player, and a solid play control. Long adhkar step down in size so the whole text fits. The icon is the same ring at every size, in the new colours; the 16 px icon used to be a crescent. In Arabic, the elapsed time now sits at the start of the progress bar, on the right.

## 2.2.0

- Audio. Al-Quran Cloud reciters now play whole surahs from the Islamic Network CDN; editions the CDN does not hold as whole surahs are no longer listed. Quran.com reciters come from its chapter-reciter list, so the reciter you pick is the one you hear. The first-ayah fallback is gone. MP3Quran reciters with partial recordings show how many surahs they have, and autoplay skips the missing ones. The 128 kbps label, which no provider supplied, is removed.
- Hadith. Hadith now come only from Sahih al-Bukhari and Sahih Muslim, with the collection and number linked to sunnah.com, in English, French and Arabic. The three unsourced French fallback hadith are removed; when nothing loads, the shahada is shown and labelled as such.
- Dhikr. Every dhikr names its source with a link. Reward lines are kept only where the hadith is graded sahih or hasan, and several now quote the source instead of paraphrasing it. Qur'anic adhkar use the exact verse text and Saheeh International. Five adhkar without a confirmed source in the wording shown were removed, and 71:28 and 17:24 are now two separate entries.
- Reminders. The interval and style are kept in storage, every interval runs on browser alarms, and a reminder closes after a minute. The test notification at startup is gone. Notifications and the reminder window follow the interface language.
- Firefox. Autoplay continues with the popup closed. In both builds a paused surah can be resumed after the browser restarts.
- Design. One ruled page replaces the stacked cards. Arabic mirrors the layout without special cases, Latin text uses Plus Jakarta Sans, and Arabic is never set in italics. Controls have labels and 44 px targets, focus rings meet contrast, and status messages are announced to screen readers.
- Removed: the two clear buttons under the sleep timer (the clear buttons inside the pickers remain) and the Continue button (Resume shows the saved time instead).
- Both builds share one popup, the font licences ship with the fonts, and CI runs the sync check, the tests and both lints on Node 22.

## 2.1.2

- The main button follows what you picked. Change the surah or the reciter while something plays and it says Play. Go back to the first choice and it says Pause again.
- When something plays that isn't what the pickers show, a line above the controls names it and offers to stop it.
- Two clear buttons under the sleep timer, one for the surah and one for the reciter.
- Status messages and the stop button are translated into French and Arabic.
- The player refuses any audio address that is not on the list of allowed hosts. The popup already did.
- If starting a surah fails, the player goes back to what it had before.

## 2.1.1

- Play, Pause and Resume show up every time the popup opens, for as long as the player holds a surah.
- Typing in the surah and reciter lists ignores case, accents and Arabic diacritics.
- A clear button inside the surah picker.
- The closing bracket no longer jumps to the wrong side in lines that mix Arabic and Latin text.
- When a surah ends and autoplay is off, the time and the progress bar stay.

## 2.1.0

- Pause, close the popup and open it later: the button says Resume and shows the saved time. Firefox also keeps the position when the browser restarts.
- Al-Quran Cloud joins the reciter lists.
- The surah list can be searched by name, by number or in Arabic.
- A sleep timer of 15, 30, 45 or 60 minutes.

## 2.0.0

- Both browsers share the same code in `shared/`, with fonts that ship with the extension.
- Hadith come from one pinned commit of the dataset.
