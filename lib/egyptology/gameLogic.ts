import type {
  CharacterProfile,
  EraTheme,
  GameProgressState,
  TempleLayerSpec,
  WisdomRank,
} from './types';

export const TEMPLE_LAYERS: TempleLayerSpec[] = [
  {
    index: 0,
    id: 'pylon-gate',
    name: 'بوابة الصرح العظيم',
    subtitle: 'الطبقة ١ · مدخل المعبد والمسلات',
    depthZ: 34,
    cameraZ: 45.5,
    cameraY: 5.4,
    lookAtZ: 26,
    lookAtY: 4.8,
    timeStamp: 'العتبة الأولى',
    ambientBoost: 1.0,
  },
  {
    index: 1,
    id: 'hypostyle-hall',
    name: 'بهو الأعمدة الكبرى',
    subtitle: 'الطبقة ٢ · غابة البردي واللوتس',
    depthZ: 18,
    cameraZ: 24.5,
    cameraY: 4.2,
    lookAtZ: 4,
    lookAtY: 3.1,
    timeStamp: 'عمق ألف عام',
    ambientBoost: 0.95,
  },
  {
    index: 2,
    id: 'sanctuary-narrator',
    name: 'رواق الحُكماء التفاعلي',
    subtitle: 'الطبقة ٣ · لقاء الشخصية الملكية',
    depthZ: 4,
    cameraZ: 10.2,
    cameraY: 2.95,
    lookAtZ: 4,
    lookAtY: 2.75,
    timeStamp: 'قلب المعبد الحي',
    ambientBoost: 0.95,
  },
  {
    index: 3,
    id: 'morph-altar',
    name: 'مذبح التحول الهندسي',
    subtitle: 'الطبقة ٤ · الأشكال المقدسة المتغيرة',
    depthZ: -10,
    cameraZ: -3.6,
    cameraY: 3.25,
    lookAtZ: -10,
    lookAtY: 2.95,
    timeStamp: 'سر التكوين',
    ambientBoost: 0.9,
  },
  {
    index: 4,
    id: 'time-portal',
    name: 'قدس الأقداس وبوابة الزمن',
    subtitle: 'الطبقة ٥ · القبة السماوية والفلك',
    depthZ: -24,
    cameraZ: -15.5,
    cameraY: 3.8,
    lookAtZ: -27,
    lookAtY: 4.6,
    timeStamp: 'أفق الخلود',
    ambientBoost: 1.0,
  },
];

export const CHARACTERS: Record<CharacterProfile['id'], CharacterProfile> = {
  imhotep: {
    id: 'imhotep',
    name: 'إمحوتب الحكيم',
    title: 'كبير المهندسين والأطباء ومستشار زوسر',
    voiceName: 'Charon',
    voiceStyle:
      'Deep, resonant, authoritative ancient Egyptian sage narrator speaking clear, majestic Modern Standard Arabic with calm temple gravitas and deliberate dramatic pauses.',
    accentHex: '#e2b154',
    primaryColor: 0xd9a74a,
    secondaryColor: 0x1b3c59,
    glowColor: 0xffc864,
    greeting: 'أهلاً بك في رحاب المعرفة الخالدة، حيث ينطق الحجر بأسرار خمسة آلاف عام.',
  },
  thoth: {
    id: 'thoth',
    name: 'تحوت رب الحكمة',
    title: 'سيد الكتابة المقدسة وحارس سجلات الزمن',
    voiceName: 'Fenrir',
    voiceStyle:
      'Deep, articulate, mysterious ancient scholar voice speaking clear classical Arabic with measured cadence, reverence for sacred hieroglyphs, and warm acoustic presence.',
    accentHex: '#5ec2b7',
    primaryColor: 0x2c8c82,
    secondaryColor: 0xd8a84e,
    glowColor: 0x5be3d5,
    greeting: 'اقرأ النقوش بقلبك وعقلك، فكل رمز هيروغليفي يحفظ نبض حضارة لا تغيب.',
  },
  hatshepsut: {
    id: 'hatshepsut',
    name: 'الملكة حتشبسوت',
    title: 'سيدة الأرضين وبانية الدير البحري',
    voiceName: 'Kore',
    voiceStyle:
      'Regal, clear, commanding yet warm royal Egyptian queen speaking eloquent Arabic with dignified pacing, pride, and ancient temple resonance.',
    accentHex: '#e8a165',
    primaryColor: 0xe3b15b,
    secondaryColor: 0x244675,
    glowColor: 0xffb36b,
    greeting: 'شيدتُ المعابد لتبقى شاهدة على العقل المصري؛ واليوم أفتح لك خزائن حكمتها.',
  },
  ramesses: {
    id: 'ramesses',
    name: 'رمسيس الثاني',
    title: 'الملك الباني وصاحب معابد أبو سمبل والكرنك',
    voiceName: 'Charon',
    voiceStyle:
      'Powerful, deep baritone pharaoh voice speaking crisp, heroic Modern Standard Arabic with royal strength and inspiring storytelling energy.',
    accentHex: '#f0b84c',
    primaryColor: 0xe0a534,
    secondaryColor: 0x7a1f1f,
    glowColor: 0xffd066,
    greeting: 'انظر إلى هذه الأعمدة الشاهقة؛ هكذا حفرنا اسم مصر في ذاكرة الشمس والزمن.',
  },
  anubis: {
    id: 'anubis',
    name: 'أنوبيس حارس الأسرار',
    title: 'أمين المعبد الخفي وحامي الميزان والخلود',
    voiceName: 'Fenrir',
    voiceStyle:
      'Very deep, solemn, hypnotic temple guardian voice speaking crystal-clear Arabic slowly and clearly, evoking candlelit ancient stone chambers.',
    accentHex: '#cfa14e',
    primaryColor: 0x1a1920,
    secondaryColor: 0xdba543,
    glowColor: 0xffb732,
    greeting: 'اخفض صوتك وأيقظ بصيرتك؛ لا يعبر قدس الأقداس إلا من وزَن معرفته بالحق واليقين.',
  },
};

export const ERA_THEMES: EraTheme[] = [
  {
    index: 0,
    name: 'فجر التوحيد والأسرات المبكرة',
    period: '3100 – 2686 ق.م',
    subtitle: 'ميلاد الدولة المصرية وصلاية نارمر ومنف',
    skyColor: 0x1e1622,
    fogColor: 0x221713,
    fogDensity: 0.0095,
    keyLightColor: 0xffc978,
    keyLightIntensity: 1.32,
    hemiSkyColor: 0x7d98c9,
    hemiGroundColor: 0x4f321b,
    torchColor: 0xff8f2e,
    accentHex: '#e6a84c',
    defaultCharacter: 'imhotep',
    defaultArtifact: 'obelisk',
  },
  {
    index: 1,
    name: 'عصر بناة الأهرامات',
    period: '2686 – 2181 ق.م',
    subtitle: 'سقارة والجيزة وهندسة الخلود',
    skyColor: 0x241918,
    fogColor: 0x291c14,
    fogDensity: 0.0088,
    keyLightColor: 0xffd58a,
    keyLightIntensity: 1.42,
    hemiSkyColor: 0x8ea9d6,
    hemiGroundColor: 0x5c3c20,
    torchColor: 0xff9b3d,
    accentHex: '#f0be59',
    defaultCharacter: 'imhotep',
    defaultArtifact: 'pyramidion',
  },
  {
    index: 2,
    name: 'أسرار الهيروغليفية والكتابة',
    period: '3200 ق.م – 400 م',
    subtitle: 'الميدو نتر والبردي والكتبة وحجر رشيد',
    skyColor: 0x101f28,
    fogColor: 0x14252e,
    fogDensity: 0.0095,
    keyLightColor: 0xffd691,
    keyLightIntensity: 1.24,
    hemiSkyColor: 0x5eb8b8,
    hemiGroundColor: 0x3e2d1c,
    torchColor: 0xffa042,
    accentHex: '#5ec2b7',
    defaultCharacter: 'thoth',
    defaultArtifact: 'ankhOrrery',
  },
  {
    index: 3,
    name: 'الدولة الوسطى والنهضة الأدبية',
    period: '2055 – 1650 ق.م',
    subtitle: 'طيبة والفيوم والأدب والفنون الدقيقة',
    skyColor: 0x201815,
    fogColor: 0x261b14,
    fogDensity: 0.009,
    keyLightColor: 0xffcc82,
    keyLightIntensity: 1.34,
    hemiSkyColor: 0x779cb8,
    hemiGroundColor: 0x54371e,
    torchColor: 0xff9438,
    accentHex: '#d99e4e',
    defaultCharacter: 'thoth',
    defaultArtifact: 'scarab',
  },
  {
    index: 4,
    name: 'الدولة الحديثة وعصر الملكات',
    period: '1550 – 1353 ق.م',
    subtitle: 'حتشبسوت وتحتمس الثالث ورحلات بونت',
    skyColor: 0x221614,
    fogColor: 0x291a14,
    fogDensity: 0.0088,
    keyLightColor: 0xffce80,
    keyLightIntensity: 1.38,
    hemiSkyColor: 0x809ac9,
    hemiGroundColor: 0x5c3921,
    torchColor: 0xff973c,
    accentHex: '#e8a165',
    defaultCharacter: 'hatshepsut',
    defaultArtifact: 'eyeOfHorus',
  },
  {
    index: 5,
    name: 'العمارنة وكنوز توت عنخ آمون',
    period: '1353 – 1323 ق.م',
    subtitle: 'إخناتون ونفرتيتي ومقبرة وادي الملوك',
    skyColor: 0x281b10,
    fogColor: 0x302013,
    fogDensity: 0.0084,
    keyLightColor: 0xffe094,
    keyLightIntensity: 1.48,
    hemiSkyColor: 0x91a5d4,
    hemiGroundColor: 0x633f1e,
    torchColor: 0xffae3d,
    accentHex: '#f5c756',
    defaultCharacter: 'hatshepsut',
    defaultArtifact: 'ankhOrrery',
  },
  {
    index: 6,
    name: 'عصر الرعامسة والمعابد العظمى',
    period: '1292 – 1077 ق.م',
    subtitle: 'الكرنك والأقصر وأبو سمبل ومعاهدة السلام',
    skyColor: 0x241512,
    fogColor: 0x2b1913,
    fogDensity: 0.009,
    keyLightColor: 0xffc673,
    keyLightIntensity: 1.38,
    hemiSkyColor: 0x7b8ec4,
    hemiGroundColor: 0x5c331e,
    torchColor: 0xff8830,
    accentHex: '#f0b84c',
    defaultCharacter: 'ramesses',
    defaultArtifact: 'obelisk',
  },
  {
    index: 7,
    name: 'أسرار العقيدة والتحنيط والخلود',
    period: 'عبر العصور الفرعونية',
    subtitle: 'ميزان ماعت وكتاب الموتى وطقوس التحنيط',
    skyColor: 0x101324,
    fogColor: 0x15182b,
    fogDensity: 0.01,
    keyLightColor: 0xffc478,
    keyLightIntensity: 1.18,
    hemiSkyColor: 0x677bc4,
    hemiGroundColor: 0x3f2b1e,
    torchColor: 0xff9832,
    accentHex: '#cfa14e',
    defaultCharacter: 'anubis',
    defaultArtifact: 'scalesOfMaat',
  },
  {
    index: 8,
    name: 'العلوم والطب والفلك والهندسة',
    period: '3000 – 500 ق.م',
    subtitle: 'برديات الطب والتقويم الشمسي والرياضيات',
    skyColor: 0x121a28,
    fogColor: 0x172133,
    fogDensity: 0.0094,
    keyLightColor: 0xffd794,
    keyLightIntensity: 1.3,
    hemiSkyColor: 0x6fa1db,
    hemiGroundColor: 0x453120,
    torchColor: 0xffa642,
    accentHex: '#7fb5e8',
    defaultCharacter: 'imhotep',
    defaultArtifact: 'pyramidion',
  },
  {
    index: 9,
    name: 'العصر البطلمي وميلاد علم المصريات',
    period: '664 ق.م – العصر الحديث',
    subtitle: 'دندرة وإدفو وفيلة وفك الرموز والاكتشافات',
    skyColor: 0x131729,
    fogColor: 0x191e33,
    fogDensity: 0.0092,
    keyLightColor: 0xffd288,
    keyLightIntensity: 1.34,
    hemiSkyColor: 0x7b90d6,
    hemiGroundColor: 0x4a3220,
    torchColor: 0xff9e3c,
    accentHex: '#d8ae5e',
    defaultCharacter: 'anubis',
    defaultArtifact: 'eyeOfHorus',
  },
];

export const WISDOM_RANKS: WisdomRank[] = [
  { level: 1, title: 'مبتدئ بوابة المعبد', minLessons: 0, nextThreshold: 10 },
  { level: 2, title: 'ناسخ البرديات', minLessons: 10, nextThreshold: 25 },
  { level: 3, title: 'باحث الهيروغليفية', minLessons: 25, nextThreshold: 50 },
  { level: 4, title: 'حارس بهو الأعمدة', minLessons: 50, nextThreshold: 75 },
  { level: 5, title: 'حكيم بيت الحياة', minLessons: 75, nextThreshold: 100 },
  { level: 6, title: 'كاهن الحكمة الأعظم', minLessons: 100, nextThreshold: 100 },
];

export const INITIAL_PROGRESS: GameProgressState = {
  currentLessonId: 1,
  completedLessons: [],
  wisdomPoints: 0,
  streak: 0,
  bestStreak: 0,
  totalAttempts: 0,
  correctAnswers: 0,
};

export function clampScrollDepth(depth: number): number {
  if (!Number.isFinite(depth)) return 0;
  return Math.max(0, Math.min(1, depth));
}

export function depthToLayerIndex(depth: number): number {
  const clamped = clampScrollDepth(depth);
  const maxIndex = TEMPLE_LAYERS.length - 1;
  return Math.min(maxIndex, Math.max(0, Math.round(clamped * maxIndex)));
}

export function layerIndexToDepth(layerIndex: number): number {
  const maxIndex = TEMPLE_LAYERS.length - 1;
  const clamped = Math.max(0, Math.min(maxIndex, Math.round(layerIndex)));
  return clamped / maxIndex;
}

export function computeInterpolatedCameraRig(depth: number): {
  cameraZ: number;
  cameraY: number;
  lookAtZ: number;
  lookAtY: number;
  layerIndex: number;
} {
  const clamped = clampScrollDepth(depth);
  const maxIndex = TEMPLE_LAYERS.length - 1;
  const scaled = clamped * maxIndex;
  const lowIdx = Math.floor(scaled);
  const highIdx = Math.min(maxIndex, lowIdx + 1);
  const t = scaled - lowIdx;
  // Smoothstep easing for cinematic depth travel
  const smoothT = t * t * (3 - 2 * t);

  const a = TEMPLE_LAYERS[lowIdx];
  const b = TEMPLE_LAYERS[highIdx];

  return {
    cameraZ: a.cameraZ + (b.cameraZ - a.cameraZ) * smoothT,
    cameraY: a.cameraY + (b.cameraY - a.cameraY) * smoothT,
    lookAtZ: a.lookAtZ + (b.lookAtZ - a.lookAtZ) * smoothT,
    lookAtY: a.lookAtY + (b.lookAtY - a.lookAtY) * smoothT,
    layerIndex: depthToLayerIndex(clamped),
  };
}

export function evaluateAnswer(
  state: GameProgressState,
  lessonId: number,
  selectedIndex: number,
  correctIndex: number
): {
  isCorrect: boolean;
  pointsEarned: number;
  nextState: GameProgressState;
  eraJustCompleted: boolean;
} {
  const isCorrect = selectedIndex === correctIndex;
  const alreadyCompleted = state.completedLessons.includes(lessonId);

  if (!isCorrect) {
    return {
      isCorrect: false,
      pointsEarned: 0,
      eraJustCompleted: false,
      nextState: {
        ...state,
        streak: 0,
        totalAttempts: state.totalAttempts + 1,
      },
    };
  }

  const nextStreak = state.streak + 1;
  const streakBonus = Math.min(nextStreak - 1, 5) * 20;
  const basePoints = alreadyCompleted ? 25 : 100;
  const pointsEarned = basePoints + streakBonus;

  const nextCompleted = alreadyCompleted
    ? state.completedLessons
    : [...state.completedLessons, lessonId].sort((a, b) => a - b);

  // Check if the 10-lesson era block containing this lesson just reached 10/10
  const eraStart = Math.floor((lessonId - 1) / 10) * 10 + 1;
  const eraEnd = eraStart + 9;
  const completedInEraNow = nextCompleted.filter(
    (id) => id >= eraStart && id <= eraEnd
  ).length;
  const eraJustCompleted = !alreadyCompleted && completedInEraNow === 10;

  return {
    isCorrect: true,
    pointsEarned,
    eraJustCompleted,
    nextState: {
      ...state,
      completedLessons: nextCompleted,
      wisdomPoints: state.wisdomPoints + pointsEarned,
      streak: nextStreak,
      bestStreak: Math.max(state.bestStreak, nextStreak),
      totalAttempts: state.totalAttempts + 1,
      correctAnswers: state.correctAnswers + 1,
    },
  };
}

export function getWisdomRank(completedCount: number): WisdomRank {
  let active = WISDOM_RANKS[0];
  for (const rank of WISDOM_RANKS) {
    if (completedCount >= rank.minLessons) {
      active = rank;
    }
  }
  return active;
}

export function getAccuracyPercent(state: GameProgressState): number {
  if (state.totalAttempts <= 0) return 100;
  return Math.round((state.correctAnswers / state.totalAttempts) * 100);
}

export function clampLessonId(id: number): number {
  if (!Number.isFinite(id)) return 1;
  return Math.max(1, Math.min(100, Math.round(id)));
}

export function parseSavedProgress(raw: string | null): GameProgressState {
  if (!raw) return INITIAL_PROGRESS;
  try {
    const parsed = JSON.parse(raw) as Partial<GameProgressState>;
    const completed = Array.isArray(parsed.completedLessons)
      ? Array.from(
          new Set(
            parsed.completedLessons.filter(
              (n): n is number => typeof n === 'number' && n >= 1 && n <= 100
            )
          )
        ).sort((a, b) => a - b)
      : [];
    return {
      currentLessonId: clampLessonId(parsed.currentLessonId ?? 1),
      completedLessons: completed,
      wisdomPoints:
        typeof parsed.wisdomPoints === 'number' && parsed.wisdomPoints >= 0
          ? Math.round(parsed.wisdomPoints)
          : 0,
      streak:
        typeof parsed.streak === 'number' && parsed.streak >= 0
          ? Math.round(parsed.streak)
          : 0,
      bestStreak:
        typeof parsed.bestStreak === 'number' && parsed.bestStreak >= 0
          ? Math.round(parsed.bestStreak)
          : 0,
      totalAttempts:
        typeof parsed.totalAttempts === 'number' && parsed.totalAttempts >= 0
          ? Math.round(parsed.totalAttempts)
          : 0,
      correctAnswers:
        typeof parsed.correctAnswers === 'number' && parsed.correctAnswers >= 0
          ? Math.round(parsed.correctAnswers)
          : 0,
    };
  } catch {
    return INITIAL_PROGRESS;
  }
}
