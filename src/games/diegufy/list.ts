/* La lista de DieguFy: la misma del original y en el mismo orden. Los archivos están en public/diegufy/. */
import type { Lang } from '../../lib/i18n.ts';

interface Base {
  id: string;
  title: string;
  /** Segundos: se enseñan sin descargar el archivo */
  duration: number;
  file: string;
}

export interface Song extends Base {
  type: 'audio';
  artist: string;
  /** El color de su ecualizador */
  color: string;
}

export interface Video extends Base {
  type: 'video';
  /** Solo cuando el título cambia con el idioma */
  titles?: Record<Lang, string>;
}

export type Item = Song | Video;

export const LIST: Item[] = [
  { id: 'where-do-we-go', type: 'audio', title: 'Where Do We Go', artist: 'Blue Sky Black Death', duration: 277, file: 'where-do-we-go.m4a', color: '#8fb8ff' },
  { id: 'frozen-bubble', type: 'video', title: 'Vídeo de prueba', titles: { es: 'Vídeo de prueba', en: 'Test video' }, duration: 39, file: 'frozen-bubble.mp4' },
  { id: 'tin-man', type: 'audio', title: 'Tin Man', artist: 'Future Islands', duration: 194, file: 'tin-man.m4a', color: '#f7bd7a' },
  { id: 'king-of-the-island', type: 'video', title: 'King of the Island with Zorb Balls', duration: 131, file: 'king-of-the-island.mp4' },
  { id: 'lets-keep-looking', type: 'audio', title: 'Let’s Keep Looking', artist: 'Jason Silver', duration: 217, file: 'lets-keep-looking.m4a', color: '#97d8a5' },
  { id: 'sandboarding', type: 'video', title: 'Sandboarding Supertramp Style', duration: 128, file: 'sandboarding.mp4' },
  { id: 'please-stay', type: 'audio', title: 'Please Stay', artist: 'Summer Heart', duration: 196, file: 'please-stay.m4a', color: '#ff9fb4' },
];

export const titleOf = (item: Item, lang: Lang) => (item.type === 'video' ? (item.titles?.[lang] ?? item.title) : item.title);

/** El siguiente (1) o el anterior (-1): después del último va el primero, y al revés */
export const step = (index: number, by: number, total = LIST.length) => (index + by + total) % total;

export function clock(seconds: number) {
  const s = Number.isFinite(seconds) ? Math.max(0, Math.floor(seconds)) : 0;
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

// ---------- El ecualizador: los niveles los deja scripts/levels.mjs

export const BANDS = 16;
const FPS = 10;

/** La altura de cada banda (0 a 1) en ese segundo, suavizada entre dos muestras */
export function levelsAt(levels: string, time: number): number[] {
  const at = Math.max(0, time * FPS);
  const frame = Math.floor(at);
  const mix = at - frame;
  const read = (f: number, band: number) => (parseInt(levels[f * BANDS + band] ?? '0', 36) || 0) / 35;
  return Array.from({ length: BANDS }, (_, b) => read(frame, b) * (1 - mix) + read(frame + 1, b) * mix);
}
