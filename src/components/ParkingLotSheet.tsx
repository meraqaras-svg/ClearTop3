import { useState } from 'react';
import { ArrowUp, Plus, Trash2 } from 'lucide-react';
import type { Copy } from '../i18n/copy';
import type { ParkingLotItem } from '../types/domain';
import { hapticLight } from '../native/haptics';
import { BottomSheet } from './BottomSheet';

interface ParkingLotSheetProps {
  open: boolean;
  copy: Copy;
  items: ParkingLotItem[];
  onPromoteToTop3: (id: string) => void;
  onDelete: (id: string) => void;
  onAdd: (title: string) => void;
  onClose: () => void;
}

export function ParkingLotSheet({
  open,
  copy,
  items,
  onPromoteToTop3,
  onDelete,
  onAdd,
  onClose,
}: ParkingLotSheetProps) {
  const [draft, setDraft] = useState('');

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = draft.trim();
    if (!trimmed) return;
    void hapticLight();
    onAdd(trimmed);
    setDraft('');
  };

  return (
    <BottomSheet
      open={open}
      title={copy.parkingLotTitle}
      subtitle={copy.parkingLotSubtitle}
      closeLabel={copy.close}
      onClose={onClose}
    >
      <div className="space-y-4 pb-2">
        {items.length === 0 ? (
          <p className="py-8 text-center text-[14px] text-[var(--text-secondary)]">
            {copy.emptyBucket}
          </p>
        ) : (
          <ul>
            {items.map((item) => (
              <li
                key={item.id}
                className="hairline-b flex min-h-[56px] items-center justify-between gap-2 py-2.5 last:border-b-0"
              >
                <div className="min-w-0 flex-1">
                  <p className="text-[15px] font-medium leading-[1.35] text-[var(--text-primary)]">
                    {item.title}
                  </p>
                  <p className="mt-0.5 text-[12px] text-[var(--text-secondary)]">
                    {item.suggested_when}
                  </p>
                </div>

                <div className="flex shrink-0 items-center">
                  <button
                    type="button"
                    onClick={() => {
                      void hapticLight();
                      onPromoteToTop3(item.id);
                    }}
                    aria-label={copy.moveToTop3}
                    title={copy.moveToTop3}
                    className="inline-flex h-12 w-12 items-center justify-center rounded-full text-[var(--text-secondary)] transition-colors hover:bg-black/5 hover:text-[var(--text-primary)] dark:hover:bg-white/10"
                  >
                    <ArrowUp className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDelete(item.id)}
                    aria-label={copy.deleteTask}
                    title={copy.deleteTask}
                    className="-mr-2 inline-flex h-12 w-12 items-center justify-center rounded-full text-[var(--text-secondary)] transition-colors hover:text-red-600 dark:hover:text-red-400"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}

        <form onSubmit={handleAdd} className="flex items-center gap-2 pt-2">
          <input
            type="text"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder={copy.addTaskPlaceholder}
            className="hairline-all h-12 flex-1 rounded-full bg-[var(--bg-canvas)] px-4 text-[15px] text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] focus:border-[var(--accent)] focus:outline-none"
          />
          <button
            type="submit"
            disabled={!draft.trim()}
            aria-label={copy.addTaskButton}
            className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[var(--text-primary)] text-[var(--bg-canvas)] disabled:opacity-35"
          >
            <Plus className="h-5 w-5" aria-hidden="true" />
          </button>
        </form>
      </div>
    </BottomSheet>
  );
}
