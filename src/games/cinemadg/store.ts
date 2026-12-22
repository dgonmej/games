/* The tickets bought, stored only in the browser (listed on the dgonmej.com legal page). The taken seats come from them. */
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
    return []; // No storage or broken data: start from scratch
  }
}

export function save(tickets: Ticket[]) {
  try {
    if (tickets.length) localStorage.setItem(KEY, JSON.stringify(tickets));
    else localStorage.removeItem(KEY);
  } catch {
    // Private browsing or out of space: the ticket shows anyway
  }
}
