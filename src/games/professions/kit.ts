/*
 * What Clasifica's drawings share: a 64 grid, flat shapes and the same palette in every theme, so that
 * they stand out on the dark background and look like they come from the same box.
 */
export const C = {
  coral: '#fb7185',
  deep: '#e11d48',
  light: '#fecdd3',
  cream: '#fff4ec',
  wood: '#e0a06b',
  grain: '#b87642',
  steel: '#c3d0d2',
  shade: '#8fa3a6',
  ink: '#22343a',
  // For the new themes: the same soft tones, a slightly wider range
  sun: '#ffc46b',
  gold: '#eda643',
  orange: '#ff8f70',
  leaf: '#7fd39a',
  forest: '#3fa66b',
  sky: '#8fd3f4',
  sea: '#3b9ed8',
  navy: '#2f5d8c',
  lilac: '#c4a7f5',
  plum: '#8f5bd6',
  sand: '#f1d6a6',
  brown: '#9a6744',
  dark: '#4a3b3f',
  white: '#ffffff',
};

/** Stroke without fill, with round ends */
export const line = (d: string, color: string, width: number) => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`;
export const shape = (d: string, color: string) => `<path d="${d}" fill="${color}"/>`;
export const box = (x: number, y: number, w: number, h: number, r: number, color: string) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${color}"/>`;
export const dot = (x: number, y: number, r: number, color: string) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${color}"/>`;
export const ring = (x: number, y: number, r: number, color: string, width: number) => `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${color}" stroke-width="${width}"/>`;
export const oval = (x: number, y: number, rx: number, ry: number, color: string) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${color}"/>`;
export const turn = (degrees: number, content: string, x = 32, y = 32) => `<g transform="rotate(${degrees} ${x} ${y})">${content}</g>`;
/** Moves and scales a 64 drawing: to repeat one at a smaller size */
export const place = (x: number, y: number, scale: number, content: string) => `<g transform="translate(${x} ${y}) scale(${scale})">${content}</g>`;
/** Short text in the drawing (numbers, letters): with the system font */
export const label = (x: number, y: number, text: string, color: string, size = 12) => `<text x="${x}" y="${y}" fill="${color}" font-size="${size}" font-weight="800" font-family="system-ui, sans-serif" text-anchor="middle">${text}</text>`;

/** A bust: shoulders, neck, head and face; what changes is the clothing and what is on the head */
export const bust = (skin: string, neck: string, clothes: string, under: string, over: string) =>
  under + shape('M8 64c0-13 9-18 24-18s24 5 24 18z', clothes) + shape('M25 40h14v8a7 7 0 0 1-14 0z', neck) + box(19, 18, 26, 28, 13, skin) + dot(27, 32, 1.9, C.ink) + dot(37, 32, 1.9, C.ink) + line('M28 38.5c2 2.2 6 2.2 8 0', C.ink, 2) + over;

export const svg = (content: string) => `<svg viewBox="0 0 64 64" aria-hidden="true">${content}</svg>`;
