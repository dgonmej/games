/*
 * The auditorium and the tickets, with no screen involved. The plan is in theatre.json: one row per line, from the one closest
 * to the screen to the back one; # is a seat and . an aisle.
 */
import { films, type Film } from '../../lib/films.ts';
import plan from './theatre.json' with { type: 'json' };

export interface Seat {
  /** Row and seat: «3-4» */
  id: string;
  row: number;
  number: number;
  /** Column in the plan, counting the aisles */
  col: number;
}

export interface Ticket {
  film: string;
  time: string;
  seats: string[];
}

export const PRICE = plan.price;
/** Seats per purchase */
export const MAX_SEATS = 8;
export const COLS = Math.max(...plan.rows.map((r) => r.length));

export const rows: Seat[][] = plan.rows.map((line, r) => {
  let number = 0;
  return [...line].flatMap((c, col) => (c === '#' ? [{ id: `${r + 1}-${++number}`, row: r + 1, number, col }] : []));
});
export const seats = rows.flat();
const byId = new Map(seats.map((s) => [s.id, s]));

/** From the first row to the last, and from left to right */
export const sortSeats = (ids: string[]) => seats.filter((s) => ids.includes(s.id)).map((s) => s.id);
export const seatOf = (id: string) => byId.get(id)!;

/** The seat each key leads to; the same one if there is nothing beyond */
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

/** The seats «other people» have already bought: always the same for each showing, in groups of two to four */
export function takenByOthers(film: string, time: string) {
  let n = 7;
  for (const c of film + time) n = (n * 31 + c.charCodeAt(0)) % 2147483647;
  const random = () => (n = (n * 48271) % 2147483647) / 2147483647;
  for (let i = 0; i < 5; i++) random();
  const taken = new Set<string>();
  const target = seats.length * (0.1 + random() * 0.3);
  while (taken.size < target) {
    const row = rows[Math.floor(random() ** 0.75 * rows.length)]; // more people towards the back
    const from = Math.floor(random() * row.length);
    for (const seat of row.slice(from, from + 2 + Math.floor(random() * 3))) taken.add(seat.id);
  }
  return taken;
}

export const filmOf = (id: string): Film | undefined => films.find((f) => f.id === id);

// ---------- The addresses within the page: the film and the showing, or the whole ticket

export type Route = { view: 'listings' } | { view: 'film'; film: Film; time: string } | { view: 'ticket'; film: Film; ticket: Ticket };

const compact = (time: string) => time.replace(':', '');
export const filmHash = (film: string, time?: string) => `#${film}${time ? `/${compact(time)}` : ''}`;
export const ticketHash = (t: Ticket) => `#ticket/${t.film}/${compact(t.time)}/${t.seats.join('.')}`;

/** What does not exist (another film, another showing, a made-up seat) leads to the closest thing that does */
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
