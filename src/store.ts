import { existsSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { addDays, type Day } from './day.ts';
import type { Freeze } from './freeze.ts';

export interface Member {
  readonly id: string;
  readonly name: string;
  readonly visits: readonly Day[];
  readonly freezes: readonly Freeze[];
}

export interface Store {
  members(): readonly Member[];
  save(member: Member): void;
}

export function memoryStore(initial: readonly Member[]): Store {
  let members = [...initial];
  return {
    members: () => members,
    save: (changed) => {
      members = members.map((member) => (member.id === changed.id ? changed : member));
    },
  };
}

/** Keeps the members in a JSON file. The first time, it is filled with the demo members. */
export function fileStore(path: string, demoPath: string, today: Day): Store {
  const write = (members: readonly Member[]) => {
    writeFileSync(`${path}.tmp`, `${JSON.stringify(members, null, 2)}\n`);
    renameSync(`${path}.tmp`, path);
  };
  if (!existsSync(path)) write(demoMembers(readFileSync(demoPath, 'utf8'), today));

  const saved = JSON.parse(readFileSync(path, 'utf8')) as SavedMember[];
  const store = memoryStore(saved.map((member) => ({ ...member, freezes: member.freezes ?? [] })));
  return {
    members: store.members,
    save: (member) => {
      store.save(member);
      write(store.members());
    },
  };
}

/** Files written before freezes existed do not have them. */
type SavedMember = Omit<Member, 'freezes'> & Partial<Pick<Member, 'freezes'>>;

interface DemoMember {
  id: string;
  name: string;
  /** How many days ago each visit was, so that the demo never gets old. */
  visitsDaysAgo: number[];
  /** First and last day of each freeze, counted from today: -1 is yesterday and 1 is tomorrow. */
  freezesFromToday?: [number, number][];
}

export function demoMembers(json: string, today: Day): Member[] {
  return (JSON.parse(json) as DemoMember[]).map(({ id, name, visitsDaysAgo, freezesFromToday = [] }) => ({
    id,
    name,
    visits: visitsDaysAgo.map((daysAgo) => addDays(today, -daysAgo)),
    freezes: freezesFromToday.map(([start, end]) => ({
      start: addDays(today, start),
      end: addDays(today, end),
    })),
  }));
}
