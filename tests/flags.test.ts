import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, expect, it } from 'vitest';
import { fileFlags } from '../src/flags.ts';

let folder: string;
beforeEach(() => {
  folder = mkdtempSync(join(tmpdir(), 'gymapp-'));
});
afterEach(() => rmSync(folder, { recursive: true }));

it('is off unless the file says true, and notices changes without restarting', () => {
  const path = join(folder, 'flags.json');
  const flags = fileFlags(path);
  expect(flags().freezeStreak).toBe(false);

  writeFileSync(path, '{ "freezeStreak": "no" }');
  expect(flags().freezeStreak).toBe(false);

  writeFileSync(path, '{ "freezeStreak": true }');
  expect(flags().freezeStreak).toBe(true);
});
