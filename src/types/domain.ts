export type Language = 'en' | 'tr';

export type Theme = 'light' | 'dark' | 'system';

export type BucketType = 'top_3' | 'quick_wins' | 'parking_lot';

export interface TopTask {
  id: string;
  title: string;
  estimate_min: number;
  reason: string;
  completed: boolean;
  completedAt?: string;
}

export interface QuickWinTask {
  id: string;
  title: string;
  estimate_min: number;
  completed: boolean;
  completedAt?: string;
}

export interface ParkingLotItem {
  id: string;
  title: string;
  suggested_when: string;
  completed: boolean;
  completedAt?: string;
}

export interface ParsedPlan {
  top_3: Array<{
    title: string;
    estimate_min: number;
    reason: string;
  }>;
  quick_wins: Array<{
    title: string;
    estimate_min: number;
  }>;
  parking_lot: Array<{
    title: string;
    suggested_when: string;
  }>;
  focus_tip: string;
}

export type PlanSource = 'gemini' | 'demo' | 'fallback';

export interface DailySession {
  id: string;
  date: string; // YYYY-MM-DD in local time
  language: Language;
  rawDump: string;
  top_3: TopTask[];
  quick_wins: QuickWinTask[];
  parking_lot: ParkingLotItem[];
  focus_tip: string;
  source: PlanSource;
  createdAt: string;
  updatedAt: string;
}

export interface UserPreferences {
  language: Language;
  theme: Theme;
}

export interface StoredState {
  version: number;
  sessions: DailySession[];
  activeSessionId: string | null;
  preferences: UserPreferences;
}

export interface StreakStats {
  currentStreak: number;
  longestStreak: number;
  totalCompletedTasks: number;
  completedToday: number;
}
