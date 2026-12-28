import { longDate, weekdayLetter } from './day.ts';
import type { DayState, HomeView } from './gymapp.ts';

const STATE_TEXT: Record<DayState, { mark: string; text: string }> = {
  visited: { mark: '✓', text: 'viniste' },
  missed: { mark: '·', text: 'no viniste' },
  open: { mark: '?', text: 'hoy, todavía sin visita' },
};

export function homePage(home: HomeView, members: readonly { id: string; name: string }[]): string {
  return layout(
    `Racha de ${home.name}`,
    `
    <header>
      <p class="brand">GymApp</p>
      <h1>Hola, ${escape(home.name)}</h1>
      <p class="today">Hoy es ${longDate(home.today)}</p>
    </header>
    ${streakCard(home)}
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
