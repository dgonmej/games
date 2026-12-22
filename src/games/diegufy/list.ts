/* DieguFy's playlist: the same as the original's and in the same order. The files are in public/diegufy/. */
import type { Lang } from '../../lib/i18n.ts';

interface Base {
  id: string;
  title: string;
  /** Seconds: shown without downloading the file */
  duration: number;
  file: string;
}

export interface Song extends Base {
  type: 'audio';
  artist: string;
  /** Its equalizer's color */
  color: string;
}

export interface Video extends Base {
  type: 'video';
  /** Only when the title changes with the language */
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

/** The next (1) or the previous (-1): after the last comes the first, and vice versa */
export const step = (index: number, by: number, total = LIST.length) => (index + by + total) % total;

export function clock(seconds: number) {
  const s = Number.isFinite(seconds) ? Math.max(0, Math.floor(seconds)) : 0;
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

// ---------- The equalizer: the levels come from scripts/levels.mjs

export const BANDS = 16;
const FPS = 10;

/** The height of each band (0 to 1) at that second, smoothed between two samples */
export function levelsAt(levels: string, time: number): number[] {
  const at = Math.max(0, time * FPS);
  const frame = Math.floor(at);
  const mix = at - frame;
  const read = (f: number, band: number) => (parseInt(levels[f * BANDS + band] ?? '0', 36) || 0) / 35;
  return Array.from({ length: BANDS }, (_, b) => read(frame, b) * (1 - mix) + read(frame + 1, b) * mix);
}
