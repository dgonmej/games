/*
 * Canarias: each place or custom to its island. There are eight islands, so there are six items per island (the same 48
 * as the other themes). The names are always shown: without them there would be no way to tell what each place is.
 */
import { C, box, dot, line, oval, ring, shape, turn } from '../kit.ts';
import type { Theme } from '../rules.ts';
import { group, item } from './build.ts';

const SEA = '#2f7fb8';
const LAND = '#e8c48a';
/** The island's silhouette over the sea */
const island = (d: string, extra = '') => box(4, 4, 56, 56, 14, SEA) + line('M10 14c3-2 5 2 8 0M44 52c3-2 5 2 8 0', '#8fd3f4', 1.6) + shape(d, LAND) + extra;
/** A landscape with sky and sea, for coastal places */
const coast = (content: string) => box(4, 4, 56, 56, 12, '#cfe9f7') + shape('M4 40h56v8a12 12 0 0 1-12 12H16A12 12 0 0 1 4 48z', C.sea) + content;
const sky = (content: string) => box(4, 4, 56, 56, 12, '#cfe9f7') + content;
const lighthouse = (stripe: string) => shape('M26 14h12l4 42H22z', C.white) + box(23, 26, 18, 6, 0, stripe) + box(22, 42, 20, 6, 0, stripe) + box(25, 8, 14, 7, 2, C.sun) + shape('M24 8l8-6 8 6z', stripe);

export const canarias: Theme = {
  id: 'canarias',
  name: { es: 'Canarias', en: 'Canary Islands' },
  alwaysNames: true,
  groups: [
    group('tenerife', 'Tenerife', 'Tenerife', island('M8 44l6-10 10-4 8-2 10-6 12-8 2 4-8 8-6 10-6 8-10 6-10 2z', dot(30, 32, 3, C.white)), [
      item('teide', 'Teide', 'Mount Teide', sky(shape('M4 50L26 16h12l22 34v-2a12 12 0 0 1-12 12H16A12 12 0 0 1 4 48z', '#9a6744') + shape('M26 16h12l6 10-6-2-4 4-4-4-4 2-6 0z', C.white) + oval(18, 28, 8, 3, C.white))),
      item('dragon-tree', 'Drago milenario', 'Ancient dragon tree', shape('M26 60l2-28h8l2 28z', '#b8a088') + line('M32 34L16 20M32 34l16-14M32 34V16M24 28L10 26M40 28l14-2', '#b8a088', 5) + [[16, 16], [48, 16], [32, 12], [8, 24], [56, 24]].map(([x, y]) => oval(x, y, 8, 5, C.forest)).join('')),
      item('auditorium', 'Auditorio', 'Tenerife Auditorium', coast(shape('M10 44c0-14 8-22 20-24 12-2 20-10 24-16 0 14-4 28-16 34-6 4-14 6-28 6z', C.white) + shape('M20 44c0-10 6-16 16-18-4 6-6 12-6 18z', '#dfe6e8'))),
      item('roque-cinchado', 'Roque Cinchado', 'Roque Cinchado', sky(shape('M4 50h56v-2a12 12 0 0 1-12 12H16A12 12 0 0 1 4 48z', '#9a6744') + shape('M26 50l2-14-4-12c-2-6 0-12 6-12h6c6 0 6 8 4 12l-4 12 2 14z', '#b87642') + line('M26 30h14', '#9a6744', 2))),
      item('carnival', 'Carnaval de Santa Cruz', 'Santa Cruz Carnival', shape('M8 30c0-6 10-10 24-10s24 4 24 10c0 8-8 14-16 12-4-1-6-4-8-4s-4 3-8 4c-8 2-16-4-16-12z', C.plum) + oval(22, 30, 6, 4, C.ink) + oval(42, 30, 6, 4, C.ink) + line('M20 20l-6-16M32 20V2M44 20l6-16', C.sun, 3) + oval(14, 6, 4, 6, C.coral) + oval(32, 4, 4, 6, C.sky) + oval(50, 6, 4, 6, C.leaf) + dot(16, 42, 2, C.sun) + dot(48, 42, 2, C.sun)),
      item('los-gigantes', 'Los Gigantes', 'Los Gigantes cliffs', coast(shape('M4 40V16c0-6 4-10 10-10h8v34z', '#7a5a44') + shape('M22 40V12h6v28z', '#9a6744') + line('M10 14v24M16 10v28', '#5e4434', 1.6) + shape('M40 36l6-4 6 4z', C.white) + line('M46 32v-6', C.white, 1))),
    ]),
    group('gran-canaria', 'Gran Canaria', 'Gran Canaria', island('M32 10c10 0 20 6 22 16 2 12-6 24-20 26-14 2-24-6-24-18 0-12 10-24 22-24z', dot(32, 30, 3, C.white)), [
      item('roque-nublo', 'Roque Nublo', 'Roque Nublo', sky(shape('M4 52c8-10 18-14 28-14s20 4 28 14v-4 0a12 12 0 0 1-12 12H16A12 12 0 0 1 4 48z', '#8f7a5a') + shape('M28 40l-2-24c0-4 2-6 6-6s6 2 6 6l-2 24z', '#a88a62') + shape('M40 40l2-10c0-2 2-2 2 0l2 10z', '#a88a62') + oval(16, 18, 8, 3, C.white))),
      item('maspalomas-dunes', 'Dunas de Maspalomas', 'Maspalomas dunes', sky(shape('M4 34c10-8 20-8 28-2s16 8 28 0v14a12 12 0 0 1-12 12H16A12 12 0 0 1 4 48z', '#f1c27b') + shape('M4 44c12-6 22-6 32 0s16 4 24 0v4a12 12 0 0 1-12 12H16A12 12 0 0 1 4 48z', '#e3a95a') + dot(48, 16, 6, C.sun))),
      item('maspalomas-lighthouse', 'Faro de Maspalomas', 'Maspalomas lighthouse', coast(shape('M26 12h12l4 36H22z', '#c9c2b8') + box(24, 6, 16, 8, 2, '#a89f94') + box(28, 2, 8, 5, 1, C.sun) + box(29, 20, 6, 8, 1, C.ink) + line('M40 10l14-4M40 12l14 4', C.sun, 1.6))),
      item('santa-ana', 'Catedral de Santa Ana', 'Santa Ana Cathedral', sky(box(8, 24, 14, 36, 1, '#c9b38f') + box(42, 24, 14, 36, 1, '#c9b38f') + box(22, 30, 20, 30, 1, '#d6c3a0') + shape('M8 24l7-10 7 10zM42 24l7-10 7 10z', '#a8926c') + shape('M26 60V44a6 6 0 0 1 12 0v16z', C.dark) + box(12, 32, 6, 8, 3, C.dark) + box(46, 32, 6, 8, 3, C.dark) + oval(32, 26, 10, 6, '#a8926c'))),
      item('casa-colon', 'Casa de Colón', 'Columbus House', sky(box(6, 20, 52, 40, 1, C.sand) + box(12, 30, 40, 10, 1, '#7a4422') + line('M14 30v10M20 30v10M26 30v10M32 30v10M38 30v10M44 30v10M50 30v10', '#c47a3c', 1.4) + shape('M24 60V48a8 8 0 0 1 16 0v12z', '#7a4422') + box(6, 16, 52, 4, 1, '#c9b38f'))),
      item('las-canteras', 'Playa de Las Canteras', 'Las Canteras beach', box(4, 4, 56, 56, 12, '#cfe9f7') + shape('M4 30h56v6H4z', C.sea) + box(4, 34, 56, 4, 0, '#7a6a5a') + shape('M4 38h56v10a12 12 0 0 1-12 12H16A12 12 0 0 1 4 48z', C.sky) + shape('M4 50h56a12 12 0 0 1-12 10H16A12 12 0 0 1 4 50z', '#f1d6a6') + box(12, 14, 8, 16, 1, C.white) + box(22, 18, 10, 12, 1, '#f5e6d3') + box(34, 12, 8, 18, 1, C.white) + box(44, 20, 10, 10, 1, '#f5e6d3')),
    ]),
    group('lanzarote', 'Lanzarote', 'Lanzarote', island('M8 52l6-8 8-4 6-8 8-6 8-8 8-6 6 2-4 8-8 6-6 8-8 6-8 8-8 4z', dot(24, 40, 2.6, C.deep)), [
      item('timanfaya', 'Timanfaya', 'Timanfaya', sky(shape('M4 50c8-6 10-20 18-22 6-2 8 6 12 6 4 0 8-14 14-14s8 14 12 24v4a12 12 0 0 1-12 12H16A12 12 0 0 1 4 48z', '#b8563a') + shape('M14 50c4-6 6-14 10-14s6 8 10 8', '#8f3b26') + line('M44 26c-2-4 2-6 0-10M50 24c-2-4 2-6 0-10', C.shade, 1.6) + shape('M18 18c0-6 6-10 10-8 0 4-2 6-4 6 2 4-2 6-6 2z', C.ink))),
      item('jameos-del-agua', 'Jameos del Agua', 'Jameos del Agua', box(4, 4, 56, 56, 12, '#3a2f2a') + shape('M4 22c10 10 46 10 56 0v26a12 12 0 0 1-12 12H16A12 12 0 0 1 4 48z', '#5a4a3a') + oval(32, 40, 22, 8, '#3fd0c9') + dot(26, 40, 1.6, C.white) + dot(34, 42, 1.6, C.white) + dot(40, 38, 1.6, C.white) + oval(14, 14, 6, 4, C.forest) + oval(50, 12, 6, 4, C.forest)),
      item('cactus-garden', 'Jardín de Cactus', 'Cactus Garden', sky(shape('M4 48h56a12 12 0 0 1-12 12H16A12 12 0 0 1 4 48z', '#5a4a3a') + box(10, 26, 8, 22, 4, C.forest) + line('M10 34H6v-8M18 32h4v-8', C.forest, 4) + oval(32, 40, 8, 10, C.leaf) + oval(32, 26, 5, 7, C.leaf) + box(44, 18, 8, 30, 4, C.forest) + dot(48, 16, 3, C.coral) + dot(32, 18, 2.4, C.sun))),
      item('la-geria', 'La Geria', 'La Geria vineyards', box(4, 4, 56, 56, 12, '#3a3030') + [[18, 20], [44, 20], [18, 44], [44, 44]].map(([x, y]) => shape(`M${x - 12} ${y + 6}a12 10 0 0 1 24 0z`, '#5a4a40') + oval(x, y + 2, 8, 4, '#2a2222') + dot(x, y, 4, C.leaf)).join('')),
      item('mirador-del-rio', 'Mirador del Río', 'Mirador del Río', box(4, 4, 56, 56, 12, '#cfe9f7') + shape('M4 34h56v14a12 12 0 0 1-12 12H16A12 12 0 0 1 4 48z', C.sea) + oval(44, 36, 12, 3, '#f1c27b') + shape('M4 30l20-4v34h-8A12 12 0 0 1 4 48z', '#7a6a5a') + box(18, 22, 16, 8, 4, C.white) + box(22, 24, 8, 4, 2, C.sky)),
      item('charco-clicos', 'Charco de los Clicos', 'Green Lagoon', coast(shape('M4 40c4-12 14-20 28-20 14 0 24 8 28 20z', '#4a3a3a') + oval(32, 38, 16, 6, '#6cbf4a') + shape('M4 40h56v8H4z', '#2a2222') + oval(32, 46, 20, 3, '#1a1414'))),
    ]),
    group('fuerteventura', 'Fuerteventura', 'Fuerteventura', island('M50 8l4 4-4 10-6 10-6 8-6 6-6 4-10 2-8-2 2-2 8 0 8-4 6-6 6-10 6-12z'), [
      item('corralejo-dunes', 'Dunas de Corralejo', 'Corralejo dunes', coast(shape('M4 40c8-14 18-18 28-14 8 4 14 2 28-6v20H4z', '#f5e1b8') + shape('M10 40c8-8 16-10 24-6', '#e8c48a') + dot(14, 16, 6, C.sun))),
      item('majorero-cheese', 'Queso majorero', 'Majorero cheese', oval(32, 42, 26, 10, '#e8c48a') + box(6, 28, 52, 14, 0, '#e8c48a') + oval(32, 28, 26, 10, '#f5e1b8') + shape('M32 28l26 0c0 6-12 10-26 0z', '#fff4dc') + line('M8 34c6 4 14 6 24 6s18-2 24-6', '#c9a46a', 1.6) + line('M10 30l8 10M20 32l6 8M36 32l-4 8M48 30l-6 10', '#c9a46a', 1)),
      item('majorera-goat', 'Cabra majorera', 'Majorera goat', line('M22 18c-6-6-8-12-4-16M40 18c6-6 8-12 4-16', '#9a8a7a', 4) + oval(14, 26, 7, 4, '#8a5a3a') + oval(50, 26, 7, 4, '#8a5a3a') + shape('M20 20h24c2 12-2 26-12 34-10-8-14-22-12-34z', '#8a5a3a') + shape('M28 20h8l-1 20h-6z', C.white) + line('M28 54c2 6 6 6 8 0', '#5a3a2a', 3) + dot(26, 32, 2, C.ink) + dot(38, 32, 2, C.ink)),
      item('windsurf', 'Windsurf', 'Windsurfing', coast(shape('M30 10L14 40h18z', C.coral) + shape('M30 10l14 30H32z', C.sun) + line('M30 8v34', C.ink, 2) + box(14, 42, 30, 4, 2, C.white) + line('M8 52c4-3 8 3 12 0s8 3 12 0', C.white, 1.6))),
      item('isla-de-lobos', 'Isla de Lobos', 'Lobos Island', coast(shape('M12 40c4-8 10-10 16-10 4-8 10-10 14-6 6 0 10 8 12 16z', '#c9a46a') + shape('M30 30c2-6 6-8 10-6l-2 6z', '#a88a62') + smallLighthouse())),
      item('windmill', 'Molino de viento', 'Windmill', sky(shape('M4 50h56a12 12 0 0 1-12 10H16A12 12 0 0 1 4 50z', '#e3a95a') + shape('M24 50l3-24h10l3 24z', C.white) + shape('M24 26l8-8 8 8z', '#9a6744') + turn(20, line('M32 22L12 6M32 22l20-16M32 22L12 38M32 22l20 16', '#7a4422', 3), 32, 22) + box(29, 40, 6, 10, 3, '#7a4422'))),
    ]),
    group('la-palma', 'La Palma', 'La Palma', island('M24 8c8-2 18 4 20 14 2 10-2 18-6 26l-6 10-4-6-4-14c-4-10-8-20 0-30z', ring(32, 22, 5, '#c9a46a', 2)), [
      item('observatory', 'Observatorio del Roque', 'Roque Observatory', sky(shape('M4 50c10-12 20-16 28-16s20 4 28 16v-2a12 12 0 0 1-12 12H16A12 12 0 0 1 4 48z', '#8f7a5a') + box(20, 28, 16, 14, 1, C.white) + shape('M20 28a8 8 0 0 1 16 0z', C.white) + line('M28 20l6-6', C.shade, 3) + box(42, 32, 8, 8, 1, C.steel) + shape('M42 32a4 4 0 0 1 8 0z', C.steel) + dot(12, 12, 1.2, C.sun) + dot(50, 10, 1.2, C.sun))),
      item('caldera-taburiente', 'Caldera de Taburiente', 'Caldera de Taburiente', sky(shape('M4 24c8 0 10 8 14 16 4 8 10 10 14 10s10-2 14-10 6-16 14-16v24a12 12 0 0 1-12 12H16A12 12 0 0 1 4 48z', '#6b8f4a') + shape('M14 40c6 8 12 10 18 10s12-2 18-10', '#4f7a3a') + [[22, 44], [30, 46], [38, 44], [42, 40]].map(([x, y]) => shape(`M${x} ${y - 6}l3 6h-6z`, C.forest)).join(''))),
      item('tajogaite', 'Volcán Tajogaite', 'Tajogaite volcano', sky(shape('M4 50l18-22h12l26 22v-2a12 12 0 0 1-12 12H16A12 12 0 0 1 4 48z', '#4a3a3a') + shape('M22 28l2-4h8l2 4z', C.orange) + line('M28 26c2 10 6 18 14 26', C.orange, 3) + dot(28, 16, 7, C.shade) + dot(36, 10, 6, C.steel) + dot(22, 8, 5, C.steel))),
      item('fuencaliente-salt', 'Salinas de Fuencaliente', 'Fuencaliente salt pans', box(4, 4, 56, 56, 12, '#4a3a3a') + [[8, 10], [34, 10], [8, 34], [34, 34]].map(([x, y], i) => box(x, y, 22, 20, 2, ['#f6c6d2', '#d5f0f7', C.white, '#f6d6c6'][i])).join('') + shape('M40 46l6-10 6 10z', C.white)),
      item('dwarfs-dance', 'Danza de los Enanos', 'Dance of the Dwarfs', shape('M18 4h28l-4 10H22z', C.ink) + box(12, 12, 40, 4, 2, C.ink) + box(24, 16, 16, 14, 6, '#f5c8a8') + dot(29, 22, 1.6, C.ink) + dot(35, 22, 1.6, C.ink) + shape('M14 30h36l4 20H10z', C.white) + box(10, 46, 44, 6, 2, C.deep) + box(18, 52, 8, 8, 2, C.ink) + box(38, 52, 8, 8, 2, C.ink)),
      item('los-tilos', 'Bosque de Los Tilos', 'Los Tilos forest', sky(box(4, 4, 56, 56, 12, '#3f7a4a') + line('M14 60V20M30 60V12M48 60V24', '#5a3a2a', 4) + oval(14, 18, 10, 8, '#2c6b3d') + oval(30, 12, 12, 8, '#2c8452') + oval(48, 22, 10, 8, '#2c6b3d') + line('M38 8c2 14 0 30 2 52', '#bfe6f7', 2))),
    ]),
    group('la-gomera', 'La Gomera', 'La Gomera', island('M32 10c12 0 22 8 22 20s-10 24-22 24-22-10-22-22 10-22 22-22z', line('M32 18v26M20 30h24', '#c9a46a', 1.4)), [
      item('silbo', 'Silbo gomero', 'Silbo gomero', dot(26, 32, 18, '#f5c8a8') + dot(20, 28, 2, C.ink) + oval(36, 36, 4, 3, C.deep) + box(34, 30, 6, 12, 3, '#e8b48f') + line('M46 26c4 2 4 8 0 10M50 22c6 4 6 14 0 18M54 18c8 6 8 20 0 26', C.sky, 2.4) + shape('M10 22c0-12 26-14 32-2-10-4-24-4-32 2z', '#5a3b2e')),
      item('garajonay', 'Parque de Garajonay', 'Garajonay park', box(4, 4, 56, 56, 12, '#dfe9ee') + oval(20, 14, 18, 6, C.white) + [[14, 34], [30, 30], [46, 36]].map(([x, y]) => line(`M${x} 60V${y}`, '#5a3a2a', 3) + oval(x, y - 4, 12, 9, '#2c8452')).join('') + oval(40, 26, 14, 4, '#f4f8fa')),
      item('roque-agando', 'Roque de Agando', 'Roque de Agando', sky(shape('M4 50c10-6 18-8 28-8s18 2 28 8v-2a12 12 0 0 1-12 12H16A12 12 0 0 1 4 48z', '#4f7a3a') + shape('M24 44l2-28c0-6 12-6 12 0l2 28z', '#9a6744') + line('M30 18v24M34 18v24', '#7a4f31', 1.4))),
      item('palm-honey', 'Miel de palma', 'Palm honey', shape('M22 12h20v6c6 2 8 6 8 10v26a4 4 0 0 1-4 4H18a4 4 0 0 1-4-4V28c0-4 2-8 8-10z', '#7a3a1a') + box(22, 6, 20, 7, 2, C.gold) + box(16, 32, 32, 14, 2, C.cream) + line('M32 34v10M32 36l-6-2M32 36l6-2M32 39l-6-2M32 39l6-2', C.forest, 1.4)),
      item('los-organos', 'Los Órganos', 'Los Órganos', coast(shape('M8 40V12h48v28z', '#6b5a50') + [12, 18, 24, 30, 36, 42, 48].map((x, i) => box(x, 10 + (i % 3) * 3, 5, 30 - (i % 3) * 3, 2, i % 2 ? '#8a786c' : '#7a6a5e')).join('') + shape('M40 46l8-4 8 4z', C.white))),
      item('valle-gran-rey', 'Valle Gran Rey', 'Valle Gran Rey', coast(shape('M4 30l12-14 12 18 8-6 24 12H4z', '#6b8f4a') + line('M8 28h14M10 34h20M30 34h20', '#4f7a3a', 2) + line('M44 40V22M52 40V26', '#7a4f31', 2) + shape('M44 22c-6-2-8 2-8 2M44 22c6-2 8 2 8 2M44 22c-2-4 2-6 2-6M52 26c-6-2-8 2-8 2M52 26c6-2 8 2 8 2', C.forest))),
    ]),
    group('el-hierro', 'El Hierro', 'El Hierro', island('M32 30l20-16 4 4-16 16 6 22-6 2-8-18-18 6-4-6 18-8z'), [
      item('sabina', 'Sabina', 'Juniper tree', sky(shape('M4 50h56a12 12 0 0 1-12 10H16A12 12 0 0 1 4 50z', '#9a6744') + line('M16 50c2-10 6-18 14-22s18-4 26-6', '#7a4f31', 5) + line('M30 28c8-2 16-2 26-2', '#7a4f31', 3) + oval(48, 22, 12, 6, C.forest) + oval(36, 26, 8, 4, '#2c6b3d') + line('M6 14h10M8 20h12', C.white, 1.6))),
      item('giant-lizard', 'Lagarto gigante', 'Giant lizard', shape('M6 36c4-6 10-8 16-8h20c6 0 10 2 14 6-6 0-10 2-14 4H22c-6 0-10 0-16-2z', '#5a4a3a') + shape('M42 38c8 2 14 8 16 18-6-6-10-10-16-12z', '#5a4a3a') + oval(10, 32, 8, 6, '#6b5a48') + dot(8, 30, 1.6, C.sun) + line('M18 38l-4 10M28 38l2 10M36 36l-2 10', '#5a4a3a', 3) + dot(26, 34, 1.4, C.sun) + dot(34, 34, 1.4, C.sun)),
      item('garoe', 'Garoé', 'Garoé tree', sky(box(4, 4, 56, 24, 12, '#e2e8ea') + shape('M4 50h56a12 12 0 0 1-12 10H16A12 12 0 0 1 4 50z', '#7a6a5a') + box(30, 30, 4, 20, 1, '#7a4f31') + oval(32, 26, 18, 10, '#2c8452') + [[22, 38], [40, 40], [28, 44]].map(([x, y]) => shape(`M${x} ${y - 4}c2 3 3 5 0 6-3-1-2-3 0-6z`, C.sky)).join(''))),
      item('orchilla-lighthouse', 'Faro de Orchilla', 'Orchilla lighthouse', box(4, 4, 56, 56, 12, '#cfe9f7') + shape('M4 46h56v2a12 12 0 0 1-12 12H16A12 12 0 0 1 4 48z', '#3a3030') + lighthouse(C.deep) + line('M8 50h48', '#5a4a40', 1)),
      item('gorona', 'Gorona del Viento', 'Gorona del Viento', sky(shape('M4 50c10-6 18-8 28-8s18 2 28 8v-2a12 12 0 0 1-12 12H16A12 12 0 0 1 4 48z', '#6b8f4a') + [[20, 18], [44, 22]].map(([x, y]) => line(`M${x} ${y}v${46 - y}`, C.white, 2.4) + [0, 120, 240].map((a) => turn(a + 15, line(`M${x} ${y}v-12`, C.white, 2.4), x, y)).join('') + dot(x, y, 2, C.steel)).join(''))),
      item('mar-de-las-calmas', 'Mar de las Calmas', 'Sea of Calm', box(4, 4, 56, 56, 12, '#2f7fb8') + shape('M4 52c10-4 16 0 24-2s16-6 32 0v-4 0 0a12 12 0 0 1-12 14H16A12 12 0 0 1 4 48z', '#c9a46a') + turn(-15, box(18, 24, 26, 8, 4, C.ink) + box(14, 26, 6, 4, 1, C.sun) + oval(46, 28, 4, 3, '#8fd3f4')) + line('M44 22c0-4 2-6 0-10', '#8fd3f4', 1.4) + oval(14, 44, 5, 3, C.sun) + oval(48, 42, 4, 2.4, C.coral)),
    ]),
    group('la-graciosa', 'La Graciosa', 'La Graciosa', island('M14 28c4-8 14-12 22-10s14 6 12 12-10 10-20 10-18-4-14-12z', shape('M38 54l10-8 12-2v4a12 12 0 0 1-8 12z', '#d6b07a')), [
      item('sand-streets', 'Calles de arena', 'Sandy streets', sky(shape('M4 34h56v14a12 12 0 0 1-12 12H16A12 12 0 0 1 4 48z', '#f1d6a6') + box(8, 20, 18, 16, 1, C.white) + box(38, 22, 18, 14, 1, C.white) + box(14, 28, 6, 8, 1, C.sea) + box(44, 28, 6, 8, 1, C.sea) + line('M24 60c2-8 6-16 10-24', '#e3c48a', 3) + oval(32, 50, 2, 1, '#c9a46a'))),
      item('montana-amarilla', 'Montaña Amarilla', 'Montaña Amarilla', coast(shape('M10 40c4-16 12-24 22-24s18 8 22 24z', '#e8b84a') + line('M18 36c4-6 8-10 14-12M28 38c4-8 10-12 16-12', '#d49a2a', 2))),
      item('playa-conchas', 'Playa de las Conchas', 'Las Conchas beach', box(4, 4, 56, 56, 12, '#cfe9f7') + shape('M4 26h56v10H4z', '#2f7fb8') + line('M8 34c4-3 8 3 12 0s8 3 12 0 8 3 12 0 8 3 12 0', C.white, 2) + shape('M4 36h56v12a12 12 0 0 1-12 12H16A12 12 0 0 1 4 48z', '#f5dcb0') + shape('M34 26c4-10 14-12 22-8l4 8z', '#b8563a') + turn(20, shape('M18 52l-6-8c2-4 10-4 12 0z', C.coral), 18, 48)),
      item('caleta-de-sebo', 'Caleta de Sebo', 'Caleta de Sebo', coast(box(8, 26, 12, 14, 1, C.white) + box(22, 22, 14, 18, 1, C.white) + box(38, 28, 16, 12, 1, C.white) + box(12, 32, 4, 8, 1, C.sea) + box(27, 28, 4, 6, 1, C.sea) + box(44, 32, 4, 8, 1, C.sea) + shape('M14 48h18l-3 5H17z', C.deep) + line('M23 48v-8', C.ink, 1.4))),
      item('orzola-ferry', 'Barco desde Órzola', 'Ferry from Órzola', coast(shape('M8 38h48l-6 10H14z', C.white) + box(18, 28, 26, 10, 2, C.white) + box(22, 31, 4, 4, 1, C.sea) + box(30, 31, 4, 4, 1, C.sea) + box(38, 31, 4, 4, 1, C.sea) + box(28, 20, 6, 8, 1, C.deep) + line('M8 44h48', C.sea, 2) + line('M30 16c-2-4 2-6 0-10', C.shade, 1.6))),
      item('marine-reserve', 'Reserva marina', 'Marine reserve', box(4, 4, 56, 56, 12, '#2f7fb8') + oval(26, 30, 14, 9, '#a87a5c') + shape('M38 30l10-8v16z', '#a87a5c') + dot(18, 28, 2, C.ink) + line('M14 34c2 1 4 1 6 0', C.ink, 1.4) + oval(44, 48, 6, 3.4, C.sun) + shape('M50 48l5-4v8z', C.sun) + shape('M4 52c8-6 14-2 20-4s10 2 14 0 14-6 22 0v0a12 12 0 0 1-12 8H16A12 12 0 0 1 4 52z', '#e8693d') + dot(48, 12, 2, '#8fd3f4') + dot(44, 18, 1.4, '#8fd3f4')),
    ]),
  ],
};

/** The small Lobos lighthouse, in the distance */
function smallLighthouse() {
  return box(46, 26, 3, 8, 1, C.white) + box(45.5, 24, 4, 3, 1, C.sun);
}

