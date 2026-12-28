import { readFileSync } from 'node:fs';
import { createServer, type IncomingMessage, type Server, type ServerResponse } from 'node:http';
import { parseDay } from './day.ts';
import { UnknownMember, type GymApp, type Outcome } from './gymapp.ts';
import { homePage, messagePage } from './page.ts';

const STYLES = new URL('./web/styles.css', import.meta.url);
const MAX_FORM_LENGTH = 10_000;

/** Pages are plain HTML and actions are plain forms: the browser runs no code of ours. */
export function gymServer(app: GymApp): Server {
  return createServer((request, response) => {
    handle(app, request, response).catch((error: unknown) => {
      if (error instanceof UnknownMember) {
        return html(response, 404, messagePage('No encontramos a ese socio', 'Elige uno de la lista.'));
      }
      console.error(error);
      html(response, 500, messagePage('Algo ha fallado', 'Vuelve a intentarlo dentro de un momento.'));
    });
  });
}

async function handle(app: GymApp, request: IncomingMessage, response: ServerResponse): Promise<void> {
  const url = new URL(request.url ?? '/', 'http://localhost');

  switch (`${request.method} ${url.pathname}`) {
    case 'GET /': {
      const memberId = url.searchParams.get('socio') ?? app.members()[0]?.id ?? '';
      return html(response, 200, homePage(app.home(memberId), app.members()));
    }
    case 'POST /visitas': {
      const memberId = (await readForm(request)).get('socio') ?? '';
      app.registerVisit(memberId);
      return backToHome(response, memberId);
    }
    case 'POST /congelaciones': {
      const form = await readForm(request);
      const start = parseDay(form.get('desde') ?? '');
      const end = parseDay(form.get('hasta') ?? '');
      const outcome: Outcome =
        start && end
          ? app.freezeStreak(form.get('socio') ?? '', { start, end })
          : { ok: false, reason: 'Elige el primer día y el último.' };
      return answer(app, response, form, outcome);
    }
    case 'POST /congelaciones/quitar': {
      const form = await readForm(request);
      const start = parseDay(form.get('desde') ?? '');
      const outcome: Outcome = start
        ? app.undoFreeze(form.get('socio') ?? '', start)
        : { ok: false, reason: 'No encontramos esa congelación.' };
      return answer(app, response, form, outcome);
    }
    case 'GET /styles.css':
      response.writeHead(200, { 'content-type': 'text/css; charset=utf-8' });
      response.end(readFileSync(STYLES));
      return;
    default:
      return html(response, 404, messagePage('Esta página no existe', 'Puede que el enlace esté mal escrito.'));
  }
}

/** Accepted: back to the page. Rejected: the same page, with the reason and what they had written. */
function answer(app: GymApp, response: ServerResponse, form: URLSearchParams, outcome: Outcome): void {
  const memberId = form.get('socio') ?? '';
  if (outcome.ok) return backToHome(response, memberId);

  const home = app.home(memberId);
  if (!home.freezing) return html(response, 404, messagePage('Todavía no se puede', outcome.reason));
  const rejected = {
    reason: outcome.reason,
    start: form.get('desde') ?? '',
    end: form.get('hasta') ?? '',
  };
  html(response, 422, homePage(home, app.members(), rejected));
}

async function readForm(request: IncomingMessage): Promise<URLSearchParams> {
  request.setEncoding('utf8');
  let body = '';
  for await (const chunk of request) {
    body += chunk;
    if (body.length > MAX_FORM_LENGTH) throw new Error('Form too long');
  }
  return new URLSearchParams(body);
}

function html(response: ServerResponse, status: number, page: string): void {
  response.writeHead(status, { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' });
  response.end(page);
}

/** Redirecting after a form means that reloading the page does not send it twice. */
function backToHome(response: ServerResponse, memberId: string): void {
  response.writeHead(303, { location: `/?socio=${encodeURIComponent(memberId)}` });
  response.end();
}
