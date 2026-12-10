export type AppView =
  | 'home'
  | 'learn'
  | 'practice'
  | 'games'
  | 'time-challenge'
  | 'pythagorean'
  | 'achievements'
  | 'progress'
  | 'diploma';

export type PracticeMode =
  | 'multiple-choice'
  | 'type-answer'
  | 'missing-factor'
  | 'match-pairs'
  | 'sort-multiples';

export type GameId =
  | 'balloons'
  | 'race'
  | 'memory'
  | 'space'
  | 'treasure';

export interface TableStat {
  table: number;
  studiedFacts: number[]; // multipliers 1..10 studied in Learn mode
  evaluationScores: number[]; // percentages from complete 10-question evaluations
  mastered: boolean; // >= 90% in at least 2 complete 10-question evaluations
  attempts: number;
  correct: number;
}

export interface FactStat {
  a: number;
  b: number;
  attempts: number;
  correct: number;
  wrong: number;
  lastSeen: number;
}

export interface TimeRecord {
  bestScore: number;
  bestCorrect: number;
  bestStreak: number;
}

export interface GameStat {
  bestScore: number;
  highestLevel: number;
  plays: number;
}

export interface ActivityRecord {
  id: string;
  date: string; // ISO string
  type: 'learn' | 'practice' | 'evaluation' | 'game' | 'time-challenge' | 'pythagorean';
  label: string;
  tables: number[];
  score: number;
  accuracy: number;
  starsEarned: number;
  durationSeconds: number;
}

export interface UserPreferences {
  soundEnabled: boolean;
  voiceEnabled: boolean;
  musicEnabled: boolean;
  reducedMotion: boolean;
  voiceURI?: string;
}

export type AgeGroup = '6-7' | '8-9' | '10-12';

export interface AppState {
  profileId: string;
  studentName: string;
  ageGroup: AgeGroup;
  createdAt: string;
  points: number;
  stars: number;
  currentStreak: number;
  bestStreak: number;
  tableStats: Record<number, TableStat>;
  factStats: Record<string, FactStat>;
  timeChallengeRecords: Record<30 | 60 | 120, TimeRecord>;
  gameStats: Record<GameId, GameStat>;
  unlockedTrophies: string[];
  unlockedAccessories: string[];
  equippedAccessory: string;
  practiceTimeSeconds: number;
  activityHistory: ActivityRecord[];
  masteredAllDate: string | null;
  preferences: UserPreferences;
}

export interface LevelInfo {
  level: number;
  title: string;
  minPoints: number;
  maxPoints: number;
  color: string;
  badgeBg: string;
}

export interface TableTheme {
  table: number;
  name: string;
  objectSingular: string;
  objectPlural: string;
  objectKey:
    | 'apple'
    | 'star'
    | 'banana'
    | 'leaf'
    | 'fish'
    | 'balloon'
    | 'rocket'
    | 'butterfly'
    | 'flower'
    | 'coin';
  hex: string;
  lightHex: string;
  borderHex: string;
  textHex: string;
  tip: string;
}

export interface TrophyDefinition {
  id: string;
  title: string;
  description: string;
  icon: string;
  color: string;
}

export interface AccessoryDefinition {
  id: string;
  name: string;
  description: string;
  unlockRequirement: string;
  costStars: number;
  autoUnlock?: boolean;
}
