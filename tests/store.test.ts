import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { day } from '../src/day.ts';
import { fileStore } from '../src/store.ts';

const DEMO = fileURLToPath(new URL('../data/demo.json', import.meta.url));
let folder: string;

beforeEach(() => {
  folder = mkdtempSync(join(tmpdir(), 'gymapp-'));
});
afterEach(() => rmSync(folder, { recursive: true }));

describe('fileStore', () => {
  it('starts with the demo members, with visits close to today', () => {
    const marta = fileStore(join(folder, 'gymapp.json'), DEMO, day('2026-03-06')).members()[0];
    expect(marta).toEqual({
      id: 'marta',
      name: 'Marta',
      visits: ['2026-03-02', '2026-03-03', '2026-03-04', '2026-03-05'],
      freezes: [],
    });
  });

  it('keeps what is saved after a restart', () => {
    const path = join(folder, 'gymapp.json');
    const store = fileStore(path, DEMO, day('2026-03-06'));
    const omar = store.members().find(({ id }) => id === 'omar')!;
    store.save({ ...omar, visits: [day('2026-03-06')] });

    const restarted = fileStore(path, DEMO, day('2026-05-01'));
    expect(restarted.members().find(({ id }) => id === 'omar')?.visits).toEqual(['2026-03-06']);
    expect(restarted.members()).toHaveLength(store.members().length);
  });

  it('reads files written before freezes existed', () => {
    const path = join(folder, 'gymapp.json');
    writeFileSync(path, '[{ "id": "marta", "name": "Marta", "visits": ["2026-03-05"] }]');
    expect(fileStore(path, DEMO, day('2026-03-06')).members()[0]?.freezes).toEqual([]);
  });
});
