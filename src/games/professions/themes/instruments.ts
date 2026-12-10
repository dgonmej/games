/* Instrumentos: cada uno a su familia o a la música de donde viene */
import { C, box, dot, line, oval, ring, shape, turn } from '../kit.ts';
import type { Theme } from '../rules.ts';
import { group, item } from './build.ts';

/** Un emblema: cuadro de color con un dibujo claro encima */
const badge = (color: string, content: string) => box(4, 4, 56, 56, 14, color) + content;
const W = C.white;

/** Cuerpo de guitarra o violín: dos óvalos con cintura */
const body = (x: number, y: number, s: number, color: string) => oval(x, y - 9 * s, 9 * s, 9 * s, color) + oval(x, y + 6 * s, 12 * s, 11 * s, color);

export const instruments: Theme = {
  id: 'instruments',
  name: { es: 'Instrumentos', en: 'Instruments' },
  groups: [
    group('strings', 'Cuerda', 'Strings', badge('#b87642', line('M22 12v40M28 12v40M34 12v40M40 12v40', W, 2) + turn(-30, line('M10 32h44', C.cream, 3) + line('M12 29h40', C.sand, 1.4))), [
      item('violin', 'Violín', 'Violin', turn(-35, body(32, 38, 1, C.wood) + box(30, 4, 4, 30, 1, C.ink) + box(28, 4, 8, 6, 2, C.grain) + line('M31 30v20M33 30v20', C.cream, 0.8) + box(27, 46, 10, 3, 1, C.ink)) + line('M44 8L12 50', C.sand, 2)),
      item('cello', 'Violonchelo', 'Cello', body(32, 36, 1.35, '#a85f2a') + box(30, 2, 4, 30, 1, C.ink) + dot(32, 3, 3, C.grain) + line('M31 26v26M33 26v26', C.cream, 0.8) + line('M32 54v8', C.steel, 2) + box(28, 44, 8, 3, 1, C.ink)),
      item('double-bass', 'Contrabajo', 'Double bass', shape('M24 22c-6 4-12 8-12 18 0 14 8 20 20 20s20-6 20-20c0-10-6-14-12-18z', '#7a4422') + box(30, 2, 4, 26, 1, C.ink) + dot(32, 3, 3, C.grain) + line('M30.5 24v30M33.5 24v30', C.cream, 0.8) + line('M28 34c-2 4-2 8 0 12M36 34c2 4 2 8 0 12', C.ink, 1.6)),
      item('harp', 'Arpa', 'Harp', shape('M14 58V6h6c6 10 20 16 32 18v6C38 28 24 20 20 14v44z', C.gold) + line('M22 18v38M28 22v34M34 25v31M40 27v29M46 28v28', C.cream, 1.2) + box(14, 54, 36, 6, 2, C.grain)),
    ]),
    group('brass', 'Viento metal', 'Brass', badge('#e0a325', shape('M8 24c10 0 20 2 30 6l18-12v28L38 34c-10 4-20 6-30 6z', W)), [
      item('trumpet', 'Trompeta', 'Trumpet', line('M6 30h34', C.gold, 4) + shape('M40 24c8 0 14-6 20-10v32c-6-4-12-10-20-10z', C.gold) + line('M14 30v10h22V30', C.gold, 3) + box(20, 20, 3, 10, 1, C.sun) + box(26, 20, 3, 10, 1, C.sun) + box(32, 20, 3, 10, 1, C.sun) + box(2, 27, 6, 6, 2, C.steel)),
      item('trombone', 'Trombón', 'Trombone', line('M4 24h40M10 36h46', C.gold, 3) + line('M4 24v12h6', C.gold, 3) + line('M44 24c8 0 8 12 0 12', C.gold, 3) + shape('M16 14c4 4 6 6 6 10s-2 6-6 10c-4-6-4-14 0-20z', C.sun) + shape('M56 36l4-14v28z', C.gold) + box(26, 20, 3, 20, 1, C.sun)),
      item('tuba', 'Tuba', 'Tuba', shape('M22 4h20l-4 14H26z', C.gold) + oval(32, 6, 12, 3, C.sun) + box(20, 18, 24, 32, 10, C.gold) + ring(32, 38, 9, C.sun, 3) + box(30, 22, 3, 10, 1, C.steel) + box(36, 22, 3, 10, 1, C.steel) + line('M20 34h-8v14', C.gold, 3) + dot(12, 52, 4, C.steel)),
      item('french-horn', 'Trompa', 'French horn', ring(28, 32, 18, C.gold, 4) + ring(28, 32, 11, C.gold, 3) + shape('M42 40c6 2 12 8 18 16H40c2-4 2-10 2-16z', C.gold) + oval(50, 56, 10, 3, C.sun) + box(24, 18, 4, 8, 1, C.steel) + box(30, 18, 4, 8, 1, C.steel)),
    ]),
    group('woodwind', 'Viento madera', 'Woodwind', badge('#7a9f4a', turn(-35, box(8, 28, 48, 8, 4, W) + dot(22, 32, 2, '#7a9f4a') + dot(30, 32, 2, '#7a9f4a') + dot(38, 32, 2, '#7a9f4a') + dot(46, 32, 2, '#7a9f4a'))), [
      item('flute', 'Flauta travesera', 'Flute', turn(-20, box(2, 29, 60, 6, 3, C.steel) + box(8, 27, 6, 3, 1, C.shade) + [22, 30, 38, 46, 54].map((x) => dot(x, 32, 2.4, C.shade)).join(''))),
      item('clarinet', 'Clarinete', 'Clarinet', turn(20, box(28, 4, 8, 46, 3, C.ink) + shape('M28 48h8l6 12H22z', C.ink) + box(30, 2, 4, 4, 1, C.sand) + [14, 22, 30, 38].map((y) => dot(32, y, 2, C.steel)).join('') + line('M36 18h3M36 34h3', C.steel, 2))),
      item('oboe', 'Oboe', 'Oboe', turn(-20, box(29, 8, 6, 46, 2, '#5a3020') + shape('M29 52h6l3 8H26z', '#5a3020') + box(31, 0, 2, 9, 1, C.sand) + [16, 24, 32, 40].map((y) => dot(32, y, 1.8, C.steel)).join('') + line('M35 20h3M35 28h3M35 44h3', C.steel, 1.6))),
      item('saxophone', 'Saxofón', 'Saxophone', line('M24 4l6 6v30c0 12 4 16 10 16s8-4 8-10', C.gold, 8) + shape('M40 44c2-6 10-10 16-8l-2 10c-6 0-10 2-14 0z', C.sun) + line('M22 4l-6-2', C.ink, 3) + [16, 22, 28, 34].map((y) => dot(26, y, 2.2, C.sun)).join('')),
    ]),
    group('percussion', 'Percusión', 'Percussion', badge('#d9534f', oval(32, 40, 20, 8, W) + box(12, 40, 40, 12, 0, W) + oval(32, 52, 20, 6, W) + line('M14 10l16 26M50 10L34 36', '#ffd9d6', 3)), [
      item('timpani', 'Timbal', 'Timpani', oval(32, 22, 24, 7, '#efe1d8') + shape('M8 22h48c0 16-10 26-24 26S8 38 8 22z', '#c77a3c') + shape('M14 30c4 8 10 12 18 12', '#e0a06b') + line('M18 46l-4 14M46 46l4 14M32 48v12', C.shade, 3) + line('M40 16l14-12', C.wood, 2) + dot(54, 4, 3, C.cream)),
      item('cymbals', 'Platillos', 'Cymbals', turn(-20, oval(22, 32, 18, 6, C.gold) + dot(22, 30, 3, C.sun)) + turn(20, oval(42, 32, 18, 6, C.gold) + dot(42, 30, 3, C.sun)) + line('M30 14l-2-6M34 14l2-6M32 14V6', C.sun, 2)),
      item('triangle', 'Triángulo', 'Triangle', shape('M32 10L54 54H10z', 'none') + line('M28 14L10 54h44L33 10', C.steel, 4) + line('M32 10V4', C.shade, 1.6) + line('M40 22l18 14', C.shade, 2.6)),
      item('xylophone', 'Xilófono', 'Xylophone', [C.deep, C.orange, C.sun, C.leaf, C.sky, C.plum].map((c, i) => box(6 + i * 9, 18 + i * 2, 7, 34 - i * 4, 2, c)).join('') + line('M4 24l56 6M4 46l56-6', C.brown, 2) + line('M30 8l-8 12M42 8l-4 12', C.wood, 2) + dot(22, 20, 3, C.cream) + dot(38, 20, 3, C.cream)),
    ]),
    group('rock', 'Rock', 'Rock', badge('#3a3a48', shape('M36 6L16 36h14l-4 22 22-32H34z', C.sun)), [
      item('electric-guitar', 'Guitarra eléctrica', 'Electric guitar', turn(-40, shape('M22 34c-6-4-8 4-4 10-6 6-2 16 8 16s16-4 14-12c6-2 6-10 0-12-4-2-6 2-10 0-2-2-4-4-8-2z', C.deep) + box(30, 2, 5, 36, 1, C.sand) + box(28, 0, 9, 6, 2, C.ink) + box(26, 44, 12, 3, 1, C.ink) + box(27, 50, 10, 2, 1, C.steel))),
      item('bass-guitar', 'Bajo eléctrico', 'Bass guitar', turn(-40, shape('M22 38c-8-2-8 8-4 10-4 6 0 12 10 12s14-4 14-10c4-4 2-12-4-12-4 0-6 2-8 0z', C.sea) + box(30, -2, 4, 44, 1, C.wood) + box(26, -4, 12, 6, 2, C.ink) + dot(24, -1, 1.6, C.steel) + dot(40, -1, 1.6, C.steel) + box(26, 48, 12, 4, 1, C.ink))),
      item('drum-kit', 'Batería', 'Drum kit', dot(32, 42, 14, C.white) + ring(32, 42, 14, C.deep, 3) + dot(32, 42, 4, C.deep) + oval(14, 30, 9, 5, C.deep) + oval(46, 28, 8, 4, C.deep) + oval(10, 12, 10, 2.4, C.gold) + line('M10 12v44M54 10v46', C.steel, 1.6) + oval(54, 10, 9, 2.4, C.gold) + line('M24 58l-4 4M40 58l4 4', C.steel, 2)),
      item('amplifier', 'Amplificador', 'Amplifier', box(8, 8, 48, 50, 4, C.ink) + box(12, 12, 40, 8, 2, C.sand) + dot(18, 16, 2, C.ink) + dot(26, 16, 2, C.ink) + dot(34, 16, 2, C.ink) + dot(32, 40, 14, C.dark) + dot(32, 40, 6, C.shade)),
    ]),
    group('flamenco', 'Flamenco', 'Flamenco', badge(C.deep, shape('M32 54L8 22c8-10 40-10 48 0z', C.ink) + [[18, 24], [28, 20], [38, 20], [46, 24], [24, 32], [34, 30], [42, 34], [30, 40]].map(([x, y]) => dot(x, y, 2.4, W)).join('') + line('M32 54V60', C.wood, 3)), [
      item('spanish-guitar', 'Guitarra española', 'Spanish guitar', turn(-35, body(32, 42, 1.1, '#e3a866') + dot(32, 40, 4, C.ink) + box(30, 2, 4, 28, 1, C.grain) + box(28, 0, 8, 6, 2, C.grain) + box(26, 50, 12, 3, 1, C.grain))),
      item('cajon', 'Cajón', 'Cajón', shape('M14 12l8-6h30l-8 6z', '#d2955c') + shape('M44 12l8-6v46l-8 6z', C.grain) + box(14, 12, 30, 46, 2, C.wood) + dot(29, 26, 5, C.ink) + line('M18 52h22', C.grain, 2)),
      item('castanets', 'Castañuelas', 'Castanets', oval(22, 34, 14, 17, '#5a3020') + oval(42, 34, 14, 17, '#7a4422') + dot(22, 34, 4, '#7a4422') + dot(42, 34, 4, '#5a3020') + line('M22 17c4-8 16-8 20 0', C.deep, 2.6) + dot(32, 12, 3, C.deep)),
      item('palmas', 'Palmas', 'Hand claps', turn(-20, box(10, 22, 18, 32, 9, C.sand) + box(10, 10, 6, 20, 3, C.sand) + box(16, 8, 6, 20, 3, C.sand) + box(22, 10, 6, 20, 3, C.sand)) + turn(20, box(36, 22, 18, 32, 9, '#f5c8a8') + box(36, 10, 6, 20, 3, '#f5c8a8') + box(42, 8, 6, 20, 3, '#f5c8a8') + box(48, 10, 6, 20, 3, '#f5c8a8')) + line('M32 4v6M24 6l2 5M40 6l-2 5', C.sun, 2.4)),
    ]),
    group('celtic', 'Celta', 'Celtic', badge('#2f8a5f', [0, 120, 240].map((a) => turn(a, line('M32 32c0-8 6-12 12-10s6 10 0 12', W, 4))).join('')), [
      item('bagpipes', 'Gaita', 'Bagpipes', oval(28, 38, 18, 14, '#2f8a5f') + line('M12 34h32M14 42h28M18 28l20 20M38 28L18 48', C.deep, 2) + line('M40 30L54 4M34 28L40 6M46 34l12-16', C.ink, 3) + line('M16 46L8 62', C.ink, 4) + dot(54, 4, 2.4, C.steel) + dot(40, 6, 2.4, C.steel)),
      item('tambourine', 'Pandereta', 'Tambourine', ring(32, 32, 22, C.wood, 7) + dot(32, 32, 18, C.cream) + [0, 72, 144, 216, 288].map((a) => turn(a, oval(32, 10, 5, 3, C.gold))).join('') + line('M26 26c4-2 8-2 12 0', C.coral, 2)),
      item('hurdy-gurdy', 'Zanfona', 'Hurdy-gurdy', oval(30, 36, 22, 16, C.wood) + box(20, 28, 20, 14, 3, '#5a3020') + line('M22 32h16M22 36h16M22 40h16', C.cream, 1) + line('M52 36h8v-8', C.steel, 2.6) + dot(60, 26, 3, C.deep) + box(6, 32, 6, 8, 2, C.grain)),
      item('tabor', 'Tamboril', 'Tabor', oval(28, 22, 18, 6, C.cream) + box(10, 22, 36, 24, 0, C.deep) + oval(28, 46, 18, 6, C.deep) + line('M12 24l8 20 8-20 8 20 8-20', C.sun, 1.6) + line('M44 14l16-10', C.wood, 2.6) + dot(44, 14, 3, C.wood)),
    ]),
    group('electronic', 'Electrónica', 'Electronic', badge('#3a2f6b', line('M6 32h8l4-14 6 28 6-20 6 12 4-6h18', '#8fd3f4', 3.4)), [
      item('drum-machine', 'Caja de ritmos', 'Drum machine', box(6, 12, 52, 40, 5, C.dark) + box(10, 16, 20, 8, 2, '#8fd3f4') + dot(40, 20, 3, C.steel) + dot(50, 20, 3, C.steel) + [0, 1, 2, 3].map((c) => [0, 1].map((r) => box(10 + c * 11, 30 + r * 10, 9, 8, 2, [C.coral, C.sun, C.leaf, C.sky][c])).join('')).join('')),
      item('turntable', 'Tocadiscos de DJ', 'DJ turntable', box(4, 10, 56, 44, 5, C.steel) + dot(28, 32, 18, C.ink) + ring(28, 32, 12, C.dark, 1.4) + dot(28, 32, 5, C.coral) + line('M52 14v20l-10 8', C.shade, 3) + box(48, 44, 8, 6, 1, C.shade)),
      item('theremin', 'Theremín', 'Theremin', box(8, 34, 40, 16, 3, C.wood) + line('M44 34V4', C.steel, 2.6) + line('M8 40c-6 0-6-12 4-12h10', C.steel, 2.6) + dot(16, 42, 2, C.ink) + dot(24, 42, 2, C.ink) + line('M20 50v10M36 50v10', C.shade, 2.6) + line('M52 10c4 2 4 6 0 8M56 8c6 4 6 10 0 14', '#8fd3f4', 1.6)),
      item('modular-synth', 'Sintetizador modular', 'Modular synth', box(4, 8, 56, 48, 4, C.dark) + [0, 1, 2].map((r) => [0, 1, 2, 3].map((c) => ring(14 + c * 12, 18 + r * 14, 3.4, C.steel, 2)).join('')).join('') + line('M14 18c4 14 16 14 24 14M26 18c6 10 18 20 22 28', C.coral, 2) + line('M14 46c6-6 14-6 24 0', C.sun, 2)),
    ]),
    group('keyboards', 'Teclado', 'Keyboards', badge('#3d4a5c', box(8, 18, 48, 30, 3, W) + line('M16 18v30M24 18v30M32 18v30M40 18v30M48 18v30', '#3d4a5c', 1.4) + [14, 22, 36, 44].map((x) => box(x - 0.5, 18, 4, 17, 1, C.ink)).join('')), [
      item('piano', 'Piano', 'Piano', shape('M6 22h40c6 0 12 4 12 10v6H6z', C.ink) + shape('M8 22L42 4l4 4L12 22z', C.dark) + box(6, 38, 52, 6, 1, C.white) + line('M12 38v6M18 38v6M24 38v6M30 38v6M36 38v6M42 38v6M48 38v6', C.ink, 1) + line('M10 44v16M54 44v16', C.ink, 3)),
      item('organ', 'Órgano', 'Pipe organ', [0, 1, 2, 3, 4, 5, 6].map((i) => box(8 + i * 7, 26 - Math.abs(3 - i) * -0 - (3 - Math.abs(3 - i)) * 6, 5, 26 + (3 - Math.abs(3 - i)) * 6, 2.5, C.steel)).join('') + box(4, 50, 56, 10, 2, C.wood) + box(10, 48, 44, 3, 1, C.white)),
      item('accordion', 'Acordeón', 'Accordion', box(4, 12, 14, 42, 3, C.deep) + box(46, 12, 14, 42, 3, C.deep) + shape('M18 14h28v38H18z', C.ink) + line('M22 14v38M26 14v38M30 14v38M34 14v38M38 14v38M42 14v38', C.white, 1.2) + box(6, 16, 10, 34, 2, C.white) + line('M6 22h10M6 28h10M6 34h10M6 40h10', C.ink, 1) + dot(53, 22, 2, C.white) + dot(53, 30, 2, C.white) + dot(53, 38, 2, C.white)),
      item('melodica', 'Melódica', 'Melodica', turn(-20, box(8, 22, 44, 20, 5, C.sky) + box(12, 28, 36, 10, 1, C.white) + line('M18 28v10M24 28v10M30 28v10M36 28v10M42 28v10', C.ink, 1) + line('M52 32c6 0 8-6 6-14', C.steel, 3) + box(56, 12, 6, 6, 2, C.ink))),
    ]),
    group('africa', 'África', 'Africa', badge('#c46a2b', box(28, 28, 8, 28, 3, '#7a4422') + oval(32, 20, 22, 12, '#3f7a4a') + line('M12 56h40', C.sun, 2)), [
      item('djembe', 'Yembé', 'Djembe', oval(32, 10, 18, 5, C.cream) + shape('M14 10h36l-8 22 6 26H16l6-26z', '#a85f2a') + line('M16 14l10 16M48 14L38 30M26 30h12', C.sand, 1.6) + line('M22 40l20 12M42 40L22 52', C.sand, 1.4)),
      item('kalimba', 'Kalimba', 'Kalimba', box(10, 10, 44, 46, 6, C.wood) + dot(32, 42, 6, C.grain) + box(14, 16, 36, 4, 1, C.grain) + [16, 21, 26, 31, 36, 41, 46].map((x, i) => box(x, 18, 3, 16 - Math.abs(3 - i) * 3, 1, C.steel)).join('')),
      item('kora', 'Kora', 'Kora', dot(32, 46, 16, '#d9a35c') + oval(32, 44, 10, 8, '#f1d6a6') + box(30, 2, 4, 44, 1, C.brown) + line('M28 10l2 34M36 10l-2 34M26 18l4 26M38 18l-4 26', C.cream, 0.8) + line('M18 30l-4-6M46 30l4-6', C.brown, 2.4)),
      item('shekere', 'Shekere', 'Shekere', shape('M26 4h12v10c10 6 16 16 16 26 0 12-10 20-22 20S10 52 10 40c0-10 6-20 16-26z', '#e3a866') + [[20, 30], [32, 26], [44, 30], [16, 42], [28, 38], [40, 40], [22, 50], [36, 52], [48, 46]].map(([x, y]) => dot(x, y, 2.4, C.deep)).join('') + line('M20 30l12-4 12 4M16 42l12-4 12 2 8 6M22 50l14 2 12-6', C.cream, 1)),
    ]),
    group('latin', 'Latinoamérica', 'Latin America', badge('#e8693d', [0, 1, 2].map((r) => line(`M6 ${18 + r * 14}l8-6 8 6 8-6 8 6 8-6 8 6 8-6`, [C.sun, W, '#7fd39a'][r], 3)).join('')), [
      item('maracas', 'Maracas', 'Maracas', turn(-20, oval(20, 20, 10, 13, C.coral) + box(18, 30, 4, 24, 2, C.wood) + line('M12 18h16', C.sun, 2)) + turn(20, oval(44, 20, 10, 13, C.leaf) + box(42, 30, 4, 24, 2, C.wood) + line('M36 18h16', C.sun, 2))),
      item('bongos', 'Bongós', 'Bongos', oval(20, 24, 13, 5, C.cream) + shape('M7 24h26l-4 30H11z', C.wood) + oval(46, 28, 11, 4.4, C.cream) + shape('M35 28h22l-3 26H38z', C.grain) + box(30, 36, 8, 6, 1, C.steel) + line('M9 30h22M37 34h18', C.steel, 1.6)),
      item('charango', 'Charango', 'Charango', turn(-35, oval(32, 44, 12, 14, '#c47a3c') + oval(32, 34, 9, 8, '#c47a3c') + dot(32, 38, 3, C.ink) + box(30, 4, 4, 26, 1, C.brown) + box(27, 2, 10, 6, 2, C.brown) + box(27, 50, 10, 2, 1, C.ink))),
      item('pan-pipes', 'Zampoña', 'Pan pipes', [0, 1, 2, 3, 4, 5, 6].map((i) => box(8 + i * 7, 8, 6, 48 - i * 5, 3, i % 2 ? '#e3a866' : '#d2955c')).join('') + box(6, 24, 52, 5, 2, C.deep) + box(6, 32, 52, 3, 1, C.sun)),
    ]),
    group('asia', 'Asia', 'Asia', badge('#b8323a', box(28, 6, 8, 6, 1, C.sun) + oval(32, 32, 14, 18, C.deep) + line('M20 22h24M18 32h28M20 42h24', C.sun, 1.6) + box(26, 48, 12, 5, 1, C.sun) + line('M32 53v6', C.sun, 2)), [
      item('sitar', 'Sitar', 'Sitar', turn(-35, oval(32, 50, 13, 12, '#c47a3c') + box(29, 4, 6, 40, 2, C.brown) + dot(32, 6, 5, '#c47a3c') + line('M31 8v42M33 8v42', C.cream, 0.6) + [12, 18, 24, 30, 36].map((y) => line(`M28 ${y}h8`, C.gold, 1)).join(''))),
      item('gong', 'Gong', 'Gong', line('M8 60V8h48v52', C.deep, 4) + line('M8 10h48', C.ink, 4) + line('M24 10v6M40 10v6', C.shade, 1.4) + dot(32, 34, 18, C.gold) + ring(32, 34, 12, C.sun, 2) + dot(32, 34, 5, C.sun)),
      item('koto', 'Koto', 'Koto', turn(-25, box(2, 24, 60, 16, 6, C.wood) + line('M6 27h52M6 30h52M6 33h52M6 36h52', C.cream, 0.8) + [12, 22, 30, 40, 50].map((x, i) => shape(`M${x} ${26 + (i % 3)}l3 8h-6z`, C.white)).join(''))),
      item('erhu', 'Erhu', 'Erhu', box(30, 2, 4, 52, 1, C.brown) + box(22, 46, 18, 12, 3, C.ink) + oval(31, 52, 6, 4, C.steel) + box(26, 10, 4, 3, 1, C.ink) + box(26, 16, 4, 3, 1, C.ink) + line('M8 34l52 6', C.sand, 2)),
    ]),
  ],
};
