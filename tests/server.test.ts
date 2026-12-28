import type { AddressInfo } from 'node:net';
import type { Server } from 'node:http';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { day } from '../src/day.ts';
import { ALL_OFF } from '../src/flags.ts';
import { GymApp } from '../src/gymapp.ts';
import { gymServer } from '../src/server.ts';
import { memoryStore } from '../src/store.ts';

let server: Server;
let base: string;

beforeEach(async () => {
  const store = memoryStore([
    { id: 'marta', name: 'Marta', visits: [day('2026-03-04'), day('2026-03-05')], freezes: [] },
    { id: 'raro', name: '<b>Raro</b>', visits: [], freezes: [] },
  ]);
  server = gymServer(new GymApp(store, () => new Date('2026-03-06T12:00:00Z'), () => ALL_OFF));
  await new Promise<void>((ready) => server.listen(0, '127.0.0.1', ready));
  base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
});
afterEach(() => new Promise((closed) => server.close(closed)));

const page = async (path: string) => (await fetch(base + path)).text();
const send = (path: string, form: Record<string, string>) =>
  fetch(base + path, { method: 'POST', body: new URLSearchParams(form) });

describe('server', () => {
  it('shows the streak and lets the member register a visit', async () => {
    const before = await page('/?socio=marta');
    expect(before).toContain('Hoy es viernes, 6 de marzo');
    expect(before).toContain('data-streak="2"');
    expect(before).toContain('Registrar visita');

    const after = await (await send('/visitas', { socio: 'marta' })).text();
    expect(after).toContain('data-streak="3"');
    expect(after).toContain('Visita de hoy registrada');
    expect(after).not.toContain('<button>Registrar visita</button>');
  });

  it('opens the first member by default and shows the empty state without a number', async () => {
    expect(await page('/')).toContain('Hola, Marta');
    expect(await page('/?socio=raro')).toContain('<span>Empieza tu racha hoy</span>');
  });

  it('writes names as text, never as HTML', async () => {
    const html = await page('/?socio=raro');
    expect(html).toContain('Hola, &lt;b&gt;Raro&lt;/b&gt;');
    expect(html).not.toContain('<b>Raro</b>');
  });

  it('answers 404 to unknown members and pages', async () => {
    expect((await fetch(`${base}/?socio=nadie`)).status).toBe(404);
    expect((await send('/visitas', { socio: 'nadie' })).status).toBe(404);
    expect((await fetch(`${base}/ranking`)).status).toBe(404);
  });
});
