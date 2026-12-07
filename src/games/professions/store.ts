/* Los mejores tiempos y el sonido, guardados solo en el navegador (está en la página legal de dgonmej.com). */
import type { Level } from './rules.ts';

const KEY = 'games-professions';
const TOP = 5;

export interface Time {
  ms: number;
  misses: number;
}

interface Saved {
  muted: boolean;
  times: Record<Level, Time[]>;
}

const isTime = (t: unknown): t is Time => Number.isFinite((t as Time)?.ms) && Number.isInteger((t as Time)?.misses);

export function load(): Saved {
  let raw: Partial<Saved> = {};
  try {
    raw = JSON.parse(localStorage.getItem(KEY) ?? '{}') ?? {};
  } catch {
    // Sin almacenamiento o con datos rotos: se empieza de cero
  }
  const list = (level: Level) => {
    const times: unknown = raw.times?.[level];
    return Array.isArray(times) ? times.filter(isTime).slice(0, TOP) : [];
  };
  return { muted: raw.muted === true, times: { easy: list('easy'), medium: list('medium'), hard: list('hard') } };
}

export function save(data: Saved) {
  try {
    localStorage.setItem(KEY, JSON.stringify(data));
  } catch {
    // Navegación privada o sin espacio: se puede jugar igual
  }
}

/** Añade el tiempo si entra entre los cinco mejores; devuelve su puesto, o -1 */
export function addTime(data: Saved, level: Level, time: Time) {
  const list = [...data.times[level], time].sort((a, b) => a.ms - b.ms).slice(0, TOP);
  data.times[level] = list;
  return list.indexOf(time);
}
