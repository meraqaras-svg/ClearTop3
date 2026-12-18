import { memo, useRef, useState } from 'react';
import { Archive, Check, Timer } from 'lucide-react';
import type { Copy } from '../i18n/copy';
import type { BucketType } from '../types/domain';
import { hapticLight, hapticSuccess } from '../native/haptics';

interface MobileTaskRowProps {
  id: string;
  bucket: BucketType;
  title: string;
  subtitle?: string;
  estimateLabel?: string;
  completed: boolean;
  isFocusActive: boolean;
  copy: Copy;
  onToggleComplete: (bucket: BucketType, id: string) => void;
  onSwipeDefer?: (bucket: BucketType, id: string) => void;
  onOpenActions: (bucket: BucketType, id: string) => void;
  onStartFocus: (id: string) => void;
}

const SWIPE_THRESHOLD = 68;

export const MobileTaskRow = memo(function MobileTaskRow({
  id,
  bucket,
  title,
  subtitle,
  estimateLabel,
  completed,
  isFocusActive,
  copy,
  onToggleComplete,
  onSwipeDefer,
  onOpenActions,
  onStartFocus,
}: MobileTaskRowProps) {
  const [offsetX, setOffsetX] = useState(0);
  const startRef = useRef<{ x: number; y: number } | null>(null);
  const swipingRef = useRef(false);

  const handleTouchStart = (e: React.TouchEvent) => {
    const touch = e.touches[0];
    if (!touch) return;
    startRef.current = { x: touch.clientX, y: touch.clientY };
    swipingRef.current = false;
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!startRef.current) return;
    const touch = e.touches[0];
    if (!touch) return;
    const dx = touch.clientX - startRef.current.x;
    const dy = touch.clientY - startRef.current.y;

    if (!swipingRef.current && Math.abs(dx) > 12 && Math.abs(dx) > Math.abs(dy) * 1.4) {
      swipingRef.current = true;
    }

    if (swipingRef.current) {
      const clamped = Math.max(onSwipeDefer ? -110 : 0, Math.min(110, dx));
      setOffsetX(clamped);
    }
  };

  const handleTouchEnd = () => {
    if (swipingRef.current) {
      if (offsetX >= SWIPE_THRESHOLD) {
        void hapticSuccess();
        onToggleComplete(bucket, id);
      } else if (offsetX <= -SWIPE_THRESHOLD && onSwipeDefer) {
        void hapticLight();
        onSwipeDefer(bucket, id);
      }
    }
    startRef.current = null;
    swipingRef.current = false;
    setOffsetX(0);
  };

  const handleCheckClick = () => {
    if (!completed) {
      void hapticSuccess();
    } else {
      void hapticLight();
    }
    onToggleComplete(bucket, id);
  };

  const isTop3 = bucket === 'top_3';

  return (
    <li className="hairline-b relative overflow-hidden last:border-b-0">
      {/* Subtle swipe reveal cues */}
      {offsetX !== 0 && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 flex items-center justify-between px-4 text-[12px] font-medium"
        >
          <span
            className={`inline-flex items-center gap-1.5 text-emerald-700 transition-opacity dark:text-emerald-400 ${
              offsetX > 20 ? 'opacity-100' : 'opacity-0'
            }`}
          >
            <Check className="h-4 w-4" />
          </span>
          <span
            className={`inline-flex items-center gap-1.5 text-[var(--text-secondary)] transition-opacity ${
              offsetX < -20 ? 'opacity-100' : 'opacity-0'
            }`}
          >
            <Archive className="h-4 w-4" />
          </span>
        </div>
      )}

      <div
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        style={{
          transform: offsetX ? `translate3d(${offsetX}px, 0, 0)` : undefined,
        }}
        className={`relative flex min-h-[58px] items-center gap-1 bg-[var(--bg-canvas)] py-2 transition-transform duration-150 ease-out`}
      >
        {/* 48x48dp tactile checkbox target */}
        <button
          type="button"
          role="checkbox"
          aria-checked={completed}
          aria-label={title}
          onClick={handleCheckClick}
          className="-ml-2 inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
        >
          <span
            className={`flex h-[22px] w-[22px] items-center justify-center rounded-full border-[1.75px] transition-all active:scale-90 ${
              completed
                ? 'animate-check-pop border-[var(--text-primary)] bg-[var(--text-primary)] text-[var(--bg-canvas)]'
                : isTop3
                  ? 'border-black/30 dark:border-white/30'
                  : 'border-black/20 dark:border-white/20'
            }`}
          >
            {completed && <Check className="h-3.5 w-3.5 stroke-[2.8]" aria-hidden="true" />}
          </span>
        </button>

        {/* Task text — tap to open action/edit bottom sheet */}
        <button
          type="button"
          onClick={() => onOpenActions(bucket, id)}
          className="min-w-0 flex-1 py-1.5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
        >
          <p
            className={`break-words leading-[1.35] transition-opacity ${
              isTop3 ? 'text-[16px] font-medium' : 'text-[15px] font-normal'
            } ${
              completed
                ? 'text-[var(--text-secondary)] line-through opacity-60'
                : 'text-[var(--text-primary)]'
            }`}
          >
            {title}
          </p>
          {subtitle && (
            <p
              className={`mt-0.5 line-clamp-2 text-[13px] leading-[1.4] text-[var(--text-secondary)] ${
                completed ? 'opacity-50' : ''
              }`}
            >
              {subtitle}
            </p>
          )}
        </button>

        {/* Estimate + 48dp Focus Timer button */}
        <div className="flex shrink-0 items-center">
          {estimateLabel && (
            <span className="pr-1 font-mono text-[12px] tabular-nums text-[var(--text-secondary)]">
              {estimateLabel}
            </span>
          )}
          {!completed && (
            <button
              type="button"
              onClick={() => {
                void hapticLight();
                onStartFocus(id);
              }}
              aria-label={copy.startFocus}
              title={copy.startFocus}
              className={`-mr-2 inline-flex h-12 w-12 items-center justify-center rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] ${
                isFocusActive
                  ? 'text-[var(--accent)]'
                  : 'text-[var(--text-secondary)] hover:bg-black/5 dark:hover:bg-white/10'
              }`}
            >
              <Timer className="h-[18px] w-[18px]" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>
    </li>
  );
});
