import { describe, expect, it } from 'vitest';
import { addDays, day, dayAt, longDate, parseDay } from '../src/day.ts';

describe('day', () => {
  it('accepts only days that exist', () => {
    expect(parseDay('2028-02-29')).toBe('2028-02-29');
    for (const wrong of ['2026-02-29', '2026-13-01', '6/3/2026', '', '2026-3-6']) {
      expect(parseDay(wrong), wrong).toBeUndefined();
    }
    expect(() => day('ayer')).toThrow('Not a day: ayer');
  });

  it('crosses months, years and clock changes', () => {
    expect(addDays(day('2026-02-28'), 1)).toBe('2026-03-01');
    expect(addDays(day('2027-01-01'), -1)).toBe('2026-12-31');
    expect(addDays(day('2026-03-28'), 2)).toBe('2026-03-30');
  });

  it('starts at midnight in the gyms, in winter and in summer', () => {
    expect(dayAt(new Date('2026-01-10T22:59:00Z'))).toBe('2026-01-10');
    expect(dayAt(new Date('2026-01-10T23:00:00Z'))).toBe('2026-01-11');
    expect(dayAt(new Date('2026-07-10T22:00:00Z'))).toBe('2026-07-11');
  });

  it('is written in Spanish', () => {
    expect(longDate(day('2026-03-06'))).toBe('viernes, 6 de marzo');
  });
});
