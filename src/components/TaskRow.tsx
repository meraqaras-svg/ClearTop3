import { memo, useEffect, useRef, useState } from 'react';
import {
  Archive,
  ArrowUp,
  Check,
  Pause,
  Pencil,
  Play,
  RotateCcw,
  Timer,
  Trash2,
  X,
  Zap,
} from 'lucide-react';
import type { Copy } from '../i18n/copy';
import type { BucketType } from '../types/domain';
import { formatSeconds } from '../hooks/useFocusTimer';

interface TaskRowProps {
  id: string;
  bucket: BucketType;
  index?: number;
  title: string;
  subtitle?: string;
  badge?: string;
  completed: boolean;
  copy: Copy;
  isTimerActive: boolean;
  timerRemainingSeconds?: number;
  timerIsRunning?: boolean;
  timerIsFinished?: boolean;
  onToggleComplete: (bucket: BucketType, id: string) => void;
  onEditTitle: (bucket: BucketType, id: string, nextTitle: string) => void;
  onMove: (from: BucketType, to: BucketType, id: string) => void;
  onDelete: (bucket: BucketType, id: string) => void;
  onStartTimer: (id: string) => void;
  onToggleTimerPause: () => void;
  onResetTimer: () => void;
  onStopTimer: () => void;
}

export const TaskRow = memo(function TaskRow({
  id,
  bucket,
  index,
  title,
  subtitle,
  badge,
  completed,
  copy,
  isTimerActive,
  timerRemainingSeconds = 0,
  timerIsRunning = false,
  timerIsFinished = false,
  onToggleComplete,
  onEditTitle,
  onMove,
  onDelete,
  onStartTimer,
  onToggleTimerPause,
  onResetTimer,
  onStopTimer,
}: TaskRowProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [draft, setDraft] = useState(title);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isEditing) {
      inputRef.current?.focus();
      inputRef.current?.select();
    }
  }, [isEditing]);

  const commitEdit = () => {
    const trimmed = draft.trim();
    if (trimmed && trimmed !== title) {
      onEditTitle(bucket, id, trimmed);
    } else {
      setDraft(title);
    }
    setIsEditing(false);
  };

  const handleEditKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      commitEdit();
    } else if (e.key === 'Escape') {
      e.preventDefault();
      setDraft(title);
      setIsEditing(false);
    }
  };

  const isTop3 = bucket === 'top_3';

  return (
    <li
      className={`group relative flex items-start gap-3 border-b border-stone-200/75 py-3.5 transition-colors last:border-b-0 dark:border-zinc-800/75 ${
        isTimerActive
          ? '-mx-3 rounded-xl border-transparent bg-stone-100/80 px-3 dark:bg-zinc-800/50'
          : ''
      }`}
    >
      {/* Tactile circular checkbox */}
      <button
        type="button"
        role="checkbox"
        aria-checked={completed}
        aria-label={title}
        onClick={() => onToggleComplete(bucket, id)}
        className={`mt-0.5 flex h-[19px] w-[19px] shrink-0 items-center justify-center rounded-full border transition-all active:scale-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900 focus-visible:ring-offset-2 dark:focus-visible:ring-zinc-100 dark:focus-visible:ring-offset-[#111113] ${
          completed
            ? 'animate-check-pop border-emerald-600 bg-emerald-600 text-white dark:border-emerald-500 dark:bg-emerald-500 dark:text-zinc-950'
            : isTop3
              ? 'border-zinc-400 hover:border-zinc-700 dark:border-zinc-600 dark:hover:border-zinc-300'
              : 'border-stone-300 hover:border-zinc-500 dark:border-zinc-700 dark:hover:border-zinc-400'
        }`}
      >
        {completed && <Check className="h-3 w-3 stroke-[2.8]" aria-hidden="true" />}
      </button>

      {/* Main content */}
      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0 flex-1">
            {isEditing ? (
              <input
                ref={inputRef}
                type="text"
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                onBlur={commitEdit}
                onKeyDown={handleEditKeyDown}
                aria-label={copy.editTask}
                className="w-full rounded-md border border-stone-300 bg-white px-2 py-0.5 text-[14px] text-zinc-900 focus:border-zinc-900 focus:outline-none dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:focus:border-zinc-300"
              />
            ) : (
              <div
                onDoubleClick={() => {
                  setDraft(title);
                  setIsEditing(true);
                }}
                className="flex items-baseline gap-2"
              >
                {isTop3 && typeof index === 'number' && (
                  <span
                    aria-hidden="true"
                    className="font-mono text-[11px] font-medium text-zinc-400 dark:text-zinc-500"
                  >
                    0{index + 1}
                  </span>
                )}
                <span
                  className={`break-words transition-opacity ${
                    isTop3
                      ? 'text-[15px] font-medium leading-[1.45]'
                      : 'text-[14px] font-normal leading-[1.45]'
                  } ${
                    completed
                      ? 'text-zinc-400 line-through dark:text-zinc-500'
                      : 'text-zinc-900 dark:text-zinc-100'
                  }`}
                >
                  {title}
                </span>
              </div>
            )}

            {subtitle && !isEditing && (
              <p
                className={`mt-0.5 text-[13px] leading-[1.45] ${
                  isTop3 ? 'pl-6' : ''
                } ${
                  completed
                    ? 'text-zinc-400/80 dark:text-zinc-600'
                    : 'text-zinc-500 dark:text-zinc-400'
                }`}
              >
                {subtitle}
              </p>
            )}
          </div>

          {/* Right side: estimate badge + quiet hover/focus actions */}
          <div className="flex shrink-0 items-center gap-1">
            {badge && !isTimerActive && (
              <span className="mr-1 font-mono text-[11px] tabular-nums text-zinc-400 dark:text-zinc-500">
                {badge}
              </span>
            )}

            {/* Action controls — visible on hover, focus-within, or touch */}
            {!isEditing && (
              <div className="flex items-center gap-0.5 opacity-100 transition-opacity sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100">
                {!completed && (
                  <button
                    type="button"
                    onClick={() => onStartTimer(id)}
                    aria-label={copy.startFocus}
                    title={copy.startFocus}
                    className={`inline-flex h-7 w-7 items-center justify-center rounded-md transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900 dark:focus-visible:ring-zinc-100 ${
                      isTimerActive
                        ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900'
                        : 'text-zinc-400 hover:bg-stone-200/70 hover:text-zinc-800 dark:text-zinc-500 dark:hover:bg-zinc-800 dark:hover:text-zinc-200'
                    }`}
                  >
                    <Timer className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                )}

                {bucket !== 'top_3' && (
                  <button
                    type="button"
                    onClick={() => onMove(bucket, 'top_3', id)}
                    aria-label={copy.moveToTop3}
                    title={copy.moveToTop3}
                    className="inline-flex h-7 w-7 items-center justify-center rounded-md text-zinc-400 transition-colors hover:bg-stone-200/70 hover:text-zinc-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900 dark:text-zinc-500 dark:hover:bg-zinc-800 dark:hover:text-zinc-200 dark:focus-visible:ring-zinc-100"
                  >
                    <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                )}

                {bucket !== 'quick_wins' && (
                  <button
                    type="button"
                    onClick={() => onMove(bucket, 'quick_wins', id)}
                    aria-label={copy.moveToQuickWins}
                    title={copy.moveToQuickWins}
                    className="inline-flex h-7 w-7 items-center justify-center rounded-md text-zinc-400 transition-colors hover:bg-stone-200/70 hover:text-zinc-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900 dark:text-zinc-500 dark:hover:bg-zinc-800 dark:hover:text-zinc-200 dark:focus-visible:ring-zinc-100"
                  >
                    <Zap className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                )}

                {bucket !== 'parking_lot' && (
                  <button
                    type="button"
                    onClick={() => onMove(bucket, 'parking_lot', id)}
                    aria-label={copy.moveToParkingLot}
                    title={copy.moveToParkingLot}
                    className="inline-flex h-7 w-7 items-center justify-center rounded-md text-zinc-400 transition-colors hover:bg-stone-200/70 hover:text-zinc-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900 dark:text-zinc-500 dark:hover:bg-zinc-800 dark:hover:text-zinc-200 dark:focus-visible:ring-zinc-100"
                  >
                    <Archive className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => {
                    setDraft(title);
                    setIsEditing(true);
                  }}
                  aria-label={copy.editTask}
                  title={copy.editTask}
                  className="inline-flex h-7 w-7 items-center justify-center rounded-md text-zinc-400 transition-colors hover:bg-stone-200/70 hover:text-zinc-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900 dark:text-zinc-500 dark:hover:bg-zinc-800 dark:hover:text-zinc-200 dark:focus-visible:ring-zinc-100"
                >
                  <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                </button>

                <button
                  type="button"
                  onClick={() => onDelete(bucket, id)}
                  aria-label={copy.deleteTask}
                  title={copy.deleteTask}
                  className="inline-flex h-7 w-7 items-center justify-center rounded-md text-zinc-400 transition-colors hover:bg-red-100/70 hover:text-red-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600 dark:text-zinc-500 dark:hover:bg-red-950/60 dark:hover:text-red-400"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Minimal inline 25-min focus timer bar */}
        {isTimerActive && (
          <div
            role="timer"
            aria-live="off"
            className={`mt-2.5 flex items-center gap-2 ${isTop3 ? 'pl-6' : ''}`}
          >
            <span className="inline-flex items-center gap-1.5 rounded-lg bg-zinc-900 px-2.5 py-1 font-mono text-[12px] font-medium tabular-nums text-white dark:bg-zinc-100 dark:text-zinc-900">
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  timerIsFinished
                    ? 'bg-emerald-400'
                    : timerIsRunning
                      ? 'bg-amber-400 dark:bg-amber-600'
                      : 'bg-zinc-400'
                }`}
                aria-hidden="true"
              />
              {timerIsFinished ? copy.focusComplete : formatSeconds(timerRemainingSeconds)}
            </span>

            {!timerIsFinished && (
              <button
                type="button"
                onClick={onToggleTimerPause}
                aria-label={timerIsRunning ? copy.pauseFocus : copy.resumeFocus}
                title={timerIsRunning ? copy.pauseFocus : copy.resumeFocus}
                className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-stone-200 bg-white text-zinc-700 transition-colors hover:bg-stone-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800 dark:focus-visible:ring-zinc-100"
              >
                {timerIsRunning ? (
                  <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                ) : (
                  <Play className="h-3.5 w-3.5" aria-hidden="true" />
                )}
              </button>
            )}

            <button
              type="button"
              onClick={onResetTimer}
              aria-label={copy.resetFocus}
              title={copy.resetFocus}
              className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-stone-200 bg-white text-zinc-600 transition-colors hover:bg-stone-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800 dark:focus-visible:ring-zinc-100"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={onStopTimer}
              aria-label={copy.close}
              title={copy.close}
              className="inline-flex h-7 w-7 items-center justify-center rounded-lg text-zinc-400 transition-colors hover:text-zinc-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900 dark:text-zinc-500 dark:hover:text-zinc-200 dark:focus-visible:ring-zinc-100"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        )}
      </div>
    </li>
  );
});
