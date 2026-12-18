import type { DailySession, StoredState, StreakStats } from '../types/domain';
import { clearAllNativePreferences, mirrorPreference } from '../native/platform';
import { getLocalDateKey } from './taskState';

export const STORAGE_KEY = 'cleartop3.v1.state';
export const API_KEY_STORAGE_KEY = 'cleartop3.v1.gemini_api_key';
export const PROXY_URL_STORAGE_KEY = 'cleartop3.v1.proxy_url';
export const MAX_STORED_SESSIONS = 60;

export function createDefaultState(): StoredState {
  return {
    version: 1,
    sessions: [],
    activeSessionId: null,
    preferences: {
      language: 'en',
      theme: 'light',
    },
  };
}

export function loadStoredState(storage: Storage = window.localStorage): StoredState {
  try {
    const raw = storage.getItem(STORAGE_KEY);
    if (!raw) return createDefaultState();

    const parsed = JSON.parse(raw) as Partial<StoredState>;
    if (!parsed || typeof parsed !== 'object') return createDefaultState();

    const sessions = Array.isArray(parsed.sessions) ? parsed.sessions : [];
    const language = parsed.preferences?.language === 'tr' ? 'tr' : 'en';
    const theme =
      parsed.preferences?.theme === 'light' ||
      parsed.preferences?.theme === 'dark' ||
      parsed.preferences?.theme === 'system'
        ? parsed.preferences.theme
        : 'light';

    const activeSessionId =
      typeof parsed.activeSessionId === 'string' &&
      sessions.some((s) => s.id === parsed.activeSessionId)
        ? parsed.activeSessionId
        : (sessions[0]?.id ?? null);

    return {
      version: 1,
      sessions,
      activeSessionId,
      preferences: { language, theme },
    };
  } catch {
    return createDefaultState();
  }
}

export function saveStoredState(
  state: StoredState,
  storage: Storage = window.localStorage
): boolean {
  try {
    const trimmed: StoredState = {
      ...state,
      version: 1,
      sessions: state.sessions.slice(0, MAX_STORED_SESSIONS),
    };
    const serialized = JSON.stringify(trimmed);
    storage.setItem(STORAGE_KEY, serialized);
    void mirrorPreference(STORAGE_KEY, serialized);
    return true;
  } catch {
    return false;
  }
}

export function loadLocalApiKey(storage: Storage = window.localStorage): string {
  try {
    return (storage.getItem(API_KEY_STORAGE_KEY) ?? '').trim();
  } catch {
    return '';
  }
}

export function saveLocalApiKey(apiKey: string, storage: Storage = window.localStorage): boolean {
  try {
    const trimmed = apiKey.trim();
    if (!trimmed) {
      storage.removeItem(API_KEY_STORAGE_KEY);
      void mirrorPreference(API_KEY_STORAGE_KEY, null);
    } else {
      storage.setItem(API_KEY_STORAGE_KEY, trimmed);
      void mirrorPreference(API_KEY_STORAGE_KEY, trimmed);
    }
    return true;
  } catch {
    return false;
  }
}

/**
 * Validates an optional backend proxy URL. Allows HTTPS endpoints (and http://localhost for local dev).
 */
export function isValidProxyEndpoint(raw: string): boolean {
  const trimmed = raw.trim();
  if (!trimmed) return true;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:') return true;
    if (
      parsed.protocol === 'http:' &&
      (parsed.hostname === 'localhost' || parsed.hostname === '127.0.0.1')
    ) {
      return true;
    }
    return false;
  } catch {
    return false;
  }
}

export function loadProxyEndpoint(storage: Storage = window.localStorage): string {
  try {
    return (storage.getItem(PROXY_URL_STORAGE_KEY) ?? '').trim();
  } catch {
    return '';
  }
}

export function saveProxyEndpoint(
  endpoint: string,
  storage: Storage = window.localStorage
): boolean {
  const trimmed = endpoint.trim();
  if (!isValidProxyEndpoint(trimmed)) return false;

  try {
    if (!trimmed) {
      storage.removeItem(PROXY_URL_STORAGE_KEY);
      void mirrorPreference(PROXY_URL_STORAGE_KEY, null);
    } else {
      storage.setItem(PROXY_URL_STORAGE_KEY, trimmed);
      void mirrorPreference(PROXY_URL_STORAGE_KEY, trimmed);
    }
    return true;
  } catch {
    return false;
  }
}

/**
 * Play Store Data Safety requirement: one-tap permanent deletion of all local user data.
 */
export function deleteAllUserData(storage: Storage = window.localStorage): void {
  try {
    storage.removeItem(STORAGE_KEY);
    storage.removeItem(API_KEY_STORAGE_KEY);
    storage.removeItem(PROXY_URL_STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
  void clearAllNativePreferences();
}

function parseDateKeyToUTC(dateKey: string): number {
  const [y, m, d] = dateKey.split('-').map(Number);
  return Date.UTC(y, (m || 1) - 1, d || 1);
}

const ONE_DAY_MS = 24 * 60 * 60 * 1000;

export function calculateStreak(
  sessions: DailySession[],
  todayDateKey: string = getLocalDateKey()
): StreakStats {
  let totalCompletedTasks = 0;
  let completedToday = 0;

  const activeDaysSet = new Set<string>();

  for (const session of sessions) {
    if (session.date) {
      activeDaysSet.add(session.date);
    }
    const completedInSession =
      session.top_3.filter((t) => t.completed).length +
      session.quick_wins.filter((t) => t.completed).length +
      session.parking_lot.filter((t) => t.completed).length;

    totalCompletedTasks += completedInSession;
    if (session.date === todayDateKey) {
      completedToday += completedInSession;
    }
  }

  if (activeDaysSet.size === 0) {
    return {
      currentStreak: 0,
      longestStreak: 0,
      totalCompletedTasks,
      completedToday,
    };
  }

  const sortedDays = Array.from(activeDaysSet).sort();

  let longestStreak = 1;
  let running = 1;
  for (let i = 1; i < sortedDays.length; i++) {
    const diff = parseDateKeyToUTC(sortedDays[i]) - parseDateKeyToUTC(sortedDays[i - 1]);
    if (diff === ONE_DAY_MS) {
      running += 1;
      if (running > longestStreak) longestStreak = running;
    } else if (diff > ONE_DAY_MS) {
      running = 1;
    }
  }

  const todayMs = parseDateKeyToUTC(todayDateKey);
  const latestMs = parseDateKeyToUTC(sortedDays[sortedDays.length - 1]);
  const gapToToday = todayMs - latestMs;

  let currentStreak = 0;
  if (gapToToday === 0 || gapToToday === ONE_DAY_MS) {
    currentStreak = 1;
    for (let i = sortedDays.length - 2; i >= 0; i--) {
      const diff = parseDateKeyToUTC(sortedDays[i + 1]) - parseDateKeyToUTC(sortedDays[i]);
      if (diff === ONE_DAY_MS) {
        currentStreak += 1;
      } else {
        break;
      }
    }
  }

  return {
    currentStreak,
    longestStreak,
    totalCompletedTasks,
    completedToday,
  };
}
