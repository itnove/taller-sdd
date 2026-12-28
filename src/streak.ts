import { addDays, type Day } from './day.ts';

const CELEBRATED_STREAK = 7;

/**
 * Days in a row with a visit, counting back from today.
 * Today is still open: until it ends, not having come does not break the streak.
 */
export function currentStreak(visits: ReadonlySet<Day>, today: Day): number {
  let streak = 0;
  for (let day = today; visits.has(day) || day === today; day = addDays(day, -1)) {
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
