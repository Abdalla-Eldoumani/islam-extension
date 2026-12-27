// UI string table. Keys are stable; values can be reworded freely. Religious
// content lives in shared/dhikr.js and in the fetched hadith, never here.

export const LANG_STORAGE_KEY = 'uiLanguage';

export const I18N = {
  en: {
    appTitle: "Qur'an & Sunnah Companion",
    languageLabel: 'Language',
    quran: "Qur'an",
    hadith: 'Hadith',
    dhikr: 'Dhikr',
    surahLabel: 'Surah',
    searchSura: 'Search by name or number',
    reciterLabel: 'Reciter',
    reciterPlaceholder: 'Search reciters',
    reciterSurahCount: '{count} surahs',
    styleMurattal: 'Murattal',
    styleMujawwad: 'Mujawwad',
    styleMuallim: 'Muallim',
    styleKids: 'Kids repeat',
    clearSurah: 'Clear surah',
    clearReciter: 'Clear reciter',
    chooseSurah: 'Choose a surah and a reciter',
    play: 'Play',
    resume: 'Resume',
    pause: 'Pause',
    autoplay: 'Autoplay',
    on: 'On',
    off: 'Off',
    positionLabel: 'Playback position',
    loading: 'Loading…',
    statusPlaying: 'Playing.',
    statusReciterUnavailable: 'This reciter is not available right now.',
    surahNotAvailable: 'This reciter has no recording of this surah.',
    surahsUnavailable: 'No connection',
    recitersUnavailable: 'No connection',
    stopPlaying: 'Stop playing',
    playingBannerLabel: 'Playing: {surah}, {reciter}',
    sleepTimerLabel: 'Sleep timer',
    sleepTimer15: '15 minutes',
    sleepTimer30: '30 minutes',
    sleepTimer45: '45 minutes',
    sleepTimer60: '60 minutes',
    hadithUnavailable: 'Could not load a hadith. Check your connection.',
    shahada: 'Shahada',
    collectionBukhari: 'Sahih al-Bukhari',
    collectionMuslim: 'Sahih Muslim',
    collectionAbudawud: 'Sunan Abi Dawud',
    collectionTirmidhi: 'Jami` at-Tirmidhi',
    collectionNasai: "Sunan an-Nasa'i",
    collectionIbnmajah: 'Sunan Ibn Majah',
    quranRef: "Qur'an {ref}",
    translationName: 'translation: {name}',
    englishFrom: 'English from sunnah.com',
    frenchFrom: 'French from the hadith-api dataset, translator not named',
    ownWording: 'translated by this project',
    gradeSahih: 'sahih (al-Albani)',
    gradeHasan: 'hasan (al-Albani)',
    gradeHasanSahih: 'hasan sahih (al-Albani)',
    nextHadith: 'Next hadith',
    nextDhikr: 'Next dhikr',
    reminders: 'Reminders',
    remindersHint: 'A dhikr comes up by itself, and closes after a minute.',
    reminderLabel: 'Interval in seconds',
    presetsLabel: 'Common intervals',
    preset30: '30 s',
    preset60: '1 min',
    preset300: '5 min',
    preset900: '15 min',
    reminderStyle: 'Reminder style',
    modeNotification: 'Notification',
    modePopup: 'Small window',
    invalidInterval: 'Enter a number of seconds between 30 and 3600.',
    notificationsBlocked: 'Notifications are blocked for this extension. Allow them in your browser settings.',
    requestTimedOut: 'The extension did not answer in time. Try again in a moment.',
    extensionReloaded: 'The extension was reloaded. Close and reopen this popup.',
    notificationError: 'Something went wrong. Please try again.',
    reminderTitle: 'Dhikr reminder',
    close: 'Close'
  },
  fr: {
    appTitle: 'Compagnon du Coran et de la Sunnah',
    languageLabel: 'Langue',
    quran: 'Coran',
    hadith: 'Hadith',
    dhikr: 'Dhikr',
    surahLabel: 'Sourate',
    searchSura: 'Chercher par nom ou numéro',
    reciterLabel: 'Récitateur',
    reciterPlaceholder: 'Rechercher un récitateur',
    reciterSurahCount: '{count} sourates',
    styleMurattal: 'Murattal',
    styleMujawwad: 'Mujawwad',
    styleMuallim: 'Muallim',
    styleKids: 'répété par des enfants',
    clearSurah: 'Effacer le choix de la sourate',
    clearReciter: 'Effacer le choix du récitateur',
    chooseSurah: 'Choisir une sourate et un récitateur',
    play: 'Lire',
    resume: 'Reprendre',
    pause: 'Pause',
    autoplay: 'Lecture auto',
    on: 'Activé',
    off: 'Désactivé',
    positionLabel: 'Position de lecture',
    loading: 'Chargement…',
    statusPlaying: 'Lecture en cours.',
    statusReciterUnavailable: "Ce récitateur n'est pas disponible pour le moment.",
    surahNotAvailable: "Ce récitateur n'a pas d'enregistrement de cette sourate.",
    surahsUnavailable: 'Pas de connexion',
    recitersUnavailable: 'Pas de connexion',
    stopPlaying: 'Arrêter la lecture',
    playingBannerLabel: 'En lecture : {surah}, {reciter}',
    sleepTimerLabel: 'Minuteur de veille',
    sleepTimer15: '15 minutes',
    sleepTimer30: '30 minutes',
    sleepTimer45: '45 minutes',
    sleepTimer60: '60 minutes',
    hadithUnavailable: 'Impossible de charger un hadith. Vérifiez votre connexion.',
    shahada: 'Chahada',
    collectionBukhari: 'Sahih al-Bukhari',
    collectionMuslim: 'Sahih Muslim',
    collectionAbudawud: 'Sunan Abi Dawud',
    collectionTirmidhi: 'Jami` at-Tirmidhi',
    collectionNasai: "Sunan an-Nasa'i",
    collectionIbnmajah: 'Sunan Ibn Majah',
    quranRef: 'Coran {ref}',
    translationName: 'traduction : {name}',
    englishFrom: 'Texte anglais de sunnah.com',
    frenchFrom: 'français du jeu de données hadith-api, traducteur non nommé',
    ownWording: 'traduit par ce projet',
    gradeSahih: 'sahih (al-Albani)',
    gradeHasan: 'hasan (al-Albani)',
    gradeHasanSahih: 'hasan sahih (al-Albani)',
    nextHadith: 'Hadith suivant',
    nextDhikr: 'Dhikr suivant',
    reminders: 'Rappels',
    remindersHint: 'Un dhikr apparaît de lui-même et se ferme après une minute.',
    reminderLabel: 'Intervalle en secondes',
    presetsLabel: 'Intervalles courants',
    preset30: '30 s',
    preset60: '1 min',
    preset300: '5 min',
    preset900: '15 min',
    reminderStyle: 'Style de rappel',
    modeNotification: 'Notification',
    modePopup: 'Petite fenêtre',
    invalidInterval: 'Entrez un nombre de secondes entre 30 et 3600.',
    notificationsBlocked: 'Les notifications sont bloquées pour cette extension. Autorisez-les dans les paramètres du navigateur.',
    requestTimedOut: "L'extension n'a pas répondu à temps. Réessayez dans un instant.",
    extensionReloaded: "L'extension a été rechargée. Fermez puis rouvrez cette fenêtre.",
    notificationError: "Une erreur s'est produite. Veuillez réessayer.",
    reminderTitle: 'Rappel de dhikr',
    close: 'Fermer'
  },
  ar: {
    appTitle: 'رفيق القرآن والسنة',
    languageLabel: 'اللغة',
    quran: 'القرآن',
    hadith: 'حديث',
    dhikr: 'ذِكر',
    surahLabel: 'السورة',
    searchSura: 'ابحث بالاسم أو الرقم',
    reciterLabel: 'القارئ',
    reciterPlaceholder: 'ابحث عن قارئ',
    reciterSurahCount: 'عدد السور: {count}',
    styleMurattal: 'مرتل',
    styleMujawwad: 'مجوّد',
    styleMuallim: 'معلّم',
    styleKids: 'مع ترديد الأطفال',
    clearSurah: 'إلغاء اختيار السورة',
    clearReciter: 'إلغاء اختيار القارئ',
    chooseSurah: 'اختر سورة وقارئًا',
    play: 'تشغيل',
    resume: 'استئناف',
    pause: 'إيقاف مؤقت',
    autoplay: 'التشغيل التلقائي',
    on: 'مفعّل',
    off: 'متوقف',
    positionLabel: 'موضع التشغيل',
    loading: 'جارٍ التحميل…',
    statusPlaying: 'جارٍ التشغيل.',
    statusReciterUnavailable: 'هذا القارئ غير متاح حالياً.',
    surahNotAvailable: 'لا يوجد تسجيل لهذه السورة بصوت هذا القارئ.',
    surahsUnavailable: 'لا يوجد اتصال',
    recitersUnavailable: 'لا يوجد اتصال',
    stopPlaying: 'إيقاف التشغيل',
    playingBannerLabel: 'قيد التشغيل: {surah}، {reciter}',
    sleepTimerLabel: 'مؤقت النوم',
    sleepTimer15: '١٥ دقيقة',
    sleepTimer30: '٣٠ دقيقة',
    sleepTimer45: '٤٥ دقيقة',
    sleepTimer60: '٦٠ دقيقة',
    hadithUnavailable: 'تعذر تحميل حديث. تحقق من اتصالك.',
    shahada: 'الشهادة',
    collectionBukhari: 'صحيح البخاري',
    collectionMuslim: 'صحيح مسلم',
    collectionAbudawud: 'سنن أبي داود',
    collectionTirmidhi: 'جامع الترمذي',
    collectionNasai: 'سنن النسائي',
    collectionIbnmajah: 'سنن ابن ماجه',
    quranRef: 'القرآن {ref}',
    translationName: 'الترجمة: {name}',
    englishFrom: 'الإنجليزية من sunnah.com',
    frenchFrom: 'الفرنسية من بيانات hadith-api من غير اسم المترجم',
    ownWording: 'ترجمة هذا المشروع',
    gradeSahih: 'صححه الألباني',
    gradeHasan: 'حسّنه الألباني',
    gradeHasanSahih: 'قال الألباني: حسن صحيح',
    nextHadith: 'الحديث التالي',
    nextDhikr: 'الذكر التالي',
    reminders: 'التذكير',
    remindersHint: 'يظهر ذكر من تلقاء نفسه، ثم يُغلق بعد دقيقة.',
    reminderLabel: 'الفاصل بالثواني',
    presetsLabel: 'فواصل شائعة',
    preset30: '٣٠ ث',
    preset60: '١ د',
    preset300: '٥ د',
    preset900: '١٥ د',
    reminderStyle: 'نوع التذكير',
    modeNotification: 'إشعار',
    modePopup: 'نافذة صغيرة',
    invalidInterval: 'أدخل عددًا من الثواني بين ٣٠ و٣٦٠٠.',
    notificationsBlocked: 'الإشعارات محظورة لهذه الإضافة. اسمح بها من إعدادات المتصفح.',
    requestTimedOut: 'لم تستجب الإضافة في الوقت المحدد. حاول مرة أخرى بعد قليل.',
    extensionReloaded: 'أُعيد تحميل الإضافة. أغلق هذه النافذة ثم افتحها مجدداً.',
    notificationError: 'حدث خطأ. يرجى المحاولة مرة أخرى.',
    reminderTitle: 'تذكير بالذكر',
    close: 'إغلاق'
  }
};

let currentLang = 'en';

export function setCurrentLang(lang) {
  if (I18N[lang]) currentLang = lang;
}

export function getCurrentLang() {
  return currentLang;
}

// The saved choice wins; otherwise the browser's UI language if supported.
export function resolveLang(saved, browserLanguage) {
  if (I18N[saved]) return saved;
  const prefix = String(browserLanguage || '').split('-')[0];
  return I18N[prefix] ? prefix : 'en';
}

export function translate(lang, key, vars) {
  let s = (I18N[lang] && I18N[lang][key]) || I18N.en[key] || key;
  if (vars) {
    // A function replacement keeps "$" in names from APIs literal.
    for (const [name, value] of Object.entries(vars)) s = s.replaceAll(`{${name}}`, () => String(value));
  }
  return s;
}

export function t(key, vars) {
  return translate(currentLang, key, vars);
}

// Arabic is set with its own digits. Addresses and stored values keep the
// ordinary ones.
export function digits(lang, value) {
  const text = String(value);
  return lang === 'ar' ? text.replace(/\d/g, (d) => String.fromCharCode(0x660 + Number(d))) : text;
}

export function quote(text, lang) {
  if (lang === 'ar') return `«${text}»`;
  return lang === 'fr' ? `«\u00a0${text}\u00a0»` : `“${text}”`;
}

export function plainDigits(text) {
  return text.replace(/[\u0660-\u0669]/g, (d) => String(d.charCodeAt(0) - 0x660));
}
