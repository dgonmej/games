/*
 * The best times, the sound and the unfinished game, stored only in the browser (listed on the dgonmej.com legal
 * page). The name is the player's, shared by the games (../player.ts).
 */
import { GROUPS, HAND, LEVELS, groupOf, groupOfItem, themeOf, type Level } from './rules.ts';

const KEY = 'games-professions';
const TOP = 5;

export interface Time {
  ms: number;
  misses: number;
  /** Those from before the shared name do not have it */
  name?: string;
}

/** Times are per theme and level */
export const timesKey = (theme: string, level: Level) => `${theme}-${level}`;

/** Just enough to resume the game where it was left */
export interface SavedGame {
  theme: string;
  level: Level;
  /** The game's groups, in the order of the slots */
  groups: string[];
  deck: string[];
  hand: (string | null)[];
  /** What has been placed in each slot */
  placed: string[][];
  misses: number;
  /** Milliseconds played, including those from mistakes */
  ms: number;
}

interface Saved {
  muted: boolean;
  /** By timesKey */
  times: Record<string, Time[]>;
  current: SavedGame | null;
}

const isTime = (t: unknown): t is Time => Number.isFinite((t as Time)?.ms) && Number.isInteger((t as Time)?.misses);
const strings = (v: unknown): v is string[] => Array.isArray(v) && v.every((s) => typeof s === 'string');

/** A saved game that can be resumed: if anything does not add up (another version, data edited by hand), there is none */
function savedGame(raw: unknown): SavedGame | null {
  const g = raw as SavedGame;
  const theme = themeOf(g?.theme);
  if (!theme || !(g.level in LEVELS) || !Number.isInteger(g.misses) || g.misses < 0 || !Number.isFinite(g.ms) || g.ms < 0) return null;
  if (!strings(g.groups) || g.groups.length !== GROUPS || new Set(g.groups).size !== GROUPS || !g.groups.every((id) => groupOf(theme, id))) return null;
  if (!strings(g.deck) || !Array.isArray(g.hand) || g.hand.length !== HAND || !g.hand.every((v) => v === null || typeof v === 'string')) return null;
  if (!Array.isArray(g.placed) || g.placed.length !== GROUPS || !g.placed.every(strings)) return null;
  if (!g.placed.every((list, i) => list.every((id) => groupOfItem(theme, id)?.id === g.groups[i]))) return null;
  // All of the game's items, once each, and the right number for each group
  const all = [...g.deck, ...g.hand.filter((v) => v !== null), ...g.placed.flat()];
  const { each } = LEVELS[g.level];
  if (new Set(all).size !== all.length || !g.groups.every((id) => all.filter((item) => groupOfItem(theme, item)?.id === id).length === each)) return null;
  if (all.length !== each * GROUPS || g.hand.every((v) => v === null)) return null;
  return { theme: g.theme, level: g.level, groups: g.groups, deck: g.deck, hand: g.hand, placed: g.placed, misses: g.misses, ms: g.ms };
}

export function load(): Saved {
  let raw: Partial<Saved> = {};
  try {
    raw = JSON.parse(localStorage.getItem(KEY) ?? '{}') ?? {};
  } catch {
    // No storage or broken data: start from scratch
  }
  const times: Record<string, Time[]> = {};
  for (const [key, list] of Object.entries(raw.times ?? {})) {
    // Those from before themes were per level only, and were about professions
    const to = key in LEVELS ? timesKey('professions', key as Level) : key;
    if (!Array.isArray(list)) continue;
    times[to] = [...(times[to] ?? []), ...list.filter(isTime)].sort((a, b) => a.ms - b.ms).slice(0, TOP);
  }
  return { muted: raw.muted === true, times, current: savedGame(raw.current) };
}

export function save(data: Saved) {
  try {
    localStorage.setItem(KEY, JSON.stringify(data));
  } catch {
    // Private browsing or out of space: the game can be played anyway
  }
}

/** Adds the time if it makes the top five; returns its place, or -1 */
export function addTime(data: Saved, key: string, time: Time) {
  const list = [...(data.times[key] ?? []), time].sort((a, b) => a.ms - b.ms).slice(0, TOP);
  data.times[key] = list;
  return list.indexOf(time);
}
