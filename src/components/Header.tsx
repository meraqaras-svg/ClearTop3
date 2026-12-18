import { Flame, History, Moon, Settings, Sun } from 'lucide-react';
import type { Copy } from '../i18n/copy';
import type { Language, StreakStats, Theme } from '../types/domain';

interface HeaderProps {
  copy: Copy;
  language: Language;
  resolvedTheme: 'light' | 'dark';
  theme: Theme;
  streak: StreakStats;
  sessionCount: number;
  onLanguageChange: (lang: Language) => void;
  onToggleTheme: () => void;
  onOpenHistory: () => void;
  onOpenSettings: () => void;
}

export function Header({
  copy,
  language,
  resolvedTheme,
  streak,
  sessionCount,
  onLanguageChange,
  onToggleTheme,
  onOpenHistory,
  onOpenSettings,
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-20 border-b border-stone-200/80 bg-[#faf9f7]/85 backdrop-blur-md dark:border-zinc-800/80 dark:bg-[#111113]/85">
      <div className="mx-auto flex h-14 max-w-[760px] items-center justify-between px-4 sm:px-6">
        {/* Brand mark */}
        <div className="flex items-center gap-2.5">
          <div
            aria-hidden="true"
            className="flex h-6 w-6 flex-col justify-center gap-[3px] rounded-md bg-zinc-900 px-1.5 dark:bg-zinc-100"
          >
            <span className="h-[2px] w-full rounded-full bg-white dark:bg-zinc-900" />
            <span className="h-[2px] w-2.5 rounded-full bg-white/80 dark:bg-zinc-900/80" />
            <span className="h-[2px] w-1.5 rounded-full bg-white/55 dark:bg-zinc-900/55" />
          </div>
          <span className="text-[15px] font-semibold tracking-[-0.02em] text-zinc-900 dark:text-zinc-100">
            {copy.appName}
          </span>
          {streak.currentStreak > 0 && (
            <span
              className="ml-1 inline-flex items-center gap-1 rounded-full border border-stone-200 bg-white px-2 py-0.5 text-[11px] font-medium text-zinc-600 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300"
              title={copy.streakDays(streak.currentStreak)}
            >
              <Flame className="h-3 w-3 text-amber-600 dark:text-amber-400" aria-hidden="true" />
              <span className="font-mono tabular-nums">{copy.streakDays(streak.currentStreak)}</span>
            </span>
          )}
        </div>

        {/* Controls */}
        <div className="flex items-center gap-1.5">
          {/* Bilingual segmented switch */}
          <div
            role="group"
            aria-label={copy.languageLabel}
            className="inline-flex rounded-lg border border-stone-200/90 bg-stone-100/80 p-0.5 dark:border-zinc-800 dark:bg-zinc-900"
          >
            {(['en', 'tr'] as const).map((lang) => {
              const active = language === lang;
              return (
                <button
                  key={lang}
                  type="button"
                  onClick={() => onLanguageChange(lang)}
                  aria-pressed={active}
                  className={`rounded-md px-2 py-1 text-[11px] font-medium uppercase tracking-wide transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900 dark:focus-visible:ring-zinc-100 ${
                    active
                      ? 'bg-white text-zinc-900 shadow-xs dark:bg-zinc-800 dark:text-zinc-100'
                      : 'text-zinc-500 hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-200'
                  }`}
                >
                  {lang}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={onOpenHistory}
            aria-label={copy.history}
            title={copy.history}
            className="relative inline-flex h-8 w-8 items-center justify-center rounded-lg text-zinc-600 transition-colors hover:bg-stone-200/70 hover:text-zinc-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100 dark:focus-visible:ring-zinc-100"
          >
            <History className="h-4 w-4" aria-hidden="true" />
            {sessionCount > 0 && (
              <span className="sr-only">({sessionCount})</span>
            )}
          </button>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={
              resolvedTheme === 'dark' ? copy.themeLight : copy.themeDark
            }
            title={resolvedTheme === 'dark' ? copy.themeLight : copy.themeDark}
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-zinc-600 transition-colors hover:bg-stone-200/70 hover:text-zinc-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100 dark:focus-visible:ring-zinc-100"
          >
            {resolvedTheme === 'dark' ? (
              <Sun className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Moon className="h-4 w-4" aria-hidden="true" />
            )}
          </button>

          <button
            type="button"
            onClick={onOpenSettings}
            aria-label={copy.settings}
            title={copy.settings}
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-zinc-600 transition-colors hover:bg-stone-200/70 hover:text-zinc-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100 dark:focus-visible:ring-zinc-100"
          >
            <Settings className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </header>
  );
}
