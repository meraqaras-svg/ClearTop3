import { useEffect, useRef } from 'react';
import { ArrowRight, Loader2, Mic, MicOff, Sparkles, X } from 'lucide-react';
import type { Copy } from '../i18n/copy';
import type { SpeechErrorKind } from '../hooks/useSpeechCapture';

interface CaptureComposerProps {
  copy: Copy;
  value: string;
  interimTranscript: string;
  isListening: boolean;
  isSpeechSupported: boolean;
  speechError: SpeechErrorKind;
  isParsing: boolean;
  parseError: string | null;
  hasActiveSession: boolean;
  onChange: (value: string) => void;
  onToggleMic: () => void;
  onSubmit: () => void;
  onTryDemo: () => void;
  onClearError: () => void;
}

export function CaptureComposer({
  copy,
  value,
  interimTranscript,
  isListening,
  isSpeechSupported,
  speechError,
  isParsing,
  parseError,
  hasActiveSession,
  onChange,
  onToggleMic,
  onSubmit,
  onTryDemo,
  onClearError,
}: CaptureComposerProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Smooth auto-resize without layout jank
  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    const nextHeight = Math.min(260, Math.max(108, el.scrollHeight));
    el.style.height = `${nextHeight}px`;
  }, [value, interimTranscript]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
      e.preventDefault();
      if (value.trim() && !isParsing) {
        onSubmit();
      }
    }
  };

  const speechErrorMessage =
    speechError === 'denied'
      ? copy.micDenied
      : speechError === 'unsupported'
        ? copy.micUnsupported
        : speechError === 'error'
          ? copy.micError
          : null;

  const canSubmit = value.trim().length > 0 && !isParsing;

  return (
    <section
      aria-label={copy.newDump}
      className="rounded-2xl border border-stone-200/90 bg-white shadow-[0_1px_2px_rgba(0,0,0,0.03)] transition-colors focus-within:border-stone-300 dark:border-zinc-800 dark:bg-[#17171a] dark:focus-within:border-zinc-700"
    >
      {/* Textarea */}
      <div className="px-4 pt-4 pb-2 sm:px-5 sm:pt-5">
        <label htmlFor="brain-dump-input" className="sr-only">
          {copy.newDump}
        </label>
        <textarea
          ref={textareaRef}
          id="brain-dump-input"
          rows={4}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={handleKeyDown}
          disabled={isParsing}
          placeholder={copy.dumpPlaceholder}
          className="w-full resize-none bg-transparent text-[15px] leading-[1.6] text-zinc-900 placeholder:text-zinc-400 focus:outline-none disabled:opacity-60 dark:text-zinc-100 dark:placeholder:text-zinc-500"
        />

        {interimTranscript && (
          <p
            aria-live="polite"
            className="mt-1 text-[14px] italic text-zinc-500 dark:text-zinc-400"
          >
            {interimTranscript}
          </p>
        )}
      </div>

      {/* Inline errors (mic or AI) */}
      {(speechErrorMessage || parseError) && (
        <div
          role="alert"
          className="mx-4 mb-2 flex items-start justify-between gap-2 rounded-lg border border-red-200/80 bg-red-50/70 px-3 py-2 text-[13px] text-red-700 sm:mx-5 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300"
        >
          <span>{speechErrorMessage ?? parseError}</span>
          <button
            type="button"
            onClick={onClearError}
            aria-label={copy.close}
            className="shrink-0 rounded p-0.5 opacity-70 hover:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      )}

      {/* Action bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-stone-100 px-3 py-2.5 sm:px-4 dark:border-zinc-800/80">
        <div className="flex items-center gap-2">
          {/* Prominent, tactile Microphone button */}
          <button
            type="button"
            onClick={onToggleMic}
            disabled={isParsing}
            aria-pressed={isListening}
            aria-label={isListening ? copy.micStop : copy.micStart}
            className={`inline-flex h-9 items-center gap-2 rounded-xl px-3.5 text-[13px] font-medium transition-all active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900 disabled:opacity-50 dark:focus-visible:ring-zinc-100 ${
              isListening
                ? 'bg-red-600 text-white hover:bg-red-700'
                : 'border border-stone-200 bg-stone-50 text-zinc-800 hover:bg-stone-100 dark:border-zinc-700/80 dark:bg-zinc-800/80 dark:text-zinc-100 dark:hover:bg-zinc-800'
            }`}
          >
            {isListening ? (
              <>
                <span className="relative flex h-2 w-2" aria-hidden="true">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-white opacity-75" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-white" />
                </span>
                <span>{copy.micStop}</span>
              </>
            ) : isSpeechSupported ? (
              <>
                <Mic className="h-4 w-4" aria-hidden="true" />
                <span>{copy.micStart}</span>
              </>
            ) : (
              <>
                <MicOff className="h-4 w-4 opacity-60" aria-hidden="true" />
                <span>{copy.micStart}</span>
              </>
            )}
          </button>

          {/* One-click Demo button */}
          <button
            type="button"
            onClick={onTryDemo}
            disabled={isParsing}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl px-3 text-[13px] font-medium text-zinc-600 transition-colors hover:bg-stone-100 hover:text-zinc-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900 disabled:opacity-50 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100 dark:focus-visible:ring-zinc-100"
          >
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{hasActiveSession ? copy.tryAnotherDemo : copy.tryDemo}</span>
          </button>

          {value.trim().length > 0 && !isParsing && (
            <button
              type="button"
              onClick={() => onChange('')}
              className="hidden h-9 items-center rounded-xl px-2.5 text-[12px] text-zinc-400 transition-colors hover:text-zinc-700 sm:inline-flex dark:text-zinc-500 dark:hover:text-zinc-300"
            >
              {copy.clearInput}
            </button>
          )}
        </div>

        <div className="flex items-center gap-2.5">
          <span className="hidden font-mono text-[11px] text-zinc-400 sm:inline dark:text-zinc-500">
            {copy.shortcutHint}
          </span>
          <button
            type="button"
            onClick={onSubmit}
            disabled={!canSubmit}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-zinc-900 px-4 text-[13px] font-medium text-white transition-all hover:bg-zinc-800 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-35 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-white dark:focus-visible:ring-zinc-100 dark:focus-visible:ring-offset-[#17171a]"
          >
            {isParsing ? (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                <span>{copy.organizing}</span>
              </>
            ) : (
              <>
                <span>{copy.organizeAction}</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </>
            )}
          </button>
        </div>
      </div>
    </section>
  );
}
