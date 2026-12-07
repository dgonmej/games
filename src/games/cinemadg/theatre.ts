/*
 * La sala y las entradas, sin pantalla de por medio. El plano está en theatre.json: una fila por línea, de la más cercana
 * a la pantalla a la del fondo; # es una butaca y . un pasillo.
 */
import { films, type Film } from '../../lib/films.ts';
import plan from './theatre.json' with { type: 'json' };

export interface Seat {
  /** Fila y butaca: «3-4» */
  id: string;
  row: number;
  number: number;
  /** Columna en el plano, contando los pasillos */
  col: number;
}

export interface Ticket {
  film: string;
  time: string;
  seats: string[];
}

export const PRICE = plan.price;
/** Butacas por compra */
export const MAX_SEATS = 8;
export const COLS = Math.max(...plan.rows.map((r) => r.length));

export const rows: Seat[][] = plan.rows.map((line, r) => {
  let number = 0;
  return [...line].flatMap((c, col) => (c === '#' ? [{ id: `${r + 1}-${++number}`, row: r + 1, number, col }] : []));
});
export const seats = rows.flat();
const byId = new Map(seats.map((s) => [s.id, s]));

/** De la primera fila a la última, y de izquierda a derecha */
export const sortSeats = (ids: string[]) => seats.filter((s) => ids.includes(s.id)).map((s) => s.id);
export const seatOf = (id: string) => byId.get(id)!;

/** La butaca a la que se llega con cada tecla; la misma si no hay más allá */
export function neighbour(id: string, key: string) {
  const seat = seatOf(id);
  const row = rows[seat.row - 1];
  const at = row.indexOf(seat);
  if (key === 'ArrowLeft') return row[Math.max(0, at - 1)].id;
  if (key === 'ArrowRight') return row[Math.min(row.length - 1, at + 1)].id;
  if (key === 'Home') return row[0].id;
  if (key === 'End') return row[row.length - 1].id;
  const next = rows[seat.row - 1 + (key === 'ArrowUp' ? -1 : 1)];
  if (!next) return id;
  return next.reduce((best, s) => (Math.abs(s.col - seat.col) < Math.abs(best.col - seat.col) ? s : best)).id;
}

/** Las butacas que ya ha comprado «otra gente»: siempre las mismas en cada sesión, en grupos de dos a cuatro */
export function takenByOthers(film: string, time: string) {
  let n = 7;
  for (const c of film + time) n = (n * 31 + c.charCodeAt(0)) % 2147483647;
  const random = () => (n = (n * 48271) % 2147483647) / 2147483647;
  for (let i = 0; i < 5; i++) random();
  const taken = new Set<string>();
  const target = seats.length * (0.1 + random() * 0.3);
  while (taken.size < target) {
    const row = rows[Math.floor(random() ** 0.75 * rows.length)]; // más gente hacia el fondo
    const from = Math.floor(random() * row.length);
    for (const seat of row.slice(from, from + 2 + Math.floor(random() * 3))) taken.add(seat.id);
  }
  return taken;
}

export const filmOf = (id: string): Film | undefined => films.find((f) => f.id === id);

// ---------- Las direcciones dentro de la página: la película y la sesión, o la entrada entera

export type Route = { view: 'listings' } | { view: 'film'; film: Film; time: string } | { view: 'ticket'; film: Film; ticket: Ticket };

const compact = (time: string) => time.replace(':', '');
export const filmHash = (film: string, time?: string) => `#${film}${time ? `/${compact(time)}` : ''}`;
export const ticketHash = (t: Ticket) => `#ticket/${t.film}/${compact(t.time)}/${t.seats.join('.')}`;

/** Lo que no existe (otra película, otra sesión, una butaca inventada) lleva a lo más cercano que sí */
export function parseHash(hash: string): Route {
  const parts = hash.replace(/^#/, '').split('/');
  const isTicket = parts[0] === 'ticket';
  if (isTicket) parts.shift();
  const film = filmOf(parts[0]);
  if (!film) return { view: 'listings' };
  const time = film.showtimes.find((s) => compact(s) === parts[1]);
  const chosen = sortSeats((parts[2] ?? '').split('.'));
  if (isTicket && time && chosen.length && chosen.length <= MAX_SEATS) return { view: 'ticket', film, ticket: { film: film.id, time, seats: chosen } };
  return { view: 'film', film, time: time ?? film.showtimes[0] };
}
