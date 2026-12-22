/* Recycling: each piece of waste to its bin or to where it is taken */
import { C, box, dot, line, oval, place, ring, shape, turn } from '../kit.ts';
import type { Theme } from '../rules.ts';
import { group, item } from './build.ts';

/** A wheeled bin, in its color and with a white drawing on the front */
const bin = (color: string, lid: string, icon: string) =>
  box(10, 20, 44, 36, 5, color) + box(7, 13, 50, 9, 4, lid) + box(24, 8, 16, 6, 3, lid) + dot(18, 58, 4, C.ink) + dot(46, 58, 4, C.ink) + place(19, 25, 0.4, icon);

const W = C.white;
const icons = {
  pack: shape('M24 6h16v8c8 4 10 10 10 16v26a4 4 0 0 1-4 4H18a4 4 0 0 1-4-4V30c0-6 2-12 10-16z', W),
  paper: shape('M14 6h26l12 12v40H14z', W) + shape('M40 6v12h12z', C.shade),
  glass: shape('M27 4h10v16c7 3 9 8 9 13v25a3 3 0 0 1-3 3H21a3 3 0 0 1-3-3V33c0-5 2-10 9-13z', W),
  leaf: shape('M10 54C8 24 30 8 56 8c0 28-16 48-46 46z', W) + line('M12 52L40 24', C.brown, 4),
  bag: shape('M14 24h36l-4 34H18z', W) + line('M24 24c0-14 16-14 16 0', W, 5),
  battery: box(20, 12, 24, 46, 5, W) + box(27, 6, 10, 7, 2, W),
  shirt: shape('M22 8l-16 10 6 12 6-3v31h28V27l6 3 6-12-16-10c-2 6-14 6-16 0z', W),
  cross: shape('M24 6h16v18h18v16H40v18H24V40H6V24h18z', W),
  plug: box(16, 20, 32, 26, 8, W) + box(22, 6, 6, 16, 2, W) + box(36, 6, 6, 16, 2, W) + box(28, 44, 8, 16, 2, W),
  bulb: dot(32, 26, 20, W) + box(23, 42, 18, 16, 3, W),
  sofa: box(14, 10, 36, 26, 6, W) + box(4, 26, 56, 22, 6, W) + box(8, 48, 6, 10, 2, W) + box(50, 48, 6, 10, 2, W),
  drop: shape('M32 4c12 18 20 28 20 38a20 20 0 0 1-40 0c0-10 8-20 20-38z', W),
};

const glassBottle = (color: string) => shape('M28 4h8v14c6 3 8 7 8 12v26a4 4 0 0 1-4 4H24a4 4 0 0 1-4-4V30c0-5 2-9 8-12z', color);

export const recycling: Theme = {
  id: 'recycling',
  name: { es: 'Reciclaje', en: 'Recycling' },
  groups: [
    group('yellow', 'Amarillo', 'Yellow bin', bin('#f5c542', '#d9a520', icons.pack), [
      item('can', 'Lata', 'Can', box(19, 10, 26, 46, 6, C.coral) + box(19, 10, 26, 5, 2.5, C.steel) + box(19, 51, 26, 5, 2.5, C.steel) + shape('M19 30c9-6 17 6 26 0v8c-9 6-17-6-26 0z', C.cream) + box(28, 6, 10, 5, 2.5, C.shade)),
      item('carton', 'Brik', 'Carton', shape('M18 18l6-10h16l6 10z', C.white) + box(18, 18, 28, 40, 2, C.sky) + box(18, 18, 28, 4, 0, C.white) + box(22, 30, 20, 16, 3, C.white) + shape('M26 42c2-6 10-6 12 0z', C.sky) + box(34, 4, 4, 8, 1, C.coral)),
      item('plastic-bottle', 'Botella de plástico', 'Plastic bottle', shape('M26 10h12v4c6 4 8 8 8 14v28a4 4 0 0 1-4 4H22a4 4 0 0 1-4-4V28c0-6 2-10 8-14z', '#bfe6f7') + box(25, 4, 14, 7, 2, C.sea) + box(18, 32, 28, 12, 0, C.sea) + line('M24 50v4', C.white, 2.5)),
      item('plastic-bag', 'Bolsa de plástico', 'Plastic bag', line('M22 24c0-14 8-14 8-2M34 22c0-12 8-12 8 2', C.white, 4) + shape('M12 24h40l-4 34H16z', C.white) + line('M22 34l2 18M40 34l-2 18', '#dde3e5', 2)),
    ]),
    group('blue', 'Azul', 'Blue bin', bin('#3b82d6', '#2a64ad', icons.paper), [
      item('newspaper', 'Periódico', 'Newspaper', box(10, 10, 44, 44, 3, C.cream) + box(15, 15, 34, 7, 1, C.ink) + box(15, 26, 15, 14, 1, C.shade) + line('M34 28h15M34 34h15M34 40h10M15 46h34', C.shade, 2.4)),
      item('cardboard-box', 'Caja de cartón', 'Cardboard box', shape('M8 24l24-10 24 10v28l-24 10-24-10z', C.wood) + shape('M32 34v28l24-10V24z', C.grain) + line('M8 24l24 10 24-10', '#f3c597', 2) + shape('M20 19l24 10v6l-4 2v-6L16 21z', C.sand)),
      item('magazine', 'Revista', 'Magazine', box(14, 6, 36, 52, 3, C.lilac) + box(18, 10, 28, 6, 1, C.white) + dot(32, 34, 10, C.sun) + shape('M18 54c2-10 26-10 28 0z', C.plum) + dot(32, 30, 5, C.orange)),
      item('egg-box', 'Huevera de cartón', 'Egg box', shape('M4 34h56v12a6 6 0 0 1-6 6H10a6 6 0 0 1-6-6z', '#c9b28c') + oval(14, 32, 7, 8, '#dbc7a3') + oval(32, 32, 7, 8, '#dbc7a3') + oval(50, 32, 7, 8, '#dbc7a3') + oval(23, 30, 6, 7, C.cream) + oval(41, 30, 6, 7, C.cream) + shape('M4 34L10 18h44l6 16z', '#b39b74')),
    ]),
    group('green', 'Verde', 'Green bin', bin('#3fa66b', '#2c8452', icons.glass), [
      item('wine-bottle', 'Botella de vino', 'Wine bottle', glassBottle('#2e7d4f') + box(22, 34, 20, 14, 2, C.cream) + box(28, 4, 8, 6, 1, C.deep) + line('M26 40h12', C.deep, 2)),
      item('jam-jar', 'Tarro de mermelada', 'Jam jar', box(14, 10, 36, 10, 3, C.deep) + line('M18 15h28', C.white, 1.6) + box(16, 20, 32, 38, 7, '#f39cb0') + box(16, 32, 32, 24, 7, '#d6496d') + box(21, 28, 22, 12, 2, C.cream) + dot(32, 34, 3, C.deep)),
      item('perfume', 'Frasco de perfume', 'Perfume bottle', box(14, 26, 36, 30, 10, '#d9c6fb') + box(18, 34, 28, 18, 6, C.lilac) + box(27, 18, 10, 9, 2, C.gold) + dot(22, 12, 7, C.plum) + line('M26 14l6 6', C.plum, 2)),
      item('beer-bottle', 'Botellín', 'Small bottle', shape('M29 4h6v14c5 3 7 6 7 11v27a3 3 0 0 1-3 3H25a3 3 0 0 1-3-3V29c0-5 2-8 7-11z', '#8a5a2b') + box(22, 34, 20, 12, 2, C.sun) + box(28, 2, 8, 5, 1, C.steel)),
    ]),
    group('brown', 'Marrón', 'Brown bin', bin('#9a6744', '#7a4f31', icons.leaf), [
      item('banana-peel', 'Piel de plátano', 'Banana peel', shape('M30 14c4 0 6 4 6 10v8c4-6 12-10 18-6-6 2-12 8-14 16v14H24V42c-2-8-8-14-14-16 6-4 14 0 18 6v-8c0-6-2-10 2-10z', C.sun) + box(28, 8, 6, 8, 2, C.brown) + line('M24 56h16', C.gold, 3)),
      item('apple-core', 'Corazón de manzana', 'Apple core', shape('M20 8h24c-6 6-6 10 0 14v20c-6 4-6 8 0 14H20c6-6 6-10 0-14V22c6-4 6-8 0-14z', C.cream) + shape('M20 8h24c-2 2-3 4-3 5H23c0-1-1-3-3-5zM20 56h24c-2-2-3-4-3-5H23c0 1-1 3-3 5z', C.deep) + oval(30, 30, 2, 3.5, C.dark) + oval(34, 36, 2, 3.5, C.dark) + line('M32 8V2', C.brown, 3)),
      item('eggshell', 'Cáscara de huevo', 'Eggshell', shape('M8 40c0-14 8-22 16-22 6 0 10 4 12 10l-4 4 4 4-6 4 4 4H12c-3-2-4-5-4-8z', C.cream) + shape('M58 44c0 8-6 14-16 14-6 0-10-3-12-8l6-2-4-4 6-3-2-4 6-1c10 0 16 4 16 8z', '#f1dfc8')),
      item('fish-bone', 'Raspa de pescado', 'Fish bone', shape('M44 22c8 0 14 6 14 10s-6 10-14 10c-4 0-6-4-6-10s2-10 6-10z', C.steel) + dot(50, 30, 2, C.ink) + line('M8 32h32M14 22l4 20M22 22l4 20M30 22l4 20M14 42l4-20M22 42l4-20M30 42l4-20', C.white, 2.6) + shape('M2 22l10 10-10 10z', C.steel)),
    ]),
    group('grey', 'Gris', 'Grey bin', bin('#7d8a8e', '#5f6b6f', icons.bag), [
      item('nappy', 'Pañal', 'Nappy', shape('M6 20h52c0 18-10 32-26 32S6 38 6 20z', C.white) + box(4, 18, 56, 8, 4, C.sky) + box(2, 22, 12, 8, 3, C.sky) + box(50, 22, 12, 8, 3, C.sky) + dot(26, 36, 2, C.lilac) + dot(38, 36, 2, C.lilac) + dot(32, 42, 2, C.lilac)),
      item('cigarette-butt', 'Colilla', 'Cigarette butt', turn(-20, box(10, 28, 28, 10, 3, C.white) + box(36, 28, 18, 10, 3, C.orange) + box(6, 28, 6, 10, 2, C.shade) + dot(42, 31, 1.2, C.gold) + dot(48, 35, 1.2, C.gold))),
      item('toothbrush', 'Cepillo de dientes', 'Toothbrush', turn(-40, box(28, 18, 8, 44, 4, C.sky) + box(28, 4, 8, 16, 3, C.white) + line('M38 6v12M42 6v12', C.white, 3))),
      item('sponge', 'Estropajo', 'Scouring pad', box(10, 22, 44, 26, 5, C.sun) + box(10, 16, 44, 10, 4, C.forest) + dot(20, 34, 2.4, C.gold) + dot(32, 40, 2.4, C.gold) + dot(44, 33, 2.4, C.gold)),
    ]),
    group('batteries', 'Pilas', 'Batteries', bin('#e9eef0', '#c3d0d2', shape('M24 6h16v8h4v44H20V14h4z', C.ink)), [
      item('battery', 'Pila', 'Battery', box(20, 12, 24, 46, 5, C.ink) + box(20, 12, 24, 16, 5, C.gold) + box(20, 22, 24, 6, 0, C.gold) + box(27, 6, 10, 7, 2, C.steel) + line('M28 40h8M32 36v8', C.white, 2.6)),
      item('button-cell', 'Pila de botón', 'Button cell', oval(32, 40, 24, 9, C.shade) + box(8, 26, 48, 14, 0, C.shade) + oval(32, 26, 24, 9, C.steel) + line('M28 26h8M32 22v8', C.ink, 2.4)),
      item('9v-battery', 'Pila de petaca', '9-volt battery', box(14, 16, 36, 42, 5, C.deep) + box(14, 36, 36, 22, 5, C.ink) + box(14, 36, 36, 4, 0, C.ink) + dot(24, 12, 5, C.steel) + box(36, 7, 10, 10, 2, C.steel) + box(22, 24, 20, 7, 2, C.cream)),
      item('phone-battery', 'Batería de móvil', 'Phone battery', box(14, 8, 36, 50, 4, C.dark) + box(18, 14, 28, 22, 2, C.steel) + box(20, 52, 24, 4, 1, C.gold) + line('M24 22h16M24 28h10', C.dark, 2.4)),
    ]),
    group('clothes', 'Ropa', 'Clothes bank', bin('#f08c9e', '#d96a80', icons.shirt), [
      item('t-shirt', 'Camiseta', 'T-shirt', shape('M22 8l-16 10 6 12 6-3v31h28V27l6 3 6-12-16-10c-2 6-14 6-16 0z', C.coral) + line('M18 40h28', C.cream, 4)),
      item('trainers', 'Zapatillas', 'Trainers', shape('M6 36c0-10 6-18 12-18 4 6 12 8 20 8 8 0 20 4 20 14v4H6z', C.sky) + box(4, 44, 56, 8, 4, C.white) + line('M20 26l6 6M26 24l6 6', C.white, 2.6) + shape('M44 30c6 0 12 4 14 10H40z', C.navy)),
      item('jeans', 'Vaqueros', 'Jeans', shape('M16 6h32l4 52H36L32 26l-4 32H12z', C.navy) + box(16, 6, 32, 8, 2, C.sea) + line('M22 14c2 4 6 6 10 4', C.sun, 1.6) + dot(32, 10, 1.6, C.gold)),
      item('scarf', 'Bufanda', 'Scarf', shape('M14 12h36v12H14z', C.deep) + shape('M36 20h12v34H36z', C.deep) + line('M14 18h36M36 32h12M36 44h12', C.cream, 3) + line('M38 54v6M42 54v6M46 54v6', C.deep, 2)),
    ]),
    group('pharmacy', 'Farmacia', 'Pharmacy', bin('#4fb98a', '#3a9a70', icons.cross), [
      item('blister', 'Blíster', 'Blister pack', turn(-15, box(10, 12, 44, 40, 5, C.steel) + [0, 1, 2].map((r) => [0, 1].map((c) => oval(22 + c * 20, 20 + r * 12, 7, 4, C.white)).join('')).join(''))),
      item('syrup', 'Jarabe', 'Syrup', box(18, 18, 26, 40, 5, '#a2522b') + box(22, 10, 18, 9, 2, C.white) + box(18, 30, 26, 16, 0, C.cream) + line('M24 38h14', C.coral, 3) + shape('M42 44h16l-2 14H44z', C.sky)),
      item('pill-box', 'Caja de pastillas', 'Box of pills', box(10, 18, 44, 30, 3, C.white) + shape('M10 18l8-8h44l-8 8z', '#dfe6e8') + shape('M54 18l8-8v30l-8 8z', C.steel) + box(28, 25, 8, 16, 1, C.forest) + box(24, 29, 16, 8, 1, C.forest)),
      item('ointment', 'Pomada', 'Ointment', turn(-35, shape('M20 12h24l-2 38H22z', C.white) + box(18, 6, 28, 8, 2, C.steel) + box(28, 50, 8, 8, 2, C.coral) + box(22, 22, 20, 10, 1, C.coral))),
    ]),
    group('electronics', 'Aparatos', 'Electronics', bin('#7b6fd0', '#5f53b5', icons.plug), [
      item('mobile', 'Móvil', 'Mobile phone', box(18, 4, 28, 56, 6, C.ink) + box(21, 10, 22, 42, 2, C.sky) + box(28, 55, 8, 2, 1, C.steel) + dot(32, 7, 1.2, C.steel)),
      item('toaster', 'Tostadora', 'Toaster', shape('M20 12c0-4 4-6 12-6s12 2 12 6v8H20z', C.sand) + box(6, 18, 52, 36, 10, C.steel) + box(14, 16, 14, 4, 2, C.ink) + box(36, 16, 14, 4, 2, C.ink) + box(52, 30, 8, 4, 2, C.ink) + box(10, 54, 8, 4, 1, C.shade) + box(46, 54, 8, 4, 1, C.shade)),
      item('iron', 'Plancha', 'Iron', shape('M6 46c4-16 16-22 30-22h18v22z', C.sky) + box(4, 44, 54, 8, 3, C.steel) + line('M22 26c0-10 4-12 12-12h16v12', C.sea, 6) + dot(40, 36, 3, C.deep)),
      item('remote', 'Mando a distancia', 'Remote control', turn(25, box(22, 4, 20, 56, 8, C.dark) + dot(32, 14, 3.5, C.deep) + [0, 1, 2].map((r) => [0, 1, 2].map((c) => dot(26 + c * 6, 28 + r * 7, 2, C.steel)).join('')).join(''))),
    ]),
    group('bulbs', 'Bombillas', 'Light bulbs', bin('#ffd56b', '#e3b33f', icons.bulb), [
      item('bulb', 'Bombilla', 'Light bulb', dot(32, 24, 18, '#fff3b8') + shape('M22 36h20l-2 8H24z', '#fff3b8') + box(23, 44, 18, 12, 3, C.steel) + line('M24 48h16M24 52h16', C.shade, 1.6) + line('M28 34l4-10 4 10', C.gold, 2)),
      item('tube', 'Fluorescente', 'Fluorescent tube', turn(-35, box(4, 27, 56, 10, 5, C.white) + box(2, 27, 6, 10, 2, C.steel) + box(56, 27, 6, 10, 2, C.steel) + line('M0 32h3M61 32h3', C.shade, 1.6))),
      item('energy-saver', 'Bombilla de bajo consumo', 'Energy-saving bulb', line('M20 10c0 4 24 2 24 6s-24 2-24 6 24 2 24 6-24 2-24 6 24 2 24 6', C.white, 5) + box(20, 40, 24, 8, 2, C.white) + box(23, 48, 18, 10, 3, C.steel)),
      item('spotlight', 'Foco halógeno', 'Halogen spot', shape('M10 10h44L40 38H24z', C.steel) + oval(32, 10, 22, 5, '#fff3b8') + box(26, 38, 12, 6, 1, C.shade) + line('M28 44v12M36 44v12', C.steel, 2.6)),
    ]),
    group('bulky', 'Muebles', 'Bulky waste', bin('#c49a6c', '#a27b50', icons.sofa), [
      item('mattress', 'Colchón', 'Mattress', shape('M4 34l14-12h42L46 34z', '#e3edf0') + box(4, 34, 42, 14, 3, C.white) + shape('M46 34l14-12v14L46 48z', C.steel) + dot(14, 41, 1.6, C.sky) + dot(24, 41, 1.6, C.sky) + dot(34, 41, 1.6, C.sky)),
      item('sofa', 'Sofá', 'Sofa', box(10, 14, 44, 24, 6, C.coral) + box(4, 28, 56, 18, 6, C.deep) + box(12, 32, 40, 10, 3, C.coral) + box(8, 46, 4, 8, 1, C.dark) + box(52, 46, 4, 8, 1, C.dark)),
      item('chair', 'Silla', 'Chair', box(16, 6, 6, 54, 2, C.wood) + box(16, 32, 32, 6, 2, C.grain) + box(42, 36, 6, 24, 2, C.wood) + box(16, 10, 6, 18, 2, C.grain) + line('M22 14h0', C.wood, 1)),
      item('wardrobe', 'Armario', 'Wardrobe', box(12, 4, 40, 52, 3, C.wood) + line('M32 6v48', C.grain, 2) + box(27, 26, 3, 8, 1, C.ink) + box(34, 26, 3, 8, 1, C.ink) + box(14, 56, 4, 4, 1, C.grain) + box(46, 56, 4, 4, 1, C.grain)),
    ]),
    group('drop-off', 'Punto limpio', 'Recycling centre', bin('#2fa3a1', '#23807e', icons.drop), [
      item('paint-tin', 'Bote de pintura', 'Paint tin', box(12, 18, 40, 38, 4, C.steel) + oval(32, 18, 20, 5, C.shade) + shape('M12 18h40v12c-4 0-4 6-8 6s-4-6-8-6-4 10-8 10-4-10-8-10-4 4-8 4z', C.sea) + line('M12 18c0-14 40-14 40 0', C.shade, 2.4)),
      item('ink-cartridge', 'Cartucho de tinta', 'Ink cartridge', box(12, 10, 40, 44, 4, C.dark) + box(16, 16, 9, 30, 2, '#30c6d6') + box(27, 16, 9, 30, 2, '#e04bb0') + box(38, 16, 9, 30, 2, C.sun) + box(20, 54, 24, 4, 1, C.gold)),
      item('x-ray', 'Radiografía', 'X-ray', box(8, 6, 48, 52, 3, '#24323a') + line('M32 12v40', '#c9d8dc', 3) + line('M30 20c-8 0-14 2-16 6M34 20c8 0 14 2 16 6M30 28c-8 0-14 2-16 6M34 28c8 0 14 2 16 6M30 36c-8 0-12 2-14 6M34 36c8 0 12 2 14 6', '#c9d8dc', 2.4)),
      item('used-oil', 'Aceite usado', 'Used cooking oil', shape('M14 22c0-6 4-8 10-8h16c6 0 10 2 10 8v32a4 4 0 0 1-4 4H18a4 4 0 0 1-4-4z', '#f0c44c') + box(24, 6, 12, 9, 2, C.forest) + ring(44, 26, 6, '#c99a24', 3) + box(18, 34, 28, 14, 2, C.white) + shape('M32 37c3 4 4 6 0 8-4-2-3-4 0-8z', C.gold)),
    ]),
  ],
};
