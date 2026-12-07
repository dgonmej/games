/* Puntuaciones, nombre y sonido, guardados solo en el navegador (está en la página legal de dgonmej.com). */
import type { Level } from './rules.ts';

const KEY = 'games-blockbreaker';
const TOP = 5;

export interface Score {
  name: string;
  points: number;
}

interface Saved {
  name: string;
  muted: boolean;
  scores: Record<Level, Score[]>;
}

const isScore = (s: unknown): s is Score => typeof (s as Score)?.name === 'string' && Number.isFinite((s as Score)?.points);

export function load(): Saved {
  let raw: Partial<Saved> = {};
  try {
    raw = JSON.parse(localStorage.getItem(KEY) ?? '{}') ?? {};
  } catch {
    // Sin almacenamiento o con datos rotos: se empieza de cero
  }
  const list = (level: Level) => {
    const scores: unknown = raw.scores?.[level];
    return Array.isArray(scores) ? scores.filter(isScore).slice(0, TOP) : [];
  };
  return { name: typeof raw.name === 'string' ? raw.name : '', muted: raw.muted === true, scores: { easy: list('easy'), medium: list('medium'), hard: list('hard') } };
}

export function save(data: Saved) {
  try {
    localStorage.setItem(KEY, JSON.stringify(data));
  } catch {
    // Navegación privada o sin espacio: se puede jugar igual
  }
}

/** Añade la puntuación si entra entre las cinco mejores; devuelve la entrada, para poder cambiarle el nombre */
export function addScore(data: Saved, level: Level, points: number): Score | null {
  if (points <= 0) return null;
  const entry = { name: data.name, points };
  const list = [...data.scores[level], entry].sort((a, b) => b.points - a.points).slice(0, TOP);
  if (!list.includes(entry)) return null;
  data.scores[level] = list;
  return entry;
}
