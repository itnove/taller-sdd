import { describe, expect, it } from 'vitest';
import { day } from '../src/day.ts';
import { GymApp } from '../src/gymapp.ts';
import { memoryStore } from '../src/store.ts';

const FREEZE = { start: day('2026-08-01'), end: day('2026-08-04') };

function gymApp(today: string, freezeStreak = true) {
  const store = memoryStore([{ id: 'marta', name: 'Marta', visits: [], freezes: [FREEZE] }]);
  const app = new GymApp(store, () => new Date(`${today}T12:00:00Z`), () => ({ freezeStreak }));
  return { app, freezes: () => store.members()[0]!.freezes };
}

describe('undoFreeze', () => {
  it('keeps today when it is ended on its first day', () => {
    const { app, freezes } = gymApp('2026-08-01');
    expect(app.undoFreeze('marta', FREEZE.start)).toEqual({ ok: true });
    expect(freezes()).toEqual([{ start: '2026-08-01', end: '2026-08-01' }]);
  });

  it.each(['2026-08-04', '2026-08-10'])('changes nothing when no days are left (%s)', (today) => {
    const { app, freezes } = gymApp(today);
    expect(app.undoFreeze('marta', FREEZE.start).ok).toBe(false);
    expect(freezes()).toEqual([FREEZE]);
  });

  it('rejects a freeze that does not exist', () => {
    expect(gymApp('2026-07-31').app.undoFreeze('marta', day('2026-08-02')).ok).toBe(false);
  });
});

it('does not freeze or undo anything while the feature is off', () => {
  const { app, freezes } = gymApp('2026-07-31', false);
  const wanted = { start: day('2026-08-10'), end: day('2026-08-11') };
  expect(app.freezeStreak('marta', wanted).ok).toBe(false);
  expect(app.undoFreeze('marta', FREEZE.start).ok).toBe(false);
  expect(app.home('marta').freezing).toBeUndefined();
  expect(freezes()).toEqual([FREEZE]);
});
