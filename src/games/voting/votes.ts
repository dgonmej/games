/* Los votos y su recuento, guardados solo en el navegador (está en la página legal de dgonmej.com). Cada voto es un id. */

export function load(key: string, ids: string[]): string[] {
  try {
    const raw: unknown = JSON.parse(localStorage.getItem(key) ?? '[]');
    const known = new Set(ids);
    return Array.isArray(raw) ? raw.filter((id) => known.has(id)) : [];
  } catch {
    return []; // Sin almacenamiento o con datos rotos: se empieza de cero
  }
}

export function save(key: string, votes: string[]) {
  try {
    if (votes.length) localStorage.setItem(key, JSON.stringify(votes));
    else localStorage.removeItem(key);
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

/** De más a menos votos; con empate, en el orden de `ids` */
export function count(votes: string[], ids: string[]): Result[] {
  const tally = new Map(ids.map((id) => [id, 0]));
  for (const id of votes) tally.set(id, tally.get(id)! + 1);
  const list = [...tally].map(([id, n]) => ({ id, votes: n }));
  return list
    .map((r) => ({ ...r, share: votes.length ? r.votes / votes.length : 0, place: 1 + list.filter((x) => x.votes > r.votes).length }))
    .sort((a, b) => b.votes - a.votes);
}

/** El id de lo que no cabe en el gráfico, todo junto */
export const REST = 'rest';

/** Solo los que tienen votos y, si pasan de `max`, los últimos sumados en uno */
export function top(results: Result[], max: number): Result[] {
  const voted = results.filter((r) => r.votes);
  if (voted.length <= max) return voted;
  const rest = voted.slice(max - 1);
  const sum = (key: 'votes' | 'share') => rest.reduce((n, r) => n + r[key], 0);
  return [...voted.slice(0, max - 1), { id: REST, votes: sum('votes'), share: sum('share'), place: rest[0].place }];
}
