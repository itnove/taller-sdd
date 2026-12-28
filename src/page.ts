import { longDate, shortDate, weekdayLetter } from './day.ts';
import type { Freeze } from './freeze.ts';
import type { DayState, FreezingView, HomeView } from './gymapp.ts';

const STATE_TEXT: Record<DayState, { mark: string; text: string }> = {
  visited: { mark: '✓', text: 'viniste' },
  frozen: { mark: '*', text: 'congelado' },
  missed: { mark: '·', text: 'no viniste' },
  open: { mark: '?', text: 'hoy, todavía sin visita' },
};

/** What the member had asked for and why it could not be done. */
export interface RejectedRequest {
  readonly reason: string;
  readonly start: string;
  readonly end: string;
}

export function homePage(
  home: HomeView,
  members: readonly { id: string; name: string }[],
  rejected?: RejectedRequest,
): string {
  return layout(
    `Racha de ${home.name}`,
    `
    <header>
      <p class="brand">GymApp</p>
      <h1>Hola, ${escape(home.name)}</h1>
      <p class="today">Hoy es ${longDate(home.today)}</p>
    </header>
    ${streakCard(home)}
    ${home.freezing ? freezeCard(home, home.freezing, rejected) : ''}
    ${membersNav(home.memberId, members)}`,
  );
}

function streakCard(home: HomeView): string {
  return `
    <section class="card" aria-labelledby="streak-title">
      <h2 id="streak-title">Tu racha</h2>
      <p class="streak" data-streak="${home.streak}">
        ${home.streak > 0 ? `<strong>${home.streak}</strong> ` : ''}
        <span>${home.message.replace(/^\d+ /, '')}</span>
      </p>
      ${home.celebration ? `<p class="celebration">${home.celebration}</p>` : ''}
      ${home.freezing?.frozenUntil ? `<p class="frozen-note">Congelada hasta el ${shortDate(home.freezing.frozenUntil)}.${home.visitedToday ? '' : ' Si vienes, la visita cuenta igual.'}</p>` : ''}
      <ol class="days" aria-label="Últimos siete días">${home.lastDays.map(dayItem).join('')}</ol>
      ${
        home.visitedToday
          ? '<p class="done" role="status">Visita de hoy registrada</p>'
          : `<form method="post" action="/visitas">
        <input type="hidden" name="socio" value="${escape(home.memberId)}">
        <button>Registrar visita</button>
      </form>`
      }
    </section>`;
}

function freezeCard(home: HomeView, freezing: FreezingView, rejected?: RejectedRequest): string {
  const member = `<input type="hidden" name="socio" value="${escape(home.memberId)}">`;
  const items = freezing.freezes.map(
    (freeze) => `<li>
          <span>${rangeText(freeze)}</span>
          ${
            freeze.undo
              ? `<form method="post" action="/congelaciones/quitar">
            ${member}<input type="hidden" name="desde" value="${freeze.start}">
            <button class="secondary">${freeze.undo === 'cancel' ? 'Cancelar' : 'Terminar hoy'}</button>
          </form>`
              : ''
          }
        </li>`,
  );

  return `
    <section class="card" aria-labelledby="freeze-title">
      <h2 id="freeze-title">Congelar la racha</h2>
      ${freezing.balances.map(({ year, left }) => `<p class="balance">${balanceText(year, left)}</p>`).join('')}
      ${items.length > 0 ? `<ul class="freezes">${items.join('')}</ul>` : ''}
      ${rejected ? `<p class="rejected" role="alert">${escape(rejected.reason)}</p>` : ''}
      <form method="post" action="/congelaciones">
        ${member}
        <label>Primer día <input type="date" name="desde" min="${home.today}" value="${escape(rejected?.start ?? '')}" required></label>
        <label>Último día <input type="date" name="hasta" min="${home.today}" value="${escape(rejected?.end ?? '')}" required></label>
        <button>Congelar</button>
      </form>
    </section>`;
}

function balanceText(year: number, left: number): string {
  return left === 1 ? `Te queda 1 día para congelar en ${year}` : `Te quedan ${left} días para congelar en ${year}`;
}

function rangeText({ start, end }: Freeze): string {
  if (start === end) return `El ${shortDate(start)}`;
  const sameMonth = start.slice(0, 7) === end.slice(0, 7);
  return `Del ${sameMonth ? Number(start.slice(8)) : shortDate(start)} al ${shortDate(end)}`;
}

function dayItem({ day, state }: HomeView['lastDays'][number]): string {
  const { mark, text } = STATE_TEXT[state];
  return `<li class="${state}" aria-label="${longDate(day)}: ${text}">
        <span aria-hidden="true">${weekdayLetter(day)}</span><b aria-hidden="true">${mark}</b></li>`;
}

function membersNav(current: string, members: readonly { id: string; name: string }[]): string {
  const links = members.map(
    ({ id, name }) =>
      `<a href="/?socio=${encodeURIComponent(id)}"${id === current ? ' aria-current="page"' : ''}>${escape(name)}</a>`,
  );
  return `<nav aria-label="Socios de ejemplo"><h2>Socios de ejemplo</h2>${links.join(' ')}</nav>`;
}

export function messagePage(title: string, text: string): string {
  return layout(title, `<h1>${escape(title)}</h1><p>${escape(text)}</p><p><a href="/">Volver a la racha</a></p>`);
}

function layout(title: string, body: string): string {
  return `<!doctype html>
<html lang="es">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>${escape(title)} | GymApp</title>
    <link rel="icon" href="data:,">
    <link rel="stylesheet" href="/styles.css">
  </head>
  <body><main>${body}</main></body>
</html>
`;
}

function escape(text: string): string {
  return text
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}
