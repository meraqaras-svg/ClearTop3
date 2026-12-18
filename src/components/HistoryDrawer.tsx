import { Flame, Trash2, X } from 'lucide-react';
import type { Copy } from '../i18n/copy';
import type { DailySession, Language, StreakStats } from '../types/domain';

interface HistoryDrawerProps {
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

function formatSessionDate(dateKey: string, language: Language): string {
  const [y, m, d] = dateKey.split('-').map(Number);
  if (!y || !m || !d) return dateKey;
  const date = new Date(y, m - 1, d);
  return new Intl.DateTimeFormat(language === 'tr' ? 'tr-TR' : 'en-US', {
    month: 'short',
    day: 'numeric',
    weekday: 'short',
  }).format(date);
}

export function HistoryDrawer({
  open,
  copy,
  language,
  sessions,
  activeSessionId,
  streak,
  onSelectSession,
  onDeleteSession,
  onClose,
}: HistoryDrawerProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-40 flex justify-end bg-black/25 backdrop-blur-[1px] dark:bg-black/50"
      onClick={onClose}
      role="presentation"
    >
      <aside
        role="dialog"
        aria-modal="true"
        aria-labelledby="history-drawer-title"
        onClick={(e) => e.stopPropagation()}
        className="flex h-full w-full max-w-sm flex-col border-l border-stone-200 bg-[#faf9f7] shadow-xl dark:border-zinc-800 dark:bg-[#141417]"
      >
        <div className="flex items-center justify-between border-b border-stone-200 px-5 py-4 dark:border-zinc-800">
          <h2
            id="history-drawer-title"
            className="text-[14px] font-semibold text-zinc-900 dark:text-zinc-100"
          >
            {copy.historyTitle}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={copy.close}
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-zinc-500 transition-colors hover:bg-stone-200/70 hover:text-zinc-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100 dark:focus-visible:ring-zinc-100"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Streak & totals summary */}
        <div className="grid grid-cols-2 gap-3 border-b border-stone-200 px-5 py-3.5 dark:border-zinc-800">
          <div>
            <div className="flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
              <Flame className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400" aria-hidden="true" />
              <span>Streak</span>
            </div>
            <p className="mt-0.5 font-mono text-[16px] font-medium tabular-nums text-zinc-900 dark:text-zinc-100">
              {copy.streakDays(streak.currentStreak)}
            </p>
          </div>
          <div>
            <div className="text-[11px] font-medium uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
              {language === 'tr' ? 'Tamamlanan' : 'Completed'}
            </div>
            <p className="mt-0.5 font-mono text-[16px] font-medium tabular-nums text-zinc-900 dark:text-zinc-100">
              {streak.totalCompletedTasks}
            </p>
          </div>
        </div>

        {/* Session list */}
        <div className="flex-1 overflow-y-auto px-3 py-3">
          {sessions.length === 0 ? (
            <p className="px-2 py-8 text-center text-[13px] text-zinc-500 dark:text-zinc-400">
              {copy.historyEmpty}
            </p>
          ) : (
            <ul className="space-y-1">
              {sessions.map((s) => {
                const isActive = s.id === activeSessionId;
                const total = s.top_3.length + s.quick_wins.length;
                const done =
                  s.top_3.filter((t) => t.completed).length +
                  s.quick_wins.filter((t) => t.completed).length;

                return (
                  <li key={s.id} className="group relative flex items-center">
                    <button
                      type="button"
                      onClick={() => {
                        onSelectSession(s.id);
                        onClose();
                      }}
                      className={`w-full rounded-xl px-3 py-2.5 pr-9 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900 dark:focus-visible:ring-zinc-100 ${
                        isActive
                          ? 'bg-stone-200/80 dark:bg-zinc-800'
                          : 'hover:bg-stone-200/50 dark:hover:bg-zinc-800/50'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[12px] font-medium text-zinc-900 dark:text-zinc-100">
                          {formatSessionDate(s.date, language)}
                        </span>
                        <span className="font-mono text-[11px] tabular-nums text-zinc-500 dark:text-zinc-400">
                          {done}/{total}
                        </span>
                      </div>
                      <p className="mt-0.5 truncate text-[13px] text-zinc-600 dark:text-zinc-400">
                        {s.top_3[0]?.title ?? s.rawDump}
                      </p>
                    </button>

                    <button
                      type="button"
                      onClick={() => onDeleteSession(s.id)}
                      aria-label={copy.deleteSession}
                      title={copy.deleteSession}
                      className="absolute right-2 inline-flex h-7 w-7 items-center justify-center rounded-md text-zinc-400 opacity-0 transition-opacity hover:text-red-600 focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600 group-hover:opacity-100 dark:text-zinc-500 dark:hover:text-red-400"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        <div className="border-t border-stone-200 px-5 py-3 text-[12px] text-zinc-500 dark:border-zinc-800 dark:text-zinc-400">
          {copy.privacyNote}
        </div>
      </aside>
    </div>
  );
}
