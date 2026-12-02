export type TabId =
  | 'inicio'
  | 'hoy'
  | 'progreso'
  | 'entrenar'
  | 'nutricion'
  | 'educar'
  | 'comunidad'
  | 'logros';

export type FocusMode = 'hipertrofia' | 'fuerza' | 'habilidad';

export type PatternId = 'empuje' | 'tiron' | 'sentadilla' | 'fondo' | 'core';

export type LeverageOption = 'ninguna' | 'media' | 'pesada';

export interface MotivationPair {
  id: string;
  theme: string;
  sportWhy: string;
  nutritionWhy: string;
  dailyChallenge: string;
}

export interface RankingEntry {
  id: string;
  name: string;
  initials: string;
  points: number;
  mealsLogged: number;
  streakDays: number;
  highlightLabel: string;
  isCurrentUser?: boolean;
}

export interface BiomechanicalCriterion {
  id: string;
  title: string;
  detail: string;
}

export interface ProgressionLevel {
  level: number;
  name: string;
  targetLabel: string;
  status: 'completed' | 'active' | 'locked';
  criteria: BiomechanicalCriterion[];
}

export interface ProgressionPattern {
  id: PatternId;
  label: string;
  treeTitle: string;
  autonomyLabel: string;
  description: string;
  demoImageUrl: string;
  executionSteps: [string, string, string];
  levels: ProgressionLevel[];
}

export interface LoggedSet {
  setNumber: number;
  reps: number;
  rir: number;
  note: string;
  status: 'done' | 'active' | 'pending';
}

export interface SessionExercise {
  id: string;
  order: number;
  pattern: string;
  name: string;
  levelLabel: string;
  leverage: string;
  fallbackLevelLabel: string;
  fallbackName: string;
  tempo: string;
  tempoPhases: [number, number, number];
  targetReps: number;
  biomechanicalCue: string;
  demoImageUrl: string;
  executionSteps: [string, string, string];
  sets: LoggedSet[];
  fatigueAlert?: boolean;
}

export interface MealAnalysisResult {
  id: string;
  dishName: string;
  mealSlot?: string;
  proteinGrams: number;
  carbsGrams: number;
  fatsGrams: number;
  calories: number;
  leucineThresholdMet: boolean;
  synthesisScore: number;
  rankingPoints: number;
  insight: string;
  timestamp: string;
  previewUrl?: string;
}

export interface MicroLearningModule {
  id: string;
  category: string;
  title: string;
  icon: string;
  body: string;
  application: string;
}

export interface MacrocyclePhase {
  id: string;
  badge: string;
  weeks: string;
  title: string;
  description: string;
  isCurrent: boolean;
}

export interface EffortRoom {
  id: string;
  block: string;
  title: string;
  description: string;
  participants: number;
  capacity: number;
  joined: boolean;
  leaderName?: string;
  leaderInitials?: string;
  leaderStatus?: string;
  remainingSeconds?: number;
  avatars?: string[];
}

export interface TechnicalFeedbackItem {
  id: string;
  author: string;
  text: string;
  timeAgo: string;
}

export interface TechnicalPost {
  id: string;
  author: string;
  initials: string;
  verifiedTime: string;
  badge: string;
  imageUrl: string;
  metrics: string[];
  caption: string;
  validationsCount: number;
  validatedByMe: boolean;
  feedbacks: TechnicalFeedbackItem[];
}

export interface Companion {
  id: string;
  name: string;
  initials: string;
  status: string;
  accentBg: 'primary' | 'secondary';
  lastCueSent?: string;
}

export interface MasteryMilestone {
  id: string;
  title: string;
  patternTag: string;
  summary: string;
  detail: string;
  status: 'consolidated' | 'in_progress';
  progressPct?: number;
  tone: 'emerald' | 'cyan' | 'neutral';
  icon: string;
}

export interface MasteryNote {
  id: string;
  text: string;
  date: string;
  pattern: string;
}

export interface ToastMessage {
  id: number;
  text: string;
  tone?: 'success' | 'info' | 'error';
}
