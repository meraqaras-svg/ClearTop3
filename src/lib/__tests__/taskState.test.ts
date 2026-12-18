import { describe, expect, it } from 'vitest';
import type { DailySession } from '../../types/domain';
import {
  addTask,
  createSessionFromPlan,
  deleteTask,
  editTaskTitle,
  moveTask,
  toggleTaskCompleted,
} from '../taskState';

function makeSession(topCount = 3): DailySession {
  return createSessionFromPlan({
    rawDump: 'sample dump',
    language: 'en',
    source: 'demo',
    plan: {
      top_3: Array.from({ length: topCount }, (_, i) => ({
        title: `Top ${i + 1}`,
        estimate_min: 25,
        reason: `Reason ${i + 1}`,
      })),
      quick_wins: [{ title: 'Quick email', estimate_min: 3 }],
      parking_lot: [{ title: 'Someday idea', suggested_when: 'Next week' }],
      focus_tip: 'Start with Top 1.',
    },
  });
}

describe('taskState transitions', () => {
  it('toggles task completion and sets completedAt timestamp', () => {
    const session = makeSession(2);
    const id = session.top_3[0].id;

    const done = toggleTaskCompleted(session, 'top_3', id);
    expect(done.top_3[0].completed).toBe(true);
    expect(done.top_3[0].completedAt).toBeDefined();

    const undone = toggleTaskCompleted(done, 'top_3', id);
    expect(undone.top_3[0].completed).toBe(false);
    expect(undone.top_3[0].completedAt).toBeUndefined();
  });

  it('edits task title inline and ignores empty or HTML-only edits', () => {
    const session = makeSession(1);
    const id = session.top_3[0].id;

    const edited = editTaskTitle(session, 'top_3', id, '  Ship <b>v1</b> release  ');
    expect(edited.top_3[0].title).toBe('Ship v1 release');

    const ignored = editTaskTitle(edited, 'top_3', id, '   ');
    expect(ignored.top_3[0].title).toBe('Ship v1 release');
  });

  it('moves a task from parking_lot to top_3 when top_3 has room', () => {
    const session = makeSession(2);
    const parkedId = session.parking_lot[0].id;

    const res = moveTask(session, 'parking_lot', 'top_3', parkedId);
    expect(res.moved).toBe(true);
    expect(res.session.top_3).toHaveLength(3);
    expect(res.session.parking_lot).toHaveLength(0);
    expect(res.session.top_3[2].title).toBe('Someday idea');
  });

  it('rejects moving into full top_3 in strict mode', () => {
    const session = makeSession(3);
    const parkedId = session.parking_lot[0].id;

    const res = moveTask(session, 'parking_lot', 'top_3', parkedId, { mode: 'strict' });
    expect(res.moved).toBe(false);
    expect(res.error).toBe('TOP3_FULL');
    expect(res.session.top_3).toHaveLength(3);
  });

  it('swaps and demotes last top_3 item to parking_lot in swap mode while enforcing max 3', () => {
    const session = makeSession(3);
    const quickId = session.quick_wins[0].id;

    const res = moveTask(session, 'quick_wins', 'top_3', quickId, { mode: 'swap' });
    expect(res.moved).toBe(true);
    expect(res.session.top_3).toHaveLength(3);
    expect(res.demotedTask?.title).toBe('Top 3');
    expect(res.session.parking_lot[0].title).toBe('Top 3');
    expect(res.session.top_3.some((t) => t.title === 'Quick email')).toBe(true);
  });

  it('enforces max 3 when adding a manual task to top_3', () => {
    const full = makeSession(3);
    const blocked = addTask(full, 'top_3', 'Extra task');
    expect(blocked.added).toBe(false);
    expect(blocked.error).toBe('TOP3_FULL');

    const space = makeSession(2);
    const added = addTask(space, 'top_3', 'Third priority');
    expect(added.added).toBe(true);
    expect(added.session.top_3).toHaveLength(3);
  });

  it('deletes a task cleanly', () => {
    const session = makeSession(2);
    const next = deleteTask(session, 'top_3', session.top_3[0].id);
    expect(next.top_3).toHaveLength(1);
    expect(next.top_3[0].title).toBe('Top 2');
  });
});
