import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { day, dayAt } from './day.ts';
import { fileFlags } from './flags.ts';
import { GymApp } from './gymapp.ts';
import { gymServer } from './server.ts';
import { fileStore } from './store.ts';

const { values } = parseArgs({
  options: {
    today: { type: 'string' },
    port: { type: 'string', default: '3000' },
  },
});

const fromRoot = (path: string) => fileURLToPath(new URL(`../${path}`, import.meta.url));
const fixedNow = values.today ? new Date(`${day(values.today)}T12:00:00Z`) : undefined;
const now = () => fixedNow ?? new Date();

const store = fileStore(fromRoot('data/gymapp.json'), fromRoot('data/demo.json'), dayAt(now()));
const flags = fileFlags(fromRoot('flags.json'));
const port = Number(values.port);

gymServer(new GymApp(store, now, flags)).listen(port, '127.0.0.1', () => {
  console.log(`GymApp en http://localhost:${port} (hoy es ${dayAt(now())})`);
});
