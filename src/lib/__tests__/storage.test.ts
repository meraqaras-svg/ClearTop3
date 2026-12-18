import { beforeEach, describe, expect, it } from 'vitest';
import {
  STORAGE_KEY,
  calculateStreak,
  createDefaultState,
  deleteAllUserData,
  isValidProxyEndpoint,
  loadLocalApiKey,
  loadProxyEndpoint,
  loadStoredState,
  saveLocalApiKey,
  saveProxyEndpoint,
  saveStoredState,
} from '../storage';
import { createSessionFromPlan } from '../taskState';

function makeDatedSession(date: string, completedCount = 0) {
  const session = createSessionFromPlan({
    rawDump: 'dump',
    language: 'en',
    source: 'demo',
    plan: {
      top_3: [
        { title: 'A', estimate_min: 20, reason: 'R' },
        { title: 'B', estimate_min: 20, reason: 'R' },
      ],
      quick_wins: [],
      parking_lot: [],
      focus_tip: 'Tip',
    },
  });
  session.date = date;
  for (let i = 0; i < completedCount && i < session.top_3.length; i++) {
    session.top_3[i].completed = true;
  }
  return session;
}

describe('localStorage persistence', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('saves and reloads state round-trip', () => {
    const session = makeDatedSession('2026-12-18', 1);
    const state = {
      ...createDefaultState(),
      sessions: [session],
      activeSessionId: session.id,
      preferences: { language: 'tr' as const, theme: 'dark' as const },
    };

    expect(saveStoredState(state)).toBe(true);
    const loaded = loadStoredState();

    expect(loaded.sessions).toHaveLength(1);
    expect(loaded.activeSessionId).toBe(session.id);
    expect(loaded.preferences.language).toBe('tr');
    expect(loaded.preferences.theme).toBe('dark');
  });

  it('recovers gracefully from corrupted JSON in localStorage', () => {
    window.localStorage.setItem(STORAGE_KEY, '{not valid json');
    const loaded = loadStoredState();
    expect(loaded.sessions).toEqual([]);
    expect(loaded.activeSessionId).toBeNull();
  });

  it('saves and clears local API key safely', () => {
    expect(loadLocalApiKey()).toBe('');
    saveLocalApiKey('  test-key-123  ');
    expect(loadLocalApiKey()).toBe('test-key-123');
    saveLocalApiKey('   ');
    expect(loadLocalApiKey()).toBe('');
  });

  it('validates and stores HTTPS proxy endpoints and wipes all data on deleteAllUserData', () => {
    expect(isValidProxyEndpoint('https://api.cleartop3.app/clarify')).toBe(true);
    expect(isValidProxyEndpoint('http://localhost:8787/clarify')).toBe(true);
    expect(isValidProxyEndpoint('http://insecure.example.com/clarify')).toBe(false);
    expect(isValidProxyEndpoint('javascript:alert(1)')).toBe(false);

    expect(saveProxyEndpoint('http://insecure.example.com')).toBe(false);
    expect(saveProxyEndpoint('https://api.cleartop3.app/clarify')).toBe(true);
    expect(loadProxyEndpoint()).toBe('https://api.cleartop3.app/clarify');

    const session = makeDatedSession('2026-12-18', 1);
    saveStoredState({
      ...createDefaultState(),
      sessions: [session],
      activeSessionId: session.id,
    });
    saveLocalApiKey('user-key');

    deleteAllUserData();

    expect(loadStoredState().sessions).toEqual([]);
    expect(loadLocalApiKey()).toBe('');
    expect(loadProxyEndpoint()).toBe('');
  });
});

describe('calculateStreak', () => {
  it('computes active streak across consecutive days including today', () => {
    const sessions = [
      makeDatedSession('2026-12-16', 1),
      makeDatedSession('2026-12-17', 2),
      makeDatedSession('2026-12-18', 1),
    ];
    const stats = calculateStreak(sessions, '2026-12-18');
    expect(stats.currentStreak).toBe(3);
    expect(stats.longestStreak).toBe(3);
    expect(stats.totalCompletedTasks).toBe(4);
    expect(stats.completedToday).toBe(1);
  });

  it('keeps streak alive when latest session was yesterday', () => {
    const sessions = [
      makeDatedSession('2026-12-16', 1),
      makeDatedSession('2026-12-17', 1),
    ];
    const stats = calculateStreak(sessions, '2026-12-18');
    expect(stats.currentStreak).toBe(2);
    expect(stats.longestStreak).toBe(2);
  });

  it('resets currentStreak to 0 when latest session is older than yesterday', () => {
    const sessions = [
      makeDatedSession('2026-12-10', 1),
      makeDatedSession('2026-12-11', 1),
      makeDatedSession('2026-12-12', 1),
    ];
    const stats = calculateStreak(sessions, '2026-12-18');
    expect(stats.currentStreak).toBe(0);
    expect(stats.longestStreak).toBe(3);
  });
});
