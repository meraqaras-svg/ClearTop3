import { Keyboard, MicOff, Settings } from 'lucide-react';
import type { Copy } from '../i18n/copy';
import { isNativeAndroid, openAndroidAppSettings } from '../native/platform';
import { BottomSheet } from './BottomSheet';

interface MicPermissionSheetProps {
  open: boolean;
  copy: Copy;
  onUseText: () => void;
  onClose: () => void;
}

export function MicPermissionSheet({
  open,
  copy,
  onUseText,
  onClose,
}: MicPermissionSheetProps) {
  const showAndroidSettings = isNativeAndroid();

  return (
    <BottomSheet
      open={open}
      title={copy.micDeniedTitle}
      closeLabel={copy.close}
      onClose={onClose}
    >
      <div className="space-y-5 pb-3">
        <div className="flex items-start gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[var(--accent-soft)] text-[var(--accent)]">
            <MicOff className="h-5 w-5" aria-hidden="true" />
          </div>
          <p className="text-[14px] leading-[1.55] text-[var(--text-secondary)]">
            {copy.micDeniedBody}
          </p>
        </div>

        <div className="flex flex-col gap-2.5">
          {showAndroidSettings && (
            <button
              type="button"
              onClick={() => {
                openAndroidAppSettings();
                onClose();
              }}
              className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-[var(--accent)] px-5 text-[15px] font-medium text-white"
            >
              <Settings className="h-4 w-4" aria-hidden="true" />
              <span>{copy.openAppSettings}</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => {
              onClose();
              onUseText();
            }}
            className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-[var(--text-primary)] px-5 text-[15px] font-medium text-[var(--bg-canvas)]"
          >
            <Keyboard className="h-4 w-4" aria-hidden="true" />
            <span>{copy.useTextInstead}</span>
          </button>
        </div>
      </div>
    </BottomSheet>
  );
}
