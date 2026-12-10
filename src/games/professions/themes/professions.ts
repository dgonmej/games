/* Profesiones: cada herramienta a quien la usa. Las cuatro primeras son las del juego de 2018 */
import { C, box, bust, dot, label, line, oval, ring, shape, turn } from '../kit.ts';
import type { Theme } from '../rules.ts';
import { group, item } from './build.ts';

const nail = box(22, 8, 20, 6, 3, C.steel) + shape('M29 14h6v34l-3 8-3-8z', C.shade) + shape('M29 14h3v42l-3-8z', C.steel);

const keys = [0, 1, 2].map((row) => [0, 1, 2, 3, 4].map((i) => (row === 2 && i > 0 && i < 4 ? (i === 1 ? box(21, 37, 22, 6, 2, C.light) : '') : box(11 + i * 9 - (i === 4 ? 1 : 0), 21 + row * 8, 7, 6, 2, row === 0 && i === 0 ? C.coral : C.cream))).join('')).join('');

const shortHair = (color: string) => shape('M19 27c-1-13 27-13 26 0-4-5-8-7-13-7s-9 2-13 7z', color);

export const professions: Theme = {
  id: 'professions',
  name: { es: 'Profesiones', en: 'Trades' },
  groups: [
    group(
      'carpenter', 'Carpintería', 'Carpentry',
      bust('#f2b994', '#dc9d76', C.cream, '', shape('M20 64V50l6-2v7h12v-7l6 2v14z', C.deep) + shape('M16 25C16 5 48 5 48 25z', C.sun) + box(12, 22, 40, 5, 2.5, C.gold) + line('M44 31l8-11', C.wood, 3.4) + dot(52, 19.4, 1.8, C.ink)),
      [
        item('nails', 'Clavos', 'Nails', turn(-38, nail) + turn(38, nail)),
        item('wood', 'Madera', 'Wood', box(6, 36, 52, 12, 3, C.wood) + line('M14 42h16M38 42h12', C.grain, 2) + turn(-14, box(6, 20, 52, 12, 3, '#edb98a') + line('M12 26h10M30 26h18', C.grain, 2) + dot(52, 26, 2, C.grain))),
        item('hammer', 'Martillo', 'Hammer', turn(38, box(28, 22, 8, 38, 4, C.wood) + box(28, 44, 8, 16, 4, C.coral) + shape('M16 10h24c6 0 10 3 12 8l-8-1-4 7H16a3 3 0 0 1-3-3v-8a3 3 0 0 1 3-3z', C.steel) + box(13, 10, 7, 14, 3, C.shade))),
        item('tape', 'Metro', 'Tape', box(8, 10, 38, 38, 12, C.coral) + dot(27, 29, 11, C.cream) + dot(27, 29, 4, C.deep) + box(30, 40, 28, 10, 2, '#ffd9a0') + line('M36 44v-3M42 45v-4M48 44v-3', C.ink, 2) + box(55, 38, 4, 15, 2, C.shade)),
      ],
    ),
    group(
      'cook', 'Cocina', 'Cooking',
      bust('#8d5a3c', '#74472d', C.cream, '', shape('M22 18C12 18 12 5 22 6c2-7 18-7 20 0 10-1 10 12 0 12z', C.cream) + box(20, 15, 24, 8, 2, '#efe1d8') + shape('M24 47l8 5 8-5 1 6-9 3-9-3z', C.coral) + dot(28, 60, 1.6, C.shade) + dot(36, 60, 1.6, C.shade)),
      [
        item('pot', 'Caldero', 'Pot', line('M12 32H6M52 32h6', C.shade, 6) + shape('M10 26h44v20a10 10 0 0 1-10 10H20a10 10 0 0 1-10-10z', C.coral) + shape('M10 26h44v7H10z', C.deep) + box(7, 20, 50, 7, 3.5, C.steel) + box(27, 12, 10, 8, 4, C.shade) + line('M19 41v5', C.light, 4)),
        item('cutlery', 'Cubiertos', 'Cutlery', turn(-12, box(18, 28, 6, 30, 3, C.steel) + line('M14 8v12a7 7 0 0 0 14 0V8M21 8v22', C.steel, 4)) + turn(12, shape('M39 6c8 3 10 14 9 28h-9z', C.steel) + box(39, 32, 7, 26, 3, C.coral))),
        item('hat', 'Gorro', 'Hat', shape('M17 34C6 33 5 17 17 16c2-11 26-13 30-1 13 0 13 18 1 19z', C.cream) + shape('M17 32h30v20a4 4 0 0 1-4 4H21a4 4 0 0 1-4-4z', C.cream) + box(17, 44, 30, 8, 0, C.coral) + line('M26 26v10M38 26v10', '#dccfc7', 3)),
        item('pan', 'Sartén', 'Pan', turn(45, box(28, 38, 8, 26, 4, C.coral) + dot(32, 22, 20, C.shade) + dot(32, 22, 16, C.ink)) + shape('M33 15c8-3 17 2 15 9-1 4 4 8-2 11-7 3-9-2-14-2-8 0-9-14 1-18z', C.cream) + dot(39, 24, 5, '#ffb454')),
      ],
    ),
    group(
      'fisherman', 'Pesca', 'Fishing',
      bust('#e8a988', '#cf8e6c', C.sun, '', shape('M19 33c0 20 26 20 26 0-3 4-6 3-8 2h-10c-2 1-5 2-8-2z', C.cream) + line('M28.5 40c2 1.8 5 1.8 7 0', C.ink, 2) + shape('M20 20c0-15 24-15 24 0z', C.coral) + shape('M13 25c3-8 35-8 38 0-10-3-28-3-38 0z', C.deep)),
      [
        item('hook', 'Anzuelo', 'Hook', line('M40 16v24a13 13 0 0 1-26 0v-7', C.steel, 6) + shape('M14 23l9 13H11z', C.steel) + ring(40, 11, 5, C.shade, 4) + line('M44 8c6-5 12 2 9 7', C.coral, 2.5)),
        item('rod', 'Caña', 'Rod', line('M8 56L50 10', C.wood, 5) + line('M8 56l13-14', C.deep, 8) + line('M50 10c4 10 5 18 4 32', C.cream, 1.8) + dot(27, 41, 7, C.steel) + dot(27, 41, 2.5, C.ink) + shape('M48 44a6 6 0 0 1 12 0z', C.coral) + shape('M48 44a6 6 0 0 0 12 0z', C.cream)),
        item('reel', 'Carrete', 'Reel', line('M32 24V10M22 9h20', C.shade, 6) + dot(30, 36, 20, C.steel) + dot(30, 36, 14, C.coral) + line('M19 32h22M18 37h24M20 42h20', C.deep, 2) + dot(30, 36, 5, C.cream) + line('M48 38l8 8', C.shade, 5) + dot(56, 48, 5, C.ink) + ring(56, 48, 5, C.steel, 2)),
        item('bait', 'Cebo', 'Bait', line('M40 16c-16-5-27 5-25 18 1 11 12 17 22 13', C.orange, 15) + line('M30 9l3 12M15 18l11 7M8 34l14-2M16 49l9-10M33 55l0-13', C.deep, 2.4) + shape('M39 47l14-9-2 9 7 5-9 2-3 7z', C.coral) + dot(42, 13, 2.4, C.ink) + line('M47 12c5-5 9-4 11-1M47 17c5-1 8 1 9 4', C.orange, 2.4)),
      ],
    ),
    group(
      'programmer', 'Programación', 'Programming',
      bust('#c98a62', '#ad714b', C.coral, shape('M15 46V28C15 6 49 6 49 28v18z', '#3d2a2c'), shape('M18 30c0-9 3-14 9-15 3 5 11 8 19 7 0-10-5-14-14-14S15 14 18 30z', '#3d2a2c') + `<g fill="none" stroke="${C.cream}" stroke-width="2.2"><circle cx="26.5" cy="31.5" r="4.6"/><circle cx="37.5" cy="31.5" r="4.6"/><path d="M31 31h2"/></g>` + line('M28 57l-4 3 4 3M36 57l4 3-4 3', C.cream, 2)),
      [
        item('search', 'Buscador', 'Search', box(5, 18, 54, 20, 10, C.cream) + line('M14 28h16', C.shade, 4) + line('M34 24v8', C.coral, 3) + `<circle cx="44" cy="38" r="9" fill="${C.light}" stroke="${C.coral}" stroke-width="5"/>` + line('M51 45l8 8', C.coral, 6)),
        item('laptop', 'Portátil', 'Laptop', box(11, 12, 42, 30, 4, C.steel) + box(15, 16, 34, 22, 2, C.ink) + line('M24 22l-5 5 5 5M40 22l5 5-5 5', C.coral, 3) + line('M34 21l-4 12', C.cream, 3) + shape('M5 44h54l-3 6a4 4 0 0 1-3 2H11a4 4 0 0 1-3-2z', C.shade) + box(26, 44, 12, 3, 1.5, C.ink)),
        item('mouse', 'Ratón', 'Mouse', line('M32 20C32 8 44 14 46 5', C.shade, 3) + box(17, 18, 30, 42, 15, C.cream) + shape('M17 36V33a15 15 0 0 1 14-15v18z', C.light) + line('M17 36h30M32 18v18', C.shade, 2) + box(29, 23, 6, 10, 3, C.coral)),
        item('keyboard', 'Teclado', 'Keyboard', box(6, 15, 52, 34, 6, C.shade) + box(6, 15, 52, 31, 6, C.steel) + keys),
      ],
    ),
    group(
      'doctor', 'Medicina', 'Medicine',
      bust('#f0c2a0', '#d9a582', C.white, shortHair('#5a3b2e'), shape('M24 47l8 9 8-9 2 17H22z', C.sky) + line('M23 48v5a9 9 0 0 0 18 0v-5', C.shade, 2.4) + dot(32, 62, 2.6, C.steel)),
      [
        item('stethoscope', 'Fonendo', 'Stethoscope', line('M20 8v14a12 12 0 0 0 24 0V8', C.steel, 4) + line('M32 34v8a9 9 0 0 0 18 0v-4', C.shade, 4) + dot(50, 34, 7, C.coral) + dot(50, 34, 3, C.cream) + dot(20, 8, 3, C.shade) + dot(44, 8, 3, C.shade)),
        item('syringe', 'Jeringa', 'Syringe', turn(45, box(24, 18, 16, 28, 3, '#e9f7fb') + box(26, 32, 12, 12, 2, C.sky) + box(20, 16, 24, 4, 2, C.steel) + box(30, 6, 4, 10, 2, C.shade) + box(23, 3, 18, 4, 2, C.shade) + line('M32 46v14', C.steel, 2))),
        item('thermometer', 'Termómetro', 'Thermometer', turn(-35, box(27, 6, 10, 40, 5, C.cream) + dot(32, 50, 8, C.cream) + dot(32, 50, 5, C.deep) + box(30, 24, 4, 26, 2, C.deep) + line('M38 14h3M38 20h3M38 26h3M38 32h3', C.shade, 1.5))),
        item('plaster', 'Tirita', 'Plaster', turn(-30, box(6, 23, 52, 18, 9, C.sand) + box(23, 23, 18, 18, 3, '#fbeed6') + dot(28, 29, 1.3, C.wood) + dot(36, 29, 1.3, C.wood) + dot(28, 35, 1.3, C.wood) + dot(36, 35, 1.3, C.wood))),
      ],
    ),
    group(
      'firefighter', 'Bomberos', 'Firefighting',
      bust('#d99c74', '#bf8460', C.sun, '', shape('M15 27c0-16 34-16 34 0z', C.deep) + box(11, 24, 42, 5, 2.5, C.deep) + shape('M28 10h8l-1 10h-6z', C.sun) + box(8, 56, 48, 3, 0, '#dfe6e8')),
      [
        item('extinguisher', 'Extintor', 'Extinguisher', box(20, 18, 22, 40, 8, C.deep) + box(25, 10, 12, 10, 2, C.shade) + line('M31 12H18', C.ink, 3) + line('M37 14c10 0 14 8 14 18', C.ink, 3) + box(24, 30, 14, 12, 2, C.cream) + line('M27 36h8', C.deep, 2)),
        item('hose', 'Manguera', 'Hose', ring(28, 34, 18, C.sun, 6) + ring(28, 34, 9, C.sun, 6) + line('M46 34h8', C.sun, 6) + box(52, 29, 10, 10, 2, C.steel)),
        item('axe', 'Hacha', 'Axe', turn(30, box(29, 14, 6, 46, 3, C.wood) + shape('M34 8l14 2c4 6 4 14 0 20l-14 2z', C.steel) + shape('M29 10h-6v14h6z', C.deep))),
        item('ladder', 'Escalera', 'Ladder', line('M22 6L14 60M42 6l8 54', C.deep, 5) + line('M20 16h24M18 28h28M17 40h31M15 52h34', C.steel, 4)),
      ],
    ),
    group(
      'painter', 'Pintura', 'Painting',
      bust('#f5c8a8', '#dfac8a', C.navy, '', shortHair('#2d2326') + shape('M16 21c0-9 30-11 33-3 1 4-6 6-17 6s-16-1-16-3z', C.plum) + dot(32, 11, 2.4, C.plum) + line('M12 56h40M10 61h44', C.cream, 2)),
      [
        item('palette', 'Paleta', 'Palette', shape('M32 8C14 8 6 20 6 32s8 24 22 24c6 0 6-6 3-9-3-4 0-8 5-8h8c8 0 14-5 14-13C58 15 46 8 32 8z', C.sand) + dot(20, 24, 4.5, C.deep) + dot(32, 17, 4.5, C.sun) + dot(45, 22, 4.5, C.sky) + dot(16, 37, 4.5, C.leaf) + dot(42, 36, 4, C.ink)),
        item('brush', 'Pincel', 'Brush', turn(40, box(29, 4, 6, 34, 3, C.wood) + box(28, 36, 8, 8, 1, C.steel) + shape('M28 44h8c0 8-2 14-4 16-2-2-4-8-4-16z', C.coral))),
        item('easel', 'Caballete', 'Easel', line('M32 8L16 60M32 8l16 52M32 40v20', C.wood, 4) + box(13, 14, 38, 28, 2, C.cream) + box(17, 18, 30, 20, 1, C.sky) + shape('M17 38l10-11 8 7 12-10v14z', C.leaf) + dot(40, 24, 3, C.sun)),
        item('tube', 'Tubo de pintura', 'Paint tube', turn(-30, shape('M20 14h24l-2 34H22z', C.steel) + box(18, 8, 28, 8, 2, C.shade) + box(28, 48, 8, 8, 2, C.ink) + box(23, 22, 18, 14, 2, C.plum))),
      ],
    ),
    group(
      'gardener', 'Jardinería', 'Gardening',
      bust('#b97a52', '#a0663f', C.forest, shortHair('#3b2a22'), oval(32, 22, 22, 5, C.sun) + shape('M21 22c0-13 22-13 22 0z', C.gold) + box(21, 18, 22, 3, 0, C.coral)),
      [
        item('watering-can', 'Regadera', 'Watering can', shape('M14 26h26v24a6 6 0 0 1-6 6H20a6 6 0 0 1-6-6z', C.leaf) + line('M40 34l13-12', C.forest, 5) + shape('M49 15l11 4-5 8z', C.forest) + line('M18 26c0-12 18-12 18 0', C.forest, 4)),
        item('flowerpot', 'Maceta', 'Flowerpot', shape('M18 38h28l-4 20H22z', C.orange) + box(15, 33, 34, 7, 3, C.coral) + line('M32 33V16', C.forest, 3) + oval(24, 24, 7, 3.5, C.leaf) + oval(40, 20, 7, 3.5, C.leaf) + dot(32, 12, 6, C.lilac) + dot(32, 12, 2.5, C.sun)),
        item('shovel', 'Pala', 'Shovel', turn(-35, box(29, 6, 6, 32, 3, C.wood) + box(24, 4, 16, 6, 3, C.wood) + shape('M22 36h20v12c0 8-6 12-10 14-4-2-10-6-10-14z', C.steel))),
        item('wheelbarrow', 'Carretilla', 'Wheelbarrow', line('M40 44l16 10M46 24l12-6', C.wood, 4) + line('M18 44l-4 14', C.wood, 4) + shape('M6 22h42l-8 22H16z', C.coral) + dot(30, 50, 8, C.ink) + dot(30, 50, 3.5, C.steel)),
      ],
    ),
    group(
      'hairdresser', 'Peluquería', 'Hairdressing',
      bust('#f3c6a3', '#dcaa86', C.ink, shape('M14 48C8 22 18 8 32 8s24 14 18 40z', '#b0413e'), shape('M18 26c2-10 8-14 14-14s12 4 14 14c-6-6-22-6-28 0z', '#b0413e') + line('M27 55l10 6M37 55l-10 6', C.steel, 2) + ring(25, 54, 2.5, C.steel, 1.6) + ring(39, 54, 2.5, C.steel, 1.6)),
      [
        item('scissors', 'Tijeras', 'Scissors', line('M24 40L46 8M36 42L20 10', C.steel, 4) + ring(20, 48, 7, C.coral, 4) + ring(40, 50, 7, C.coral, 4) + dot(30, 30, 2.5, C.shade)),
        item('comb', 'Peine', 'Comb', turn(-20, box(8, 20, 48, 9, 3, C.plum) + line('M12 29v14M16 29v14M20 29v14M24 29v14M28 29v14M32 29v14M36 29v14M40 29v14M44 29v14M48 29v14M52 29v14', C.plum, 2.2))),
        item('hairdryer', 'Secador', 'Hairdryer', box(26, 30, 10, 26, 4, C.plum) + box(10, 12, 36, 22, 11, C.lilac) + box(42, 16, 12, 14, 3, C.plum) + dot(20, 23, 5, C.plum) + line('M58 17l4-2M58 23h5M58 29l4 2', C.steel, 2)),
        item('spray', 'Laca', 'Hairspray', box(20, 20, 24, 38, 6, C.sky) + box(20, 32, 24, 12, 0, C.navy) + box(24, 12, 16, 10, 3, C.steel) + box(28, 6, 8, 7, 2, C.shade) + dot(44, 8, 1.6, C.steel) + dot(50, 5, 1.6, C.steel) + dot(50, 11, 1.6, C.steel) + dot(56, 8, 1.6, C.steel)),
      ],
    ),
    group(
      'teacher', 'Enseñanza', 'Teaching',
      bust('#e8b48f', '#cf9a75', C.sky, '', shape('M18 30c-2-14 6-20 14-20s16 6 14 20c-3-6-7-10-14-10s-11 4-14 10z', '#6b4a3a') + dot(32, 9, 6, '#6b4a3a') + `<g fill="none" stroke="${C.ink}" stroke-width="1.8"><rect x="22" y="28" width="9" height="7" rx="2"/><rect x="33" y="28" width="9" height="7" rx="2"/><path d="M31 31h2"/></g>`),
      [
        item('blackboard', 'Pizarra', 'Blackboard', line('M20 44l-4 14M44 44l4 14', C.wood, 3) + box(6, 10, 52, 36, 3, C.wood) + box(10, 14, 44, 28, 2, '#2f5d4f') + line('M16 22h10M16 30h16', C.cream, 2) + line('M36 32l4-10 4 10 4-10', C.cream, 2)),
        item('chalk', 'Tiza', 'Chalk', turn(-25, box(14, 26, 34, 11, 3, C.cream) + box(14, 26, 9, 11, 3, '#e2d6ce')) + dot(48, 46, 2, C.cream) + dot(54, 50, 1.4, C.cream) + dot(44, 52, 1.4, C.cream)),
        item('book', 'Libro', 'Book', shape('M8 14c8-2 16-1 24 4v38c-8-5-16-6-24-4z', C.coral) + shape('M56 14c-8-2-16-1-24 4v38c8-5 16-6 24-4z', C.deep) + line('M14 24h12M14 30h12M14 36h9M38 24h12M38 30h12M38 36h9', C.light, 2)),
        item('ruler', 'Regla', 'Ruler', turn(-30, box(4, 25, 56, 14, 2, C.sun) + line('M10 25v6M16 25v4M22 25v6M28 25v4M34 25v6M40 25v4M46 25v6M52 25v4', C.ink, 1.5))),
      ],
    ),
    group(
      'mechanic', 'Mecánica', 'Mechanics',
      bust('#c48660', '#a86d4a', C.navy, '', shape('M19 25c0-13 26-13 26 0z', C.navy) + box(32, 21, 20, 5, 2.5, C.navy) + box(26, 50, 12, 6, 2, C.sky) + dot(41, 37, 2, '#7a6a6a')),
      [
        item('wrench', 'Llave inglesa', 'Spanner', turn(45, box(28, 22, 8, 38, 4, C.steel) + shape('M21 6h8v9h6V6h8v11a11 11 0 0 1-22 0z', C.steel) + box(29, 46, 6, 10, 3, C.coral))),
        item('screwdriver', 'Destornillador', 'Screwdriver', turn(-40, box(26, 4, 12, 24, 6, C.deep) + line('M29 10v12M35 10v12', C.coral, 2) + box(30, 28, 4, 24, 1, C.steel) + shape('M30 52h4l-1 7h-2z', C.shade))),
        item('tyre', 'Rueda', 'Tyre', dot(32, 32, 27, C.ink) + ring(32, 32, 21, C.dark, 3) + dot(32, 32, 13, C.steel) + dot(32, 32, 5, C.shade) + dot(32, 23, 1.8, C.shade) + dot(41, 32, 1.8, C.shade) + dot(32, 41, 1.8, C.shade) + dot(23, 32, 1.8, C.shade)),
        item('oil', 'Aceite', 'Oil', shape('M14 26h28v28a4 4 0 0 1-4 4H18a4 4 0 0 1-4-4z', C.sun) + shape('M20 26l4-8h12l4 8z', C.gold) + line('M42 30l14-10', C.gold, 4) + shape('M28 34c5 6 6 10 0 14-6-4-5-8 0-14z', C.ink)),
      ],
    ),
    group(
      'photographer', 'Fotografía', 'Photography',
      bust('#7b4f35', '#683f28', C.sun, shortHair('#1f1718'), line('M20 48l12 8 12-8', C.ink, 2) + box(25, 52, 14, 10, 2, C.dark) + dot(32, 57, 3, C.shade)),
      [
        item('camera', 'Cámara', 'Camera', box(6, 18, 52, 34, 6, C.dark) + box(20, 12, 16, 8, 2, C.dark) + dot(32, 36, 12, C.shade) + dot(32, 36, 8, C.ink) + dot(29, 33, 2.5, C.sky) + box(44, 22, 8, 5, 2, C.sun)),
        item('tripod', 'Trípode', 'Tripod', line('M32 26L14 60M32 26l18 34M32 26v34', C.shade, 3) + box(20, 10, 24, 16, 3, C.dark) + dot(32, 18, 5, C.ink)),
        item('lens', 'Objetivo', 'Lens', dot(32, 32, 25, C.dark) + dot(32, 32, 20, C.ink) + ring(32, 32, 15, C.shade, 2) + dot(32, 32, 10, C.navy) + dot(28, 28, 3, C.sky)),
        item('film', 'Carrete de fotos', 'Film roll', box(6, 18, 28, 32, 4, C.sun) + box(10, 13, 20, 6, 2, C.shade) + label(20, 38, '36', C.ink, 11) + box(34, 22, 26, 22, 1, C.dark) + box(37, 25, 3, 3, 0.5, C.cream) + box(44, 25, 3, 3, 0.5, C.cream) + box(51, 25, 3, 3, 0.5, C.cream) + box(37, 38, 3, 3, 0.5, C.cream) + box(44, 38, 3, 3, 0.5, C.cream) + box(51, 38, 3, 3, 0.5, C.cream)),
      ],
    ),
  ],
};
