import { useState } from 'react';
import { Check, KeyRound, ShieldCheck, X } from 'lucide-react';
import type { Copy } from '../i18n/copy';
import type { Language, Theme } from '../types/domain';
import { loadLocalApiKey, saveLocalApiKey } from '../lib/storage';

interface SettingsModalProps {
  open: boolean;
  copy: Copy;
  language: Language;
  theme: Theme;
  onLanguageChange: (lang: Language) => void;
  onThemeChange: (theme: Theme) => void;
  onClose: () => void;
}

export function SettingsModal(props: SettingsModalProps) {
  if (!props.open) return null;
  return <SettingsModalContent {...props} />;
}

function SettingsModalContent({
  copy,
  language,
  theme,
  onLanguageChange,
  onThemeChange,
  onClose,
}: SettingsModalProps) {
  const [keyInput, setKeyInput] = useState(() => loadLocalApiKey());
  const [savedNotice, setSavedNotice] = useState(false);

  const handleSaveKey = (e: React.FormEvent) => {
    e.preventDefault();
    saveLocalApiKey(keyInput);
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 2000);
  };

  const handleClearKey = () => {
    setKeyInput('');
    saveLocalApiKey('');
    setSavedNotice(false);
  };

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-black/25 p-4 backdrop-blur-[1px] dark:bg-black/55"
      onClick={onClose}
      role="presentation"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="settings-modal-title"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-2xl border border-stone-200 bg-[#faf9f7] shadow-xl dark:border-zinc-800 dark:bg-[#17171a]"
      >
        <div className="flex items-center justify-between border-b border-stone-200 px-5 py-4 dark:border-zinc-800">
          <h2
            id="settings-modal-title"
            className="text-[14px] font-semibold text-zinc-900 dark:text-zinc-100"
          >
            {copy.settingsTitle}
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

        <div className="space-y-5 p-5">
          {/* API Key */}
          <form onSubmit={handleSaveKey} className="space-y-2">
            <label
              htmlFor="gemini-api-key"
              className="flex items-center gap-1.5 text-[12px] font-medium text-zinc-800 dark:text-zinc-200"
            >
              <KeyRound className="h-3.5 w-3.5 text-zinc-500" aria-hidden="true" />
              <span>{copy.apiKeyLabel}</span>
            </label>
            <div className="flex gap-2">
              <input
                id="gemini-api-key"
                type="password"
                autoComplete="off"
                spellCheck={false}
                value={keyInput}
                onChange={(e) => setKeyInput(e.target.value)}
                placeholder={copy.apiKeyPlaceholder}
                className="h-9 flex-1 rounded-xl border border-stone-200 bg-white px-3 font-mono text-[13px] text-zinc-900 placeholder:text-zinc-400 focus:border-zinc-900 focus:outline-none dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:placeholder:text-zinc-500 dark:focus:border-zinc-300"
              />
              <button
                type="submit"
                className="h-9 rounded-xl bg-zinc-900 px-3.5 text-[12px] font-medium text-white transition-colors hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-white"
              >
                {copy.saveKey}
              </button>
              {keyInput && (
                <button
                  type="button"
                  onClick={handleClearKey}
                  className="h-9 rounded-xl border border-stone-200 px-2.5 text-[12px] text-zinc-600 transition-colors hover:bg-stone-100 dark:border-zinc-700 dark:text-zinc-400 dark:hover:bg-zinc-800"
                >
                  {copy.clearKey}
                </button>
              )}
            </div>
            <p className="text-[12px] leading-[1.5] text-zinc-500 dark:text-zinc-400">
              {copy.apiKeyHelp}
            </p>
            {savedNotice && (
              <p className="inline-flex items-center gap-1 text-[12px] font-medium text-emerald-600 dark:text-emerald-400">
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{copy.apiKeySaved}</span>
              </p>
            )}
          </form>

          {/* Theme */}
          <div className="space-y-2">
            <span className="block text-[12px] font-medium text-zinc-800 dark:text-zinc-200">
              {copy.themeLabel}
            </span>
            <div className="grid grid-cols-3 gap-1.5 rounded-xl border border-stone-200 bg-stone-100/70 p-1 dark:border-zinc-800 dark:bg-zinc-900">
              {(
                [
                  { id: 'light', label: copy.themeLight },
                  { id: 'dark', label: copy.themeDark },
                  { id: 'system', label: copy.themeSystem },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onThemeChange(opt.id)}
                  aria-pressed={theme === opt.id}
                  className={`rounded-lg py-1.5 text-[12px] font-medium transition-colors ${
                    theme === opt.id
                      ? 'bg-white text-zinc-900 shadow-xs dark:bg-zinc-800 dark:text-zinc-100'
                      : 'text-zinc-500 hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-200'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Language */}
          <div className="space-y-2">
            <span className="block text-[12px] font-medium text-zinc-800 dark:text-zinc-200">
              {copy.languageLabel}
            </span>
            <div className="grid grid-cols-2 gap-1.5 rounded-xl border border-stone-200 bg-stone-100/70 p-1 dark:border-zinc-800 dark:bg-zinc-900">
              {(
                [
                  { id: 'en', label: 'English (en-US)' },
                  { id: 'tr', label: 'Türkçe (tr-TR)' },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onLanguageChange(opt.id)}
                  aria-pressed={language === opt.id}
                  className={`rounded-lg py-1.5 text-[12px] font-medium transition-colors ${
                    language === opt.id
                      ? 'bg-white text-zinc-900 shadow-xs dark:bg-zinc-800 dark:text-zinc-100'
                      : 'text-zinc-500 hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-200'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-start gap-2 rounded-xl border border-stone-200/80 bg-white/70 px-3 py-2.5 text-[12px] text-zinc-500 dark:border-zinc-800 dark:bg-zinc-900/50 dark:text-zinc-400">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-zinc-400" aria-hidden="true" />
            <span>{copy.privacyNote}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
