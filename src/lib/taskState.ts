import type {
  BucketType,
  DailySession,
  Language,
  ParsedPlan,
  ParkingLotItem,
  PlanSource,
  QuickWinTask,
  TopTask,
} from '../types/domain';
import { MAX_TITLE_LENGTH, clampMinutes, sanitizeMultilineDump, sanitizeText } from './sanitize';

export const MAX_TOP_3 = 3;

export function createId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `id_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 9)}`;
}

export function getLocalDateKey(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function createSessionFromPlan(params: {
  plan: ParsedPlan;
  rawDump: string;
  language: Language;
  source: PlanSource;
  now?: Date;
}): DailySession {
  const now = params.now ?? new Date();
  const iso = now.toISOString();
  const date = getLocalDateKey(now);

  return {
    id: createId(),
    date,
    language: params.language,
    rawDump: sanitizeMultilineDump(params.rawDump),
    top_3: params.plan.top_3.slice(0, MAX_TOP_3).map((item) => ({
      id: createId(),
      title: item.title,
      estimate_min: clampMinutes(item.estimate_min, 5, 240, 25),
      reason: item.reason,
      completed: false,
    })),
    quick_wins: params.plan.quick_wins.map((item) => ({
      id: createId(),
      title: item.title,
      estimate_min: clampMinutes(item.estimate_min, 1, 5, 3),
      completed: false,
    })),
    parking_lot: params.plan.parking_lot.map((item) => ({
      id: createId(),
      title: item.title,
      suggested_when: item.suggested_when,
      completed: false,
    })),
    focus_tip: params.plan.focus_tip,
    source: params.source,
    createdAt: iso,
    updatedAt: iso,
  };
}

export function toggleTaskCompleted(
  session: DailySession,
  bucket: BucketType,
  taskId: string,
  now: Date = new Date()
): DailySession {
  const iso = now.toISOString();
  const toggleItem = <T extends { id: string; completed: boolean; completedAt?: string }>(
    list: T[]
  ): T[] =>
    list.map((item) =>
      item.id === taskId
        ? {
            ...item,
            completed: !item.completed,
            completedAt: !item.completed ? iso : undefined,
          }
        : item
    );

  return {
    ...session,
    top_3: bucket === 'top_3' ? toggleItem(session.top_3) : session.top_3,
    quick_wins: bucket === 'quick_wins' ? toggleItem(session.quick_wins) : session.quick_wins,
    parking_lot: bucket === 'parking_lot' ? toggleItem(session.parking_lot) : session.parking_lot,
    updatedAt: iso,
  };
}

export function editTaskTitle(
  session: DailySession,
  bucket: BucketType,
  taskId: string,
  nextTitle: string,
  now: Date = new Date()
): DailySession {
  const cleaned = sanitizeText(nextTitle, MAX_TITLE_LENGTH);
  if (!cleaned) return session;

  const iso = now.toISOString();
  const updateList = <T extends { id: string; title: string }>(list: T[]): T[] =>
    list.map((item) => (item.id === taskId ? { ...item, title: cleaned } : item));

  return {
    ...session,
    top_3: bucket === 'top_3' ? updateList(session.top_3) : session.top_3,
    quick_wins: bucket === 'quick_wins' ? updateList(session.quick_wins) : session.quick_wins,
    parking_lot: bucket === 'parking_lot' ? updateList(session.parking_lot) : session.parking_lot,
    updatedAt: iso,
  };
}

export function deleteTask(
  session: DailySession,
  bucket: BucketType,
  taskId: string,
  now: Date = new Date()
): DailySession {
  const iso = now.toISOString();
  return {
    ...session,
    top_3: bucket === 'top_3' ? session.top_3.filter((t) => t.id !== taskId) : session.top_3,
    quick_wins:
      bucket === 'quick_wins'
        ? session.quick_wins.filter((t) => t.id !== taskId)
        : session.quick_wins,
    parking_lot:
      bucket === 'parking_lot'
        ? session.parking_lot.filter((t) => t.id !== taskId)
        : session.parking_lot,
    updatedAt: iso,
  };
}

export interface MoveTaskResult {
  session: DailySession;
  moved: boolean;
  error?: 'TOP3_FULL' | 'NOT_FOUND' | 'SAME_BUCKET';
  demotedTask?: TopTask;
}

/**
 * Moves a task cleanly between `top_3`, `quick_wins`, and `parking_lot`.
 * Enforces the core product invariant: `top_3.length <= 3`.
 * - In `strict` mode (default), rejects promoting into a full `top_3` with `TOP3_FULL`.
 * - In `swap` mode, demotes the last item of `top_3` into `parking_lot` to make room.
 */
export function moveTask(
  session: DailySession,
  fromBucket: BucketType,
  toBucket: BucketType,
  taskId: string,
  options: { mode?: 'strict' | 'swap'; now?: Date } = {}
): MoveTaskResult {
  if (fromBucket === toBucket) {
    return { session, moved: false, error: 'SAME_BUCKET' };
  }

  const mode = options.mode ?? 'strict';
  const iso = (options.now ?? new Date()).toISOString();

  const sourceList = session[fromBucket];
  const sourceItem = sourceList.find((item) => item.id === taskId);
  if (!sourceItem) {
    return { session, moved: false, error: 'NOT_FOUND' };
  }

  let nextTop3 = [...session.top_3];
  let nextQuickWins = [...session.quick_wins];
  let nextParkingLot = [...session.parking_lot];
  let demotedTask: TopTask | undefined;

  if (toBucket === 'top_3' && nextTop3.length >= MAX_TOP_3) {
    if (mode === 'strict') {
      return { session, moved: false, error: 'TOP3_FULL' };
    }
    // Prefer demoting a completed Top 3 item first, otherwise the last item
    const completedIdx = nextTop3.findIndex((t) => t.completed);
    const demoteIdx = completedIdx !== -1 ? completedIdx : nextTop3.length - 1;
    [demotedTask] = nextTop3.splice(demoteIdx, 1);
    nextParkingLot = [
      {
        id: demotedTask.id,
        title: demotedTask.title,
        suggested_when: session.language === 'tr' ? 'İlk 3’ten taşındı' : 'Moved from Top 3',
        completed: demotedTask.completed,
        completedAt: demotedTask.completedAt,
      },
      ...nextParkingLot,
    ];
  }

  // Remove from source bucket
  if (fromBucket === 'top_3') {
    nextTop3 = nextTop3.filter((t) => t.id !== taskId);
  } else if (fromBucket === 'quick_wins') {
    nextQuickWins = nextQuickWins.filter((t) => t.id !== taskId);
  } else {
    nextParkingLot = nextParkingLot.filter((t) => t.id !== taskId);
  }

  // Add to destination bucket with appropriate metadata
  if (toBucket === 'top_3') {
    const promoted: TopTask = {
      id: sourceItem.id,
      title: sourceItem.title,
      estimate_min:
        'estimate_min' in sourceItem
          ? clampMinutes(sourceItem.estimate_min, 5, 240, 20)
          : 25,
      reason:
        'reason' in sourceItem
          ? sourceItem.reason
          : session.language === 'tr'
            ? 'Bugünün ilk 3’üne alındı.'
            : 'Promoted to today’s Top 3.',
      completed: sourceItem.completed,
      completedAt: sourceItem.completedAt,
    };
    nextTop3.push(promoted);
  } else if (toBucket === 'quick_wins') {
    const quick: QuickWinTask = {
      id: sourceItem.id,
      title: sourceItem.title,
      estimate_min:
        'estimate_min' in sourceItem ? clampMinutes(sourceItem.estimate_min, 1, 5, 5) : 3,
      completed: sourceItem.completed,
      completedAt: sourceItem.completedAt,
    };
    nextQuickWins.push(quick);
  } else {
    const parked: ParkingLotItem = {
      id: sourceItem.id,
      title: sourceItem.title,
      suggested_when:
        'suggested_when' in sourceItem
          ? sourceItem.suggested_when
          : session.language === 'tr'
            ? 'Sonra'
            : 'Later',
      completed: sourceItem.completed,
      completedAt: sourceItem.completedAt,
    };
    nextParkingLot.push(parked);
  }

  return {
    session: {
      ...session,
      top_3: nextTop3,
      quick_wins: nextQuickWins,
      parking_lot: nextParkingLot,
      updatedAt: iso,
    },
    moved: true,
    demotedTask,
  };
}

export interface AddTaskResult {
  session: DailySession;
  added: boolean;
  error?: 'EMPTY_TITLE' | 'TOP3_FULL';
}

export function addTask(
  session: DailySession,
  bucket: BucketType,
  rawTitle: string,
  now: Date = new Date()
): AddTaskResult {
  const title = sanitizeText(rawTitle, MAX_TITLE_LENGTH);
  if (!title) {
    return { session, added: false, error: 'EMPTY_TITLE' };
  }

  if (bucket === 'top_3' && session.top_3.length >= MAX_TOP_3) {
    return { session, added: false, error: 'TOP3_FULL' };
  }

  const iso = now.toISOString();

  if (bucket === 'top_3') {
    const task: TopTask = {
      id: createId(),
      title,
      estimate_min: 25,
      reason: session.language === 'tr' ? 'Manuel eklendi.' : 'Added manually.',
      completed: false,
    };
    return {
      session: { ...session, top_3: [...session.top_3, task], updatedAt: iso },
      added: true,
    };
  }

  if (bucket === 'quick_wins') {
    const task: QuickWinTask = {
      id: createId(),
      title,
      estimate_min: 3,
      completed: false,
    };
    return {
      session: { ...session, quick_wins: [...session.quick_wins, task], updatedAt: iso },
      added: true,
    };
  }

  const item: ParkingLotItem = {
    id: createId(),
    title,
    suggested_when: session.language === 'tr' ? 'Sonra' : 'Later',
    completed: false,
  };
  return {
    session: { ...session, parking_lot: [...session.parking_lot, item], updatedAt: iso },
    added: true,
  };
}
