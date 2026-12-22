/* The votes and their tally, stored only in the browser (listed on the dgonmej.com legal page). Each vote is an id. */

export function load(key: string, ids: string[]): string[] {
  try {
    const raw: unknown = JSON.parse(localStorage.getItem(key) ?? '[]');
    const known = new Set(ids);
    return Array.isArray(raw) ? raw.filter((id) => known.has(id)) : [];
  } catch {
    return []; // No storage or broken data: start from scratch
  }
}

export function save(key: string, votes: string[]) {
  try {
    if (votes.length) localStorage.setItem(key, JSON.stringify(votes));
    else localStorage.removeItem(key);
  } catch {
    // Private browsing or out of space: voting works anyway
  }
}

export interface Result {
  id: string;
  votes: number;
  /** From 0 to 1 */
  share: number;
  /** When tied, the same place */
  place: number;
}

/** From most to fewest votes; when tied, in the order of `ids` */
export function count(votes: string[], ids: string[]): Result[] {
  const tally = new Map(ids.map((id) => [id, 0]));
  for (const id of votes) tally.set(id, tally.get(id)! + 1);
  const list = [...tally].map(([id, n]) => ({ id, votes: n }));
  return list
    .map((r) => ({ ...r, share: votes.length ? r.votes / votes.length : 0, place: 1 + list.filter((x) => x.votes > r.votes).length }))
    .sort((a, b) => b.votes - a.votes);
}

/** The id for whatever does not fit in the chart, all together */
export const REST = 'rest';

/** Only those with votes and, if there are more than `max`, the last ones added up into one */
export function top(results: Result[], max: number): Result[] {
  const voted = results.filter((r) => r.votes);
  if (voted.length <= max) return voted;
  const rest = voted.slice(max - 1);
  const sum = (key: 'votes' | 'share') => rest.reduce((n, r) => n + r[key], 0);
  return [...voted.slice(0, max - 1), { id: REST, votes: sum('votes'), share: sum('share'), place: rest[0].place }];
}
