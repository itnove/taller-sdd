import { existsSync, readFileSync } from 'node:fs';

/** New features that the business turns on when it wants, without a new release. */
export interface Flags {
  readonly freezeStreak: boolean;
}

export const ALL_OFF: Flags = { freezeStreak: false };

/** Reads the file every time: a change applies to the next request, without restarting. */
export function fileFlags(path: string): () => Flags {
  return () => {
    if (!existsSync(path)) return ALL_OFF;
    const saved = JSON.parse(readFileSync(path, 'utf8')) as Partial<Record<keyof Flags, unknown>>;
    return { freezeStreak: saved.freezeStreak === true };
  };
}
