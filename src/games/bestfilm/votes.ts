/* Los votos y su recuento, guardados solo en el navegador (está en la página legal de dgonmej.com). Cada voto es el id de una película. */
import { films } from '../../lib/films.ts';

const KEY = 'games-bestfilm';

export function load(): string[] {
  try {
    const raw: unknown = JSON.parse(localStorage.getItem(KEY) ?? '[]');
    return Array.isArray(raw) ? raw.filter((id) => films.some((f) => f.id === id)) : [];
  } catch {
    return []; // Sin almacenamiento o con datos rotos: se empieza de cero
  }
}

export function save(votes: string[]) {
  try {
    if (votes.length) localStorage.setItem(KEY, JSON.stringify(votes));
    else localStorage.removeItem(KEY);
  } catch {
    // Navegación privada o sin espacio: se puede votar igual
  }
}

export interface Result {
  id: string;
  votes: number;
  /** De 0 a 1 */
  share: number;
  /** Con empate, el mismo puesto */
  place: number;
}

/** De más a menos votos; con empate, en el orden de la cartelera */
export function count(votes: string[]): Result[] {
  const list = films.map((f) => ({ id: f.id, votes: votes.filter((id) => id === f.id).length }));
  return list
    .map((r) => ({ ...r, share: votes.length ? r.votes / votes.length : 0, place: 1 + list.filter((x) => x.votes > r.votes).length }))
    .sort((a, b) => b.votes - a.votes);
}
