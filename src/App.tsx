import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Archive,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  History,
  Plus,
  Timer,
} from 'lucide-react';
import { COPY } from './i18n/copy';
import type { BucketType, DailySession, Language, StoredState, Theme } from './types/domain';
import {
  MAX_TOP_3,
  addTask,
  createSessionFromPlan,
  deleteTask,
  editTaskTitle,
  moveTask,
  toggleTaskCompleted,
} from './lib/taskState';
import {
  calculateStreak,
  createDefaultState,
  deleteAllUserData,
  loadStoredState,
  saveStoredState,
} from './lib/storage';
import { DEMO_SAMPLES } from './services/demoSamples';
import { organizeBrainDump } from './services/geminiService';
import { useSpeechCapture } from './hooks/useSpeechCapture';
import { formatSeconds, useFocusTimer } from './hooks/useFocusTimer';
import { useOnlineStatus } from './hooks/useOnlineStatus';
import { hideNativeSplash, syncNativeSystemBars } from './native/platform';
import { hapticLight, hapticSuccess } from './native/haptics';
import { MobileHeader } from './components/MobileHeader';
import { MobileTaskRow } from './components/MobileTaskRow';
import { VoiceCaptureDock } from './components/VoiceCaptureDock';
import { CaptureSheet } from './components/CaptureSheet';
import { FocusTimerSheet } from './components/FocusTimerSheet';
import { ParkingLotSheet } from './components/ParkingLotSheet';
import { TaskActionSheet, type SelectedTaskRef } from './components/TaskActionSheet';
import { SettingsSheet } from './components/SettingsSheet';
import { HistorySheet } from './components/HistorySheet';
import { MicPermissionSheet } from './components/MicPermissionSheet';

function resolveTheme(theme: Theme): 'light' | 'dark' {
  if (theme === 'light' || theme === 'dark') return theme;
  if (typeof window !== 'undefined' && window.matchMedia?.('(prefers-color-scheme: dark)').matches) {
    return 'dark';
  }
  return 'light';
}

export function App() {
  const [state, setState] = useState<StoredState>(() => loadStoredState());
  const [dumpText, setDumpText] = useState('');
  const [isOrganizing, setIsOrganizing] = useState(false);
  const [parseError, setParseError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  // Mobile bottom sheets
  const [captureSheetOpen, setCaptureSheetOpen] = useState(false);
  const [parkingSheetOpen, setParkingSheetOpen] = useState(false);
  const [historySheetOpen, setHistorySheetOpen] = useState(false);
  const [settingsSheetOpen, setSettingsSheetOpen] = useState(false);
  const [focusSheetOpen, setFocusSheetOpen] = useState(false);
  const [micDeniedSheetOpen, setMicDeniedSheetOpen] = useState(false);
  const [selectedTask, setSelectedTask] = useState<SelectedTaskRef | null>(null);
  const [quickWinsOpen, setQuickWinsOpen] = useState(false);
  const [addingTop3, setAddingTop3] = useState(false);
  const [top3Draft, setTop3Draft] = useState('');

  const demoIndexRef = useRef<Record<Language, number>>({ en: 0, tr: 0 });
  const noticeTimerRef = useRef<number | null>(null);
  const voiceTranscriptRef = useRef('');

  const isOnline = useOnlineStatus();
  const language = state.preferences.language;
  const copy = COPY[language];

  const activeSession = useMemo(
    () => state.sessions.find((s) => s.id === state.activeSessionId) ?? null,
    [state.sessions, state.activeSessionId]
  );

  const streak = useMemo(() => calculateStreak(state.sessions), [state.sessions]);
  const timer = useFocusTimer();

  const focusTask = useMemo(() => {
    if (!activeSession || !timer.activeTaskId) return null;
    const inTop = activeSession.top_3.find((t) => t.id === timer.activeTaskId);
    if (inTop) return { bucket: 'top_3' as const, id: inTop.id, title: inTop.title };
    const inQuick = activeSession.quick_wins.find((t) => t.id === timer.activeTaskId);
    if (inQuick) return { bucket: 'quick_wins' as const, id: inQuick.id, title: inQuick.title };
    const inPark = activeSession.parking_lot.find((t) => t.id === timer.activeTaskId);
    if (inPark) return { bucket: 'parking_lot' as const, id: inPark.id, title: inPark.title };
    return null;
  }, [activeSession, timer.activeTaskId]);

  // Persist to localStorage & native Preferences
  useEffect(() => {
    saveStoredState(state);
  }, [state]);

  // Hide native splash once mounted
  useEffect(() => {
    void hideNativeSplash();
  }, []);

  // Sync theme class + native Android StatusBar style
  useEffect(() => {
    const apply = () => {
      const next = resolveTheme(state.preferences.theme);
      document.documentElement.classList.toggle('dark', next === 'dark');
      void syncNativeSystemBars(next);
    };
    apply();

    if (state.preferences.theme !== 'system' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    mq.addEventListener('change', apply);
    return () => mq.removeEventListener('change', apply);
  }, [state.preferences.theme]);

  const showTransientNotice = useCallback((msg: string) => {
    setNotice(msg);
    if (noticeTimerRef.current) {
      window.clearTimeout(noticeTimerRef.current);
    }
    noticeTimerRef.current = window.setTimeout(() => {
      setNotice(null);
    }, 4200);
  }, []);

  const handleAppendTranscript = useCallback((chunk: string) => {
    voiceTranscriptRef.current = voiceTranscriptRef.current
      ? `${voiceTranscriptRef.current} ${chunk}`
      : chunk;
    setDumpText((prev) => (prev.trim() ? `${prev.trimEnd()} ${chunk}` : chunk));
  }, []);

  const handleSpeechError = useCallback(
    (kind: 'unsupported' | 'denied' | 'error') => {
      if (kind === 'denied') {
        setMicDeniedSheetOpen(true);
      } else if (kind === 'unsupported') {
        setCaptureSheetOpen(true);
        showTransientNotice(copy.micUnsupported);
      } else {
        showTransientNotice(copy.micError);
      }
    },
    [copy.micError, copy.micUnsupported, showTransientNotice]
  );

  const speech = useSpeechCapture(language, handleAppendTranscript, handleSpeechError);

  const runOrganize = useCallback(
    async (textToParse: string) => {
      const trimmed = textToParse.trim();
      if (!trimmed || isOrganizing) return;

      setIsOrganizing(true);
      setParseError(null);
      setCaptureSheetOpen(false);

      try {
        const result = await organizeBrainDump(trimmed, language);
        const nextSession = createSessionFromPlan({
          plan: result.plan,
          rawDump: trimmed,
          language,
          source: result.source,
        });

        setState((prev) => ({
          ...prev,
          sessions: [nextSession, ...prev.sessions],
          activeSessionId: nextSession.id,
        }));
        setDumpText('');
        voiceTranscriptRef.current = '';
        void hapticSuccess();

        if (result.source === 'fallback') {
          showTransientNotice(copy.fallbackBanner);
        }
      } catch (err) {
        const message = err instanceof Error ? err.message : String(err);
        setParseError(`${copy.errorPrefix} ${message}`);
        setCaptureSheetOpen(true);
      } finally {
        setIsOrganizing(false);
      }
    },
    [copy.errorPrefix, copy.fallbackBanner, isOrganizing, language, showTransientNotice]
  );

  const handleToggleDockMic = useCallback(() => {
    if (speech.isListening) {
      speech.stopListening();
      const captured = dumpText.trim() || voiceTranscriptRef.current.trim();
      if (captured) {
        void runOrganize(captured);
      }
    } else {
      voiceTranscriptRef.current = '';
      speech.toggleListening();
    }
  }, [dumpText, runOrganize, speech]);

  const handleTryDemo = useCallback(() => {
    if (speech.isListening) speech.stopListening();
    void hapticLight();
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
    setCaptureSheetOpen(false);
  }, [language, speech]);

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

  const handleSwipeDefer = useCallback(
    (bucket: BucketType, id: string) => {
      if (!activeSession || bucket === 'parking_lot') return;
      const item =
        bucket === 'top_3'
          ? activeSession.top_3.find((t) => t.id === id)
          : activeSession.quick_wins.find((t) => t.id === id);
      handleMoveTask(bucket, 'parking_lot', id);
      if (item) {
        showTransientNotice(copy.deferredNotice(item.title));
      }
    },
    [activeSession, copy, handleMoveTask, showTransientNotice]
  );

  const handleDeleteTask = useCallback(
    (bucket: BucketType, id: string) => {
      if (timer.activeTaskId === id) {
        timer.stop();
        setFocusSheetOpen(false);
      }
      updateActiveSession((s) => deleteTask(s, bucket, id));
    },
    [timer, updateActiveSession]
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

  const handleOpenTaskActions = useCallback(
    (bucket: BucketType, id: string) => {
      if (!activeSession) return;
      const list = activeSession[bucket];
      const found = list.find((item) => item.id === id);
      if (found) {
        setSelectedTask({ bucket, id: found.id, title: found.title });
      }
    },
    [activeSession]
  );

  const handleStartFocus = useCallback(
    (taskId: string) => {
      if (timer.activeTaskId !== taskId) {
        timer.startForTask(taskId);
      }
      setFocusSheetOpen(true);
    },
    [timer]
  );

  const handleDeleteAllData = useCallback(() => {
    deleteAllUserData();
    timer.stop();
    setState(createDefaultState());
    setDumpText('');
    setFocusSheetOpen(false);
    setParkingSheetOpen(false);
    setHistorySheetOpen(false);
    showTransientNotice(copy.deleteAllDone);
  }, [copy.deleteAllDone, showTransientNotice, timer]);

  const top3Done = activeSession ? activeSession.top_3.filter((t) => t.completed).length : 0;
  const top3Total = activeSession ? activeSession.top_3.length : 0;
  const allTop3Complete = top3Total > 0 && top3Done === top3Total;

  return (
    <div className="mx-auto min-h-[100dvh] w-full max-w-[540px] bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      <MobileHeader
        copy={copy}
        language={language}
        top3Done={top3Done}
        top3Total={top3Total}
        isOnline={isOnline}
        onOpenSettings={() => setSettingsSheetOpen(true)}
      />

      {/* Main single-column thumb-friendly viewport */}
      <main className="px-5 pt-2 pb-36">
        {/* Running focus timer compact pill when sheet is minimized */}
        {focusTask && !focusSheetOpen && (
          <button
            type="button"
            onClick={() => setFocusSheetOpen(true)}
            className="surface-elevated animate-fade-up mb-4 flex h-12 w-full items-center justify-between rounded-2xl px-4 text-left"
          >
            <span className="flex min-w-0 items-center gap-2.5">
              <Timer className="h-4 w-4 shrink-0 text-[var(--accent)]" aria-hidden="true" />
              <span className="truncate text-[14px] font-medium text-[var(--text-primary)]">
                {focusTask.title}
              </span>
            </span>
            <span className="ml-3 font-mono text-[14px] font-medium tabular-nums text-[var(--accent)]">
              {formatSeconds(timer.remainingSeconds)}
            </span>
          </button>
        )}

        {/* Transient status toast */}
        {notice && (
          <div
            role="status"
            aria-live="polite"
            className="surface-elevated animate-fade-up mb-5 rounded-2xl px-4 py-3 text-[13px] leading-[1.45] text-[var(--text-secondary)]"
          >
            {notice}
          </div>
        )}

        {/* ORGANIZING STATE: Subtle shimmer skeleton */}
        {isOrganizing ? (
          <section aria-busy="true" aria-label={copy.organizing} className="space-y-4 pt-4">
            <p className="text-[13px] font-medium text-[var(--text-secondary)]">
              {copy.organizingSubtitle}
            </p>
            {[0, 1, 2].map((i) => (
              <div
                key={i}
                className="animate-shimmer hairline-b flex items-center gap-3 py-4"
              >
                <span className="h-5 w-5 rounded-full bg-black/10 dark:bg-white/10" />
                <div className="flex-1 space-y-2">
                  <div className="h-4 w-3/4 rounded-full bg-black/10 dark:bg-white/10" />
                  <div className="h-3 w-1/2 rounded-full bg-black/5 dark:bg-white/5" />
                </div>
              </div>
            ))}
          </section>
        ) : !activeSession ? (
          /* EMPTY STATE */
          <section className="animate-fade-up pt-12 pb-6">
            <h2 className="text-[22px] font-semibold tracking-[-0.02em] text-[var(--text-primary)]">
              {copy.emptyStateTitle}
            </h2>
            <p className="mt-2 max-w-[340px] text-[15px] leading-[1.55] text-[var(--text-secondary)]">
              {copy.emptyStateSubtitle}
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={handleTryDemo}
                className="h-12 rounded-full bg-[var(--accent)] px-5 text-[15px] font-medium text-white transition-transform active:scale-[0.98]"
              >
                {copy.tryDemo}
              </button>
              <button
                type="button"
                onClick={() => setCaptureSheetOpen(true)}
                className="surface-elevated h-12 rounded-full px-5 text-[15px] font-medium text-[var(--text-primary)]"
              >
                {copy.typeDump}
              </button>
            </div>
          </section>
        ) : (
          /* ACTIVE HOME SCREEN */
          <div className="animate-fade-up space-y-6">
            {/* Calm focus tip hairline */}
            {activeSession.focus_tip && (
              <div className="border-l-2 border-[var(--accent)] pl-3.5">
                <p className="text-[14px] leading-[1.5] text-[var(--text-secondary)]">
                  {activeSession.focus_tip}
                </p>
              </div>
            )}

            {/* TOP 3 ACTIONS */}
            <section aria-labelledby="top3-heading">
              <div className="mb-1 flex items-center justify-between">
                <h2
                  id="top3-heading"
                  className="text-[12px] font-semibold uppercase tracking-[0.08em] text-[var(--text-secondary)]"
                >
                  {copy.top3Title}
                </h2>
                {activeSession.top_3.length < MAX_TOP_3 && !addingTop3 && (
                  <button
                    type="button"
                    onClick={() => setAddingTop3(true)}
                    className="inline-flex h-9 items-center gap-1 rounded-full px-2 text-[12px] font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                  >
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{copy.addTaskButton}</span>
                  </button>
                )}
              </div>

              {allTop3Complete && (
                <div className="surface-elevated my-2 flex items-center gap-2.5 rounded-2xl px-4 py-3 text-[14px]">
                  <CheckCircle2
                    className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400"
                    aria-hidden="true"
                  />
                  <span>
                    <strong className="font-medium">{copy.allDoneTitle}</strong>{' '}
                    <span className="text-[var(--text-secondary)]">{copy.allDoneSubtitle}</span>
                  </span>
                </div>
              )}

              <ul>
                {activeSession.top_3.map((task) => (
                  <MobileTaskRow
                    key={task.id}
                    id={task.id}
                    bucket="top_3"
                    title={task.title}
                    subtitle={task.reason}
                    estimateLabel={copy.minutesShort(task.estimate_min)}
                    completed={task.completed}
                    isFocusActive={timer.activeTaskId === task.id}
                    copy={copy}
                    onToggleComplete={handleToggleComplete}
                    onSwipeDefer={handleSwipeDefer}
                    onOpenActions={handleOpenTaskActions}
                    onStartFocus={handleStartFocus}
                  />
                ))}
              </ul>

              {addingTop3 && (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (top3Draft.trim()) {
                      handleAddTask('top_3', top3Draft);
                      setTop3Draft('');
                    }
                    setAddingTop3(false);
                  }}
                  className="mt-2.5 flex items-center gap-2"
                >
                  <input
                    type="text"
                    autoFocus
                    value={top3Draft}
                    onChange={(e) => setTop3Draft(e.target.value)}
                    onBlur={() => {
                      if (!top3Draft.trim()) setAddingTop3(false);
                    }}
                    placeholder={copy.addTaskPlaceholder}
                    className="hairline-all h-12 flex-1 rounded-full bg-[var(--bg-surface)] px-4 text-[15px] text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none"
                  />
                  <button
                    type="submit"
                    disabled={!top3Draft.trim()}
                    className="h-12 rounded-full bg-[var(--accent)] px-4 text-[14px] font-medium text-white disabled:opacity-40"
                  >
                    {copy.addTaskButton}
                  </button>
                </form>
              )}
            </section>

            {/* COLLAPSIBLE QUICK WINS (<5m) ROW */}
            {activeSession.quick_wins.length > 0 && (
              <section aria-labelledby="quick-wins-heading">
                <button
                  type="button"
                  onClick={() => {
                    void hapticLight();
                    setQuickWinsOpen((prev) => !prev);
                  }}
                  aria-expanded={quickWinsOpen}
                  className="hairline-b flex h-12 w-full items-center justify-between text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
                >
                  <span className="flex items-center gap-2">
                    {quickWinsOpen ? (
                      <ChevronDown className="h-4 w-4 text-[var(--text-secondary)]" aria-hidden="true" />
                    ) : (
                      <ChevronRight className="h-4 w-4 text-[var(--text-secondary)]" aria-hidden="true" />
                    )}
                    <span
                      id="quick-wins-heading"
                      className="text-[13px] font-semibold text-[var(--text-primary)]"
                    >
                      {copy.quickWinsTitle}
                    </span>
                    <span className="text-[12px] text-[var(--text-secondary)]">
                      {copy.quickWinsSubtitle}
                    </span>
                  </span>
                  <span className="font-mono text-[12px] tabular-nums text-[var(--text-secondary)]">
                    {activeSession.quick_wins.filter((t) => t.completed).length}/
                    {activeSession.quick_wins.length}
                  </span>
                </button>

                {quickWinsOpen && (
                  <ul className="animate-fade-up pt-1">
                    {activeSession.quick_wins.map((task) => (
                      <MobileTaskRow
                        key={task.id}
                        id={task.id}
                        bucket="quick_wins"
                        title={task.title}
                        estimateLabel={copy.minutesShort(task.estimate_min)}
                        completed={task.completed}
                        isFocusActive={timer.activeTaskId === task.id}
                        copy={copy}
                        onToggleComplete={handleToggleComplete}
                        onSwipeDefer={handleSwipeDefer}
                        onOpenActions={handleOpenTaskActions}
                        onStartFocus={handleStartFocus}
                      />
                    ))}
                  </ul>
                )}
              </section>
            )}

            {/* COMPACT PARKING LOT & HISTORY PILLS */}
            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => {
                  void hapticLight();
                  setParkingSheetOpen(true);
                }}
                className="surface-elevated inline-flex h-12 items-center gap-2 rounded-full px-4 text-[14px] font-medium text-[var(--text-primary)] transition-transform active:scale-[0.98]"
              >
                <Archive className="h-4 w-4 text-[var(--text-secondary)]" aria-hidden="true" />
                <span>{copy.parkingLotTitle}</span>
                <span className="font-mono text-[12px] tabular-nums text-[var(--text-secondary)]">
                  {activeSession.parking_lot.length}
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  void hapticLight();
                  setHistorySheetOpen(true);
                }}
                className="surface-elevated inline-flex h-12 items-center gap-2 rounded-full px-4 text-[14px] font-medium text-[var(--text-secondary)] transition-transform active:scale-[0.98]"
              >
                <History className="h-4 w-4" aria-hidden="true" />
                <span>{copy.history}</span>
                {streak.currentStreak > 0 && (
                  <span className="font-mono text-[12px] tabular-nums text-[var(--text-primary)]">
                    · {copy.streakDays(streak.currentStreak)}
                  </span>
                )}
              </button>
            </div>
          </div>
        )}
      </main>

      {/* PERSISTENT THUMB-ZONE VOICE CAPTURE DOCK */}
      <VoiceCaptureDock
        copy={copy}
        isListening={speech.isListening}
        isOrganizing={isOrganizing}
        interimTranscript={speech.interimTranscript}
        liveTranscript={dumpText}
        onToggleMic={handleToggleDockMic}
        onOpenTypeSheet={() => {
          setParseError(null);
          setCaptureSheetOpen(true);
        }}
        onTryDemo={handleTryDemo}
      />

      {/* BOTTOM SHEETS */}
      <CaptureSheet
        open={captureSheetOpen}
        copy={copy}
        value={dumpText}
        interimTranscript={speech.interimTranscript}
        isListening={speech.isListening}
        isParsing={isOrganizing}
        parseError={parseError}
        onChange={setDumpText}
        onToggleMic={speech.toggleListening}
        onSubmit={() => void runOrganize(dumpText)}
        onClose={() => setCaptureSheetOpen(false)}
      />

      <FocusTimerSheet
        open={focusSheetOpen && Boolean(focusTask)}
        copy={copy}
        taskTitle={focusTask?.title ?? ''}
        remainingSeconds={timer.remainingSeconds}
        isRunning={timer.isRunning}
        isFinished={timer.isFinished}
        onTogglePause={timer.togglePause}
        onReset={timer.reset}
        onCompleteTask={() => {
          if (focusTask) {
            handleToggleComplete(focusTask.bucket, focusTask.id);
            timer.stop();
          }
        }}
        onClose={() => setFocusSheetOpen(false)}
      />

      <ParkingLotSheet
        open={parkingSheetOpen}
        copy={copy}
        items={activeSession?.parking_lot ?? []}
        onPromoteToTop3={(id) => handleMoveTask('parking_lot', 'top_3', id)}
        onDelete={(id) => handleDeleteTask('parking_lot', id)}
        onAdd={(title) => handleAddTask('parking_lot', title)}
        onClose={() => setParkingSheetOpen(false)}
      />

      <TaskActionSheet
        task={selectedTask}
        copy={copy}
        onSaveTitle={handleEditTitle}
        onMove={handleMoveTask}
        onDelete={handleDeleteTask}
        onClose={() => setSelectedTask(null)}
      />

      <HistorySheet
        open={historySheetOpen}
        copy={copy}
        language={language}
        sessions={state.sessions}
        activeSessionId={state.activeSessionId}
        streak={streak}
        onSelectSession={(id) => {
          setState((prev) => ({ ...prev, activeSessionId: id }));
          setNotice(null);
        }}
        onDeleteSession={(id) => {
          setState((prev) => {
            const remaining = prev.sessions.filter((s) => s.id !== id);
            return {
              ...prev,
              sessions: remaining,
              activeSessionId:
                prev.activeSessionId === id ? (remaining[0]?.id ?? null) : prev.activeSessionId,
            };
          });
        }}
        onClose={() => setHistorySheetOpen(false)}
      />

      <SettingsSheet
        open={settingsSheetOpen}
        copy={copy}
        language={language}
        theme={state.preferences.theme}
        onLanguageChange={(nextLang) =>
          setState((prev) => ({
            ...prev,
            preferences: { ...prev.preferences, language: nextLang },
          }))
        }
        onThemeChange={(nextTheme) =>
          setState((prev) => ({
            ...prev,
            preferences: { ...prev.preferences, theme: nextTheme },
          }))
        }
        onDeleteAllData={handleDeleteAllData}
        onClose={() => setSettingsSheetOpen(false)}
      />

      <MicPermissionSheet
        open={micDeniedSheetOpen}
        copy={copy}
        onUseText={() => setCaptureSheetOpen(true)}
        onClose={() => setMicDeniedSheetOpen(false)}
      />
    </div>
  );
}

export default App;
