import { useState } from 'react';
import { CheckCircle2, ChevronDown, ChevronRight, Plus } from 'lucide-react';
import type { Copy } from '../i18n/copy';
import type { BucketType, DailySession } from '../types/domain';
import { MAX_TOP_3 } from '../lib/taskState';
import { useFocusTimer } from '../hooks/useFocusTimer';
import { TaskRow } from './TaskRow';

interface TaskBoardProps {
  session: DailySession;
  copy: Copy;
  notice: string | null;
  onToggleComplete: (bucket: BucketType, id: string) => void;
  onEditTitle: (bucket: BucketType, id: string, nextTitle: string) => void;
  onMove: (from: BucketType, to: BucketType, id: string) => void;
  onDelete: (bucket: BucketType, id: string) => void;
  onAddTask: (bucket: BucketType, title: string) => void;
}

interface InlineAddRowProps {
  bucket: BucketType;
  placeholder: string;
  buttonLabel: string;
  onAdd: (bucket: BucketType, title: string) => void;
}

function InlineAddRow({ bucket, placeholder, buttonLabel, onAdd }: InlineAddRowProps) {
  const [open, setOpen] = useState(false);
  const [text, setText] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = text.trim();
    if (!trimmed) return;
    onAdd(bucket, trimmed);
    setText('');
    setOpen(false);
  };

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="mt-2 inline-flex items-center gap-1.5 rounded-lg px-1.5 py-1 text-[12px] font-medium text-zinc-400 transition-colors hover:text-zinc-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900 dark:text-zinc-500 dark:hover:text-zinc-300 dark:focus-visible:ring-zinc-100"
      >
        <Plus className="h-3.5 w-3.5" aria-hidden="true" />
        <span>{placeholder}</span>
      </button>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="mt-2.5 flex items-center gap-2">
      <input
        type="text"
        autoFocus
        value={text}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Escape') {
            setOpen(false);
            setText('');
          }
        }}
        placeholder={placeholder}
        className="h-8 flex-1 rounded-lg border border-stone-200 bg-white px-2.5 text-[13px] text-zinc-900 placeholder:text-zinc-400 focus:border-zinc-900 focus:outline-none dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:placeholder:text-zinc-500 dark:focus:border-zinc-300"
      />
      <button
        type="submit"
        disabled={!text.trim()}
        className="h-8 rounded-lg bg-zinc-900 px-3 text-[12px] font-medium text-white transition-colors hover:bg-zinc-800 disabled:opacity-35 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-white"
      >
        {buttonLabel}
      </button>
    </form>
  );
}

export function TaskBoard({
  session,
  copy,
  notice,
  onToggleComplete,
  onEditTitle,
  onMove,
  onDelete,
  onAddTask,
}: TaskBoardProps) {
  const [showDump, setShowDump] = useState(false);

  // Isolated timer state: ticking only re-renders TaskBoard and the single active TaskRow
  const timer = useFocusTimer();

  const top3Done = session.top_3.filter((t) => t.completed).length;
  const allTop3Complete = session.top_3.length > 0 && top3Done === session.top_3.length;

  const sourceBadge =
    session.source === 'gemini'
      ? copy.sourceGemini
      : session.source === 'demo'
        ? copy.sourceDemo
        : copy.sourceFallback;

  return (
    <div className="animate-fade-up space-y-8">
      {/* Subtle notice (e.g. swap demotion or local fallback info) */}
      {(notice || session.source === 'fallback') && (
        <div
          role="status"
          aria-live="polite"
          className="rounded-xl border border-stone-200/80 bg-stone-100/70 px-3.5 py-2.5 text-[13px] text-zinc-600 dark:border-zinc-800 dark:bg-zinc-900/70 dark:text-zinc-400"
        >
          {notice ?? copy.fallbackBanner}
        </div>
      )}

      {/* Calm focus tip — editorial left hairline, zero card clutter */}
      {session.focus_tip && (
        <div className="border-l-2 border-zinc-900 pl-4 dark:border-zinc-200">
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-medium uppercase tracking-[0.06em] text-zinc-500 dark:text-zinc-400">
              {copy.focusTipLabel}
            </span>
            <span className="rounded bg-stone-200/70 px-1.5 py-0.5 font-mono text-[10px] font-medium text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400">
              {sourceBadge}
            </span>
          </div>
          <p className="mt-1 text-[14px] leading-[1.55] text-zinc-800 dark:text-zinc-200">
            {session.focus_tip}
          </p>
        </div>
      )}

      {/* TOP 3 TODAY */}
      <section aria-labelledby="top3-heading">
        <div className="mb-2 flex items-baseline justify-between border-b border-stone-200 pb-2 dark:border-zinc-800">
          <div>
            <h2
              id="top3-heading"
              className="text-[12px] font-semibold uppercase tracking-[0.06em] text-zinc-900 dark:text-zinc-100"
            >
              {copy.top3Title}
            </h2>
            <p className="mt-0.5 text-[12px] text-zinc-500 dark:text-zinc-400">
              {copy.top3Subtitle}
            </p>
          </div>
          <span className="font-mono text-[12px] tabular-nums text-zinc-500 dark:text-zinc-400">
            {top3Done}/{session.top_3.length}
          </span>
        </div>

        {allTop3Complete && (
          <div className="mb-3 flex items-center gap-2 rounded-xl border border-emerald-200/80 bg-emerald-50/60 px-3.5 py-2.5 text-[13px] text-emerald-900 dark:border-emerald-900/50 dark:bg-emerald-950/30 dark:text-emerald-200">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
            <span>
              <strong className="font-medium">{copy.allDoneTitle}</strong>{' '}
              <span className="opacity-80">{copy.allDoneSubtitle}</span>
            </span>
          </div>
        )}

        {session.top_3.length === 0 ? (
          <p className="py-4 text-[13px] text-zinc-400 dark:text-zinc-500">{copy.emptyBucket}</p>
        ) : (
          <ul className="divide-y-0">
            {session.top_3.map((task, idx) => {
              const isTimerActive = timer.activeTaskId === task.id;
              return (
                <TaskRow
                  key={task.id}
                  id={task.id}
                  bucket="top_3"
                  index={idx}
                  title={task.title}
                  subtitle={task.reason}
                  badge={copy.minutesShort(task.estimate_min)}
                  completed={task.completed}
                  copy={copy}
                  isTimerActive={isTimerActive}
                  timerRemainingSeconds={isTimerActive ? timer.remainingSeconds : undefined}
                  timerIsRunning={isTimerActive ? timer.isRunning : undefined}
                  timerIsFinished={isTimerActive ? timer.isFinished : undefined}
                  onToggleComplete={onToggleComplete}
                  onEditTitle={onEditTitle}
                  onMove={onMove}
                  onDelete={onDelete}
                  onStartTimer={timer.startForTask}
                  onToggleTimerPause={timer.togglePause}
                  onResetTimer={timer.reset}
                  onStopTimer={timer.stop}
                />
              );
            })}
          </ul>
        )}

        {session.top_3.length < MAX_TOP_3 && (
          <InlineAddRow
            bucket="top_3"
            placeholder={copy.addTaskPlaceholder}
            buttonLabel={copy.addTaskButton}
            onAdd={onAddTask}
          />
        )}
      </section>

      {/* QUICK WINS + PARKING LOT */}
      <div className="grid grid-cols-1 gap-8 md:grid-cols-2 md:gap-10">
        {/* Quick Wins (<5 min) */}
        <section aria-labelledby="quick-wins-heading">
          <div className="mb-1.5 flex items-baseline justify-between border-b border-stone-200 pb-2 dark:border-zinc-800">
            <div className="flex items-baseline gap-2">
              <h2
                id="quick-wins-heading"
                className="text-[11px] font-semibold uppercase tracking-[0.06em] text-zinc-600 dark:text-zinc-300"
              >
                {copy.quickWinsTitle}
              </h2>
              <span className="text-[11px] text-zinc-400 dark:text-zinc-500">
                {copy.quickWinsSubtitle}
              </span>
            </div>
            <span className="font-mono text-[11px] tabular-nums text-zinc-400 dark:text-zinc-500">
              {session.quick_wins.length}
            </span>
          </div>

          {session.quick_wins.length === 0 ? (
            <p className="py-3 text-[13px] text-zinc-400 dark:text-zinc-500">{copy.emptyBucket}</p>
          ) : (
            <ul>
              {session.quick_wins.map((task) => {
                const isTimerActive = timer.activeTaskId === task.id;
                return (
                  <TaskRow
                    key={task.id}
                    id={task.id}
                    bucket="quick_wins"
                    title={task.title}
                    badge={copy.minutesShort(task.estimate_min)}
                    completed={task.completed}
                    copy={copy}
                    isTimerActive={isTimerActive}
                    timerRemainingSeconds={isTimerActive ? timer.remainingSeconds : undefined}
                    timerIsRunning={isTimerActive ? timer.isRunning : undefined}
                    timerIsFinished={isTimerActive ? timer.isFinished : undefined}
                    onToggleComplete={onToggleComplete}
                    onEditTitle={onEditTitle}
                    onMove={onMove}
                    onDelete={onDelete}
                    onStartTimer={timer.startForTask}
                    onToggleTimerPause={timer.togglePause}
                    onResetTimer={timer.reset}
                    onStopTimer={timer.stop}
                  />
                );
              })}
            </ul>
          )}

          <InlineAddRow
            bucket="quick_wins"
            placeholder={copy.addTaskPlaceholder}
            buttonLabel={copy.addTaskButton}
            onAdd={onAddTask}
          />
        </section>

        {/* Parking Lot */}
        <section aria-labelledby="parking-lot-heading">
          <div className="mb-1.5 flex items-baseline justify-between border-b border-stone-200 pb-2 dark:border-zinc-800">
            <div className="flex items-baseline gap-2">
              <h2
                id="parking-lot-heading"
                className="text-[11px] font-semibold uppercase tracking-[0.06em] text-zinc-600 dark:text-zinc-300"
              >
                {copy.parkingLotTitle}
              </h2>
              <span className="text-[11px] text-zinc-400 dark:text-zinc-500">
                {copy.parkingLotSubtitle}
              </span>
            </div>
            <span className="font-mono text-[11px] tabular-nums text-zinc-400 dark:text-zinc-500">
              {session.parking_lot.length}
            </span>
          </div>

          {session.parking_lot.length === 0 ? (
            <p className="py-3 text-[13px] text-zinc-400 dark:text-zinc-500">{copy.emptyBucket}</p>
          ) : (
            <ul>
              {session.parking_lot.map((item) => {
                const isTimerActive = timer.activeTaskId === item.id;
                return (
                  <TaskRow
                    key={item.id}
                    id={item.id}
                    bucket="parking_lot"
                    title={item.title}
                    subtitle={item.suggested_when}
                    completed={item.completed}
                    copy={copy}
                    isTimerActive={isTimerActive}
                    timerRemainingSeconds={isTimerActive ? timer.remainingSeconds : undefined}
                    timerIsRunning={isTimerActive ? timer.isRunning : undefined}
                    timerIsFinished={isTimerActive ? timer.isFinished : undefined}
                    onToggleComplete={onToggleComplete}
                    onEditTitle={onEditTitle}
                    onMove={onMove}
                    onDelete={onDelete}
                    onStartTimer={timer.startForTask}
                    onToggleTimerPause={timer.togglePause}
                    onResetTimer={timer.reset}
                    onStopTimer={timer.stop}
                  />
                );
              })}
            </ul>
          )}

          <InlineAddRow
            bucket="parking_lot"
            placeholder={copy.addTaskPlaceholder}
            buttonLabel={copy.addTaskButton}
            onAdd={onAddTask}
          />
        </section>
      </div>

      {/* Collapsible original dump reference */}
      {session.rawDump && (
        <div className="border-t border-stone-200/70 pt-4 dark:border-zinc-800/70">
          <button
            type="button"
            onClick={() => setShowDump((prev) => !prev)}
            aria-expanded={showDump}
            className="inline-flex items-center gap-1.5 text-[12px] font-medium text-zinc-400 transition-colors hover:text-zinc-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900 dark:text-zinc-500 dark:hover:text-zinc-300 dark:focus-visible:ring-zinc-100"
          >
            {showDump ? (
              <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            <span>{showDump ? copy.hideOriginalDump : copy.showOriginalDump}</span>
          </button>
          {showDump && (
            <p className="mt-2 whitespace-pre-wrap rounded-xl bg-stone-100/70 p-3.5 text-[13px] leading-[1.6] text-zinc-600 dark:bg-zinc-900/70 dark:text-zinc-400">
              {session.rawDump}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
