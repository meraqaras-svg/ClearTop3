import { Flame, Trash2 } from 'lucide-react';
import type { Copy } from '../i18n/copy';
import type { DailySession, Language, StreakStats } from '../types/domain';
import { BottomSheet } from './BottomSheet';

interface HistorySheetProps {
  open: boolean;
  copy: Copy;
  language: Language;
  sessions: DailySession[];
  activeSessionId: string | null;
  streak: StreakStats;
  onSelectSession: (id: string) => void;
  onDeleteSession: (id: string) => void;
  onClose: () => void;
}

function formatDate(dateKey: string, language: Language): string {
  const [y, m, d] = dateKey.split('-').map(Number);
  if (!y || !m || !d) return dateKey;
  return new Intl.DateTimeFormat(language === 'tr' ? 'tr-TR' : 'en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  }).format(new Date(y, m - 1, d));
}

export function HistorySheet({
  open,
  copy,
  language,
  sessions,
  activeSessionId,
  streak,
  onSelectSession,
  onDeleteSession,
  onClose,
}: HistorySheetProps) {
  return (
    <BottomSheet
      open={open}
      title={copy.historyTitle}
      closeLabel={copy.close}
      onClose={onClose}
    >
      <div className="space-y-4 pb-3">
        {/* Compact streak summary */}
        <div className="hairline-all grid grid-cols-2 rounded-2xl bg-[var(--bg-canvas)] p-3.5">
          <div>
            <div className="flex items-center gap-1 text-[11px] font-medium uppercase tracking-[0.06em] text-[var(--text-secondary)]">
              <Flame className="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" />
              <span>Streak</span>
            </div>
            <p className="mt-0.5 font-mono text-[18px] font-medium tabular-nums text-[var(--text-primary)]">
              {copy.streakDays(streak.currentStreak)}
            </p>
          </div>
          <div>
            <div className="text-[11px] font-medium uppercase tracking-[0.06em] text-[var(--text-secondary)]">
              {language === 'tr' ? 'Tamamlanan' : 'Completed'}
            </div>
            <p className="mt-0.5 font-mono text-[18px] font-medium tabular-nums text-[var(--text-primary)]">
              {streak.totalCompletedTasks}
            </p>
          </div>
        </div>

        {sessions.length === 0 ? (
          <p className="py-8 text-center text-[14px] text-[var(--text-secondary)]">
            {copy.historyEmpty}
          </p>
        ) : (
          <ul>
            {sessions.map((s) => {
              const isActive = s.id === activeSessionId;
              const done = s.top_3.filter((t) => t.completed).length;
              return (
                <li
                  key={s.id}
                  className="hairline-b flex min-h-[58px] items-center justify-between gap-2 py-2 last:border-b-0"
                >
                  <button
                    type="button"
                    onClick={() => {
                      onSelectSession(s.id);
                      onClose();
                    }}
                    className={`min-w-0 flex-1 rounded-xl px-2 py-1.5 text-left transition-colors ${
                      isActive ? 'bg-black/5 dark:bg-white/5' : ''
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[13px] font-medium text-[var(--text-primary)]">
                        {formatDate(s.date, language)}
                      </span>
                      <span className="font-mono text-[12px] tabular-nums text-[var(--text-secondary)]">
                        {done}/{s.top_3.length}
                      </span>
                    </div>
                    <p className="mt-0.5 truncate text-[13px] text-[var(--text-secondary)]">
                      {s.top_3[0]?.title ?? s.rawDump}
                    </p>
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteSession(s.id)}
                    aria-label={copy.deleteSession}
                    className="-mr-2 inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-full text-[var(--text-secondary)] hover:text-red-600 dark:hover:text-red-400"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </BottomSheet>
  );
}
