/*
 * Puntuaciones, sonido y la partida a medias, guardados solo en el navegador (está en la página legal de
 * dgonmej.com). El nombre es del jugador, común a los juegos (../player.ts).
 */
import { LEVELS, SHAPES, TRAY, isSide, type Level } from './rules.ts';

const KEY = 'games-blockbreaker';
const TOP = 5;

export interface Score {
  name: string;
  points: number;
}

/** Las puntuaciones van por nivel y tablero: no es lo mismo hacer puntos en 6 × 6 que en 12 × 12 */
export const scoreKey = (level: Level, width: number, height: number) => `${level}-${width}x${height}`;

/** Lo justo para seguir la partida donde se dejó */
export interface SavedGame {
  level: Level;
  width: number;
  height: number;
  cells: (number | null)[];
  tray: (number | null)[];
  score: number;
  /** Milisegundos que quedaban */
  left: number;
}

interface Saved {
  muted: boolean;
  /** Por scoreKey */
  scores: Record<string, Score[]>;
  current: SavedGame | null;
}

const isScore = (s: unknown): s is Score => typeof (s as Score)?.name === 'string' && Number.isFinite((s as Score)?.points);
const isShape = (v: unknown) => v === null || (Number.isInteger(v) && (v as number) >= 0 && (v as number) < SHAPES.length);

/** Una partida guardada que se puede seguir: si algo no cuadra (otra versión, datos tocados a mano), no hay */
function savedGame(raw: unknown): SavedGame | null {
  const g = raw as SavedGame;
  if (!g || !(g.level in LEVELS) || !isSide(g.width) || !isSide(g.height)) return null;
  if (!Array.isArray(g.cells) || g.cells.length !== g.width * g.height || !g.cells.every(isShape)) return null;
  if (!Array.isArray(g.tray) || g.tray.length !== TRAY || !g.tray.every(isShape) || g.tray.every((i) => i === null)) return null;
  if (!Number.isFinite(g.score) || g.score < 0 || !Number.isFinite(g.left) || g.left <= 0) return null;
  return { level: g.level, width: g.width, height: g.height, cells: g.cells, tray: g.tray, score: g.score, left: Math.min(g.left, LEVELS[g.level].seconds * 1000) };
}

export function load(): Saved {
  let raw: Partial<Saved> = {};
  try {
    raw = JSON.parse(localStorage.getItem(KEY) ?? '{}') ?? {};
  } catch {
    // Sin almacenamiento o con datos rotos: se empieza de cero
  }
  const scores: Record<string, Score[]> = {};
  for (const [key, list] of Object.entries(raw.scores ?? {})) {
    // Las de antes del tablero a medida iban solo por nivel, y el tablero era el del nivel
    const level = key as Level;
    const to = level in LEVELS ? scoreKey(level, LEVELS[level].size, LEVELS[level].size) : key;
    if (!/^(easy|medium|hard)-\d+x\d+$/.test(to) || !Array.isArray(list)) continue;
    scores[to] = [...(scores[to] ?? []), ...list.filter(isScore)].sort((a, b) => b.points - a.points).slice(0, TOP);
  }
  return { muted: raw.muted === true, scores, current: savedGame(raw.current) };
}

export function save(data: Saved) {
  try {
    localStorage.setItem(KEY, JSON.stringify(data));
  } catch {
    // Navegación privada o sin espacio: se puede jugar igual
  }
}

/** Añade la puntuación si entra entre las cinco mejores; devuelve la entrada, para poder cambiarle el nombre */
export function addScore(data: Saved, key: string, points: number, name: string): Score | null {
  if (points <= 0) return null;
  const entry = { name, points };
  const list = [...(data.scores[key] ?? []), entry].sort((a, b) => b.points - a.points).slice(0, TOP);
  if (!list.includes(entry)) return null;
  data.scores[key] = list;
  return entry;
}
