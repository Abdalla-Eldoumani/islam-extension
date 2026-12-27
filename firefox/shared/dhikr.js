// Adhkar shown in the popup and in reminders. Religious content: do not
// paraphrase, retranslate or retype any of it.
//
// Qur'an entries are copied byte for byte from api.quran.com: the Uthmani text,
// the Saheeh International English and Muhammad Hamidullah's French. A hadith
// entry carries the Arabic of the hadith it names, copied exactly from the
// hadith-api dataset, which has sunnah.com's text. englishFromSunnah marks an
// English line in the words of that sunnah.com page, and frenchFromDataset a
// French line in the words of the dataset's French edition. A line without its
// flag is this project's own wording, and the popup says so. source.grade is
// al-Albani's grading, given for every hadith from outside al-Bukhari and Muslim.
//
// when says at what moment the hadith has the dhikr said. A virtue is quoted
// from its hadith, with … for words left out. frenchIsOurs marks a French
// virtue in the project's own words, and virtue.source names the hadith when
// it's not the one the dhikr comes from.

export const dhikrCollection = [
  {
    arabic: 'سُبْحَانَ اللَّهِ',
    transliteration: 'Subhan Allah',
    english: 'Glory be to Allah',
    french: 'Gloire à Allah',
    englishFromSunnah: true,
    frenchFromDataset: true,
    source: { collection: 'muslim', number: '223' },
    virtue: {
      en: 'Subhan Allah (Glory be to Allah) and al-Hamdu Lillah fill up what is between the heavens and the earth',
      fr: '“Subhan Allah” (Gloire à Allah) et “Al-Hamdu Lillah” remplissent ce qu’il y a entre les cieux et la terre',
      ar: 'سُبْحَانَ اللَّهِ وَالْحَمْدُ لِلَّهِ تَمْلآنِ - أَوْ تَمْلأُ - مَا بَيْنَ السَّمَوَاتِ وَالأَرْضِ'
    }
  },
  {
    arabic: 'الْحَمْدُ لِلَّهِ',
    transliteration: 'Al-hamdu lillah',
    english: 'All praise and gratitude is for Allah alone',
    french: 'La louange et la reconnaissance reviennent à Allah seul',
    englishFromSunnah: true,
    frenchFromDataset: true,
    source: { collection: 'muslim', number: '223' },
    virtue: {
      en: 'al-Hamdu Lillah (all praise and gratitude is for Allah alone) fills the scale',
      fr: '“Al-Hamdu Lillah” (la louange et la reconnaissance reviennent à Allah seul) remplit la balance',
      ar: 'الْحَمْدُ لِلَّهِ تَمْلأُ الْمِيزَانَ'
    }
  },
  {
    arabic: 'اللَّهُ أَكْبَرُ',
    transliteration: 'Allahu akbar',
    english: 'Allah is Greater',
    french: 'Allah est le Plus Grand',
    englishFromSunnah: true,
    frenchFromDataset: true,
    source: { collection: 'muslim', number: '2137a' },
    virtue: {
      en: 'The dearest phrases to Allah are four: Subhan Allah (Hallowed be Allah), Al-Hamdulillah (Praise be to Allah), La ilaha illa-Allah (There is no deity but Allah), Allahu Akbar (Allah is Greater).',
      fr: 'Les paroles les plus aimées d’Allah sont au nombre de quatre : Subhan Allah (Gloire à Allah), Al-Hamdulillah (Louange à Allah), La ilaha illa-Allah (Il n’y a de divinité qu’Allah), Allahu Akbar (Allah est le Plus Grand).',
      ar: 'أَحَبُّ الْكَلاَمِ إِلَى اللَّهِ أَرْبَعٌ سُبْحَانَ اللَّهِ وَالْحَمْدُ لِلَّهِ وَلاَ إِلَهَ إِلاَّ اللَّهُ وَاللَّهُ أَكْبَرُ'
    }
  },
  {
    arabic: 'لاَ إِلَهَ إِلاَّ اللَّهُ',
    transliteration: 'La ilaha illa Allah',
    english: 'There is none worthy of worship except Allah',
    french: 'Nul n\'est digne d\'adoration en dehors d\'Allah',
    englishFromSunnah: true,
    source: { collection: 'tirmidhi', number: '3383', grade: 'hasan' },
    virtue: {
      en: 'The best remembrance is: ‘there is none worthy of worship except Allah (Lā ilāha illallāh)’',
      fr: 'Le meilleur rappel est « La ilaha illa Allah ».',
      ar: 'أَفْضَلُ الذِّكْرِ لاَ إِلَهَ إِلاَّ اللَّهُ',
      frenchIsOurs: true
    }
  },
  {
    arabic: 'سُبْحَانَ اللَّهِ وَبِحَمْدِهِ',
    transliteration: 'Subhan Allahi wa bi-hamdihi',
    english: 'Hallowed be Allah, and all praise is due to Him',
    french: 'Gloire à Allah et louange à Lui',
    englishFromSunnah: true,
    frenchFromDataset: true,
    source: { collection: 'muslim', number: '2691' },
    virtue: {
      en: 'he who utters … one hundred times a day, his sins are obliterated even if they are equal to the extent of the foam of the ocean',
      fr: 'celui qui dit … cent fois par jour, ses péchés seront effacés, même s’ils sont aussi nombreux que l’écume de la mer',
      ar: 'مَنْ قَالَ سُبْحَانَ اللَّهِ وَبِحَمْدِهِ فِي يَوْمٍ مِائَةَ مَرَّةٍ حُطَّتْ خَطَايَاهُ وَلَوْ كَانَتْ مِثْلَ زَبَدِ الْبَحْرِ'
    }
  },
  {
    arabic: 'سُبْحَانَ اللَّهِ وَبِحَمْدِهِ سُبْحَانَ اللَّهِ الْعَظِيمِ',
    transliteration: 'Subhan Allahi wa bi-hamdihi, subhan Allahi al-\'azim',
    english: 'Hallowed be Allah and praise is due to Him; Hallowed be Allah, the Great',
    french: 'Gloire à Allah et louange à Lui ; Gloire à Allah, le Très Grand',
    englishFromSunnah: true,
    frenchFromDataset: true,
    source: { collection: 'muslim', number: '2694' },
    virtue: {
      en: 'Two are the expressions which are light on the tongue, but heavy in scale, dear to the Compassionate One',
      fr: 'Il y a deux expressions légères sur la langue, lourdes dans la balance, aimées du Tout Miséricordieux',
      ar: 'كَلِمَتَانِ خَفِيفَتَانِ عَلَى اللِّسَانِ ثَقِيلَتَانِ فِي الْمِيزَانِ حَبِيبَتَانِ إِلَى الرَّحْمَنِ'
    }
  },
  {
    arabic: 'لاَ حَوْلَ وَلاَ قُوَّةَ إِلاَّ بِاللَّهِ',
    transliteration: 'La hawla wa la quwwata illa billah',
    english: 'There is no might and no power but that of Allah',
    french: 'Il n’y a de force ni de puissance qu’en Allah',
    englishFromSunnah: true,
    frenchFromDataset: true,
    source: { collection: 'muslim', number: '2704a' },
    virtue: {
      en: 'Should I not direct you to a treasure from amongst the treasures of Paradise?',
      fr: 'Veux-tu que je t’indique un trésor parmi les trésors du Paradis ?',
      ar: 'أَلاَ أَدُلُّكَ عَلَى كَنْزٍ مِنْ كُنُوزِ الْجَنَّةِ'
    }
  },
  {
    arabic: 'أَسْتَغْفِرُ اللَّهَ',
    transliteration: 'Astaghfiru Allah',
    english: 'I beg forgiveness from Allah',
    french: 'Je demande pardon à Allah',
    englishFromSunnah: true,
    frenchFromDataset: true,
    source: { collection: 'muslim', number: '591' },
    when: {
      en: 'Three times after the prayer',
      fr: 'Trois fois après la prière',
      ar: 'ثلاث مرات بعد الصلاة'
    }
  },
  {
    arabic: 'اللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ وَعَلَى آلِ مُحَمَّدٍ',
    transliteration: 'Allahumma salli \'ala Muhammad wa \'ala ali Muhammad',
    english: 'O Allah, send salah upon Muhammad and upon the family of Muhammad',
    french: 'Ô Allah, adresse Tes prières sur Muhammad et sur la famille de Muhammad',
    englishFromSunnah: true,
    frenchFromDataset: true,
    source: { collection: 'nasai', number: '1292', grade: 'sahih' },
    virtue: {
      en: 'He who blesses me once, Allah would bless him ten times',
      fr: 'Celui qui prie sur moi une fois, Allah priera sur lui dix fois.',
      ar: 'مَنْ صَلَّى عَلَىَّ وَاحِدَةً صَلَّى اللَّهُ عَلَيْهِ عَشْرًا',
      source: { collection: 'muslim', number: '408' }
    }
  },
  {
    arabic: 'رَبِّ اغْفِرْ لِي',
    transliteration: 'Rabbi ighfir li',
    english: 'O my Lord forgive me',
    french: 'Ô mon Seigneur, pardonne-moi',
    englishFromSunnah: true,
    frenchFromDataset: true,
    source: { collection: 'abudawud', number: '874', grade: 'sahih' },
    when: {
      en: 'Between the two prostrations',
      fr: 'Entre les deux prosternations',
      ar: 'بين السجدتين'
    }
  },
  {
    arabic: 'اللَّهُمَّ أَعِنِّي عَلَى ذِكْرِكَ وَشُكْرِكَ وَحُسْنِ عِبَادَتِكَ',
    transliteration: 'Allahumma a\'inni \'ala dhikrika wa shukrika wa husni \'ibadatik',
    english: 'O Allah, help me in remembering You, in giving You thanks, and worshipping You well.',
    french: 'Ô Allah, aide-moi à me souvenir de Toi, à Te remercier et à T’adorer de la meilleure façon.',
    englishFromSunnah: true,
    frenchFromDataset: true,
    source: { collection: 'abudawud', number: '1522', grade: 'sahih' },
    when: {
      en: 'At the end of every prayer',
      fr: 'À la fin de chaque prière',
      ar: 'في دبر كل صلاة'
    }
  },
  {
    arabic: 'حَسْبُنَا ٱللَّهُ وَنِعْمَ ٱلْوَكِيلُ',
    transliteration: 'Hasbuna Allahu wa ni\'ma al-wakil',
    english: 'Sufficient for us is Allāh, and [He is] the best Disposer of affairs.',
    french: 'Allah nous suffit; et Il est notre meilleur garant !',
    source: { quran: '3:173', translation: 'Saheeh International', translationFr: 'Muhammad Hamidullah' }
  },
  {
    arabic: 'رَبَّنَآ ءَاتِنَا فِى ٱلدُّنْيَا حَسَنَةً وَفِى ٱلْـَٔاخِرَةِ حَسَنَةً وَقِنَا عَذَابَ ٱلنَّارِ',
    transliteration: 'Rabbana atina fi ad-dunya hasanatan wa fi al-akhirati hasanatan wa qina \'adhab an-nar',
    english: 'Our Lord, give us in this world [that which is] good and in the Hereafter [that which is] good and protect us from the punishment of the Fire.',
    french: 'Seigneur ! Accorde nous belle part ici-bas, et belle part aussi dans l’au-delà; et protège-nous du châtiment du Feu !',
    source: { quran: '2:201', translation: 'Saheeh International', translationFr: 'Muhammad Hamidullah' }
  },
  {
    arabic: 'اللَّهُمَّ إِنِّي أَسْأَلُكَ الْهُدَى وَالتُّقَى وَالْعَفَافَ وَالْغِنَى',
    transliteration: 'Allahumma inni as\'aluka al-huda wa at-tuqa wa al-\'afafa wa al-ghina',
    english: 'O Allah. I beg of Thee the right guidance, safeguard against evils, chastity and freedom from want',
    french: 'Ô Allah, je Te demande la bonne direction, la protection contre le mal, la chasteté et l’indépendance.',
    englishFromSunnah: true,
    frenchFromDataset: true,
    source: { collection: 'muslim', number: '2721a' }
  },
  {
    arabic: 'رَضِيتُ بِاللَّهِ رَبًّا وَبِالإِسْلاَمِ دِينًا وَبِمُحَمَّدٍ رَسُولاً',
    transliteration: 'Raditu billahi rabban wa bil-islami dinan wa bi-Muhammadin rasulan',
    english: 'I am pleased with Allah as Lord, with Islam as religion and with Muhammad (ﷺ) as Apostle',
    french: 'Je suis satisfait qu’Allah soit mon Seigneur, que l’islam soit ma religion et que Muhammad ﷺ soit mon Messager',
    englishFromSunnah: true,
    frenchFromDataset: true,
    source: { collection: 'abudawud', number: '1529', grade: 'sahih' },
    virtue: {
      en: 'Paradise will be his due',
      fr: 'le Paradis lui sera accordé.',
      ar: 'وَجَبَتْ لَهُ الْجَنَّةُ'
    }
  },
  {
    arabic: 'اللَّهُمَّ أَنْتَ رَبِّي، لاَ إِلَهَ إِلاَّ أَنْتَ، خَلَقْتَنِي وَأَنَا عَبْدُكَ، وَأَنَا عَلَى عَهْدِكَ وَوَعْدِكَ مَا اسْتَطَعْتُ، أَعُوذُ بِكَ مِنْ شَرِّ مَا صَنَعْتُ، أَبُوءُ لَكَ بِنِعْمَتِكَ عَلَىَّ وَأَبُوءُ لَكَ بِذَنْبِي، فَاغْفِرْ لِي، فَإِنَّهُ لاَ يَغْفِرُ الذُّنُوبَ إِلاَّ أَنْتَ',
    transliteration: 'Allahumma anta Rabbi, la ilaha illa anta, khalaqtani wa ana \'abduka, wa ana \'ala \'ahdika wa wa\'dika ma istata\'tu, a\'udhu bika min sharri ma sana\'tu, abu\'u laka bi-ni\'matika \'alayya wa abu\'u laka bi-dhanbi, fa-ighfir li, fa-innahu la yaghfiru adh-dhunuba illa anta',
    english: 'O Allah, You are my Lord, there is none worthy of worship except You. You have created me, and I am Your servant, and I am faithful to Your covenant and promise as much as I can. I seek refuge in You from the evil of what I have done. I acknowledge Your blessings upon me, and I admit my sins. So forgive me, for none forgives sins except You.',
    // The French edition of al-Bukhari leaves the du'a in Arabic. This is from an-Nasa'i 5522.
    french: 'Ô Allah, Tu es mon Seigneur, il n’y a pas de divinité en dehors de Toi. Tu m’as créé et je suis Ton serviteur, je respecte autant que possible Ton engagement et Ta promesse. Je cherche protection auprès de Toi contre le mal de ce que j’ai fait. Je reconnais Tes bienfaits envers moi et je reconnais mon péché, alors pardonne-moi, car nul autre que Toi ne pardonne les péchés.',
    englishFromSunnah: true,
    frenchFromDataset: true,
    source: { collection: 'bukhari', number: '6306' },
    virtue: {
      en: 'If somebody recites it during the day with firm faith in it, and dies on the same day before the evening, he will be from the people of Paradise; and if somebody recites it at night with firm faith in it, and dies before the morning, he will be from the people of Paradise',
      fr: 'Si quelqu’un récite cette invocation dans la journée avec une foi sincère et meurt le même jour avant le soir, il fera partie des gens du Paradis ; et si quelqu’un la récite la nuit avec une foi sincère et meurt avant le matin, il fera aussi partie des gens du Paradis.',
      ar: 'وَمَنْ قَالَهَا مِنَ النَّهَارِ مُوقِنًا بِهَا، فَمَاتَ مِنْ يَوْمِهِ قَبْلَ أَنْ يُمْسِيَ، فَهُوَ مِنْ أَهْلِ الْجَنَّةِ، وَمَنْ قَالَهَا مِنَ اللَّيْلِ وَهْوَ مُوقِنٌ بِهَا، فَمَاتَ قَبْلَ أَنْ يُصْبِحَ، فَهْوَ مِنْ أَهْلِ الْجَنَّةِ'
    }
  },
  {
    arabic: 'يَا حَىُّ يَا قَيُّومُ بِرَحْمَتِكَ أَسْتَغِيثُ',
    transliteration: 'Ya Hayyu ya Qayyum, bi-rahmatika astaghith',
    english: 'O Living, O Self-Sustaining Sustainer! In Your Mercy do I seek relief',
    french: 'Ô Vivant, ô Toi par qui tout subsiste, par Ta miséricorde je demande secours',
    englishFromSunnah: true,
    source: { collection: 'tirmidhi', number: '3524', grade: 'hasan' },
    when: {
      en: 'Said by the Prophet ﷺ when something distressed him',
      fr: 'Dit par le Prophète ﷺ quand une chose le tourmentait',
      ar: 'كان النبي ﷺ يقوله إذا كربه أمر'
    }
  },
  {
    arabic: 'اللَّهُمَّ اهْدِنِي فِيمَنْ هَدَيْتَ وَعَافِنِي فِيمَنْ عَافَيْتَ وَتَوَلَّنِي فِيمَنْ تَوَلَّيْتَ وَبَارِكْ لِي فِيمَا أَعْطَيْتَ وَقِنِي شَرَّ مَا قَضَيْتَ إِنَّكَ تَقْضِي وَلاَ يُقْضَى عَلَيْكَ وَإِنَّهُ لاَ يَذِلُّ مَنْ وَالَيْتَ تَبَارَكْتَ رَبَّنَا وَتَعَالَيْتَ',
    transliteration: 'Allahumma ihdini fiman hadayt, wa \'afini fiman \'afayt, wa tawallani fiman tawallayt, wa barik li fima a\'tayt, wa qini sharra ma qadayt, innaka taqdi wa la yuqda \'alayk, wa innahu la yadhillu man walayt, tabarakta Rabbana wa ta\'alayt',
    english: 'O Allah, guide me among those whom You have guided, pardon me among those You have pardoned, turn to me in friendship among those on whom You have turned in friendship, and bless me in what You have bestowed, and save me from the evil of what You have decreed. For verily You decree and none can influence You; and he is not humiliated whom You have befriended. Blessed are You, O Lord, and Exalted',
    french: 'Ô Allah, guide-moi parmi ceux que Tu as guidés, accorde-moi la santé parmi ceux à qui Tu l\'as accordée, protège-moi parmi ceux que Tu as protégés, bénis-moi dans ce que Tu m\'as donné, et préserve-moi du mal de ce que Tu as décrété. Car c\'est Toi qui décrètes et nul ne peut Te contraindre ; et celui que Tu protèges n\'est jamais humilié. Tu es béni, notre Seigneur, et Tu es élevé',
    englishFromSunnah: true,
    frenchFromDataset: true,
    source: { collection: 'nasai', number: '1745', grade: 'sahih' },
    when: {
      en: 'In the qunut of the witr prayer',
      fr: 'Dans le qunut de la prière du witr',
      ar: 'في قنوت الوتر'
    }
  },
  {
    arabic: 'رَبِّ أَوْزِعْنِىٓ أَنْ أَشْكُرَ نِعْمَتَكَ ٱلَّتِىٓ أَنْعَمْتَ عَلَىَّ وَعَلَىٰ وَٰلِدَىَّ وَأَنْ أَعْمَلَ صَـٰلِحًا تَرْضَىٰهُ وَأَدْخِلْنِى بِرَحْمَتِكَ فِى عِبَادِكَ ٱلصَّـٰلِحِينَ',
    transliteration: 'Rabbi awzi\'ni an ashkura ni\'mataka allati an\'amta \'alayya wa \'ala walidayya wa an a\'mala salihan tardahu wa adkhilni bi-rahmatika fi \'ibadika as-salihin',
    english: 'My Lord, enable me to be grateful for Your favor which You have bestowed upon me and upon my parents and to do righteousness of which You approve. And admit me by Your mercy into [the ranks of] Your righteous servants.',
    french: 'Permets-moi Seigneur, de rendre grâce pour le bienfait dont Tu m’as comblé ainsi que mes père et mère, et que je fasse une bonne œuvre que Tu agrées et fais-moi entrer, par Ta miséricorde, parmi Tes serviteurs vertueux.',
    source: { quran: '27:19', translation: 'Saheeh International', translationFr: 'Muhammad Hamidullah' }
  },
  {
    arabic: 'لاَ إِلَهَ إِلاَّ اللَّهُ وَحْدَهُ لاَ شَرِيكَ لَهُ، لَهُ الْمُلْكُ، وَلَهُ الْحَمْدُ، وَهُوَ عَلَى كُلِّ شَىْءٍ قَدِيرٌ',
    transliteration: 'La ilaha illa Allahu wahdahu la sharika lah, lahu al-mulku wa lahu al-hamdu, wa huwa \'ala kulli shay\'in qadir',
    english: 'None has the right to be worshipped but Allah, the Alone Who has no partners, to Him belongs Dominion and to Him belong all the Praises, and He has power over all things (i.e. Omnipotent)',
    french: 'Nul n’a le droit d’être adoré en dehors d’Allah, l’Unique, sans associé. À Lui la royauté et à Lui toutes les louanges, et Il est capable de toute chose',
    englishFromSunnah: true,
    frenchFromDataset: true,
    source: { collection: 'bukhari', number: '3293' },
    virtue: {
      en: 'If one says one-hundred times in one day … one will get the reward of manumitting ten slaves, and one-hundred good deeds will be written in his account, and one-hundred bad deeds will be wiped off or erased from his account, and on that day he will be protected from the morning till evening from Satan',
      fr: 'Si quelqu’un dit cent fois dans une journée … il recevra la récompense de l’affranchissement de dix esclaves, cent bonnes actions seront inscrites pour lui, cent mauvaises actions seront effacées de son compte, et il sera protégé du matin jusqu’au soir contre Satan.',
      ar: 'مَنْ قَالَ لاَ إِلَهَ إِلاَّ اللَّهُ وَحْدَهُ لاَ شَرِيكَ لَهُ، لَهُ الْمُلْكُ، وَلَهُ الْحَمْدُ، وَهُوَ عَلَى كُلِّ شَىْءٍ قَدِيرٌ. فِي يَوْمٍ مِائَةَ مَرَّةٍ، كَانَتْ لَهُ عَدْلَ عَشْرِ رِقَابٍ، وَكُتِبَتْ لَهُ مِائَةُ حَسَنَةٍ، وَمُحِيَتْ عَنْهُ مِائَةُ سَيِّئَةٍ، وَكَانَتْ لَهُ حِرْزًا مِنَ الشَّيْطَانِ يَوْمَهُ ذَلِكَ حَتَّى يُمْسِيَ'
    }
  },
  {
    arabic: 'سُبْحَانَ اللَّهِ وَالْحَمْدُ لِلَّهِ وَلاَ إِلَهَ إِلاَّ اللَّهُ وَاللَّهُ أَكْبَرُ',
    transliteration: 'Subhan Allah, wal-hamdu lillah, wa la ilaha illa Allah, wa Allahu akbar',
    english: 'Hallowed be Allah; all praise is due to Allah, there is no god but Allah and Allah is the Greatest',
    french: 'Gloire à Allah ; louange à Allah ; il n’y a pas de divinité en dehors d’Allah ; et Allah est le Plus Grand',
    englishFromSunnah: true,
    frenchFromDataset: true,
    source: { collection: 'muslim', number: '2695' },
    virtue: {
      en: 'The uttering of (these words) … is dearer to me than anything over which the sun rises',
      fr: 'Dire … m’est plus cher que tout ce sur quoi le soleil se lève.',
      ar: 'لأَنْ أَقُولَ … أَحَبُّ إِلَىَّ مِمَّا طَلَعَتْ عَلَيْهِ الشَّمْسُ'
    }
  },
  {
    arabic: 'أَعُوذُ بِكَلِمَاتِ اللَّهِ التَّامَّاتِ مِنْ شَرِّ مَا خَلَقَ',
    transliteration: 'A\'udhu bi-kalimati Allahi at-tammati min sharri ma khalaq',
    english: 'I seek refuge in the perfect words of Allah from the evil of what He has created',
    french: 'Je cherche refuge dans les paroles parfaites d\'Allah contre le mal de ce qu\'Il a créé',
    source: { collection: 'muslim', number: '2708a' },
    virtue: {
      en: 'When anyone lands at a place, and then says … nothing would harm him until he marches from that stopping place',
      fr: 'Quand quelqu’un s’arrête dans un endroit et dit … rien ne pourra lui nuire jusqu’à ce qu’il quitte cet endroit.',
      ar: 'مَنْ نَزَلَ مَنْزِلاً ثُمَّ قَالَ … لَمْ يَضُرُّهُ شَىْءٌ حَتَّى يَرْتَحِلَ مِنْ مَنْزِلِهِ ذَلِكَ'
    }
  },
  {
    arabic: 'بِسْمِ اللَّهِ الَّذِي لاَ يَضُرُّ مَعَ اسْمِهِ شَيْءٌ فِي الأَرْضِ وَلاَ فِي السَّمَاءِ وَهُوَ السَّمِيعُ الْعَلِيمُ',
    transliteration: 'Bismi Allahi alladhi la yadurru ma\'a ismihi shay\'un fi al-ardi wa la fi as-sama\'i wa huwa as-sami\'u al-\'alim',
    english: 'In the Name of Allah, who with His Name, nothing in the earth or the heavens can cause harm, and He is the Hearing, the Knowing',
    french: 'Au nom d\'Allah, avec le nom de qui rien ne peut nuire sur la terre ni dans le ciel, et Il est Celui qui entend tout, l\'Omniscient',
    englishFromSunnah: true,
    source: { collection: 'tirmidhi', number: '3388', grade: 'hasan sahih' },
    virtue: {
      en: 'There is no worshiper who says, in the morning of every day, and the evening of every night … three times, (except that) nothing shall harm him.',
      fr: 'Rien ne nuira à celui qui le dit trois fois matin et soir',
      ar: 'مَا مِنْ عَبْدٍ يَقُولُ فِي صَبَاحِ كُلِّ يَوْمٍ وَمَسَاءِ كُلِّ لَيْلَةٍ … ثَلاَثَ مَرَّاتٍ فَيَضُرُّهُ شَيْءٌ',
      frenchIsOurs: true
    }
  },
  {
    arabic: 'حَسْبِىَ ٱللَّهُ لَآ إِلَـٰهَ إِلَّا هُوَ ۖ عَلَيْهِ تَوَكَّلْتُ ۖ وَهُوَ رَبُّ ٱلْعَرْشِ ٱلْعَظِيمِ',
    transliteration: 'Hasbiya Allahu la ilaha illa huwa, \'alayhi tawakkaltu, wa huwa Rabbu al-\'arshi al-\'azim',
    english: 'Sufficient for me is Allāh; there is no deity except Him. On Him I have relied, and He is the Lord of the Great Throne.',
    french: 'Allah me suffit ! Il n’y a de divinité que Lui. En Lui je place ma confiance; et Il est Seigneur du Trône immense !',
    source: { quran: '9:129', translation: 'Saheeh International', translationFr: 'Muhammad Hamidullah' }
  },
  {
    arabic: 'رَبِّ ٱشْرَحْ لِى صَدْرِى وَيَسِّرْ لِىٓ أَمْرِى',
    transliteration: 'Rabbi ishrah li sadri wa yassir li amri',
    english: 'My Lord, expand [i.e., relax] for me my breast [with assurance] And ease for me my task',
    french: 'Seigneur ! Ouvre-moi ma poitrine, et facilite ma mission !',
    source: { quran: '20:25-26', translation: 'Saheeh International', translationFr: 'Muhammad Hamidullah' }
  },
  {
    arabic: 'رَّبِّ ٱغْفِرْ لِى وَلِوَٰلِدَىَّ وَلِمَن دَخَلَ بَيْتِىَ مُؤْمِنًا وَلِلْمُؤْمِنِينَ وَٱلْمُؤْمِنَـٰتِ',
    transliteration: 'Rabbi ighfir li wa li-walidayya wa li-man dakhala baytiya mu\'minan wa lil-mu\'minina wal-mu\'minat',
    english: 'My Lord, forgive me and my parents and whoever enters my house a believer and the believing men and believing women.',
    french: 'Seigneur! Pardonne-moi, et à mes père et mère et à celui qui entre dans ma demeure croyant, ainsi qu’aux croyants et croyantes',
    source: { quran: '71:28', translation: 'Saheeh International', translationFr: 'Muhammad Hamidullah' }
  },
  {
    arabic: 'رَّبِّ ٱرْحَمْهُمَا كَمَا رَبَّيَانِى صَغِيرًا',
    transliteration: 'Rabbi irhamhuma kama rabbayani saghira',
    english: 'My Lord, have mercy upon them as they brought me up [when I was] small.',
    french: 'Seigneur ! Fais-leur, à tous deux, miséricorde comme ils m’ont élevé tout petit !',
    source: { quran: '17:24', translation: 'Saheeh International', translationFr: 'Muhammad Hamidullah' }
  },
  {
    arabic: 'اللَّهُمَّ إِنَّكَ عَفُوٌّ تُحِبُّ الْعَفْوَ فَاعْفُ عَنِّي',
    transliteration: 'Allahumma innaka \'afuwwun tuhibbu al-\'afwa fa-\'fu \'anni',
    english: 'O Allah, You are Forgiving and love forgiveness, so forgive me',
    french: 'Ô Allah, Tu es Pardonneur et Tu aimes le pardon, alors pardonne-moi',
    englishFromSunnah: true,
    frenchFromDataset: true,
    source: { collection: 'ibnmajah', number: '3850', grade: 'sahih' },
    when: {
      en: 'On Laylat al-Qadr',
      fr: 'La nuit du Destin (Laylat al-Qadr)',
      ar: 'في ليلة القدر'
    }
  }
];

// Shown in the hadith section, labelled as the shahada, when no hadith loads.
export const SHAHADA = {
  ar: 'أَشْهَدُ أَنْ لاَ إِلَهَ إِلاَّ اللَّهُ، وَأَشْهَدُ أَنَّ مُحَمَّدًا عَبْدُهُ وَرَسُولُهُ',
  en: 'I testify that there is no Deity [worthy of worship] but Allah, and I testify that Muhammad is His slave and His Apostle',
  fr: 'J’atteste qu’il n’y a pas de divinité [digne d’être adorée] en dehors d’Allah, et j’atteste que Muhammad est Son serviteur et Son Messager',
  source: { collection: 'bukhari', number: '831' }
};

export function randomDhikrIndex() {
  return Math.floor(Math.random() * dhikrCollection.length);
}

// The line under the meaning: the virtue in the UI language, or the moment the
// dhikr is said when there is no virtue.
export function virtueFor(dhikr, lang) {
  const line = dhikr.virtue || dhikr.when;
  if (!line) return null;
  const used = line[lang] ? lang : 'en';
  const quoted = line === dhikr.virtue && !(used === 'fr' && line.frenchIsOurs === true);
  return { text: line[used], lang: used, quoted };
}

// The meaning for the UI language, with the string that says whose words it is.
export function meaningFor(dhikr, lang) {
  const french = lang === 'fr';
  const { source } = dhikr;
  const text = french ? dhikr.french : dhikr.english;
  if (source.quran) {
    const name = french ? source.translationFr : source.translation;
    return { text, lang: french ? 'fr' : 'en', credit: 'translationName', name };
  }
  const published = french ? dhikr.frenchFromDataset : dhikr.englishFromSunnah;
  const credit = published ? (french ? 'frenchFrom' : 'englishFrom') : 'ownWording';
  return { text, lang: french ? 'fr' : 'en', credit };
}
