import type { AddressInfo } from 'node:net';
import type { Server } from 'node:http';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { day } from '../src/day.ts';
import { GymApp } from '../src/gymapp.ts';
import { gymServer } from '../src/server.ts';
import { memoryStore } from '../src/store.ts';

let server: Server;
let base: string;
let freezeStreak: boolean;

beforeEach(async () => {
  freezeStreak = false;
  const store = memoryStore([
    { id: 'marta', name: 'Marta', visits: [day('2026-03-04'), day('2026-03-05')], freezes: [] },
    { id: 'raro', name: '<b>Raro</b>', visits: [], freezes: [] },
  ]);
  server = gymServer(new GymApp(store, () => new Date('2026-03-06T12:00:00Z'), () => ({ freezeStreak })));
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

describe('server, freezing the streak', () => {
  beforeEach(() => {
    freezeStreak = true;
  });

  const ask = (desde: string, hasta: string) => send('/congelaciones', { socio: 'marta', desde, hasta });
  const undo = (desde: string) => send('/congelaciones/quitar', { socio: 'marta', desde });

  it('freezes, shows the days left and cancels', async () => {
    expect(await page('/?socio=marta')).toContain('Te quedan 7 días para congelar en 2026');

    const frozen = await (await ask('2026-03-30', '2026-04-02')).text();
    expect(frozen).toContain('Del 30 de marzo al 2 de abril');
    expect(frozen).toContain('Te quedan 3 días para congelar en 2026');
    expect(frozen).not.toContain('Congelada hasta');

    const cancelled = await (await undo('2026-03-30')).text();
    expect(cancelled).not.toContain('Del 30 de marzo');
    expect(cancelled).toContain('Te quedan 7 días para congelar en 2026');
  });

  it('says that the streak is frozen today and lets the member end it', async () => {
    const frozen = await (await ask('2026-03-06', '2026-03-08')).text();
    expect(frozen).toContain('Congelada hasta el 8 de marzo. Si vienes, la visita cuenta igual.');
    expect(frozen).toContain('viernes, 6 de marzo: congelado');

    const ended = await (await undo('2026-03-06')).text();
    expect(ended).toContain('El 6 de marzo');
    expect(ended).toContain('Te quedan 6 días para congelar en 2026');
    expect(ended).not.toContain('Terminar hoy');
  });

  it('shows next year only when it has days asked for', async () => {
    expect(await page('/?socio=marta')).not.toContain('de 2027');
    const html = await (await ask('2026-12-31', '2027-01-06')).text();
    expect(html).toContain('Te quedan 6 días para congelar en 2026');
    expect(html).toContain('Te queda 1 día para congelar en 2027');
  });

  it('explains a rejection and keeps the dates', async () => {
    const response = await ask('2026-03-10', '2026-03-20');
    expect(response.status).toBe(422);
    const html = await response.text();
    expect(html).toContain('role="alert">Has pedido 11 días de 2026 y te quedan 7.');
    expect(html).toContain('value="2026-03-20"');
    expect(await (await ask('', '"><b>')).text()).toContain('value="&quot;&gt;&lt;b&gt;"');
  });

  it('is not there while the feature is off', async () => {
    freezeStreak = false;
    expect(await page('/?socio=marta')).not.toContain('Congelar');
    expect((await ask('2026-03-10', '2026-03-11')).status).toBe(404);
  });
});
