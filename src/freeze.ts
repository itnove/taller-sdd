import { addDays, yearOf, type Day } from './day.ts';

/** Days without coming that do not break the streak. Both ends are included. */
export interface Freeze {
  readonly start: Day;
  readonly end: Day;
}

export const FREEZE_DAYS_PER_YEAR = 7;

export function isFrozen(freezes: readonly Freeze[], day: Day): boolean {
  return freezes.some(({ start, end }) => start <= day && day <= end);
}

/** Days left to freeze in a year. A frozen day with a visit costs nothing. */
export function balance(freezes: readonly Freeze[], visits: ReadonlySet<Day>, year: number): number {
  const spent = freezes
    .flatMap(daysOf)
    .filter((day) => yearOf(day) === year && !visits.has(day)).length;
  return FREEZE_DAYS_PER_YEAR - spent;
}

/** Why a member cannot have this freeze, in words for the member. Undefined if they can. */
export function rejection(
  wanted: Freeze,
  freezes: readonly Freeze[],
  visits: ReadonlySet<Day>,
  today: Day,
): string | undefined {
  if (wanted.end < wanted.start) return 'El último día no puede ser anterior al primero.';
  if (wanted.start < today) return 'Solo puedes congelar desde hoy en adelante.';
  if (freezes.some(({ start, end }) => wanted.start <= end && start <= wanted.end)) {
    return 'Ya tienes congelado alguno de esos días.';
  }

  for (let year = yearOf(wanted.start); year <= yearOf(wanted.end); year += 1) {
    const asked = costInYear(wanted, visits, year);
    const left = balance(freezes, visits, year);
    if (asked > left) return notEnoughDays(asked, left, year);
  }
  return undefined;
}

/** What has already happened stays: only the days after today can be given back. */
export function canUndo({ end }: Freeze, today: Day): boolean {
  return end > today;
}

export function hasStarted({ start }: Freeze, today: Day): boolean {
  return start <= today;
}

/** What is left after undoing: nothing if it had not started, or up to today if it had. */
export function undo(freeze: Freeze, today: Day): Freeze | undefined {
  return hasStarted(freeze, today) ? { ...freeze, end: today } : undefined;
}

function notEnoughDays(asked: number, left: number, year: number): string {
  const remaining = left === 1 ? 'te queda 1' : `te quedan ${left}`;
  return `Has pedido ${asked} ${asked === 1 ? 'día' : 'días'} de ${year} y ${remaining}.`;
}

function costInYear(wanted: Freeze, visits: ReadonlySet<Day>, year: number): number {
  const first = `${year}-01-01` as Day;
  const last = `${year}-12-31` as Day;
  const inYear: Freeze = {
    start: wanted.start > first ? wanted.start : first,
    end: wanted.end < last ? wanted.end : last,
  };
  return daysOf(inYear).filter((day) => !visits.has(day)).length;
}

function daysOf({ start, end }: Freeze): Day[] {
  const days = [start];
  for (let day = start; day < end; ) {
    day = addDays(day, 1);
    days.push(day);
  }
  return days;
}
