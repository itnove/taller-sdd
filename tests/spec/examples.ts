import { readFileSync } from 'node:fs';
import { expect } from 'vitest';
import { addDays, day, type Day } from '../../src/day.ts';
import { balance, type Freeze } from '../../src/freeze.ts';
import { GymApp, type Outcome } from '../../src/gymapp.ts';
import { memoryStore } from '../../src/store.ts';

/** One row of section 3 of a spec. The keys are in Spanish because product reads this file too. */
export interface Example {
  ejemplo: number;
  titulo: string;
  /** The example is agreed, but the code that makes it true has not been written yet. */
  pendiente?: true;
  dado: {
    /** Days ("2026-03-02") or ranges with both ends included ("2026-03-02..2026-03-05"). */
    visitas: string[];
    congelaciones?: string[];
    /** Encendido, si no se dice otra cosa. */
    interruptor?: 'apagado';
  };
  cuando: Step[];
  entonces: {
    el: string;
    racha?: number;
    mensaje?: string;
    /** null: there must be none. */
    felicitacion?: string | null;
    /** Days left in each year. */
    saldo?: Record<string, number>;
    /** All the freezes that are kept, past ones included. */
    congelaciones?: string[];
    /** What the member is told when the last action is rejected. Without it, nothing may be. */
    rechazo?: string;
  };
}

/** "el" is a day, or a moment with its time zone when the time matters. */
type Step =
  | { el: string; accion: 'registrar visita' }
  | { el: string; accion: 'congelar'; desde: string; hasta: string }
  | { el: string; accion: 'quitar congelación'; desde: string };

const MEMBER = 'nuria-prueba';

export function readExamples(spec: string): Example[] {
  return JSON.parse(readFileSync(new URL(`./${spec}.json`, import.meta.url), 'utf8')) as Example[];
}

/** Number and title of each example in the table of section 3 of the spec. */
export function examplesInSpec(spec: string): { ejemplo: number; titulo: string }[] {
  const text = readFileSync(new URL(`../../specs/${spec}.md`, import.meta.url), 'utf8');
  const section = text.split(/^## /m).find((part) => part.startsWith('3.')) ?? '';
  return [...section.matchAll(/^\| (\d+) \| ([^|]+) \|/gm)].map((row) => ({
    ejemplo: Number(row[1]),
    titulo: row[2]!.trim(),
  }));
}

export function runExample({ dado, cuando, entonces }: Example): void {
  let now = new Date(0);
  const visits = dado.visitas.flatMap(days);
  const freezes = (dado.congelaciones ?? []).map(freeze);
  const store = memoryStore([{ id: MEMBER, name: 'Prueba', visits, freezes }]);
  const app = new GymApp(store, () => now, () => ({ freezeStreak: dado.interruptor !== 'apagado' }));

  let outcome: Outcome = { ok: true };
  for (const step of cuando) {
    now = instant(step.el);
    outcome = act(app, step);
  }
  expect(outcome.ok ? undefined : outcome.reason, 'rechazo').toBe(entonces.rechazo);

  now = instant(entonces.el);
  const home = app.home(MEMBER);
  if (entonces.racha !== undefined) expect(home.streak, 'racha').toBe(entonces.racha);
  if (entonces.mensaje !== undefined) expect(home.message, 'mensaje').toBe(entonces.mensaje);
  if (entonces.felicitacion !== undefined) {
    expect(home.celebration ?? null, 'felicitación').toBe(entonces.felicitacion);
  }
  const kept = store.members()[0]!.freezes;
  for (const [year, left] of Object.entries(entonces.saldo ?? {})) {
    expect(balance(kept, new Set(store.members()[0]!.visits), Number(year)), `saldo ${year}`).toBe(left);
  }
  if (entonces.congelaciones) {
    expect(kept, 'congelaciones').toEqual(entonces.congelaciones.map(freeze));
  }
}

function act(app: GymApp, step: Step): Outcome {
  switch (step.accion) {
    case 'registrar visita':
      app.registerVisit(MEMBER);
      return { ok: true };
    case 'congelar':
      return app.freezeStreak(MEMBER, { start: day(step.desde), end: day(step.hasta) });
    case 'quitar congelación':
      return app.undoFreeze(MEMBER, day(step.desde));
  }
}

function freeze(range: string): Freeze {
  const [start, end = start] = range.split('..');
  return { start: day(start!), end: day(end!) };
}

function instant(text: string): Date {
  return new Date(text.includes('T') ? text : `${day(text)}T12:00:00Z`);
}

function days(text: string): Day[] {
  const [first, last = first] = text.split('..');
  const result: Day[] = [];
  for (let current = day(first!); current <= day(last!); current = addDays(current, 1)) {
    result.push(current);
  }
  return result;
}
