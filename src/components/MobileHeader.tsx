import { Settings, WifiOff } from 'lucide-react';
import type { Copy } from '../i18n/copy';
import type { Language } from '../types/domain';

interface MobileHeaderProps {
  copy: Copy;
  language: Language;
  top3Done: number;
  top3Total: number;
  isOnline: boolean;
  onOpenSettings: () => void;
}

function formatMobileDate(language: Language): string {
  return new Intl.DateTimeFormat(language === 'tr' ? 'tr-TR' : 'en-US', {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
  }).format(new Date());
}

export function MobileHeader({
  copy,
  language,
  top3Done,
  top3Total,
  isOnline,
  onOpenSettings,
}: MobileHeaderProps) {
  const ratio = top3Total > 0 ? top3Done / top3Total : 0;
  const radius = 11;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - ratio);

  return (
    <header
      className="px-5 pb-3"
      style={{ paddingTop: 'max(env(safe-area-inset-top), 18px)' }}
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[13px] font-medium text-[var(--text-secondary)]">
            {formatMobileDate(language)}
          </p>
          <div className="mt-0.5 flex items-center gap-2.5">
            <h1 className="text-[28px] font-semibold leading-tight tracking-[-0.03em] text-[var(--text-primary)]">
              {copy.today}
            </h1>
            {!isOnline && (
              <span
                role="status"
                className="hairline-all inline-flex items-center gap-1 rounded-full bg-[var(--bg-surface)] px-2.5 py-1 text-[11px] font-medium text-[var(--text-secondary)]"
              >
                <WifiOff className="h-3 w-3" aria-hidden="true" />
                <span>{copy.offlinePill}</span>
              </span>
            )}
          </div>
        </div>

        {/* Tiny completion ring + Settings */}
        <div className="flex items-center gap-1 pt-1">
          <div
            aria-label={copy.completedCount(top3Done, top3Total || 3)}
            className="flex items-center gap-2 pr-1"
          >
            <span className="font-mono text-[13px] font-medium tabular-nums text-[var(--text-secondary)]">
              {top3Done}/{top3Total || 3}
            </span>
            <svg
              width="28"
              height="28"
              viewBox="0 0 28 28"
              className="-rotate-90"
              aria-hidden="true"
            >
              <circle
                cx="14"
                cy="14"
                r={radius}
                fill="none"
                stroke="var(--border-hairline)"
                strokeWidth="2.5"
              />
              <circle
                cx="14"
                cy="14"
                r={radius}
                fill="none"
                stroke="var(--accent)"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={dashOffset}
                className="transition-[stroke-dashoffset] duration-300 ease-out"
              />
            </svg>
          </div>

          <button
            type="button"
            onClick={onOpenSettings}
            aria-label={copy.settings}
            className="inline-flex h-12 w-12 -mr-2 items-center justify-center rounded-full text-[var(--text-secondary)] transition-colors hover:bg-black/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] dark:hover:bg-white/10"
          >
            <Settings className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
      </div>
    </header>
  );
}
