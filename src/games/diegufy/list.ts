/* DieguFy's playlist: songs and videos under free licenses, with their credits. The files are in public/diegufy/. */
import type { Lang } from '../../lib/i18n.ts';

/** What the license asks for: the work, its author, where it comes from and what was changed */
interface Credit {
  work: string;
  author: string;
  source: string;
  license: string;
  licenseUrl: string;
  /** The video's original music, whose origin is not stated, was removed */
  muted?: true;
}

interface Base {
  id: string;
  title: string;
  /** Seconds: shown without downloading the file */
  duration: number;
  file: string;
  credit: Credit;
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
  {
    id: 'night-owl', type: 'audio', title: 'Night Owl', artist: 'Broke For Free', duration: 194, file: 'night-owl.m4a', color: '#8fb8ff',
    credit: { work: 'Night Owl', author: 'Broke For Free', source: 'https://commons.wikimedia.org/wiki/File:Broke_For_Free_-_01_-_Night_Owl.ogg', license: 'CC BY 3.0', licenseUrl: 'https://creativecommons.org/licenses/by/3.0/' },
  },
  {
    id: 'frozen-bubble', type: 'video', title: 'Vídeo de prueba', titles: { es: 'Vídeo de prueba', en: 'Test video' }, duration: 24, file: 'frozen-bubble.mp4',
    credit: { work: 'A freezing soap bubble in McGregor, Minnesota', author: 'Lorie Shaull', source: 'https://www.flickr.com/photos/number7cloud/52666141779/', license: 'CC BY 2.0', licenseUrl: 'https://creativecommons.org/licenses/by/2.0/', muted: true },
  },
  {
    id: 'airplane-mode', type: 'audio', title: 'Airplane Mode', artist: 'Josh Woodward', duration: 216, file: 'airplane-mode.m4a', color: '#f7bd7a',
    credit: { work: 'Airplane Mode', author: 'Josh Woodward', source: 'https://freemusicarchive.org/music/Josh_Woodward/The_Beautiful_Machine/JoshWoodward-TBM-11-AirplaneMode', license: 'CC BY 4.0', licenseUrl: 'https://creativecommons.org/licenses/by/4.0/' },
  },
  {
    id: 'llama-drama', type: 'video', title: 'Caminandes: Llama Drama', duration: 89, file: 'llama-drama.mp4',
    credit: { work: 'Caminandes: Llama Drama', author: 'Pablo Vazquez, Beorn Leonard, Francesco Siddi, Jan Morgenstern', source: 'https://commons.wikimedia.org/wiki/File:Caminandes-_Llama_Drama_-_Short_Movie.ogv', license: 'CC BY 3.0', licenseUrl: 'https://creativecommons.org/licenses/by/3.0/' },
  },
  {
    id: 'lets-keep-looking', type: 'audio', title: 'Let’s Keep Looking', artist: 'Jason Silver', duration: 217, file: 'lets-keep-looking.m4a', color: '#97d8a5',
    credit: { work: 'Let’s Keep Looking', author: 'Jason Silver', source: 'https://www.jamendo.com/track/398185/let-s-keep-looking', license: 'CC BY-SA 3.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/3.0/' },
  },
  {
    id: 'sand-dunes', type: 'video', title: 'Por las dunas de Christmas Valley', titles: { es: 'Por las dunas de Christmas Valley', en: 'Across the Christmas Valley dunes' }, duration: 31, file: 'sand-dunes.mp4',
    credit: { work: 'Jeep driving on Christmas Valley Sand Dunes', author: 'Bureau of Land Management Oregon and Washington', source: 'https://www.flickr.com/photos/blmoregon/40688287560/', license: 'CC BY 2.0', licenseUrl: 'https://creativecommons.org/licenses/by/2.0/' },
  },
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
