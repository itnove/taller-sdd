import { existsSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { addDays, day, type Day } from './day.ts';

export interface Member {
  readonly id: string;
  readonly name: string;
  readonly visits: readonly Day[];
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

  const store = memoryStore(JSON.parse(readFileSync(path, 'utf8')) as Member[]);
  return {
    members: store.members,
    save: (member) => {
      store.save(member);
      write(store.members());
    },
  };
}

interface DemoMember {
  id: string;
  name: string;
  /** How many days ago each visit was, so that the demo never gets old. */
  visitsDaysAgo: number[];
}

export function demoMembers(json: string, today: Day): Member[] {
  return (JSON.parse(json) as DemoMember[]).map(({ id, name, visitsDaysAgo }) => ({
    id,
    name,
    visits: visitsDaysAgo.map((daysAgo) => day(addDays(today, -daysAgo))),
  }));
}
