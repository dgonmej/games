/* Las entradas compradas, guardadas solo en el navegador (está en la página legal de dgonmej.com). De ellas salen las butacas ocupadas. */
import { filmOf, sortSeats, type Ticket } from './theatre.ts';

const KEY = 'games-cinemadg';

function clean(raw: unknown): Ticket[] {
  const t = raw as Ticket;
  if (!filmOf(t?.film)?.showtimes.includes(t.time) || !Array.isArray(t.seats)) return [];
  const seats = sortSeats(t.seats);
  return seats.length ? [{ film: t.film, time: t.time, seats }] : [];
}

export function load(): Ticket[] {
  try {
    const raw: unknown = JSON.parse(localStorage.getItem(KEY) ?? '[]');
    return Array.isArray(raw) ? raw.flatMap(clean) : [];
  } catch {
    return []; // Sin almacenamiento o con datos rotos: se empieza de cero
  }
}

export function save(tickets: Ticket[]) {
  try {
    if (tickets.length) localStorage.setItem(KEY, JSON.stringify(tickets));
    else localStorage.removeItem(KEY);
  } catch {
    // Navegación privada o sin espacio: la entrada se ve igual
  }
}
