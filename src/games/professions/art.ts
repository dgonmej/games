/*
 * Los dibujos de Profesiones, hechos para este juego: rejilla de 64, formas planas y la misma paleta en todos,
 * para que se distingan sobre el fondo oscuro y parezcan de la misma caja.
 */
const C = {
  coral: '#fb7185',
  deep: '#e11d48',
  light: '#fecdd3',
  cream: '#fff4ec',
  wood: '#e0a06b',
  grain: '#b87642',
  steel: '#c3d0d2',
  shade: '#8fa3a6',
  ink: '#22343a',
};

/** Trazo sin relleno, con los extremos redondos */
const line = (d: string, color: string, width: number) => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`;
const shape = (d: string, color: string) => `<path d="${d}" fill="${color}"/>`;
const box = (x: number, y: number, w: number, h: number, r: number, color: string) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${color}"/>`;
const dot = (x: number, y: number, r: number, color: string) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${color}"/>`;
const turn = (degrees: number, content: string) => `<g transform="rotate(${degrees} 32 32)">${content}</g>`;

const nail = box(22, 8, 20, 6, 3, C.steel) + shape('M29 14h6v34l-3 8-3-8z', C.shade) + shape('M29 14h3v42l-3-8z', C.steel);

const keys = [0, 1, 2].map((row) => [0, 1, 2, 3, 4].map((i) => (row === 2 && i > 0 && i < 4 ? (i === 1 ? box(21, 37, 22, 6, 2, C.light) : '') : box(11 + i * 9 - (i === 4 ? 1 : 0), 21 + row * 8, 7, 6, 2, row === 0 && i === 0 ? C.coral : C.cream))).join('')).join('');

export const TOOL_ART = {
  // Carpintero
  nails: turn(-38, nail) + turn(38, nail),
  wood:
    box(6, 36, 52, 12, 3, C.wood) + line('M14 42h16M38 42h12', C.grain, 2) +
    turn(-14, box(6, 20, 52, 12, 3, '#edb98a') + line('M12 26h10M30 26h18', C.grain, 2) + dot(52, 26, 2, C.grain)),
  hammer: turn(38, box(28, 22, 8, 38, 4, C.wood) + box(28, 44, 8, 16, 4, C.coral) + shape('M16 10h24c6 0 10 3 12 8l-8-1-4 7H16a3 3 0 0 1-3-3v-8a3 3 0 0 1 3-3z', C.steel) + box(13, 10, 7, 14, 3, C.shade)),
  tape: box(8, 10, 38, 38, 12, C.coral) + dot(27, 29, 11, C.cream) + dot(27, 29, 4, C.deep) + box(30, 40, 28, 10, 2, '#ffd9a0') + line('M36 44v-3M42 45v-4M48 44v-3', C.ink, 2) + box(55, 38, 4, 15, 2, C.shade),
  // Cocinero
  pot: line('M12 32H6M52 32h6', C.shade, 6) + shape('M10 26h44v20a10 10 0 0 1-10 10H20a10 10 0 0 1-10-10z', C.coral) + shape('M10 26h44v7H10z', C.deep) + box(7, 20, 50, 7, 3.5, C.steel) + box(27, 12, 10, 8, 4, C.shade) + line('M19 41v5', C.light, 4),
  cutlery:
    turn(-12, box(18, 28, 6, 30, 3, C.steel) + line('M14 8v12a7 7 0 0 0 14 0V8M21 8v22', C.steel, 4)) +
    turn(12, shape('M39 6c8 3 10 14 9 28h-9z', C.steel) + box(39, 32, 7, 26, 3, C.coral)),
  hat: shape('M17 34C6 33 5 17 17 16c2-11 26-13 30-1 13 0 13 18 1 19z', C.cream) + shape('M17 32h30v20a4 4 0 0 1-4 4H21a4 4 0 0 1-4-4z', C.cream) + box(17, 44, 30, 8, 0, C.coral) + line('M26 26v10M38 26v10', '#dccfc7', 3),
  pan: turn(45, box(28, 38, 8, 26, 4, C.coral) + dot(32, 22, 20, C.shade) + dot(32, 22, 16, C.ink)) + shape('M33 15c8-3 17 2 15 9-1 4 4 8-2 11-7 3-9-2-14-2-8 0-9-14 1-18z', C.cream) + dot(39, 24, 5, '#ffb454'),
  // Pescador
  hook: line('M40 16v24a13 13 0 0 1-26 0v-7', C.steel, 6) + shape('M14 23l9 13H11z', C.steel) + `<circle cx="40" cy="11" r="5" fill="none" stroke="${C.shade}" stroke-width="4"/>` + line('M44 8c6-5 12 2 9 7', C.coral, 2.5),
  rod: line('M8 56L50 10', C.wood, 5) + line('M8 56l13-14', C.deep, 8) + line('M50 10c4 10 5 18 4 32', C.cream, 1.8) + dot(27, 41, 7, C.steel) + dot(27, 41, 2.5, C.ink) + shape('M48 44a6 6 0 0 1 12 0z', C.coral) + shape('M48 44a6 6 0 0 0 12 0z', C.cream),
  reel: line('M32 24V10M22 9h20', C.shade, 6) + dot(30, 36, 20, C.steel) + dot(30, 36, 14, C.coral) + line('M19 32h22M18 37h24M20 42h20', C.deep, 2) + dot(30, 36, 5, C.cream) + line('M48 38l8 8', C.shade, 5) + dot(56, 48, 5, C.ink) + `<circle cx="56" cy="48" r="5" fill="none" stroke="${C.steel}" stroke-width="2"/>`,
  bait:
    line('M40 16c-16-5-27 5-25 18 1 11 12 17 22 13', '#ff8f70', 15) + line('M30 9l3 12M15 18l11 7M8 34l14-2M16 49l9-10M33 55l0-13', C.deep, 2.4) +
    shape('M39 47l14-9-2 9 7 5-9 2-3 7z', C.coral) + dot(42, 13, 2.4, C.ink) + line('M47 12c5-5 9-4 11-1M47 17c5-1 8 1 9 4', '#ff8f70', 2.4),
  // Programador
  search: box(5, 18, 54, 20, 10, C.cream) + line('M14 28h16', C.shade, 4) + line('M34 24v8', C.coral, 3) + `<circle cx="44" cy="38" r="9" fill="${C.light}" stroke="${C.coral}" stroke-width="5"/>` + line('M51 45l8 8', C.coral, 6),
  laptop: box(11, 12, 42, 30, 4, C.steel) + box(15, 16, 34, 22, 2, C.ink) + line('M24 22l-5 5 5 5M40 22l5 5-5 5', C.coral, 3) + line('M34 21l-4 12', C.cream, 3) + shape('M5 44h54l-3 6a4 4 0 0 1-3 2H11a4 4 0 0 1-3-2z', C.shade) + box(26, 44, 12, 3, 1.5, C.ink),
  mouse: line('M32 20C32 8 44 14 46 5', C.shade, 3) + box(17, 18, 30, 42, 15, C.cream) + shape('M17 36V33a15 15 0 0 1 14-15v18z', C.light) + line('M17 36h30M32 18v18', C.shade, 2) + box(29, 23, 6, 10, 3, C.coral),
  keyboard: box(6, 15, 52, 34, 6, C.shade) + box(6, 15, 52, 31, 6, C.steel) + keys,
};

export type ToolId = keyof typeof TOOL_ART;

/** Un busto: hombros, cuello, cabeza y cara; lo que cambia es la ropa y lo que lleva en la cabeza */
const bust = (skin: string, neck: string, clothes: string, under: string, over: string) =>
  under + shape('M8 64c0-13 9-18 24-18s24 5 24 18z', clothes) + shape('M25 40h14v8a7 7 0 0 1-14 0z', neck) + box(19, 18, 26, 28, 13, skin) + dot(27, 32, 1.9, C.ink) + dot(37, 32, 1.9, C.ink) + line('M28 38.5c2 2.2 6 2.2 8 0', C.ink, 2) + over;

export const PROFESSION_ART = {
  carpenter: bust('#f2b994', '#dc9d76', C.cream, '', shape('M20 64V50l6-2v7h12v-7l6 2v14z', C.deep) + shape('M16 25C16 5 48 5 48 25z', '#ffc46b') + box(12, 22, 40, 5, 2.5, '#eda643') + line('M44 31l8-11', C.wood, 3.4) + dot(52, 19.4, 1.8, C.ink)),
  cook: bust('#8d5a3c', '#74472d', C.cream, '', shape('M22 18C12 18 12 5 22 6c2-7 18-7 20 0 10-1 10 12 0 12z', C.cream) + box(20, 15, 24, 8, 2, '#efe1d8') + shape('M24 47l8 5 8-5 1 6-9 3-9-3z', C.coral) + dot(28, 60, 1.6, C.shade) + dot(36, 60, 1.6, C.shade)),
  fisherman: bust('#e8a988', '#cf8e6c', '#ffc46b', '', shape('M19 33c0 20 26 20 26 0-3 4-6 3-8 2h-10c-2 1-5 2-8-2z', C.cream) + line('M28.5 40c2 1.8 5 1.8 7 0', C.ink, 2) + shape('M20 20c0-15 24-15 24 0z', C.coral) + shape('M13 25c3-8 35-8 38 0-10-3-28-3-38 0z', C.deep)),
  programmer: bust('#c98a62', '#ad714b', C.coral, shape('M15 46V28C15 6 49 6 49 28v18z', '#3d2a2c'), shape('M18 30c0-9 3-14 9-15 3 5 11 8 19 7 0-10-5-14-14-14S15 14 18 30z', '#3d2a2c') + `<g fill="none" stroke="${C.cream}" stroke-width="2.2"><circle cx="26.5" cy="31.5" r="4.6"/><circle cx="37.5" cy="31.5" r="4.6"/><path d="M31 31h2"/></g>` + line('M28 57l-4 3 4 3M36 57l4 3-4 3', C.cream, 2)),
};

export type ProfessionId = keyof typeof PROFESSION_ART;

export const svg = (content: string) => `<svg viewBox="0 0 64 64" aria-hidden="true">${content}</svg>`;
