import { describe, expect, it } from 'vitest';
import { day } from '../src/day.ts';
import { rejection, type Freeze } from '../src/freeze.ts';

const today = day('2026-07-31');
const freeze = (start: string, end: string): Freeze => ({ start: day(start), end: day(end) });
const ask = (wanted: Freeze, already: Freeze[] = []) => rejection(wanted, already, new Set(), today);

describe('rejection', () => {
  it('gives only the first reason: order of dates, past, overlap and days left', () => {
    const already = [freeze('2026-07-30', '2026-08-02')];
    expect(ask(freeze('2026-07-30', '2026-07-01'), already)).toMatch(/anterior/);
    expect(ask(freeze('2026-07-30', '2026-12-31'), already)).toMatch(/desde hoy/);
    expect(ask(freeze('2026-08-02', '2026-12-31'), already)).toMatch(/alguno de esos días/);
    expect(ask(freeze('2026-08-03', '2026-12-31'), already)).toMatch(/Has pedido/);
  });

  it('finds an overlap also when one freeze is inside the other', () => {
    const already = [freeze('2026-08-02', '2026-08-03')];
    expect(ask(freeze('2026-08-01', '2026-08-05'), already)).toMatch(/alguno de esos días/);
  });

  it('answers at once however far away the last day is', () => {
    expect(ask(freeze('2026-12-31', '9999-12-31'))).toBe('Has pedido 365 días de 2027 y te quedan 7.');
  });
});
