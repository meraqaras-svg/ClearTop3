import { useState } from 'react';
import { Check, Globe, KeyRound, ShieldCheck, Trash2 } from 'lucide-react';
import type { Copy } from '../i18n/copy';
import type { Language, Theme } from '../types/domain';
import {
  isValidProxyEndpoint,
  loadLocalApiKey,
  loadProxyEndpoint,
  saveLocalApiKey,
  saveProxyEndpoint,
} from '../lib/storage';
import { BottomSheet } from './BottomSheet';

interface SettingsSheetProps {
  open: boolean;
  copy: Copy;
  language: Language;
  theme: Theme;
  onLanguageChange: (lang: Language) => void;
  onThemeChange: (theme: Theme) => void;
  onDeleteAllData: () => void;
  onClose: () => void;
}

export function SettingsSheet(props: SettingsSheetProps) {
  if (!props.open) return null;
  return <SettingsSheetContent {...props} />;
}

function SettingsSheetContent({
  copy,
  language,
  theme,
  onLanguageChange,
  onThemeChange,
  onDeleteAllData,
  onClose,
}: SettingsSheetProps) {
  const [proxyInput, setProxyInput] = useState(() => loadProxyEndpoint());
  const [proxyError, setProxyError] = useState(false);
  const [keyInput, setKeyInput] = useState(() => loadLocalApiKey());
  const [savedNotice, setSavedNotice] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const handleSaveConnection = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValidProxyEndpoint(proxyInput)) {
      setProxyError(true);
      return;
    }
    setProxyError(false);
    saveProxyEndpoint(proxyInput);
    saveLocalApiKey(keyInput);
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 2200);
  };

  const handleDeleteClick = () => {
    if (!confirmDelete) {
      setConfirmDelete(true);
      return;
    }
    onDeleteAllData();
    setProxyInput('');
    setKeyInput('');
    setConfirmDelete(false);
    onClose();
  };

  return (
    <BottomSheet
      open
      title={copy.settingsTitle}
      closeLabel={copy.close}
      onClose={onClose}
    >
      <div className="space-y-6 pb-4">
        {/* Language */}
        <section className="space-y-2">
          <span className="block text-[12px] font-medium uppercase tracking-[0.06em] text-[var(--text-secondary)]">
            {copy.languageLabel}
          </span>
          <div className="hairline-all grid grid-cols-2 gap-1 rounded-2xl bg-[var(--bg-canvas)] p-1">
            {(
              [
                { id: 'en', label: 'English' },
                { id: 'tr', label: 'Türkçe' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => onLanguageChange(opt.id)}
                aria-pressed={language === opt.id}
                className={`h-11 rounded-xl text-[14px] font-medium transition-colors ${
                  language === opt.id
                    ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-xs'
                    : 'text-[var(--text-secondary)]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </section>

        {/* Appearance */}
        <section className="space-y-2">
          <span className="block text-[12px] font-medium uppercase tracking-[0.06em] text-[var(--text-secondary)]">
            {copy.themeLabel}
          </span>
          <div className="hairline-all grid grid-cols-3 gap-1 rounded-2xl bg-[var(--bg-canvas)] p-1">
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
                className={`h-11 rounded-xl text-[13px] font-medium transition-colors ${
                  theme === opt.id
                    ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-xs'
                    : 'text-[var(--text-secondary)]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </section>

        {/* AI Connection (Proxy + BYOK) */}
        <form onSubmit={handleSaveConnection} className="hairline-t space-y-4 pt-5">
          <span className="block text-[12px] font-medium uppercase tracking-[0.06em] text-[var(--text-secondary)]">
            {copy.aiConnectionSection}
          </span>

          <div className="space-y-1.5">
            <label
              htmlFor="proxy-endpoint-input"
              className="flex items-center gap-1.5 text-[13px] font-medium text-[var(--text-primary)]"
            >
              <Globe className="h-3.5 w-3.5 text-[var(--text-secondary)]" aria-hidden="true" />
              <span>{copy.proxyLabel}</span>
            </label>
            <input
              id="proxy-endpoint-input"
              type="url"
              value={proxyInput}
              onChange={(e) => {
                setProxyInput(e.target.value);
                setProxyError(false);
              }}
              placeholder={copy.proxyPlaceholder}
              className="hairline-all h-12 w-full rounded-xl bg-[var(--bg-canvas)] px-3.5 font-mono text-[13px] text-[var(--text-primary)] placeholder:text-[var(--text-secondary)]/60 focus:border-[var(--accent)] focus:outline-none"
            />
            {proxyError ? (
              <p role="alert" className="text-[12px] text-red-600 dark:text-red-400">
                {copy.proxyInvalid}
              </p>
            ) : (
              <p className="text-[12px] leading-[1.45] text-[var(--text-secondary)]">
                {copy.proxyHelp}
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="gemini-api-key"
              className="flex items-center gap-1.5 text-[13px] font-medium text-[var(--text-primary)]"
            >
              <KeyRound className="h-3.5 w-3.5 text-[var(--text-secondary)]" aria-hidden="true" />
              <span>{copy.apiKeyLabel}</span>
            </label>
            <input
              id="gemini-api-key"
              type="password"
              autoComplete="off"
              spellCheck={false}
              value={keyInput}
              onChange={(e) => setKeyInput(e.target.value)}
              placeholder={copy.apiKeyPlaceholder}
              className="hairline-all h-12 w-full rounded-xl bg-[var(--bg-canvas)] px-3.5 font-mono text-[13px] text-[var(--text-primary)] placeholder:text-[var(--text-secondary)]/60 focus:border-[var(--accent)] focus:outline-none"
            />
            <p className="text-[12px] leading-[1.45] text-[var(--text-secondary)]">
              {copy.apiKeyHelp}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="submit"
              className="h-11 rounded-full bg-[var(--text-primary)] px-5 text-[14px] font-medium text-[var(--bg-canvas)]"
            >
              {copy.save}
            </button>
            {savedNotice && (
              <span className="inline-flex items-center gap-1 text-[13px] font-medium text-emerald-700 dark:text-emerald-400">
                <Check className="h-4 w-4" aria-hidden="true" />
                <span>{copy.savedLocally}</span>
              </span>
            )}
          </div>
        </form>

        {/* Privacy & Data (Play Store Compliance) */}
        <section className="hairline-t space-y-3 pt-5">
          <div className="flex items-center gap-1.5 text-[12px] font-medium uppercase tracking-[0.06em] text-[var(--text-secondary)]">
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{copy.privacySectionTitle}</span>
          </div>
          <p className="text-[13px] leading-[1.55] text-[var(--text-secondary)]">
            {copy.privacyBody}
          </p>

          <div className="flex items-center gap-2 pt-1">
            <button
              type="button"
              onClick={handleDeleteClick}
              className={`inline-flex h-12 flex-1 items-center justify-center gap-2 rounded-full px-4 text-[14px] font-medium transition-colors ${
                confirmDelete
                  ? 'bg-red-600 text-white'
                  : 'border border-red-500/30 bg-red-500/5 text-red-700 dark:text-red-400'
              }`}
            >
              <Trash2 className="h-4 w-4" aria-hidden="true" />
              <span>{confirmDelete ? copy.deleteAllConfirm : copy.deleteAllData}</span>
            </button>
            {confirmDelete && (
              <button
                type="button"
                onClick={() => setConfirmDelete(false)}
                className="hairline-all h-12 rounded-full px-4 text-[13px] font-medium text-[var(--text-secondary)]"
              >
                {copy.cancel}
              </button>
            )}
          </div>
        </section>
      </div>
    </BottomSheet>
  );
}
