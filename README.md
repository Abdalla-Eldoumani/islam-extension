# Qur'an & Sunnah Companion

A browser extension that opens on a hadith from Sahih al-Bukhari or Sahih Muslim, or on a dhikr. It also plays the Qur'an and reminds you to make dhikr.

<img src="docs/popup.png" width="620" alt="The popup in English with a hadith while Surah Al-Mulk plays, and in Arabic with a dhikr">

It's on the [Chrome Web Store](https://chromewebstore.google.com/detail/quran-sunnah-companion/okkohadnmodfaienacdlfaledjblcbka). There is a Firefox build in this repo too, which you load by hand.

## What it does

The popup is one page, as in a small book. Each time you open it you get another page, a hadith or a dhikr, with its source as a footnote. You can also turn the page yourself.

The hadith is in the language of the popup, English, French or Arabic, with its collection and number linked to its page on sunnah.com. The text comes from the [fawazahmed0/hadith-api](https://github.com/fawazahmed0/hadith-api) dataset at one pinned commit, so it can't change under the extension. The English is Muhsin Khan's for al-Bukhari and Abdul Hamid Siddiqui's for Muslim. The dataset doesn't name who made the French, and the popup says so. When no hadith can be loaded, the popup shows the shahada from Sahih al-Bukhari 831, labelled as the shahada.

There are 28 adhkar in Arabic, each with a transliteration, its meaning in English or French, and a link to the hadith or the verses it comes from. The Qur'anic ones use the exact verse text from the Quran.com API, with the Saheeh International translation in English and Muhammad Hamidullah's in French. The others copy the Arabic of the hadith they name. Their English is the wording on sunnah.com and their French the wording of the hadith-api dataset. Where neither has it, the line is my own, and the popup says "translated by this project".

A hadith from outside al-Bukhari and Muslim shows how al-Albani graded it, and all of them are sahih or hasan. Some have their virtue under the meaning, quoted from the hadith. When the hadith says at what moment the dhikr is said, like "Between the two prostrations", that stands above it.

The line at the foot of the page is the player. Press it, pick a surah and a reciter, and press Play. The recitation keeps going after you close the popup, it can move on to the next surah by itself, and it stops on a sleep timer if you set one. The reciters come from three public lists, Quran.com, MP3Quran and Al-Quran Cloud, merged into one that you can search. There were 426 on 27 December 2026. Some of them recorded only part of the Qur'an, and the list says how many surahs those have.

You can have a dhikr come up on its own, as a notification or in a small window. It comes every 15 minutes unless you pick another interval, and closes after a minute.

## What it can see

It never touches the pages you visit. The version in this repo asks Chrome for one thing when you install it, permission to show notifications. There are no accounts, ads or tracking, and what you pick stays in your browser. [docs/PRIVACY.md](docs/PRIVACY.md) lists every host it talks to and what each one receives.

## Load it from this repo

In Chrome, Edge or another Chromium browser, version 121 or later:

1. Clone the repo, or download and extract the [ZIP](https://github.com/Abdalla-Eldoumani/islam-extension/archive/refs/heads/main.zip).
2. Open `chrome://extensions` and turn on **Developer mode**.
3. Click **Load unpacked** and select the `chrome/` folder.

In Firefox 140 or later, open `about:debugging`, choose **This Firefox**, click **Load Temporary Add-on** and select `firefox/manifest.json`. Firefox forgets it when it closes, because release versions keep only add-ons signed by Mozilla. [docs/INSTALLATION.md](docs/INSTALLATION.md) has the other ways, and what to try when something doesn't load.

## How it is built

It's plain JavaScript and CSS with no build step and nothing to install at run time. The popup and the modules live in `shared/`, and `npm run sync` copies them into `chrome/shared/` and `firefox/shared/`.

The two browsers differ in who holds the audio. Chrome stops an extension's background worker when it is idle, so an offscreen document plays the surah. Firefox keeps a background page open, and that page plays it.

Every audio address is checked against a short list of hosts twice, once in the popup and again in the player. [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) has the rest.

```bash
git clone https://github.com/Abdalla-Eldoumani/islam-extension.git
cd islam-extension
npm ci
npm test
```

[docs/CONTRIBUTING.md](docs/CONTRIBUTING.md) covers adding a reciter list or a language. One rule there comes before the others. The Qur'an text, the hadith and their translations are never edited in a pull request.

## License

The code is under the [MIT](LICENSE) licence. The fonts (Amiri, Amiri Quran and a cut of Gentium Book Plus) are under the SIL Open Font License 1.1, and the licence texts are in `assets/fonts/` in each build. What changed in each version is in [CHANGELOG.md](CHANGELOG.md).

All praise is due to Allah (SWT). Thanks to Quran.com, MP3Quran, Al-Quran Cloud and the Islamic Network, to the maintainers of the hadith-api dataset and sunnah.com, and to the reciters whose recitations make this possible.

May Allah (SWT) accept this effort and make it beneficial. Ameen.
