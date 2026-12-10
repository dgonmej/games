/* Comida: cada alimento a su grupo, como en los pasillos del mercado */
import { C, box, dot, label, line, oval, ring, shape, turn } from '../kit.ts';
import type { Theme } from '../rules.ts';
import { group, item } from './build.ts';

const badge = (color: string, content: string) => box(4, 4, 56, 56, 14, color) + content;
const W = C.white;
/** Un cuenco con algo dentro: para lo que viene a granel */
const bowl = (inside: string) => inside + shape('M6 34h52c0 14-12 24-26 24S6 48 6 34z', C.sky) + box(4, 32, 56, 5, 2.5, '#bfe6f7');
const pile = (color: string, edge: string, r: number, rx = r) =>
  [[16, 30], [24, 28], [32, 27], [40, 28], [48, 30], [20, 24], [28, 22], [36, 22], [44, 24], [24, 18], [32, 17], [40, 18]].map(([x, y]) => oval(x, y, rx, r, color) + oval(x - rx / 3, y - r / 3, rx / 3, r / 3, edge)).join('');

export const food: Theme = {
  id: 'food',
  name: { es: 'Comida', en: 'Food' },
  groups: [
    group('fruit', 'Frutas', 'Fruit', badge('#e8693d', shape('M10 30h44l-6 24H16z', W) + line('M16 30c0-18 32-18 32 0', W, 3) + line('M14 38h36M16 46h32', '#e8693d', 1.6)), [
      item('apple', 'Manzana', 'Apple', shape('M32 18c-10-6-24 0-24 16 0 14 10 26 18 26 3 0 4-2 6-2s3 2 6 2c8 0 18-12 18-26 0-16-14-22-24-16z', C.deep) + line('M32 18c0-6 2-10 4-12', C.brown, 3) + oval(42, 10, 8, 4, C.leaf) + oval(20, 28, 3, 6, '#ff8fa3')),
      item('banana', 'Plátano', 'Banana', shape('M10 20c4 22 20 34 44 30 2-2 2-4 0-4-20 2-32-10-38-28z', C.sun) + shape('M16 18c6 18 18 26 38 28-18 6-36-6-40-26z', C.gold) + box(12, 14, 5, 8, 2, C.brown) + dot(54, 48, 2, C.brown)),
      item('strawberry', 'Fresa', 'Strawberry', shape('M12 22c6-4 34-4 40 0 2 16-8 34-20 38-12-4-22-22-20-38z', C.deep) + shape('M18 20l6-10 4 8 4-12 4 12 4-8 6 10c-8 4-20 4-28 0z', C.forest) + [[22, 30], [32, 28], [42, 30], [26, 40], [38, 40], [32, 50]].map(([x, y]) => oval(x, y, 1.2, 2, C.sun)).join('')),
      item('watermelon', 'Sandía', 'Watermelon', shape('M4 24h56a28 28 0 0 1-56 0z', C.forest) + shape('M8 24h48a24 24 0 0 1-48 0z', C.white) + shape('M11 24h42a21 21 0 0 1-42 0z', '#f25c78') + [[20, 30], [28, 36], [36, 36], [44, 30], [32, 28], [24, 40], [40, 40]].map(([x, y]) => oval(x, y, 1.4, 2.4, C.ink)).join('')),
    ]),
    group('vegetables', 'Verduras', 'Vegetables', badge('#3fa66b', box(8, 30, 48, 24, 3, W) + line('M8 40h48', '#3fa66b', 2) + dot(20, 26, 8, '#c9f0d4') + dot(34, 22, 9, '#c9f0d4') + dot(46, 26, 7, '#c9f0d4')), [
      item('carrot', 'Zanahoria', 'Carrot', turn(30, shape('M24 16h16c0 16-4 32-8 44-4-12-8-28-8-44z', C.orange) + line('M26 26h5M33 34h5M27 42h4', '#e0703f', 2) + line('M32 16L26 2M32 16V0M32 16l6-14', C.forest, 3.4))),
      item('broccoli', 'Brócoli', 'Broccoli', shape('M26 34h12l2 24H24z', C.leaf) + dot(20, 26, 10, C.forest) + dot(32, 18, 12, C.forest) + dot(44, 26, 10, C.forest) + dot(30, 30, 8, C.forest) + dot(26, 16, 3, '#2c8452') + dot(40, 22, 3, '#2c8452') + dot(18, 28, 3, '#2c8452')),
      item('lettuce', 'Lechuga', 'Lettuce', dot(32, 36, 24, C.leaf) + shape('M32 12c-10 4-14 14-12 24 4-8 8-12 12-14 4 2 8 6 12 14 2-10-2-20-12-24z', '#a7e3b5') + line('M32 22v34M20 40l12 6M44 40l-12 6', C.forest, 2) + shape('M8 40c0-6 6-6 8-2 2-6 8-4 8 0', C.forest)),
      item('aubergine', 'Berenjena', 'Aubergine', turn(-35, shape('M24 18h16c6 14 10 22 10 30 0 10-8 14-18 14s-18-4-18-14c0-8 4-16 10-30z', C.plum) + shape('M22 18c4-4 16-4 20 0l-4 6h-12z', C.forest) + box(30, 6, 4, 10, 2, C.forest) + oval(26, 40, 3, 8, C.lilac))),
    ]),
    group('dairy', 'Lácteos', 'Dairy', badge('#5f8fc9', box(10, 10, 44, 44, 10, W) + oval(22, 22, 6, 4, C.ink) + oval(42, 36, 7, 5, C.ink) + oval(24, 44, 4, 3, C.ink)), [
      item('milk', 'Leche', 'Milk', shape('M20 16l4-10h16l4 10z', C.sky) + box(20, 16, 24, 42, 2, C.white) + box(20, 16, 24, 10, 0, C.sky) + oval(32, 40, 7, 8, C.sky) + box(36, 2, 4, 6, 1, C.sea)),
      item('cheese', 'Queso', 'Cheese', shape('M6 30l40-18 12 18z', '#ffd56b') + box(6, 30, 52, 22, 2, C.sun) + dot(18, 40, 4, C.gold) + dot(36, 44, 3, C.gold) + dot(48, 36, 2.4, C.gold) + dot(28, 34, 2, C.gold)),
      item('yoghurt', 'Yogur', 'Yoghurt', shape('M14 18h36l-4 38H18z', C.white) + box(12, 12, 40, 8, 3, C.coral) + box(16, 30, 32, 14, 0, C.light) + dot(26, 37, 3.4, C.deep) + dot(36, 36, 2.6, C.deep)),
      item('butter', 'Mantequilla', 'Butter', shape('M6 40l10-14h40l-10 14z', '#ffe9a6') + box(6, 40, 40, 14, 2, C.sun) + shape('M46 40l10-14v14l-10 14z', C.gold) + box(10, 44, 18, 6, 1, C.white)),
    ]),
    group('meat', 'Carne', 'Meat', badge(C.deep, turn(-30, box(10, 26, 30, 18, 3, C.steel) + box(40, 31, 16, 8, 3, C.wood) + dot(16, 32, 2.4, C.deep))), [
      item('steak', 'Filete', 'Steak', shape('M10 30c0-12 14-18 28-16 14 2 20 10 18 22-2 12-14 16-26 14S10 42 10 30z', C.deep) + shape('M14 30c2-8 12-12 22-10 10 2 16 8 14 16', 'none') + line('M16 30c2-8 12-12 22-10 10 2 16 8 14 16', C.light, 3) + dot(26, 32, 4, C.light) + line('M22 38c8 2 16 0 22-4', '#f39cb0', 2)),
      item('drumstick', 'Muslo de pollo', 'Chicken leg', turn(-35, shape('M20 6c12-4 22 6 20 18-2 10-6 14-6 22h-6c0-8-4-12-8-20-4-8-6-18 0-20z', '#d9893c') + box(28, 44, 6, 10, 2, C.cream) + dot(26, 56, 4, C.cream) + dot(36, 56, 4, C.cream) + oval(26, 16, 4, 6, '#eaa65c'))),
      item('sausages', 'Salchichas', 'Sausages', line('M8 24c8 8 16 8 24 0s16-8 24 0', '#c95f4a', 9) + line('M8 42c8 8 16 8 24 0s16-8 24 0', '#c95f4a', 9) + line('M14 22c4 2 6 2 8 0M38 40c4 2 6 2 8 0', C.light, 2)),
      item('ham', 'Jamón', 'Ham', shape('M8 20c6-10 22-14 34-6 12 8 14 22 6 30-6 6-14 4-20 0z', '#c95f4a') + shape('M12 22c6-6 18-8 26-2', 'none') + line('M14 24c6-6 18-8 26-2', C.cream, 3) + line('M28 44l22 14', C.brown, 6) + box(50, 54, 10, 8, 2, C.white)),
    ]),
    group('fish', 'Pescado', 'Fish', badge(C.sea, shape('M8 32c8-12 24-14 36-6l12-8v28l-12-8c-12 8-28 6-36-6z', W) + dot(18, 30, 2.4, C.sea)), [
      item('sardine', 'Sardina', 'Sardine', turn(-15, shape('M4 32c8-8 24-10 40-6l14-8-2 14 2 14-14-8c-16 4-32 2-40-6z', C.steel) + shape('M8 30c10-6 24-6 36-2-14 2-26 4-36 2z', C.sea) + dot(12, 31, 2, C.ink) + line('M20 26v12', C.shade, 1.6))),
      item('salmon', 'Salmón', 'Salmon', shape('M32 8c14 0 24 10 24 24 0 12-8 22-18 24l-6-14-6 14C16 54 8 44 8 32 8 18 18 8 32 8z', C.orange) + line('M32 14v24M20 22c6 4 8 10 8 16M44 22c-6 4-8 10-8 16M14 32c6 2 10 6 10 12M50 32c-6 2-10 6-10 12', '#ffc2ad', 2) + ring(32, 32, 24, C.steel, 2)),
      item('tuna-tin', 'Atún en lata', 'Tin of tuna', oval(32, 42, 26, 10, C.steel) + box(6, 30, 52, 12, 0, C.steel) + oval(32, 30, 26, 10, C.shade) + oval(32, 30, 22, 8, '#e8b48f') + line('M20 28c6 4 16 4 24 0M24 33c4 2 12 2 16 0', '#d39a72', 1.6) + line('M52 18c4 2 6 6 4 10', C.steel, 3)),
      item('fish-fingers', 'Palitos de pescado', 'Fish fingers', [0, 1, 2].map((i) => turn(-10, box(8, 14 + i * 14, 48, 11, 4, '#e8a33c') + box(12, 16 + i * 14, 40, 3, 1, C.sun))).join('')),
    ]),
    group('seafood', 'Marisco', 'Seafood', badge('#d9534f', shape('M32 50L12 22c4-10 12-14 20-14s16 4 20 14z', W) + line('M32 50L20 16M32 50V10M32 50l12-34', '#d9534f', 2)), [
      item('prawn', 'Gamba', 'Prawn', shape('M48 14c-24-4-40 10-36 28 2 10 12 14 20 10-8-2-12-6-12-12 0-12 12-20 28-18z', C.orange) + line('M22 22l4 4M18 30l5 2M18 38h5', C.light, 2) + shape('M32 50l-6 10 10-4z', C.orange) + line('M48 14c6-4 10-10 12-12M48 16c6 0 10 2 14 6', C.deep, 1.4) + dot(46, 18, 1.6, C.ink)),
      item('mussel', 'Mejillón', 'Mussel', turn(30, shape('M32 4c10 6 16 20 16 34 0 12-6 20-16 20s-16-8-16-20c0-14 6-28 16-34z', C.ink) + shape('M32 12c6 6 10 16 10 26 0 8-4 14-10 14s-10-6-10-14c0-10 4-20 10-26z', '#2f3b5a') + oval(32, 40, 6, 8, C.orange))),
      item('lobster', 'Langosta', 'Lobster', oval(32, 30, 8, 12, C.deep) + shape('M26 40h12l-2 6h-8zM27 46h10l-2 5h-6zM28 51h8l4 8H24z', C.deep) + line('M26 24L14 14M38 24l12-10', C.deep, 3) + oval(10, 10, 7, 5, C.deep) + oval(54, 10, 7, 5, C.deep) + line('M28 18C22 8 18 4 10 2M36 18c6-10 10-14 18-16', C.coral, 1.4) + eyes(29, 35, 20)),
      item('oyster', 'Ostra', 'Oyster', shape('M6 34c0-16 12-24 26-24s26 8 26 24c-8 8-18 12-26 12S14 42 6 34z', '#9aa7a8') + shape('M12 34c2-10 10-16 20-16s18 6 20 16c-6 4-14 6-20 6s-14-2-20-6z', '#eceff0') + dot(32, 30, 5, C.white) + ring(32, 30, 5, '#d0dadc', 1) + shape('M8 40c8 10 16 14 24 14s16-4 24-14', '#7d8a8e')),
    ]),
    group('bakery', 'Panadería', 'Bakery', badge(C.wood, line('M32 58V20', W, 3) + [0, 1, 2, 3].map((i) => oval(26, 20 + i * 9, 6, 3.4, W) + oval(38, 20 + i * 9, 6, 3.4, W)).join('') + oval(32, 12, 3.4, 6, W)), [
      item('baguette', 'Barra de pan', 'Baguette', turn(-35, box(4, 24, 56, 16, 8, '#e3a866') + line('M14 28l6 8M26 28l6 8M38 28l6 8M50 28l4 6', C.cream, 2.4))),
      item('sliced-bread', 'Pan de molde', 'Sliced loaf', shape('M8 24c0-10 8-14 16-14h16c8 0 16 4 16 14 0 4-2 6-4 6v26H12V30c-2 0-4-2-4-6z', '#c47a3c') + shape('M14 26c0-8 6-10 12-10h12c6 0 12 2 12 10 0 2-2 4-4 4v22H18V30c-2 0-4-2-4-4z', C.cream)),
      item('croissant', 'Cruasán', 'Croissant', shape('M4 40c2-14 10-22 20-22l8 6 8-6c10 0 18 8 20 22-6-2-10-6-14-6l-6 10H22l-6-10c-4 0-8 4-12 6z', C.gold) + line('M24 18l4 26M40 18l-4 26', '#c98a2b', 2)),
      item('loaf', 'Hogaza', 'Round loaf', oval(32, 36, 26, 20, '#b87642') + oval(32, 34, 24, 17, '#d2955c') + line('M18 26c4 4 4 12 0 18M32 20c4 6 4 22 0 30M46 26c-4 4-4 12 0 18', C.sand, 2.6)),
    ]),
    group('sweets', 'Dulces', 'Sweets', badge(C.plum, shape('M20 24h24v16H20z', W) + shape('M20 24l-12-6v28l12-6zM44 24l12-6v28l-12-6z', '#e4d4fb')), [
      item('cake', 'Tarta', 'Cake', box(10, 30, 44, 26, 4, C.light) + box(10, 30, 44, 8, 4, C.cream) + shape('M10 36c4 4 6 0 10 4s6-4 10 0 6-4 10 0 6-4 10 0 4 0 4-4', C.cream) + box(30, 16, 4, 14, 1, C.sky) + shape('M32 6c4 4 4 8 0 10-4-2-4-6 0-10z', C.sun) + line('M10 46h44', C.deep, 3)),
      item('ice-cream', 'Helado', 'Ice cream', shape('M20 30h24L32 62z', C.wood) + line('M22 34l14 14M42 34L28 48', C.grain, 1.4) + dot(26, 26, 9, '#f6a5c9') + dot(38, 24, 9, C.cream) + dot(32, 14, 9, '#8a5a3a') + dot(32, 6, 2.6, C.deep)),
      item('lollipop', 'Piruleta', 'Lollipop', box(30, 34, 4, 28, 2, C.white) + dot(32, 22, 18, C.coral) + line('M32 22m-12 0a12 12 0 1 1 12 12 8 8 0 1 1 0-16 4 4 0 1 1-4 4', C.white, 3)),
      item('chocolate', 'Chocolate', 'Chocolate', turn(-15, box(14, 6, 36, 52, 3, '#6b3a24') + line('M14 22h36M14 38h36M32 6v52', '#4e2918', 2) + shape('M14 30l36-10v38H14z', C.deep) + box(18, 40, 28, 8, 1, C.white))),
    ]),
    group('pulses', 'Legumbres', 'Pulses', badge('#9a7a3a', shape('M8 40c6-20 34-30 48-24-4 20-30 32-48 24z', W) + dot(22, 34, 4, '#9a7a3a') + dot(32, 30, 4, '#9a7a3a') + dot(42, 26, 4, '#9a7a3a')), [
      item('lentils', 'Lentejas', 'Lentils', bowl(pile('#9a6744', '#b88a5e', 3.2, 4.4))),
      item('chickpeas', 'Garbanzos', 'Chickpeas', bowl(pile('#e8c48a', '#f5dcb0', 4.6))),
      item('beans', 'Alubias', 'Beans', bowl(pile(C.white, '#e6e1dc', 3.6, 5.6))),
      item('peas', 'Guisantes', 'Peas', turn(-25, shape('M4 32c10-14 46-14 56 0-10 12-46 12-56 0z', C.forest) + dot(16, 32, 6, C.leaf) + dot(28, 32, 6, C.leaf) + dot(40, 32, 6, C.leaf) + dot(52, 32, 5, C.leaf) + line('M4 32c-2-4-2-8 2-10', C.forest, 2))),
    ]),
    group('nuts', 'Frutos secos', 'Nuts', badge(C.brown, shape('M16 30c0-12 32-12 32 0v6c0 12-8 20-16 20s-16-8-16-20z', W) + shape('M12 30c0-10 40-10 40 0z', '#e8d3c0') + line('M32 18v-8', W, 3)), [
      item('walnut', 'Nuez', 'Walnut', oval(32, 32, 24, 22, '#c49a6c') + line('M32 10v44', '#9a7344', 2.6) + line('M16 22c6 2 8 8 4 12s0 10 6 12M48 22c-6 2-8 8-4 12s0 10-6 12', '#9a7344', 2)),
      item('almond', 'Almendra', 'Almond', turn(30, shape('M32 4c14 10 18 26 14 40-2 10-8 16-14 16s-12-6-14-16c-4-14 0-30 14-40z', '#b87642') + line('M26 20c2 8 2 20-2 30M36 16c4 10 4 24 0 36', '#d2955c', 1.6))),
      item('peanut', 'Cacahuete', 'Peanut', turn(-30, oval(32, 18, 13, 14, '#e3b77a') + oval(32, 44, 13, 14, '#e3b77a') + box(24, 24, 16, 14, 4, '#e3b77a') + [[28, 14], [36, 20], [28, 44], [36, 50], [30, 32]].map(([x, y]) => dot(x, y, 1.6, '#c49a5a')).join(''))),
      item('pistachio', 'Pistacho', 'Pistachio', shape('M10 40c0-16 10-28 22-28s22 12 22 28c-6 8-14 12-22 12s-16-4-22-12z', '#ecd9b6') + shape('M18 38c2-10 8-16 14-16s12 6 14 16c-4 4-8 6-14 6s-10-2-14-6z', C.leaf) + line('M32 22v22', '#5ea86f', 1.6)),
    ]),
    group('drinks', 'Bebidas', 'Drinks', badge(C.sky, shape('M18 16h28l-4 40H22z', W) + line('M38 16l6-10h8', C.deep, 3) + shape('M20 30h24l-2 24H22z', '#d5f0f7')), [
      item('water', 'Agua', 'Water', shape('M26 10h12v4c6 4 8 8 8 14v28a4 4 0 0 1-4 4H22a4 4 0 0 1-4-4V28c0-6 2-10 8-14z', '#d5f0f7') + box(25, 4, 14, 7, 2, C.sea) + shape('M18 36c8-4 20 4 28 0v20a4 4 0 0 1-4 4H22a4 4 0 0 1-4-4z', C.sky) + box(18, 26, 28, 8, 0, C.sea)),
      item('orange-juice', 'Zumo de naranja', 'Orange juice', shape('M14 14h28l-4 46H18z', '#fff3e0') + shape('M15 24h26l-3 36H18z', C.orange) + dot(46, 16, 10, C.orange) + dot(46, 16, 7, '#ffc46b') + line('M46 9v14M39 16h14M41 11l10 10M51 11l-10 10', C.orange, 1) + line('M24 24L20 4', C.deep, 3)),
      item('tea', 'Té', 'Tea', shape('M8 28h40c0 16-8 26-20 26S8 44 8 28z', C.white) + ring(50, 36, 7, C.white, 4) + oval(28, 28, 20, 4, '#c47a3c') + line('M30 28L42 8', C.steel, 1.4) + box(38, 4, 10, 8, 1, C.coral) + line('M20 20c-2-4 2-6 0-10M30 18c-2-4 2-6 0-10', C.white, 1.6) + oval(28, 56, 22, 4, '#dde3e5')),
      item('fizzy-drink', 'Refresco', 'Fizzy drink', shape('M16 16h32l-4 44H20z', '#5a3020') + shape('M16 16h32l-1 8H17z', '#d6b08a') + box(18, 30, 28, 10, 0, C.deep) + line('M36 16l6-14', C.white, 3.4) + dot(26, 48, 1.6, '#d6b08a') + dot(36, 52, 1.6, '#d6b08a') + dot(30, 44, 1.2, '#d6b08a')),
    ]),
    group('seasoning', 'Condimentos', 'Seasoning', badge('#8f6b4a', shape('M12 30h40c0 14-8 24-20 24S12 44 12 30z', W) + line('M38 30l12-22', C.sand, 6) + dot(50, 8, 4, C.sand)), [
      item('salt', 'Sal', 'Salt', shape('M18 20c0-8 6-12 14-12s14 4 14 12v34a4 4 0 0 1-4 4H22a4 4 0 0 1-4-4z', C.white) + box(18, 32, 28, 26, 4, '#eef3f4') + dot(28, 14, 1.4, C.ink) + dot(32, 12, 1.4, C.ink) + dot(36, 14, 1.4, C.ink) + label(32, 50, 'S', C.sky, 14)),
      item('pepper', 'Pimienta', 'Pepper', shape('M22 6h20l2 8v38a6 6 0 0 1-6 6H26a6 6 0 0 1-6-6V14z', C.ink) + box(24, 2, 16, 6, 3, C.dark) + box(20, 24, 24, 14, 1, C.cream) + [[28, 31], [34, 29], [38, 34], [30, 35]].map(([x, y]) => dot(x, y, 1.6, C.ink)).join('')),
      item('olive-oil', 'Aceite de oliva', 'Olive oil', shape('M27 4h10v12c6 2 10 6 10 12v28a4 4 0 0 1-4 4H21a4 4 0 0 1-4-4V28c0-6 4-10 10-12z', '#b8c24a') + box(27, 2, 10, 6, 1, C.forest) + box(19, 32, 26, 16, 2, C.cream) + oval(30, 40, 5, 3.4, '#5e7a2a') + oval(36, 38, 2, 3, C.forest)),
      item('ketchup', 'Kétchup', 'Ketchup', shape('M20 18c0-4 4-6 12-6s12 2 12 6v38a4 4 0 0 1-4 4H24a4 4 0 0 1-4-4z', C.deep) + box(26, 4, 12, 9, 2, C.white) + box(20, 30, 24, 16, 2, C.white) + dot(32, 38, 5, C.deep) + line('M32 33v-3', C.forest, 2)),
    ]),
  ],
};

function eyes(x1: number, x2: number, y: number) {
  return dot(x1, y, 1.6, C.ink) + dot(x2, y, 1.6, C.ink);
}
