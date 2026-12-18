import { ArrowRight, Loader2, Mic, Square } from 'lucide-react';
import type { Copy } from '../i18n/copy';
import { BottomSheet } from './BottomSheet';

interface CaptureSheetProps {
  open: boolean;
  copy: Copy;
  value: string;
  interimTranscript: string;
  isListening: boolean;
  isParsing: boolean;
  parseError: string | null;
  onChange: (value: string) => void;
  onToggleMic: () => void;
  onSubmit: () => void;
  onClose: () => void;
}

export function CaptureSheet({
  open,
  copy,
  value,
  interimTranscript,
  isListening,
  isParsing,
  parseError,
  onChange,
  onToggleMic,
  onSubmit,
  onClose,
}: CaptureSheetProps) {
  const canSubmit = value.trim().length > 0 && !isParsing;

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter' && canSubmit) {
      e.preventDefault();
      onSubmit();
    }
  };

  return (
    <BottomSheet
      open={open}
      title={copy.newDump}
      closeLabel={copy.close}
      onClose={onClose}
    >
      <div className="space-y-4 pb-2">
        <textarea
          autoFocus
          rows={5}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={handleKeyDown}
          disabled={isParsing}
          placeholder={copy.dumpPlaceholder}
          aria-label={copy.newDump}
          className="hairline-all w-full resize-none rounded-2xl bg-[var(--bg-canvas)] p-4 text-[16px] leading-[1.55] text-[var(--text-primary)] placeholder:text-[var(--text-secondary)]/70 focus:border-[var(--accent)] focus:outline-none disabled:opacity-60"
        />

        {interimTranscript && (
          <p aria-live="polite" className="px-1 text-[14px] italic text-[var(--text-secondary)]">
            {interimTranscript}
          </p>
        )}

        {parseError && (
          <p
            role="alert"
            className="rounded-xl bg-red-500/10 px-3.5 py-2.5 text-[13px] text-red-700 dark:text-red-300"
          >
            {parseError}
          </p>
        )}

        <div className="flex items-center justify-between gap-3 pt-1">
          <button
            type="button"
            onClick={onToggleMic}
            disabled={isParsing}
            className={`inline-flex h-12 items-center gap-2 rounded-full px-4 text-[14px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] ${
              isListening
                ? 'bg-[var(--accent)] text-white'
                : 'hairline-all bg-[var(--bg-canvas)] text-[var(--text-primary)]'
            }`}
          >
            {isListening ? (
              <>
                <Square className="h-4 w-4 fill-current" aria-hidden="true" />
                <span>{copy.micStop}</span>
              </>
            ) : (
              <>
                <Mic className="h-4 w-4" aria-hidden="true" />
                <span>{copy.micStart}</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onSubmit}
            disabled={!canSubmit}
            className="inline-flex h-12 flex-1 items-center justify-center gap-2 rounded-full bg-[var(--accent)] px-5 text-[15px] font-medium text-white transition-transform active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] focus-visible:ring-offset-2 disabled:opacity-35"
          >
            {isParsing ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                <span>{copy.organizing}</span>
              </>
            ) : (
              <>
                <span>{copy.organizeAction}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </>
            )}
          </button>
        </div>
      </div>
    </BottomSheet>
  );
}
