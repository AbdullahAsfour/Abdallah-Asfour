export type CharacterId =
  | 'imhotep'
  | 'anubis'
  | 'thoth'
  | 'hatshepsut'
  | 'ramesses';

export type ArtifactShape =
  | 'pyramidion'
  | 'scarab'
  | 'eyeOfHorus'
  | 'obelisk'
  | 'ankhOrrery'
  | 'scalesOfMaat';

export type ChallengeType = 'riddle' | 'hieroglyph' | 'chronology' | 'logic';

export type CameraPreset = 'cinematic' | 'character' | 'artifact' | 'aerial';

export type GameShellState = 'title' | 'playing' | 'paused' | 'gameover';

export type ActivePanel = 'none' | 'trial' | 'atlas' | 'story';

export interface TempleLayerSpec {
  index: number;
  id: string;
  name: string;
  subtitle: string;
  depthZ: number;
  cameraZ: number;
  cameraY: number;
  lookAtZ: number;
  lookAtY: number;
  timeStamp: string;
  ambientBoost: number;
}

export interface CharacterProfile {
  id: CharacterId;
  name: string;
  title: string;
  voiceName: 'Charon' | 'Fenrir' | 'Kore' | 'Puck' | 'Zephyr';
  voiceStyle: string;
  accentHex: string;
  primaryColor: number;
  secondaryColor: number;
  glowColor: number;
  greeting: string;
}

export interface EraTheme {
  index: number;
  name: string;
  period: string;
  subtitle: string;
  skyColor: number;
  fogColor: number;
  fogDensity: number;
  keyLightColor: number;
  keyLightIntensity: number;
  hemiSkyColor: number;
  hemiGroundColor: number;
  torchColor: number;
  accentHex: string;
  defaultCharacter: CharacterId;
  defaultArtifact: ArtifactShape;
}

export interface LessonChallenge {
  type: ChallengeType;
  question: string;
  clue: string;
  options: [string, string, string, string];
  correctIndex: number;
  explanation: string;
}

export interface EgyptologyLesson {
  id: number;
  eraIndex: number;
  title: string;
  yearLabel: string;
  hieroglyph: string;
  hieroglyphMeaning: string;
  characterId: CharacterId;
  artifactShape: ArtifactShape;
  layerIndex: number;
  narration: string;
  secretFact: string;
  challenge: LessonChallenge;
}

export interface GameProgressState {
  currentLessonId: number;
  completedLessons: number[];
  wisdomPoints: number;
  streak: number;
  bestStreak: number;
  totalAttempts: number;
  correctAnswers: number;
}

export interface WisdomRank {
  level: number;
  title: string;
  minLessons: number;
  nextThreshold: number;
}
