import { readFileSync } from 'node:fs';
import { expect } from 'vitest';
import { addDays, day, type Day } from '../../src/day.ts';
import { GymApp } from '../../src/gymapp.ts';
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
  };
  cuando: Step[];
  entonces: {
    el: string;
    racha?: number;
    mensaje?: string;
    /** null: there must be none. */
    felicitacion?: string | null;
  };
}

interface Step {
  /** A day, or a moment with its time zone when the time matters. */
  el: string;
  accion: 'registrar visita';
}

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
  const store = memoryStore([{ id: MEMBER, name: 'Prueba', visits: dado.visitas.flatMap(days) }]);
  const app = new GymApp(store, () => now);

  for (const step of cuando) {
    now = instant(step.el);
    app.registerVisit(MEMBER);
  }

  now = instant(entonces.el);
  const home = app.home(MEMBER);
  if (entonces.racha !== undefined) expect(home.streak, 'racha').toBe(entonces.racha);
  if (entonces.mensaje !== undefined) expect(home.message, 'mensaje').toBe(entonces.mensaje);
  if (entonces.felicitacion !== undefined) {
    expect(home.celebration ?? null, 'felicitación').toBe(entonces.felicitacion);
  }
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
