import { useState } from 'react';
import { Archive, ArrowUp, Trash2, Zap } from 'lucide-react';
import type { Copy } from '../i18n/copy';
import type { BucketType } from '../types/domain';
import { BottomSheet } from './BottomSheet';

export interface SelectedTaskRef {
  bucket: BucketType;
  id: string;
  title: string;
}

interface TaskActionSheetProps {
  task: SelectedTaskRef | null;
  copy: Copy;
  onSaveTitle: (bucket: BucketType, id: string, title: string) => void;
  onMove: (from: BucketType, to: BucketType, id: string) => void;
  onDelete: (bucket: BucketType, id: string) => void;
  onClose: () => void;
}

export function TaskActionSheet(props: TaskActionSheetProps) {
  if (!props.task) return null;
  return <TaskActionSheetContent key={props.task.id} {...props} task={props.task} />;
}

function TaskActionSheetContent({
  task,
  copy,
  onSaveTitle,
  onMove,
  onDelete,
  onClose,
}: Omit<TaskActionSheetProps, 'task'> & { task: SelectedTaskRef }) {
  const [draft, setDraft] = useState(task.title);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (draft.trim()) {
      onSaveTitle(task.bucket, task.id, draft);
    }
    onClose();
  };

  return (
    <BottomSheet
      open
      title={copy.editTask}
      closeLabel={copy.close}
      onClose={onClose}
    >
      <div className="space-y-4 pb-2">
        <form onSubmit={handleSave} className="space-y-3">
          <input
            type="text"
            autoFocus
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            aria-label={copy.editTask}
            className="hairline-all h-12 w-full rounded-2xl bg-[var(--bg-canvas)] px-4 text-[16px] text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none"
          />
          <button
            type="submit"
            disabled={!draft.trim()}
            className="h-12 w-full rounded-full bg-[var(--accent)] text-[15px] font-medium text-white disabled:opacity-40"
          >
            {copy.saveChanges}
          </button>
        </form>

        <div className="hairline-t space-y-1 pt-3">
          {task.bucket !== 'top_3' && (
            <button
              type="button"
              onClick={() => {
                onMove(task.bucket, 'top_3', task.id);
                onClose();
              }}
              className="flex h-12 w-full items-center gap-3 rounded-xl px-3 text-[15px] font-medium text-[var(--text-primary)] transition-colors hover:bg-black/5 dark:hover:bg-white/5"
            >
              <ArrowUp className="h-4 w-4 text-[var(--text-secondary)]" aria-hidden="true" />
              <span>{copy.moveToTop3}</span>
            </button>
          )}

          {task.bucket !== 'quick_wins' && (
            <button
              type="button"
              onClick={() => {
                onMove(task.bucket, 'quick_wins', task.id);
                onClose();
              }}
              className="flex h-12 w-full items-center gap-3 rounded-xl px-3 text-[15px] font-medium text-[var(--text-primary)] transition-colors hover:bg-black/5 dark:hover:bg-white/5"
            >
              <Zap className="h-4 w-4 text-[var(--text-secondary)]" aria-hidden="true" />
              <span>{copy.moveToQuickWins}</span>
            </button>
          )}

          {task.bucket !== 'parking_lot' && (
            <button
              type="button"
              onClick={() => {
                onMove(task.bucket, 'parking_lot', task.id);
                onClose();
              }}
              className="flex h-12 w-full items-center gap-3 rounded-xl px-3 text-[15px] font-medium text-[var(--text-primary)] transition-colors hover:bg-black/5 dark:hover:bg-white/5"
            >
              <Archive className="h-4 w-4 text-[var(--text-secondary)]" aria-hidden="true" />
              <span>{copy.moveToParkingLot}</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => {
              onDelete(task.bucket, task.id);
              onClose();
            }}
            className="flex h-12 w-full items-center gap-3 rounded-xl px-3 text-[15px] font-medium text-red-600 transition-colors hover:bg-red-500/10 dark:text-red-400"
          >
            <Trash2 className="h-4 w-4" aria-hidden="true" />
            <span>{copy.deleteTask}</span>
          </button>
        </div>
      </div>
    </BottomSheet>
  );
}
