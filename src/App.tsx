import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Plus, Sparkles } from 'lucide-react';
import { COPY } from './i18n/copy';
import type { BucketType, DailySession, Language, StoredState, Theme } from './types/domain';
import {
  addTask,
  createSessionFromPlan,
  deleteTask,
  editTaskTitle,
  moveTask,
  toggleTaskCompleted,
} from './lib/taskState';
import { calculateStreak, loadStoredState, saveStoredState } from './lib/storage';
import { DEMO_SAMPLES } from './services/demoSamples';
import { organizeBrainDump } from './services/geminiService';
import { useSpeechCapture } from './hooks/useSpeechCapture';
import { Header } from './components/Header';
import { CaptureComposer } from './components/CaptureComposer';
import { TaskBoard } from './components/TaskBoard';
import { HistoryDrawer } from './components/HistoryDrawer';
import { SettingsModal } from './components/SettingsModal';

function resolveTheme(theme: Theme): 'light' | 'dark' {
  if (theme === 'light' || theme === 'dark') return theme;
  if (typeof window !== 'undefined' && window.matchMedia?.('(prefers-color-scheme: dark)').matches) {
    return 'dark';
  }
  return 'light';
}

function formatTodayHeading(language: Language): string {
  return new Intl.DateTimeFormat(language === 'tr' ? 'tr-TR' : 'en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  }).format(new Date());
}

export function App() {
  const [state, setState] = useState<StoredState>(() => loadStoredState());
  const [dumpText, setDumpText] = useState('');
  const [isComposerOpen, setIsComposerOpen] = useState(() => state.sessions.length === 0);
  const [isParsing, setIsParsing] = useState(false);
  const [parseError, setParseError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [resolvedTheme, setResolvedTheme] = useState<'light' | 'dark'>(() =>
    resolveTheme(state.preferences.theme)
  );

  const demoIndexRef = useRef<Record<Language, number>>({ en: 0, tr: 0 });
  const noticeTimerRef = useRef<number | null>(null);

  const language = state.preferences.language;
  const copy = COPY[language];

  const activeSession = useMemo(
    () => state.sessions.find((s) => s.id === state.activeSessionId) ?? null,
    [state.sessions, state.activeSessionId]
  );

  const streak = useMemo(() => calculateStreak(state.sessions), [state.sessions]);

  // Persist to localStorage on state changes
  useEffect(() => {
    saveStoredState(state);
  }, [state]);

  // Sync dark/light class with documentElement + system preference changes
  useEffect(() => {
    const apply = () => {
      const next = resolveTheme(state.preferences.theme);
      setResolvedTheme(next);
      document.documentElement.classList.toggle('dark', next === 'dark');
    };
    apply();

    if (state.preferences.theme !== 'system' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    mq.addEventListener('change', apply);
    return () => mq.removeEventListener('change', apply);
  }, [state.preferences.theme]);

  // Close overlays with Escape
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (settingsOpen) setSettingsOpen(false);
        else if (historyOpen) setHistoryOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [historyOpen, settingsOpen]);

  const showTransientNotice = useCallback((msg: string) => {
    setNotice(msg);
    if (noticeTimerRef.current) {
      window.clearTimeout(noticeTimerRef.current);
    }
    noticeTimerRef.current = window.setTimeout(() => {
      setNotice(null);
    }, 4500);
  }, []);

  const handleAppendTranscript = useCallback((chunk: string) => {
    setDumpText((prev) => (prev.trim() ? `${prev.trimEnd()} ${chunk}` : chunk));
  }, []);

  const speech = useSpeechCapture(language, handleAppendTranscript);

  const updateActiveSession = useCallback(
    (updater: (session: DailySession) => DailySession) => {
      setState((prev) => {
        if (!prev.activeSessionId) return prev;
        return {
          ...prev,
          sessions: prev.sessions.map((s) =>
            s.id === prev.activeSessionId ? updater(s) : s
          ),
        };
      });
    },
    []
  );

  const handleOrganize = useCallback(async () => {
    if (!dumpText.trim() || isParsing) return;
    if (speech.isListening) speech.stopListening();

    setIsParsing(true);
    setParseError(null);
    setNotice(null);

    try {
      const result = await organizeBrainDump(dumpText, language);
      const nextSession = createSessionFromPlan({
        plan: result.plan,
        rawDump: dumpText,
        language,
        source: result.source,
      });

      setState((prev) => ({
        ...prev,
        sessions: [nextSession, ...prev.sessions],
        activeSessionId: nextSession.id,
      }));
      setDumpText('');
      setIsComposerOpen(false);

      if (result.warning) {
        showTransientNotice(copy.fallbackBanner);
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      setParseError(`${copy.errorPrefix} ${message}`);
    } finally {
      setIsParsing(false);
    }
  }, [copy.errorPrefix, copy.fallbackBanner, dumpText, isParsing, language, showTransientNotice, speech]);

  const handleTryDemo = useCallback(() => {
    if (speech.isListening) speech.stopListening();
    setParseError(null);
    setNotice(null);

    const samples = DEMO_SAMPLES[language];
    const idx = demoIndexRef.current[language] % samples.length;
    demoIndexRef.current[language] = idx + 1;
    const sample = samples[idx];

    const demoSession = createSessionFromPlan({
      plan: sample.plan,
      rawDump: sample.rawDump,
      language,
      source: 'demo',
    });

    setState((prev) => ({
      ...prev,
      sessions: [demoSession, ...prev.sessions],
      activeSessionId: demoSession.id,
    }));
    setDumpText('');
    setIsComposerOpen(false);
  }, [language, speech]);

  const handleToggleComplete = useCallback(
    (bucket: BucketType, id: string) => {
      updateActiveSession((s) => toggleTaskCompleted(s, bucket, id));
    },
    [updateActiveSession]
  );

  const handleEditTitle = useCallback(
    (bucket: BucketType, id: string, nextTitle: string) => {
      updateActiveSession((s) => editTaskTitle(s, bucket, id, nextTitle));
    },
    [updateActiveSession]
  );

  const handleMoveTask = useCallback(
    (from: BucketType, to: BucketType, id: string) => {
      setState((prev) => {
        const current = prev.sessions.find((s) => s.id === prev.activeSessionId);
        if (!current) return prev;
        const result = moveTask(current, from, to, id, { mode: 'swap' });
        if (!result.moved) return prev;

        if (result.demotedTask) {
          showTransientNotice(copy.demotedNotice(result.demotedTask.title));
        }

        return {
          ...prev,
          sessions: prev.sessions.map((s) => (s.id === current.id ? result.session : s)),
        };
      });
    },
    [copy, showTransientNotice]
  );

  const handleDeleteTask = useCallback(
    (bucket: BucketType, id: string) => {
      updateActiveSession((s) => deleteTask(s, bucket, id));
    },
    [updateActiveSession]
  );

  const handleAddTask = useCallback(
    (bucket: BucketType, title: string) => {
      setState((prev) => {
        const current = prev.sessions.find((s) => s.id === prev.activeSessionId);
        if (!current) return prev;
        const result = addTask(current, bucket, title);
        if (!result.added) {
          if (result.error === 'TOP3_FULL') {
            showTransientNotice(copy.top3FullNotice);
          }
          return prev;
        }
        return {
          ...prev,
          sessions: prev.sessions.map((s) => (s.id === current.id ? result.session : s)),
        };
      });
    },
    [copy.top3FullNotice, showTransientNotice]
  );

  const handleLanguageChange = useCallback((nextLang: Language) => {
    setState((prev) => ({
      ...prev,
      preferences: { ...prev.preferences, language: nextLang },
    }));
  }, []);

  const handleThemeChange = useCallback((nextTheme: Theme) => {
    setState((prev) => ({
      ...prev,
      preferences: { ...prev.preferences, theme: nextTheme },
    }));
  }, []);

  const handleToggleTheme = useCallback(() => {
    const nextTheme: Theme = resolvedTheme === 'dark' ? 'light' : 'dark';
    handleThemeChange(nextTheme);
  }, [handleThemeChange, resolvedTheme]);

  const handleSelectSession = useCallback((id: string) => {
    setState((prev) => ({ ...prev, activeSessionId: id }));
    setIsComposerOpen(false);
    setNotice(null);
  }, []);

  const handleDeleteSession = useCallback((id: string) => {
    setState((prev) => {
      const remaining = prev.sessions.filter((s) => s.id !== id);
      const nextActive =
        prev.activeSessionId === id ? (remaining[0]?.id ?? null) : prev.activeSessionId;
      if (remaining.length === 0) {
        setIsComposerOpen(true);
      }
      return {
        ...prev,
        sessions: remaining,
        activeSessionId: nextActive,
      };
    });
  }, []);

  return (
    <div className="min-h-screen bg-[#faf9f7] text-zinc-900 transition-colors dark:bg-[#111113] dark:text-zinc-100">
      <Header
        copy={copy}
        language={language}
        resolvedTheme={resolvedTheme}
        theme={state.preferences.theme}
        streak={streak}
        sessionCount={state.sessions.length}
        onLanguageChange={handleLanguageChange}
        onToggleTheme={handleToggleTheme}
        onOpenHistory={() => setHistoryOpen(true)}
        onOpenSettings={() => setSettingsOpen(true)}
      />

      <main className="mx-auto max-w-[760px] px-4 pt-8 pb-20 sm:px-6 sm:pt-12">
        {/* Page heading row */}
        <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-[12px] font-medium text-zinc-500 dark:text-zinc-400">
              {formatTodayHeading(language)}
            </p>
            <h1 className="mt-0.5 text-[24px] font-semibold tracking-[-0.025em] text-zinc-900 dark:text-zinc-100">
              {activeSession ? copy.today : copy.emptyStateTitle}
            </h1>
            {!activeSession && (
              <p className="mt-1.5 max-w-[540px] text-[14px] leading-[1.55] text-zinc-500 dark:text-zinc-400">
                {copy.emptyStateSubtitle}
              </p>
            )}
          </div>

          {activeSession && !isComposerOpen && (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleTryDemo}
                className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-stone-200 bg-white px-3 text-[12px] font-medium text-zinc-700 transition-colors hover:bg-stone-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800 dark:focus-visible:ring-zinc-100"
              >
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{copy.tryAnotherDemo}</span>
              </button>
              <button
                type="button"
                onClick={() => setIsComposerOpen(true)}
                className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-zinc-900 px-3 text-[12px] font-medium text-white transition-colors hover:bg-zinc-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-white dark:focus-visible:ring-zinc-100"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{copy.newDump}</span>
              </button>
            </div>
          )}
        </div>

        {/* Capture composer */}
        {(isComposerOpen || !activeSession) && (
          <div className="mb-10">
            <CaptureComposer
              copy={copy}
              value={dumpText}
              interimTranscript={speech.interimTranscript}
              isListening={speech.isListening}
              isSpeechSupported={speech.isSupported}
              speechError={speech.error}
              isParsing={isParsing}
              parseError={parseError}
              hasActiveSession={Boolean(activeSession)}
              onChange={setDumpText}
              onToggleMic={speech.toggleListening}
              onSubmit={handleOrganize}
              onTryDemo={handleTryDemo}
              onClearError={() => {
                setParseError(null);
                speech.clearError();
              }}
            />
          </div>
        )}

        {/* Active session task board */}
        {activeSession && (
          <TaskBoard
            key={activeSession.id}
            session={activeSession}
            copy={copy}
            notice={notice}
            onToggleComplete={handleToggleComplete}
            onEditTitle={handleEditTitle}
            onMove={handleMoveTask}
            onDelete={handleDeleteTask}
            onAddTask={handleAddTask}
          />
        )}
      </main>

      <HistoryDrawer
        open={historyOpen}
        copy={copy}
        language={language}
        sessions={state.sessions}
        activeSessionId={state.activeSessionId}
        streak={streak}
        onSelectSession={handleSelectSession}
        onDeleteSession={handleDeleteSession}
        onClose={() => setHistoryOpen(false)}
      />

      <SettingsModal
        open={settingsOpen}
        copy={copy}
        language={language}
        theme={state.preferences.theme}
        onLanguageChange={handleLanguageChange}
        onThemeChange={handleThemeChange}
        onClose={() => setSettingsOpen(false)}
      />
    </div>
  );
}

export default App;
