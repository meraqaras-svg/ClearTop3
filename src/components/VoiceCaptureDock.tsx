import { Keyboard, Mic, Sparkles, Square } from 'lucide-react';
import type { Copy } from '../i18n/copy';
import { hapticMedium } from '../native/haptics';

interface VoiceCaptureDockProps {
  copy: Copy;
  isListening: boolean;
  isOrganizing: boolean;
  interimTranscript: string;
  liveTranscript: string;
  onToggleMic: () => void;
  onOpenTypeSheet: () => void;
  onTryDemo: () => void;
}

const WAVE_DELAYS = [0, 110, 220, 90, 260, 150, 40, 190, 120];

export function VoiceCaptureDock({
  copy,
  isListening,
  isOrganizing,
  interimTranscript,
  liveTranscript,
  onToggleMic,
  onOpenTypeSheet,
  onTryDemo,
}: VoiceCaptureDockProps) {
  const handleMicTap = () => {
    void hapticMedium();
    onToggleMic();
  };

  const previewText = [liveTranscript, interimTranscript].filter(Boolean).join(' ').trim();

  return (
    <div
      className="pointer-events-none fixed inset-x-0 bottom-0 z-30 flex flex-col items-center px-4"
      style={{ paddingBottom: 'max(env(safe-area-inset-bottom), 16px)' }}
    >
      {/* Live listening waveform + partial transcript card */}
      {isListening && (
        <div
          aria-live="polite"
          className="surface-elevated animate-fade-up pointer-events-auto mb-3 w-full max-w-[460px] rounded-2xl px-4 py-3.5 shadow-lg"
        >
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <span
                className="h-2 w-2 rounded-full bg-[var(--accent)]"
                aria-hidden="true"
              />
              <span className="text-[12px] font-medium text-[var(--accent)]">
                {copy.micListening}
              </span>
            </div>

            {/* Live animated audio waveform */}
            <div
              className="flex h-5 items-center gap-[3px]"
              aria-hidden="true"
            >
              {WAVE_DELAYS.map((delay, idx) => (
                <span
                  key={idx}
                  className="animate-wave-bar h-full w-[2.5px] rounded-full bg-[var(--accent)]"
                  style={{ animationDelay: `${delay}ms` }}
                />
              ))}
            </div>
          </div>

          {previewText && (
            <p className="mt-2 line-clamp-3 text-[14px] leading-[1.45] text-[var(--text-primary)]">
              {previewText}
            </p>
          )}
        </div>
      )}

      {/* Persistent thumb-zone capture bar */}
      <nav
        aria-label={copy.newDump}
        className="surface-elevated pointer-events-auto flex w-full max-w-[360px] items-center justify-between rounded-full px-2.5 py-2 shadow-[0_8px_30px_rgba(0,0,0,0.08)] dark:shadow-[0_10px_32px_rgba(0,0,0,0.45)]"
      >
        {/* Left: Type fallback (>=48dp) */}
        <button
          type="button"
          onClick={onOpenTypeSheet}
          disabled={isOrganizing}
          aria-label={copy.typeDump}
          className="inline-flex h-12 min-w-[84px] items-center justify-center gap-1.5 rounded-full px-3.5 text-[13px] font-medium text-[var(--text-secondary)] transition-colors hover:bg-black/5 hover:text-[var(--text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] disabled:opacity-40 dark:hover:bg-white/10"
        >
          <Keyboard className="h-4 w-4" aria-hidden="true" />
          <span>{copy.typeDump}</span>
        </button>

        {/* Center: Prominent tactile Voice Orb (56x56dp) */}
        <button
          type="button"
          onClick={handleMicTap}
          disabled={isOrganizing}
          aria-pressed={isListening}
          aria-label={isListening ? copy.micStop : copy.micStart}
          className={`relative inline-flex h-14 w-14 shrink-0 items-center justify-center rounded-full transition-transform active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] focus-visible:ring-offset-2 disabled:opacity-40 ${
            isListening
              ? 'bg-[var(--accent)] text-white shadow-md'
              : 'bg-[var(--text-primary)] text-[var(--bg-canvas)]'
          }`}
        >
          {isListening ? (
            <Square className="h-5 w-5 fill-current" aria-hidden="true" />
          ) : (
            <Mic className="h-6 w-6" aria-hidden="true" />
          )}
        </button>

        {/* Right: One-tap Demo (>=48dp) */}
        <button
          type="button"
          onClick={onTryDemo}
          disabled={isOrganizing}
          aria-label={copy.tryDemo}
          className="inline-flex h-12 min-w-[84px] items-center justify-center gap-1.5 rounded-full px-3.5 text-[13px] font-medium text-[var(--text-secondary)] transition-colors hover:bg-black/5 hover:text-[var(--text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] disabled:opacity-40 dark:hover:bg-white/10"
        >
          <Sparkles className="h-4 w-4" aria-hidden="true" />
          <span>{copy.tryDemo}</span>
        </button>
      </nav>
    </div>
  );
}
