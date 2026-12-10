/* Deportes y su material: cada cosa al deporte en que se usa */
import { C, box, dot, line, oval, ring, shape, turn } from '../kit.ts';
import type { Theme } from '../rules.ts';
import { group, item } from './build.ts';

const badge = (color: string, content: string) => box(4, 4, 56, 56, 14, color) + content;
const W = C.white;

export const sports: Theme = {
  id: 'sports',
  name: { es: 'Deportes', en: 'Sports' },
  groups: [
    group('football', 'Fútbol', 'Football', badge('#3fa66b', box(10, 12, 44, 40, 2, 'none') + `<rect x="10" y="12" width="44" height="40" fill="none" stroke="${W}" stroke-width="2"/>` + line('M32 12v40', W, 2) + ring(32, 32, 7, W, 2) + `<rect x="10" y="24" width="7" height="16" fill="none" stroke="${W}" stroke-width="2"/><rect x="47" y="24" width="7" height="16" fill="none" stroke="${W}" stroke-width="2"/>`), [
      item('football', 'Balón de fútbol', 'Football', dot(32, 32, 26, C.white) + shape('M32 22l9 6-3 10h-12l-3-10z', C.ink) + shape('M10 24l6-2 4 8-6 6-6-4c0-3 1-6 2-8zM54 24l-6-2-4 8 6 6 6-4c0-3-1-6-2-8zM24 52l2-8h12l2 8c-3 2-6 2-8 2s-5 0-8-2zM26 8l6 4 6-4c-4-2-8-2-12 0z', C.ink)),
      item('football-boots', 'Botas de tacos', 'Football boots', shape('M6 34c0-12 6-22 12-22h8c0 10 8 14 16 16 10 2 18 6 18 14v4H6z', C.deep) + box(4, 44, 56, 6, 3, C.ink) + [10, 20, 34, 46, 54].map((x) => box(x - 2, 50, 4, 6, 1, C.steel)).join('') + line('M18 22l8 6M18 28l8 6', C.white, 2) + line('M36 30c6 2 12 6 14 12', C.white, 3)),
      item('shin-pads', 'Espinilleras', 'Shin pads', shape('M10 10c6-4 14-4 18 0v40c-4 6-14 6-18 0z', C.sky) + shape('M36 10c6-4 14-4 18 0v40c-4 6-14 6-18 0z', C.sky) + box(10, 20, 18, 4, 0, C.white) + box(36, 20, 18, 4, 0, C.white) + box(10, 40, 18, 4, 0, C.white) + box(36, 40, 18, 4, 0, C.white)),
      item('goalkeeper-gloves', 'Guantes de portero', 'Goalkeeper gloves', shape('M14 58V36l-6-10c-2-4 2-6 4-4l4 6V12a3 3 0 0 1 6 0v14V8a3 3 0 0 1 6 0v18V10a3 3 0 0 1 6 0v18-12a3 3 0 0 1 6 0v28c0 8-4 14-8 16v6z', C.sun) + box(14, 50, 24, 10, 2, C.ink) + shape('M18 30h22v10H18z', C.orange)),
    ]),
    group('basketball', 'Baloncesto', 'Basketball', badge('#e07b39', `<path d="M10 52V12h44v40" fill="none" stroke="${W}" stroke-width="2"/>` + line('M10 52h44', W, 2) + `<path d="M20 12v14a12 12 0 0 0 24 0V12" fill="none" stroke="${W}" stroke-width="2"/>` + line('M14 44c10-10 26-10 36 0', W, 2)), [
      item('basketball', 'Balón de baloncesto', 'Basketball', dot(32, 32, 26, C.orange) + line('M6 32h52M32 6v52', C.ink, 2) + line('M14 12c8 8 8 32 0 40M50 12c-8 8-8 32 0 40', C.ink, 2)),
      item('hoop', 'Canasta', 'Hoop', box(10, 4, 44, 30, 3, C.white) + `<rect x="22" y="14" width="20" height="14" fill="none" stroke="${C.deep}" stroke-width="2.4"/>` + oval(32, 34, 14, 3, C.orange) + line('M18 35l4 18M24 36l2 18M32 37v18M40 36l-2 18M46 35l-4 18M20 44h24', C.white, 1.4)),
      item('high-tops', 'Zapatillas de baloncesto', 'Basketball shoes', shape('M10 44V12c0-4 4-6 8-6h12c2 0 4 2 4 4v18c10 2 20 6 22 16z', C.deep) + box(8, 44, 50, 8, 4, C.white) + line('M18 14h10M18 20h10M18 26h10', C.white, 2) + shape('M36 34c8 2 14 4 18 8H36z', C.ink) + dot(22, 36, 4, C.white)),
      item('tank-top', 'Camiseta de tirantes', 'Basketball jersey', shape('M18 6h8c0 8 12 8 12 0h8l2 14c4 2 6 6 6 10v28H10V30c0-4 2-8 6-10z', C.sea) + line('M18 6c0 8 4 14 14 14S46 14 46 6', C.white, 2.4) + `<text x="32" y="48" fill="${C.white}" font-size="18" font-weight="800" font-family="system-ui, sans-serif" text-anchor="middle">23</text>`),
    ]),
    group('tennis', 'Tenis', 'Tennis', badge('#4d7fc4', `<rect x="12" y="10" width="40" height="44" fill="none" stroke="${W}" stroke-width="2"/>` + line('M18 10v44M46 10v44M18 22h28M18 42h28M32 22v20', W, 1.6) + line('M8 32h48', W, 3)), [
      item('tennis-racket', 'Raqueta de tenis', 'Tennis racket', turn(-35, oval(32, 22, 16, 20, C.deep) + oval(32, 22, 12, 16, '#f6e7d8') + line('M24 10v24M28 7v30M32 6v32M36 7v30M40 10v24M20 16h24M20 22h24M20 28h24M22 34h20', C.shade, 0.8) + box(29, 40, 6, 22, 3, C.ink) + shape('M26 40h12l-6-4z', C.deep))),
      item('tennis-ball', 'Pelota de tenis', 'Tennis ball', dot(32, 32, 24, '#d7ec4a') + line('M12 18c10 6 10 22 0 28M52 18c-10 6-10 22 0 28', C.white, 3)),
      item('ball-tube', 'Tubo de pelotas', 'Tube of balls', box(18, 4, 28, 56, 8, '#d5f0f7') + dot(32, 16, 11, '#d7ec4a') + dot(32, 38, 11, '#d7ec4a') + box(16, 2, 32, 8, 3, C.ink) + box(16, 52, 32, 8, 3, C.ink)),
      item('wristband', 'Muñequera', 'Wristband', oval(32, 46, 22, 10, C.coral) + box(10, 22, 44, 24, 0, C.coral) + oval(32, 22, 22, 10, C.deep) + oval(32, 22, 16, 6, '#3a1f26') + line('M14 34h36', C.white, 3)),
    ]),
    group('swimming', 'Natación', 'Swimming', badge('#2f7fb8', line('M4 18h56M4 32h56M4 46h56', '#bfe6f7', 2) + [12, 22, 32, 42, 52].map((x) => dot(x, 18, 2, C.coral) + dot(x - 5, 32, 2, C.sun) + dot(x, 46, 2, C.coral)).join('')), [
      item('goggles', 'Gafas de natación', 'Goggles', line('M4 30c0-10 56-10 56 0', C.ink, 3) + oval(20, 32, 12, 9, C.ink) + oval(44, 32, 12, 9, C.ink) + oval(20, 32, 9, 6, C.sky) + oval(44, 32, 9, 6, C.sky) + line('M30 32h4', C.ink, 3) + oval(17, 30, 3, 2, C.white) + oval(41, 30, 3, 2, C.white)),
      item('swim-cap', 'Gorro de natación', 'Swim cap', shape('M6 44c0-20 12-32 26-32s26 12 26 32c-8 4-18 6-26 6S14 48 6 44z', C.sea) + line('M10 40c12 4 32 4 44 0', C.white, 2.4) + oval(24, 26, 5, 3, '#8fd3f4')),
      item('kickboard', 'Tabla de natación', 'Kickboard', shape('M10 20c0-10 10-16 22-16s22 6 22 16v32a6 6 0 0 1-6 6H16a6 6 0 0 1-6-6z', C.sun) + box(18, 12, 28, 8, 4, '#f5d78a') + shape('M10 40h44v12a6 6 0 0 1-6 6H16a6 6 0 0 1-6-6z', C.sea)),
      item('swimsuit', 'Bañador', 'Swimsuit', shape('M18 4h6v14c4 4 12 4 16 0V4h6v16c4 6 4 14 4 22l-6 16c-6 2-18 2-24 0l-6-16c0-8 0-16 4-22z', C.coral) + line('M18 34c8 4 20 4 28 0', C.white, 3) + shape('M24 58c2-6 4-8 8-8s6 2 8 8z', C.deep)),
    ]),
    group('cycling', 'Ciclismo', 'Cycling', badge('#d9534f', ring(32, 32, 18, W, 3) + line('M32 14v36M14 32h36M19 19l26 26M45 19L19 45', W, 1.2) + dot(32, 32, 4, W)), [
      item('bicycle', 'Bicicleta', 'Bicycle', ring(14, 42, 11, C.steel, 3.4) + ring(50, 42, 11, C.steel, 3.4) + line('M14 42l10-20h20l6 20M24 22l8 20 12-20M32 42H14', C.deep, 3) + line('M20 18h10M44 22l2-8h6', C.steel, 3)),
      item('cycling-helmet', 'Casco de ciclista', 'Cycling helmet', shape('M4 40c0-18 14-28 30-28 14 0 26 8 26 22 0 4-2 6-6 6z', C.sky) + line('M16 22l8 16M28 16l4 22M42 16l-2 22', C.sea, 3) + box(4, 38, 50, 5, 2, C.ink) + line('M14 43v8h20', C.ink, 2)),
      item('water-bottle', 'Bidón', 'Water bottle', box(20, 14, 24, 46, 8, C.sun) + box(24, 6, 16, 10, 3, C.ink) + box(29, 2, 6, 6, 2, C.ink) + box(20, 26, 24, 6, 0, C.orange) + box(20, 40, 24, 6, 0, C.orange)),
      item('pump', 'Inflador', 'Bike pump', box(26, 14, 12, 44, 4, C.steel) + box(16, 6, 32, 8, 4, C.ink) + box(30, 4, 4, 12, 1, C.shade) + box(18, 56, 28, 6, 3, C.ink) + line('M38 50c10 0 14-8 14-18', C.ink, 2.6) + dot(52, 32, 2.4, C.deep)),
    ]),
    group('skiing', 'Esquí', 'Skiing', badge('#5fa8d6', shape('M4 50L44 12h16v40a8 8 0 0 1-8 8H12z', W) + line('M22 40v-8M36 28v-8', C.ink, 1.6) + shape('M22 32l6 2-6 2zM36 20l6 2-6 2z', C.deep)), [
      item('skis', 'Esquís', 'Skis', turn(-30, box(14, 4, 9, 58, 4, C.deep) + box(40, 4, 9, 58, 4, C.deep) + shape('M14 8c0-6 9-6 9 0zM40 8c0-6 9-6 9 0z', C.white) + box(14, 30, 9, 8, 1, C.ink) + box(40, 30, 9, 8, 1, C.ink))),
      item('ski-poles', 'Bastones de esquí', 'Ski poles', line('M20 8l6 50M44 8l-6 50', C.steel, 3) + box(16, 4, 8, 12, 3, C.ink) + box(40, 4, 8, 12, 3, C.ink) + ring(25.4, 52, 5, C.ink, 2) + ring(38.6, 52, 5, C.ink, 2)),
      item('ski-boots', 'Botas de esquí', 'Ski boots', shape('M16 6h22l2 30c8 2 16 6 16 14v4H10v-8l4-6z', C.sky) + box(8, 52, 50, 6, 2, C.ink) + box(16, 14, 24, 4, 1, C.ink) + box(16, 24, 24, 4, 1, C.ink) + box(14, 36, 20, 4, 1, C.ink)),
      item('chairlift', 'Telesilla', 'Chairlift', line('M2 10l60 8', C.ink, 2) + line('M32 14v20', C.ink, 2.4) + box(16, 32, 32, 6, 2, C.deep) + box(16, 22, 6, 14, 2, C.deep) + box(42, 22, 6, 14, 2, C.deep) + line('M16 44h32', C.ink, 2.4) + line('M18 38v6M46 38v6', C.ink, 2)),
    ]),
    group('baseball', 'Béisbol', 'Baseball', badge('#3f8a4a', shape('M32 14l18 18-18 18-18-18z', '#d9a35c') + shape('M32 20l12 12-12 12-12-12z', '#3f8a4a') + box(29, 29, 6, 6, 1, W) + box(30, 11, 4, 4, 1, W) + box(47, 30, 4, 4, 1, W) + box(13, 30, 4, 4, 1, W) + box(30, 47, 4, 4, 1, W)), [
      item('bat', 'Bate', 'Bat', turn(40, shape('M28 4c4 0 8 2 8 6l-2 36h-4l-2-36c0-4 0 0 0-6z', C.wood) + box(29, 44, 6, 14, 2, C.ink) + oval(32, 58, 5, 2.4, C.ink) + oval(32, 6, 4, 2, C.grain))),
      item('baseball-glove', 'Guante de béisbol', 'Baseball glove', shape('M10 30c0-16 8-24 22-24 6 0 10 2 14 6l8-2c4 4 4 12 0 18l-4 2c4 6 4 14 0 20-6 6-14 8-22 8-10 0-18-8-18-28z', '#a85f2a') + shape('M20 34c0-10 6-16 14-16 6 0 10 6 10 12 0 10-6 18-14 18-6 0-10-6-10-14z', '#c47a3c') + line('M46 12l-4 6M50 28l-6 0', C.cream, 1.6)),
      item('baseball', 'Pelota de béisbol', 'Baseball', dot(32, 32, 24, C.white) + line('M14 16c8 8 8 24 0 32M50 16c-8 8-8 24 0 32', C.deep, 2) + line('M16 22l4-2M18 30l4 0M16 40l4 2M48 22l-4-2M46 30l-4 0M48 40l-4 2', C.deep, 1.6)),
      item('cap', 'Gorra', 'Cap', shape('M8 38c0-16 10-26 24-26s24 10 24 26z', C.navy) + shape('M30 38h32c0 6-8 10-20 8z', C.sea) + dot(32, 12, 3, C.sea) + line('M32 14v24', C.sea, 1.6) + `<text x="22" y="34" fill="${C.white}" font-size="12" font-weight="800" font-family="system-ui, sans-serif" text-anchor="middle">B</text>`),
    ]),
    group('golf', 'Golf', 'Golf', badge('#7fb85a', oval(32, 48, 22, 8, '#a5d47e') + line('M36 48V10', W, 2) + shape('M36 10l14 5-14 5z', C.deep) + oval(36, 48, 3, 1.4, C.ink)), [
      item('golf-club', 'Palo de golf', 'Golf club', turn(20, line('M32 4v50', C.steel, 3) + box(28, 2, 8, 14, 3, C.ink) + shape('M32 52h-4c-8 0-10 8-4 8h10z', C.shade))),
      item('golf-tee', 'Pelota y tee', 'Ball and tee', dot(32, 22, 14, C.white) + [[26, 16], [32, 14], [38, 16], [24, 24], [30, 22], [36, 22], [40, 26], [28, 30], [34, 30]].map(([x, y]) => dot(x, y, 1.2, '#cfd8da')).join('') + shape('M22 38h20l-8 4v18h-4V42z', C.wood)),
      item('flag', 'Bandera del hoyo', 'Pin flag', oval(32, 54, 24, 6, '#7fd39a') + oval(32, 54, 5, 2, C.ink) + line('M32 54V6', C.white, 2.6) + shape('M32 6l20 7-20 7z', C.deep) + `<text x="40" y="17" fill="${C.white}" font-size="8" font-weight="800" font-family="system-ui, sans-serif" text-anchor="middle">18</text>`),
      item('golf-bag', 'Bolsa de golf', 'Golf bag', shape('M18 18h24l-2 40H22z', C.deep) + box(16, 14, 28, 8, 3, C.ink) + box(22, 30, 16, 12, 2, C.coral) + line('M22 14l-6-10M30 14V2M38 14l8-10', C.steel, 2.4) + dot(16, 4, 3, C.ink) + dot(30, 2, 3, C.ink) + dot(46, 4, 3, C.ink) + line('M42 24c8 6 8 20 0 26', C.ink, 2.4)),
    ]),
    group('boxing', 'Boxeo', 'Boxing', badge('#b8323a', line('M8 20h48M8 32h48M8 44h48', W, 2.4) + line('M10 14v40M54 14v40', C.sand, 4)), [
      item('boxing-gloves', 'Guantes de boxeo', 'Boxing gloves', shape('M14 12c0-6 6-8 14-8h8c10 0 16 8 16 20v12c0 6-6 10-12 10H24c-6 0-10-4-10-10z', C.deep) + shape('M14 26c-6 0-8 4-8 8s2 8 8 8z', C.deep) + box(18, 44, 30, 14, 3, C.white) + line('M18 50h30', C.deep, 2) + oval(28, 16, 8, 4, C.coral)),
      item('punching-bag', 'Saco de boxeo', 'Punching bag', line('M32 2v8M22 14l10-6 10 6', C.steel, 2) + box(18, 12, 28, 48, 10, C.ink) + box(18, 22, 28, 6, 0, C.deep) + box(18, 44, 28, 6, 0, C.deep)),
      item('mouthguard', 'Protector bucal', 'Mouthguard', shape('M6 30c0-12 12-18 26-18s26 6 26 18c0 10-8 18-12 18-6 0-8-8-14-8s-8 8-14 8c-4 0-12-8-12-18z', C.sky) + shape('M14 30c0-6 8-10 18-10s18 4 18 10c-6-2-12-2-18-2s-12 0-18 2z', C.white)),
      item('bell', 'Campana del ring', 'Ring bell', box(8, 8, 48, 44, 4, C.wood) + dot(32, 30, 16, C.gold) + dot(32, 30, 11, C.sun) + dot(32, 30, 4, C.gold) + line('M48 52l8 8', C.steel, 2.4) + dot(14, 14, 2, C.grain) + dot(50, 14, 2, C.grain)),
    ]),
    group('athletics', 'Atletismo', 'Athletics', badge('#c9553a', `<path d="M14 12h36a10 10 0 0 1 0 20H14a10 10 0 0 1 0-20zM14 6h36a16 16 0 0 1 0 32H14A16 16 0 0 1 14 6z" fill="none" stroke="${W}" stroke-width="2"/>` + line('M8 50h48M8 56h48', W, 2) + label3('3', W)), [
      item('spikes', 'Zapatillas de clavos', 'Running spikes', shape('M6 36c0-12 8-22 14-22 2 6 8 10 16 12 12 2 22 6 22 14v2H6z', C.sun) + box(4, 42, 56, 5, 2.5, C.ink) + [12, 20, 28, 36, 44, 52].map((x) => shape(`M${x - 2} 47h4l-2 6z`, C.steel)).join('') + line('M18 22l8 4M18 28l8 4', C.ink, 2)),
      item('baton', 'Testigo', 'Relay baton', turn(-35, box(26, 4, 12, 56, 6, C.orange) + box(26, 4, 12, 8, 4, C.sun) + box(26, 52, 12, 8, 4, C.sun))),
      item('javelin', 'Jabalina', 'Javelin', turn(-40, line('M32 2v60', C.steel, 2.6) + shape('M30 2h4l-2-6z', C.ink) + box(30, 26, 4, 12, 1, C.deep))),
      item('hurdle', 'Valla', 'Hurdle', box(8, 16, 48, 10, 2, C.white) + box(8, 16, 12, 10, 0, C.ink) + box(32, 16, 12, 10, 0, C.ink) + line('M12 26v26M52 26v26', C.steel, 3) + line('M6 52h12M46 52h12', C.ink, 3)),
    ]),
    group('hockey', 'Hockey', 'Ice hockey', badge('#5fa8d6', turn(30, box(30, 6, 5, 40, 2, W) + box(30, 42, 14, 6, 2, W)) + turn(-30, box(29, 6, 5, 40, 2, '#d5f0f7') + box(20, 42, 14, 6, 2, '#d5f0f7')) + oval(32, 54, 8, 3, C.ink)), [
      item('hockey-stick', 'Stick de hockey', 'Hockey stick', turn(25, box(30, 2, 6, 46, 2, C.wood) + shape('M30 46h6v6c0 4 4 6 8 6h12v4H40c-6 0-10-4-10-10z', C.wood) + box(30, 2, 6, 10, 2, C.ink) + box(34, 54, 16, 6, 1, C.white))),
      item('puck', 'Disco', 'Puck', oval(32, 40, 24, 10, '#3a4a50') + box(8, 28, 48, 12, 0, '#3a4a50') + oval(32, 28, 24, 10, '#55666c') + line('M8 34h48', '#6b7d83', 1.6) + oval(32, 28, 10, 4, '#6b7d83')),
      item('ice-skates', 'Patines de hielo', 'Ice skates', shape('M14 4h20l2 26c10 2 16 6 16 12v4H12z', C.white) + line('M20 10h12M20 16h12M20 22h12', C.ink, 1.6) + box(12, 44, 40, 4, 1, C.ink) + line('M14 50v6M48 50v6', C.ink, 2) + shape('M6 56h52c2 0 4-2 2-4l-2 2H6z', C.steel)),
      item('helmet-cage', 'Casco con rejilla', 'Helmet with cage', shape('M10 34c0-18 10-28 22-28s22 10 22 28z', C.deep) + `<path d="M12 34v8c0 8 8 16 20 16s20-8 20-16v-8" fill="none" stroke="${C.steel}" stroke-width="2"/>` + line('M12 42h40M14 50h36M22 34v22M32 34v24M42 34v22', C.steel, 1.4) + box(14, 20, 36, 4, 1, C.white)),
    ]),
    group('chess', 'Ajedrez', 'Chess', badge('#4a3b3f', [0, 1, 2, 3].map((r) => [0, 1, 2, 3].map((c) => ((r + c) % 2 ? box(12 + c * 10, 12 + r * 10, 10, 10, 0, W) : '')).join('')).join('')), [
      item('chessboard', 'Tablero', 'Chessboard', turn(0, box(4, 4, 56, 56, 3, C.wood) + [0, 1, 2, 3, 4, 5].map((r) => [0, 1, 2, 3, 4, 5].map((c) => box(8 + c * 8, 8 + r * 8, 8, 8, 0, (r + c) % 2 ? C.grain : C.cream)).join('')).join(''))),
      item('king', 'Rey', 'King', line('M32 2v12M26 7h12', C.steel, 3) + shape('M22 16h20l-4 24h-12z', C.steel) + dot(32, 18, 8, C.steel) + shape('M18 44h28l2 8H16z', C.steel) + box(14, 52, 36, 8, 3, C.steel) + line('M24 24h16', C.shade, 1.6)),
      item('knight', 'Caballo', 'Knight', shape('M20 54c0-8 4-14 8-18-6 0-12 2-14-4 0-6 8-12 12-18l2-8 4 6c10 2 16 12 16 26v16z', C.cream) + box(14, 52, 36, 8, 3, C.cream) + dot(30, 20, 2, C.ink) + line('M36 14c4 4 6 12 6 18', '#e3d6cb', 2)),
      item('chess-clock', 'Reloj de ajedrez', 'Chess clock', shape('M4 24h56l-4 32H8z', C.wood) + dot(20, 38, 10, C.white) + dot(44, 38, 10, C.white) + line('M20 38V31M20 38l5 3M44 38v-7M44 38l-4 4', C.ink, 1.8) + box(14, 16, 12, 8, 2, C.deep) + box(38, 20, 12, 4, 2, C.ink)),
    ]),
  ],
};

/** El número de la calle de atletismo */
function label3(text: string, color: string) {
  return `<text x="32" y="27" fill="${color}" font-size="10" font-weight="800" font-family="system-ui, sans-serif" text-anchor="middle">${text}</text>`;
}
