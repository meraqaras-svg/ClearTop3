import { Check, Pause, Play, RotateCcw } from 'lucide-react';
import type { Copy } from '../i18n/copy';
import { DEFAULT_FOCUS_SECONDS, formatSeconds } from '../hooks/useFocusTimer';
import { hapticLight, hapticSuccess } from '../native/haptics';
import { BottomSheet } from './BottomSheet';

interface FocusTimerSheetProps {
  open: boolean;
  copy: Copy;
  taskTitle: string;
  remainingSeconds: number;
  isRunning: boolean;
  isFinished: boolean;
  onTogglePause: () => void;
  onReset: () => void;
  onCompleteTask: () => void;
  onClose: () => void;
}

export function FocusTimerSheet({
  open,
  copy,
  taskTitle,
  remainingSeconds,
  isRunning,
  isFinished,
  onTogglePause,
  onReset,
  onCompleteTask,
  onClose,
}: FocusTimerSheetProps) {
  const progress = Math.max(0, Math.min(1, remainingSeconds / DEFAULT_FOCUS_SECONDS));
  const radius = 84;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - progress);

  return (
    <BottomSheet
      open={open}
      title={copy.focusSessionTitle}
      closeLabel={copy.close}
      onClose={onClose}
    >
      <div className="flex flex-col items-center py-4 text-center">
        <p className="max-w-[300px] text-[16px] font-medium leading-[1.4] text-[var(--text-primary)]">
          {taskTitle}
        </p>

        {/* Minimal tabular countdown ring */}
        <div
          role="timer"
          aria-live="off"
          className="relative my-7 flex h-48 w-48 items-center justify-center"
        >
          <svg
            width="192"
            height="192"
            viewBox="0 0 192 192"
            className="-rotate-90"
            aria-hidden="true"
          >
            <circle
              cx="96"
              cy="96"
              r={radius}
              fill="none"
              stroke="var(--border-hairline)"
              strokeWidth="4"
            />
            <circle
              cx="96"
              cy="96"
              r={radius}
              fill="none"
              stroke="var(--accent)"
              strokeWidth="4"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={dashOffset}
              className="transition-[stroke-dashoffset] duration-300 ease-linear"
            />
          </svg>

          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="font-mono text-[42px] font-medium tracking-tight tabular-nums text-[var(--text-primary)]">
              {formatSeconds(remainingSeconds)}
            </span>
            {isFinished && (
              <span className="mt-1 text-[12px] font-medium text-[var(--accent)]">
                {copy.focusComplete}
              </span>
            )}
          </div>
        </div>

        {/* Thumb-friendly controls (>=48dp) */}
        <div className="flex w-full items-center justify-center gap-3 pt-1">
          <button
            type="button"
            onClick={() => {
              void hapticLight();
              onReset();
            }}
            aria-label={copy.resetFocus}
            className="hairline-all inline-flex h-12 w-12 items-center justify-center rounded-full bg-[var(--bg-canvas)] text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]"
          >
            <RotateCcw className="h-5 w-5" aria-hidden="true" />
          </button>

          {!isFinished && (
            <button
              type="button"
              onClick={() => {
                void hapticLight();
                onTogglePause();
              }}
              className="inline-flex h-12 min-w-[136px] items-center justify-center gap-2 rounded-full bg-[var(--accent)] px-6 text-[15px] font-medium text-white transition-transform active:scale-[0.98]"
            >
              {isRunning ? (
                <>
                  <Pause className="h-4 w-4 fill-current" aria-hidden="true" />
                  <span>{copy.pauseFocus}</span>
                </>
              ) : (
                <>
                  <Play className="h-4 w-4 fill-current" aria-hidden="true" />
                  <span>{copy.resumeFocus}</span>
                </>
              )}
            </button>
          )}

          <button
            type="button"
            onClick={() => {
              void hapticSuccess();
              onCompleteTask();
              onClose();
            }}
            aria-label={copy.focusComplete}
            className="inline-flex h-12 items-center justify-center gap-1.5 rounded-full bg-[var(--text-primary)] px-4 text-[14px] font-medium text-[var(--bg-canvas)] transition-transform active:scale-[0.98]"
          >
            <Check className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </BottomSheet>
  );
}
