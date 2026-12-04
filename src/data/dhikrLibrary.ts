export type DhikrCategory =
  | 'Essentiels'
  | 'Louanges'
  | 'Pardon'
  | 'Attestation'
  | 'Protection'
  | 'Salawat'
  | 'Délivrance';

export interface DhikrItem {
  id: string;
  title: string;
  arabic: string;
  phonetic: string;
  translation: string;
  reference: string;
  defaultTarget: number;
  category: DhikrCategory;
  meaning: string;
}

export interface RoutineStep {
  dhikrId: string;
  target: number;
}

export interface DhikrRoutine {
  id: string;
  title: string;
  steps: RoutineStep[];
}

export interface PrayerTimeItem {
  name: string;
  time: string;
  active: boolean;
  isSunrise?: boolean;
  isNext?: boolean;
}

export const DHIKR_LIBRARY: DhikrItem[] = [
  {
    id: 'subhanallah',
    title: 'SubhanAllah',
    arabic: 'سُبْحَانَ اللَّهِ',
    phonetic: 'Subḥān Allāh',
    translation: 'Gloire à Allah',
    reference: 'Sahih Muslim 2698',
    defaultTarget: 33,
    category: 'Essentiels',
    meaning: "Exaltation de la pureté absolue d'Allah au-dessus de toute imperfection."
  },
  {
    id: 'alhamdulillah',
    title: 'Alhamdulillah',
    arabic: 'الْحَمْدُ لِلَّهِ',
    phonetic: 'Al-ḥamdu li-llāh',
    translation: 'Louange à Allah',
    reference: 'Sahih Muslim 273',
    defaultTarget: 33,
    category: 'Essentiels',
    meaning: 'Gratitude et reconnaissance pour toutes les bénédictions.'
  },
  {
    id: 'allahuakbar',
    title: 'Allahu Akbar',
    arabic: 'اللَّهُ أَكْبَرُ',
    phonetic: 'Allāhu Akbar',
    translation: 'Allah est le plus Grand',
    reference: 'Sahih Muslim 2698',
    defaultTarget: 33,
    category: 'Essentiels',
    meaning: "Affirmation que la grandeur d'Allah surpasse toute chose."
  },
  {
    id: 'subhanallah_bihamdihi_adheem',
    title: 'SubhanAllah wa Bihamdihi...',
    arabic: 'سُبْحَانَ اللَّهِ وَبِحَمْدِهِ، سُبْحَانَ اللَّهِ الْعَظِيمِ',
    phonetic: "Subḥān-Allāhi wa bi-ḥamdihi, Subḥān-Allāhil-'Aẓīm",
    translation: "Gloire et louange à Allah, Gloire à Allah l'Immense",
    reference: 'Sahih al-Bukhari 6406',
    defaultTarget: 100,
    category: 'Louanges',
    meaning: 'Deux paroles légères sur la langue, lourdes sur la balance et très aimées du Tout-Méricordieux.'
  },
  {
    id: 'four_phrases',
    title: 'Les 4 Paroles Bénies',
    arabic: 'سُبْحَانَ اللَّهِ وَالْحَمْدُ لِلَّهِ وَلَا إِلَهَ إِلَّا اللَّهُ وَاللَّهُ أَكْبَرُ',
    phonetic: 'Subḥān-Allāh, wal-ḥamdu li-llāh, wa lā ilāha illā-llāh, wa-llāhu akbar',
    translation: "Gloire à Allah, Louange à Allah, Il n'y a de divinité qu'Allah et Allah est le plus Grand",
    reference: 'Sahih Muslim 2137',
    defaultTarget: 100,
    category: 'Essentiels',
    meaning: "Les paroles les plus aimées auprès d'Allah et les plus vertueuses."
  },
  {
    id: 'astaghfirullah',
    title: 'Astaghfirullah',
    arabic: 'أَسْتَغْفِرُ اللَّهَ',
    phonetic: 'Astaghfirullāh',
    translation: "J'implore le pardon d'Allah",
    reference: 'Sahih Muslim 591',
    defaultTarget: 100,
    category: 'Pardon',
    meaning: "Demande sincère de rémission des péchés, d'ouverture des subsistances et de purification de l'âme."
  },
  {
    id: 'astaghfirullah_aladheem',
    title: "Astaghfirullahal 'Adheem",
    arabic: 'أَسْتَغْفِرُ اللَّهَ الْعَظِيمَ الَّذِي لَا إِلَهَ إِلَّا هُوَ الْحَيَّ الْقَيُّومَ وَأَتُوبُ إِلَيْهِ',
    phonetic: "Astaghfirullāhal-'Aẓīm alladhī lā ilāha illā Huwal-Ḥayyal-Qayyūma wa atūbu ilayh",
    translation: "J'implore le pardon d'Allah l'Immense, en dehors de qui il n'y a point de divinité, le Vivant, le Subsistant, et je me repens à Lui",
    reference: 'Sunan Abi Dawud 1517',
    defaultTarget: 100,
    category: 'Pardon',
    meaning: 'Pardon complet recommandé pour effacer les fautes même majeures.'
  },
  {
    id: 'lailahaillallah',
    title: 'La ilaha illa Allah',
    arabic: 'لَا إِلَٰهَ إِلَّا اللَّهُ',
    phonetic: 'Lā ilāha illā-llāh',
    translation: "Il n'y a de divinité qu'Allah",
    reference: 'Sunan Ibn Majah 3800',
    defaultTarget: 100,
    category: 'Attestation',
    meaning: 'La meilleure des paroles, le pilier fondamental de la foi et la clé du Paradis.'
  },
  {
    id: 'lailahaillallah_wahdahu',
    title: 'La ilaha illallah wahdahu...',
    arabic: 'لَا إِلَٰهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ',
    phonetic: "Lā ilāha illā-llāhu waḥdahu lā sharīka lah, lahul-mulku wa lahul-ḥamdu wa Huwa 'alā kulli shay'in qadīr",
    translation: "Nul ne mérite d'être adoré en dehors d'Allah, Seul sans associé. À Lui la royauté et la louange, et Il est Capable de toute chose",
    reference: 'Sahih al-Bukhari 3293',
    defaultTarget: 100,
    category: 'Attestation',
    meaning: "Protection absolue contre Satan le jour durant et récompense équivalente à l'affranchissement de 10 esclaves."
  },
  {
    id: 'lahawla',
    title: 'La hawla wa la quwwata illa billah',
    arabic: 'لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ',
    phonetic: 'Lā ḥawla wa lā quwwata illā bi-llāh',
    translation: "Il n'y a de force ni de puissance que par Allah",
    reference: 'Sahih al-Bukhari 6384',
    defaultTarget: 100,
    category: 'Protection',
    meaning: 'Un trésor parmi les trésors du Paradis, conférant force intérieure et apaisement.'
  },
  {
    id: 'hasbunallah',
    title: "Hasbunallahu wa ni'mal wakeel",
    arabic: 'حَسْبُنَا اللَّهُ وَنِعْمَ الْوَكِيلُ',
    phonetic: "Ḥasbunā-llāhu wa ni'mal-wakīl",
    translation: 'Allah nous suffit, et Il est le meilleur Garant',
    reference: 'Sahih al-Bukhari 4563',
    defaultTarget: 100,
    category: 'Protection',
    meaning: "L'invocation de la confiance absolue en Allah face aux épreuves et aux inquiétudes."
  },
  {
    id: 'salawat',
    title: 'Salawat sur le Prophète ﷺ',
    arabic: 'اللَّهُمَّ صَلِّ وَسَلِّمْ عَلَى نَبِيِّنَا مُحَمَّدٍ',
    phonetic: "Allāhumma ṣalli wa sallim 'alā nabiyyinā Muḥammad",
    translation: 'Ô Allah, prie et accorde la paix à notre Prophète Muhammad',
    reference: 'Sahih Muslim 408',
    defaultTarget: 100,
    category: 'Salawat',
    meaning: "Source de bénédiction, d'élévation en degrés et d'exaucement des invocations."
  },
  {
    id: 'yunus',
    title: "Dua Yūnus (Dans l'épreuve)",
    arabic: 'لَا إِلَٰهَ إِلَّا أَنْتَ سُبْحَانَكَ إِنِّي كُنْتُ مِنَ الظَّالِمِينَ',
    phonetic: 'Lā ilāha illā Anta subḥānaka innī kuntu minaẓ-ẓālimīn',
    translation: "Pas de divinité à part Toi ! Pureté à Toi ! J'étais vraiment du nombre des injustes",
    reference: 'Sunan at-Tirmidhi 3505',
    defaultTarget: 40,
    category: 'Délivrance',
    meaning: "L'invocation du Prophète Jonas dans les ténèbres. Aucun croyant ne l'invoque sans qu'Allah ne le délivre du souci."
  },
  {
    id: 'yahayyu',
    title: 'Ya Hayyu Ya Qayyum',
    arabic: 'يَا حَيُّ يَا قَيُّومُ بِرَحْمَتِكَ أَسْتَغِيثُ',
    phonetic: 'Yā Ḥayyu yā Qayyūmu bi-raḥmatika astaghīth',
    translation: "Ô Vivant, Ô Subsistant par Soi-même, c'est par Ta miséricorde que j'appelle au secours",
    reference: 'Sunan at-Tirmidhi 3524',
    defaultTarget: 33,
    category: 'Délivrance',
    meaning: 'Prière de secours dans les moments de difficulté et de besoin de guidance divine.'
  },
  {
    id: 'subhanallah_adada_khalqihi',
    title: "SubhanAllahi wa bihamdihi 'Adada...",
    arabic: 'سُبْحَانَ اللَّهِ وَبِحَمْدِهِ عَدَدَ خَلْقِهِ وَرِضَا نَفْسِهِ وَزِنَةَ عَرْشِهِ وَمِدَادَ كَلِمَاتِهِ',
    phonetic: "Subḥān-Allāhi wa bi-ḥamdihi 'adada khalqihi, wa riḍā nafsihi, wa zinata 'arshihi, wa midāda kalimātih",
    translation: 'Gloire et louange à Allah, autant de fois que le nombre de Ses créatures, selon Son agrément, à la mesure du poids de Son Trône et du volume de Ses paroles',
    reference: 'Sahih Muslim 2726',
    defaultTarget: 3,
    category: 'Louanges',
    meaning: 'Quatre phrases prononcées 3 fois qui surpassent en récompense des heures entières de dhikr.'
  }
];

export const DEFAULT_POST_SALAH_STEPS: RoutineStep[] = [
  { dhikrId: 'subhanallah', target: 33 },
  { dhikrId: 'alhamdulillah', target: 33 },
  { dhikrId: 'allahuakbar', target: 33 },
  { dhikrId: 'lailahaillallah_wahdahu', target: 1 }
];

export const POST_SALAH_ROUTINE: DhikrRoutine = {
  id: 'post_salah',
  title: 'Routine Post-Prière',
  steps: DEFAULT_POST_SALAH_STEPS
};

export const DEFAULT_PRAYER_TIMES: PrayerTimeItem[] = [
  { name: 'Fajr', time: '05:12', active: false },
  { name: 'Chourouk', time: '06:42', active: false, isSunrise: true },
  { name: 'Dhuhr', time: '13:30', active: false },
  { name: 'Asr', time: '17:15', active: true, isNext: true },
  { name: 'Maghrib', time: '21:05', active: false },
  { name: 'Isha', time: '22:35', active: false }
];

export function getDhikrById(id: string): DhikrItem | undefined {
  return DHIKR_LIBRARY.find((d) => d.id === id);
}
