# Architecture

The extension is a popup of 397 by 559 px, the size of a page in a pocket book, plus a background context that keeps audio and reminders running when the popup is closed. The page has a hadith or a dhikr on it, the player is a line at its foot, and the reminders open from its head. Plain JavaScript and CSS, no build step, no bundler. Both browser builds load the same popup and modules from `shared/`.

## Repository layout

```
shared/                  source for everything both builds use
  popup/
    index.html           the popup
    popup.js             popup logic: pages, pickers, playback controls, reminders
    page.js              what stands on a page, and how it is drawn (popup and reminder window)
    turn.js              which page comes next, and what the play button does
    reminder.html/.js    the small reminder window
    styles.css           the page: fonts, colours, text, footnotes, controls
    player.css           the player's line and the two sheets
    reminder.css         reminder window additions
  audio-player.js        drives an <audio> element: play, pause, resume, seek, state
  audio-urls.js          surah audio URL for a catalogue entry, media host allowlist
  browser.js             picks the browser or chrome namespace
  combobox.js/.css       the searchable surah and reciter pickers
  dhikr.js               the adhkar with their sources, and the shahada
  hadith.js              random hadith from the pinned dataset, with a cache
  i18n.js                UI strings for en, fr and ar
  playback.js            stored audio state, autoplay, sleep timer
  reciter-catalogue.js   the merged reciter list from three providers
  reminders.js           reminder settings, alarms, notification or window
  sources.js             label and link for a cited hadith or verse

scripts/
  sync.mjs               copies shared/ into chrome/shared/ and firefox/shared/
  check-sync.mjs         fails when either copy differs from shared/
  update-editions.mjs    writes shared/editions.json from the CDN's directory
  lint-chrome.mjs        web-ext lint for the Chrome build
  cut-fonts.py           cuts the fonts out of the released ones

chrome/                  Manifest V3 build
  background/background.js   service worker (ES module)
  offscreen/                 offscreen document holding the <audio> element
  assets/                    icons, fonts and font licences
  shared/                    copy of shared/

firefox/                 Manifest V2 build
  background/background.html + background.js   persistent background page
  assets/                    icons, fonts and font licences
  shared/                    copy of shared/
```

Both manifests point the toolbar popup at `shared/popup/index.html`.

## Why two builds

Chrome stops a Manifest V3 service worker after about 30 seconds without events, so the worker cannot hold an audio element. Chrome's answer is the offscreen document. Firefox has no offscreen document, but a Manifest V2 background page can stay loaded (`persistent: true`) and hold the audio element itself.

- **Chrome**: the service worker receives the popup's messages and forwards audio commands to the offscreen document, creating it on demand.
- **Firefox**: the background page owns `new Audio()` and handles everything in one place.

Both use `shared/audio-player.js` for the player, `shared/playback.js` for stored state, autoplay and the sleep timer, and `shared/reminders.js` for reminders.

## Message contract

The popup talks to the background with `runtime.sendMessage`. Every reply has the shape `{ success, ... }`, or `{ success: false, error }`.

| action | payload | reply |
| --- | --- | --- |
| `playAudio` | `{ audioUrl, suraId, reciterKey }` | `{ state }` |
| `pauseAudio` | none; also cancels the sleep timer | `{ state }` |
| `resumeAudio` | none | `{ state }` |
| `seekAudio` | `{ time }` in seconds | `{ state }` |
| `getAudioState` | none | `{ state }`, or the stored state when no player is running |
| `updateReminders` | `{ settings: { notificationsEnabled, interval, mode } }` | `{ settings }` |
| `setSleepTimer` | `{ minutes }`: 15, 30, 45 or 60; anything else turns it off | none |

`state` is `{ audioUrl, suraId, reciterKey, isPlaying, currentTime, duration, live }`. `live` is true when an audio element holds the track right now.

On Chrome the worker forwards audio commands with `target: 'offscreen'`, and the offscreen document answers only messages with that target. The offscreen document reports back with `{ target: 'background', action: 'audioState' | 'audioEnded', state }`; the worker accepts those only from the offscreen document's URL. An offscreen document can use only the runtime API, so the worker writes what it reports to storage.

## Audio

`shared/audio-urls.js` builds the file URL from a catalogue entry:

- **Quran.com** (`qc:<id>`): asks `api.quran.com/api/v4/chapter_recitations/<id>/<surah>` for the file. The ids come from Quran.com's chapter-reciter list, which is the list that endpoint accepts.
- **MP3Quran** (`mp3:<id>`): the reciter's server plus a three-digit file name, for example `.../114.mp3`.
- **Al-Quran Cloud** (`islamic:<edition>`): `cdn.islamic.network/quran/audio-surah/<bitrate>/<edition>/<surah>.mp3`.

Every URL must be https on `download.quranicaudio.com`, `cdn.islamic.network` or a `*.mp3quran.net` host before it reaches an audio element. The popup checks it, and the player checks it again.

The player waits up to 15 seconds for the file's metadata, then plays and reports its state. It reports again on pause, when the track ends, and every 10 seconds while playing. The popup polls `getAudioState` once a second while audio plays.

When a track ends with Autoplay on, the background resolves the next surah the same reciter recorded (wrapping from 114 to 1), plays it, and saves it as the selected surah.

## Resume

The background stores every reported state under `audioState`. When no audio element holds a track (Chrome closed the offscreen document, or the browser restarted), `getAudioState` returns that stored state with `isPlaying: false`, and `resumeAudio` starts the stored file again from its saved position.

On open, the popup restores the saved surah and reciter. If audio is live in the background, the popup adopts its surah and reciter instead.

What the button in the player's line does is decided by `mainAction` in `shared/popup/turn.js`. While the player is closed, the line is about what you hear, so the button pauses whatever plays, and resumes it with the saved time beside it. While the player is open, the button follows the pickers, so another surah can be started while one plays, and a line names the one that plays and offers to stop it. With nothing chosen, the button opens the pickers.

## Reminders

`shared/reminders.js` keeps everything in storage and alarms, so it survives Chrome stopping the service worker.

- `updateReminders` validates the settings (30 to 3600 seconds, mode `notification` or `popup`), stores them under `dhikrSettings`, and creates the `dhikr-reminder` alarm with the interval as its period. A change of mode alone keeps the running alarm, because the mode is read when the alarm fires.
- When `dhikr-reminder` fires, the background shows a random dhikr as a notification or as a small window (`shared/popup/reminder.html?dhikr=<index>`), records what it showed under `shownReminder`, and sets the one-minute `dhikr-dismiss` alarm. The next reminder replaces the previous one; `dhikr-dismiss` closes it if nothing replaces it. The window opens with `focused: false`, so on Chrome what you are typing keeps going where it was. Firefox still gives the window the focus.
- On browser start and on install or update, the background clears any reminder left from the last session and recreates the alarm if reminders are on.

Notification and window text use the language chosen in the popup. Chrome's alarms fire at most every 30 seconds from Chrome 120; Firefox documents no minimum.

## Storage

Everything is in `storage.local`.

| key | shape | written by |
| --- | --- | --- |
| `uiLanguage` | `'en' \| 'fr' \| 'ar'` | popup |
| `lastPage` | `{ kind: 'hadith' \| 'dhikr', dhikr }`, where `dhikr` is the place in the adhkar | popup |
| `userSelections` | `{ suraId, reciterKey, autoplayEnabled, timestamp }` | popup; autoplay updates `suraId` |
| `audioState` | `{ audioUrl, suraId, reciterKey, currentTime, duration, isPlaying, timestamp }` | background |
| `sleepTimer` | `{ minutes }`, 0 when off | background |
| `dhikrSettings` | `{ notificationsEnabled, interval, mode }` | background |
| `shownReminder` | `{ notificationId }` or `{ windowId }` | background |
| `reciterCatalog` | `{ reciters, arabic, timestamp }`, reused for 6 hours, never stored empty; `arabic` says that the Arabic names were asked for | popup and background |
| `hadithCacheEn`, `hadithCacheFr`, `hadithCacheAr` | up to 30 `{ text, collection, number }` | popup |

Installing or updating removes keys earlier versions used: `currentDhikr`, `reciterCache` and `reciterCoverage`, and the `reciter-coverage-probe` alarm.

## Reciter catalogue

`shared/reciter-catalogue.js` fetches three lists in parallel and keeps whatever succeeds:

- **Quran.com** (`api.quran.com/api/qdc/audio/reciters`): the chapter reciters.
- **MP3Quran** (`www.mp3quran.net/api/_english.json`): reciters on https servers. The `suras` field says which surahs each one recorded; complete reciters store `surahs: null`.
- **Al-Quran Cloud** (`api.alquran.cloud/v1/edition/format/audio`), filtered by the bundled `shared/editions.json`, which names the editions the Islamic Network CDN holds as 114 whole-surah files and the highest bitrate of each. `node scripts/update-editions.mjs` writes that file from the CDN's directory listing. An edition the CDN adds later shows up after the next run.

Entries with the same name and style are merged; the merged ids stay in `altIds` so an older saved selection still resolves.

When the popup is in Arabic, it also reads the Arabic versions of the Quran.com and MP3Quran lists and joins the names by id. Al-Quran Cloud's one list has both. A reciter without an Arabic name keeps the Latin one.

## Hadith

`shared/hadith.js` picks Sahih al-Bukhari or Sahih Muslim at random, then a random entry number, and fetches it from the fawazahmed0/hadith-api dataset at a pinned commit, in the edition for the popup's language (`eng-`, `fra-` or `ara-`). It asks GitHub first, and jsDelivr when GitHub refuses, fails or takes more than five seconds. The dataset is over jsDelivr's size limit, so jsDelivr answers 403 for part of the files. It keeps the hadith only when the text passes the safety check and its number maps to one sunnah.com page:

- Bukhari: the dataset's number is sunnah.com's number.
- Muslim: sunnah.com numbers by the dataset's `arabicnumber`. `408` stays `408`, `2708.01` becomes `2708a`; other decimals and entries without an `arabicnumber` are skipped.

`shared/hadith.js` also names who translated the English editions, and the popup shows it next to the source.

Up to eight entries are tried per hadith. The popup shows the next cached hadith and refills the cache in the background, saving each one as it arrives, because closing the popup stops the refill.

## The page

`shared/popup/page.js` describes a page first, as a list of lines and a list of footnotes, and then draws it. The popup and the reminder window use the same functions.

- **Which page.** Opening the popup turns the page: a dhikr, then a hadith, by turns. The adhkar go in order and start again. When no hadith is cached, the popup opens on a dhikr, so it never opens on a wait.
- **Size.** The text is set at the first of six sizes that fits the page, from `styles.css`. What is too long for the smallest scrolls, and comes to rest with whole lines at the top and the bottom. The rule above the footnotes runs the full width while there is more text below.
- **Line breaks.** `splitArabic` and `splitLatin` in `shared/hadith.js` cut a text into parts that may not be broken: a quotation mark with its word, the Arabic word for "no" with the word it denies, a pause sign with the word before it, a French sign with the word it follows. The parts join to the same text, and only the drawing knows about them.
- **Colours.** The text, the rules and the icons are black. Red is for the marks: the footnote numbers, how far a recitation has come, and what is switched on. In a dark scheme the same two are lighter, on dark paper.

## Fonts

| file | font | used for |
| --- | --- | --- |
| `amiri-quran-400.woff2` | Amiri Quran 1.002 | verses |
| `amiri-400.woff2` | Amiri 1.002 | other Arabic |
| `companion-serif-400.woff2`, `companion-serif-400-italic.woff2` | Gentium Book Plus 6.101 | English and French |

`scripts/cut-fonts.py` makes these files from the released fonts and writes them into both builds.

- Amiri and Gentium Book Plus are cut to the characters the popup and the hadith dataset use. `tests/fonts.test.mjs` fails when a text has a character that its font lacks. The browser would take it from another font, and in Arabic a bracket from another font can come out turned around.
- The licence of Gentium keeps its name for the whole font, so the cut is called Companion Serif.
- Amiri Quran is whole, with one change. It draws the sukoon U+0652 as a small circle, and in a mushaf that circle marks a letter that isn't read. In the file here U+0652 has the glyph of U+06E1, the sukoon of the mushaf. The stored verses are not changed.

## Sync mechanism

`scripts/sync.mjs` copies every file under `shared/` (except Markdown files and `.DS_Store`) into `chrome/shared/` and `firefox/shared/`, wiping each destination first so deleted files do not linger. `scripts/check-sync.mjs` compares SHA-256 hashes and exits non-zero on any difference. The pre-commit hook in `.githooks/` and the CI workflow both run it.

Copies rather than symlinks: symlinks break on Windows without developer mode and do not survive packaging.

## What is not here

- No build step, transpiler, bundler or framework. ES modules load by relative path.
- No analytics, telemetry or remote code. See `PRIVACY.md`.
- No rate limiting on the hadith and surah-list requests. Reopening the popup quickly repeats them; hadith requests use `cache: 'force-cache'`.
