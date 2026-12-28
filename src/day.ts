/** A calendar day, written as YYYY-MM-DD. Days compare correctly as text. */
export type Day = string & { readonly __brand: 'Day' };

/** Every member's day starts and ends in the time zone of the gyms. */
export const GYM_TIME_ZONE = 'Europe/Madrid';

export function parseDay(text: string): Day | undefined {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(text)) return undefined;
  const date = new Date(`${text}T00:00:00Z`);
  const exists = !Number.isNaN(date.getTime()) && date.toISOString().startsWith(text);
  return exists ? (text as Day) : undefined;
}

/** For days we write ourselves (data files, tests): a wrong one is a bug. */
export function day(text: string): Day {
  const parsed = parseDay(text);
  if (!parsed) throw new Error(`Not a day: ${text}`);
  return parsed;
}

export function dayAt(instant: Date, timeZone: string = GYM_TIME_ZONE): Day {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(instant);
  const part = (type: string) => parts.find((p) => p.type === type)?.value ?? '';
  return day(`${part('year')}-${part('month')}-${part('day')}`);
}

export function addDays(from: Day, amount: number): Day {
  const date = new Date(`${from}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + amount);
  return date.toISOString().slice(0, 10) as Day;
}

export function yearOf(value: Day): number {
  return Number(value.slice(0, 4));
}

/** "viernes, 6 de marzo" */
export function longDate(value: Day): string {
  return format(value, { weekday: 'long', day: 'numeric', month: 'long' });
}

/** "6 de marzo" */
export function shortDate(value: Day): string {
  return format(value, { day: 'numeric', month: 'long' });
}

/** "V" for Friday, "X" for Wednesday. */
export function weekdayLetter(value: Day): string {
  return format(value, { weekday: 'narrow' });
}

function format(value: Day, options: Intl.DateTimeFormatOptions): string {
  return new Intl.DateTimeFormat('es-ES', { ...options, timeZone: 'UTC' }).format(
    new Date(`${value}T00:00:00Z`),
  );
}
