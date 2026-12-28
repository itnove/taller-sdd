import { addDays, type Day } from './day.ts';

const CELEBRATED_STREAK = 7;

/**
 * Days in a row with a visit, counting back from today.
 * Today is still open: until it ends, not having come does not break the streak.
 * A frozen day without a visit is skipped: it neither adds nor breaks.
 */
export function currentStreak(
  visits: ReadonlySet<Day>,
  today: Day,
  isFrozen: (day: Day) => boolean = () => false,
): number {
  const holds = (day: Day) => visits.has(day) || isFrozen(day) || day === today;
  let streak = 0;
  for (let day = today; holds(day); day = addDays(day, -1)) {
    if (visits.has(day)) streak += 1;
  }
  return streak;
}

export function streakMessage(streak: number): string {
  if (streak === 0) return 'Empieza tu racha hoy';
  return streak === 1 ? '1 día seguido' : `${streak} días seguidos`;
}

/** Only on the day the member reaches a full week. */
export function celebration(streak: number, visitedToday: boolean): string | undefined {
  return visitedToday && streak === CELEBRATED_STREAK
    ? '¡Enhorabuena, una semana entera!'
    : undefined;
}
