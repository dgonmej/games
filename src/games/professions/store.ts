/*
 * Los mejores tiempos, el sonido y la partida a medias, guardados solo en el navegador (está en la página legal
 * de dgonmej.com). El nombre es del jugador, común a los juegos (../player.ts).
 */
import { GROUPS, HAND, LEVELS, groupOf, groupOfItem, themeOf, type Level } from './rules.ts';

const KEY = 'games-professions';
const TOP = 5;

export interface Time {
  ms: number;
  misses: number;
  /** Los de antes del nombre común no lo tienen */
  name?: string;
}

/** Los tiempos van por tema y nivel */
export const timesKey = (theme: string, level: Level) => `${theme}-${level}`;

/** Lo justo para seguir la partida donde se dejó */
export interface SavedGame {
  theme: string;
  level: Level;
  /** Los grupos de la partida, en el orden de las casillas */
  groups: string[];
  deck: string[];
  hand: (string | null)[];
  /** Lo colocado en cada casilla */
  placed: string[][];
  misses: number;
  /** Milisegundos jugados, con los de los fallos */
  ms: number;
}

interface Saved {
  muted: boolean;
  /** Por timesKey */
  times: Record<string, Time[]>;
  current: SavedGame | null;
}

const isTime = (t: unknown): t is Time => Number.isFinite((t as Time)?.ms) && Number.isInteger((t as Time)?.misses);
const strings = (v: unknown): v is string[] => Array.isArray(v) && v.every((s) => typeof s === 'string');

/** Una partida guardada que se puede seguir: si algo no cuadra (otra versión, datos tocados a mano), no hay */
function savedGame(raw: unknown): SavedGame | null {
  const g = raw as SavedGame;
  const theme = themeOf(g?.theme);
  if (!theme || !(g.level in LEVELS) || !Number.isInteger(g.misses) || g.misses < 0 || !Number.isFinite(g.ms) || g.ms < 0) return null;
  if (!strings(g.groups) || g.groups.length !== GROUPS || new Set(g.groups).size !== GROUPS || !g.groups.every((id) => groupOf(theme, id))) return null;
  if (!strings(g.deck) || !Array.isArray(g.hand) || g.hand.length !== HAND || !g.hand.every((v) => v === null || typeof v === 'string')) return null;
  if (!Array.isArray(g.placed) || g.placed.length !== GROUPS || !g.placed.every(strings)) return null;
  if (!g.placed.every((list, i) => list.every((id) => groupOfItem(theme, id)?.id === g.groups[i]))) return null;
  // Todas las cosas de la partida, una vez cada una, y las que tocan a cada grupo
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
    // Sin almacenamiento o con datos rotos: se empieza de cero
  }
  const times: Record<string, Time[]> = {};
  for (const [key, list] of Object.entries(raw.times ?? {})) {
    // Los de antes de los temas iban solo por nivel, y eran de profesiones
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
    // Navegación privada o sin espacio: se puede jugar igual
  }
}

/** Añade el tiempo si entra entre los cinco mejores; devuelve su puesto, o -1 */
export function addTime(data: Saved, key: string, time: Time) {
  const list = [...(data.times[key] ?? []), time].sort((a, b) => a.ms - b.ms).slice(0, TOP);
  data.times[key] = list;
  return list.indexOf(time);
}
