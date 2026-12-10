/* Las reglas de BlockBreaker, sin navegador */
import { expect, test } from '@playwright/test';
import { SHAPES, STREAK_SECONDS, SWAP_PENALTY, canPlace, createBoard, deal, fits, nextStreak, place, placementAt, placements, streakTimes, type Board } from '../src/games/blockbreaker/rules.ts';

const shape = (id: string) => SHAPES.findIndex((s) => s.id === id);
/** Un tablero dibujado: «#» ocupada, «.» libre */
const draw = (...rows: string[]): Board => ({ width: rows[0].length, height: rows.length, cells: rows.join('').split('').map((c) => (c === '#' ? 0 : null)) });

test('una figura no puede salirse del tablero ni pisar otra', () => {
  const board = createBoard(6);
  const bar = SHAPES[shape('I')];
  for (const p of [{ x: -1, y: 0 }, { x: 0, y: -1 }, { x: 6 - bar.width + 1, y: 0 }, { x: 0, y: 6 - bar.height + 1 }]) expect(canPlace(board, bar, p), JSON.stringify(p)).toBe(false);
  const { board: after } = place(board, shape('O'), { x: 2, y: 2 });
  expect(canPlace(after, SHAPES[shape('O')], { x: 3, y: 3 })).toBe(false);
  expect(canPlace(after, SHAPES[shape('O')], { x: 4, y: 2 })).toBe(true);
  expect(board.cells.every((c) => c === null), 'el tablero de antes no cambia').toBe(true);
});

test('una fila y una columna a la vez cuentan las dos, y el cruce una sola vez', () => {
  const move = place(draw('##..##', '######'.replace(/#/g, '.'), '..#...', '..#...', '..#...', '..#...'), shape('O'), { x: 2, y: 0 });
  expect(move.lines).toBe(2);
  expect(move.cleared).toHaveLength(11);
  expect(move.points).toBe(11 * 10 * 2);
  expect(move.board.cells.filter((c) => c !== null), 'queda la casilla que no estaba en ninguna línea').toHaveLength(1);
});

test('cada figura es distinta y ninguna es de una sola casilla', () => {
  const drawings = SHAPES.map((s) => JSON.stringify(s.cells.map((c) => [c.x, c.y]).sort()));
  expect(new Set(drawings).size).toBe(28);
  // Con una casilla suelta siempre habría jugada, y la partida no acabaría nunca por falta de sitio
  expect(Math.min(...SHAPES.map((s) => s.cells.length))).toBe(2);
});

test('una línea sola vale diez puntos por casilla', () => {
  const move = place(draw('####..', '......', '......', '......', '......', '......'), shape('O'), { x: 4, y: 0 });
  expect([move.lines, move.points]).toEqual([1, 60]);
});

test('siempre se reparte al menos una figura que cabe, si la hay', () => {
  const tight = draw('..####', '..####', '######', '######', '######', '######');
  for (let i = 0; i < 200; i++) expect(deal(tight, Math.random)!.some((s) => fits(tight, SHAPES[s]))).toBe(true);
  expect(deal(draw('.#.#.#', '#.#.#.', '.#.#.#', '#.#.#.', '.#.#.#', '#.#.#.'), Math.random)).toBeNull();
  expect(SWAP_PENALTY).toBeGreaterThan(0);
});

test('al señalar una casilla del borde, la figura se queda dentro', () => {
  const board = createBoard(6);
  for (const s of SHAPES)
    for (let i = 0; i < 36; i++) expect(canPlace(board, s, placementAt(board, s, { x: i % 6, y: Math.floor(i / 6) }))).toBe(true);
  expect(placements(board, SHAPES[shape('O')])).toHaveLength(25);
});

test('la racha sube con jugadas seguidas, multiplica según cuántas lleva y se corta si pasa el tiempo', () => {
  expect([1, 2, 3, 4, 5, 6, 9].map(streakTimes)).toEqual([1, 2, 2, 3, 3, 4, 4]);
  expect(nextStreak(0, null)).toBe(1);
  expect(nextStreak(3, STREAK_SECONDS)).toBe(4);
  expect(nextStreak(3, STREAK_SECONDS + 0.1)).toBe(1);
});

test('en un tablero rectangular cuentan sus filas y sus columnas', () => {
  const wide = createBoard(7, 5);
  expect(wide.cells).toHaveLength(35);
  expect(canPlace(wide, SHAPES[shape('I')], { x: 3, y: 4 })).toBe(true);
  expect(canPlace(wide, SHAPES[shape('I')], { x: 4, y: 4 })).toBe(false);
  // Una fila de siete y una columna de cinco a la vez
  const move = place(draw('#......', '#......', '#......', '.......', '..#####'), shape('V'), { x: 0, y: 3 });
  expect(move.lines).toBe(2);
  expect(move.cleared).toHaveLength(7 + 5 - 1);
});
