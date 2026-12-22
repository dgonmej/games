/* BlockBreaker's rules, without a browser */
import { expect, test } from '@playwright/test';
import { SHAPES, STREAK_SECONDS, SWAP_PENALTY, canPlace, createBoard, deal, fits, nextStreak, place, placementAt, placements, streakTimes, type Board } from '../src/games/blockbreaker/rules.ts';

const shape = (id: string) => SHAPES.findIndex((s) => s.id === id);
/** A drawn board: «#» taken, «.» free */
const draw = (...rows: string[]): Board => ({ width: rows[0].length, height: rows.length, cells: rows.join('').split('').map((c) => (c === '#' ? 0 : null)) });

test('a piece cannot go off the board or overlap another', () => {
  const board = createBoard(6);
  const bar = SHAPES[shape('I')];
  for (const p of [{ x: -1, y: 0 }, { x: 0, y: -1 }, { x: 6 - bar.width + 1, y: 0 }, { x: 0, y: 6 - bar.height + 1 }]) expect(canPlace(board, bar, p), JSON.stringify(p)).toBe(false);
  const { board: after } = place(board, shape('O'), { x: 2, y: 2 });
  expect(canPlace(after, SHAPES[shape('O')], { x: 3, y: 3 })).toBe(false);
  expect(canPlace(after, SHAPES[shape('O')], { x: 4, y: 2 })).toBe(true);
  expect(board.cells.every((c) => c === null), 'the previous board does not change').toBe(true);
});

test('a row and a column at once both count, and the crossing only once', () => {
  const move = place(draw('##..##', '######'.replace(/#/g, '.'), '..#...', '..#...', '..#...', '..#...'), shape('O'), { x: 2, y: 0 });
  expect(move.lines).toBe(2);
  expect(move.cleared).toHaveLength(11);
  expect(move.points).toBe(11 * 10 * 2);
  expect(move.board.cells.filter((c) => c !== null), 'the cell that was not in any line is left').toHaveLength(1);
});

test('every piece is different and none is a single cell', () => {
  const drawings = SHAPES.map((s) => JSON.stringify(s.cells.map((c) => [c.x, c.y]).sort()));
  expect(new Set(drawings).size).toBe(28);
  // With a single-cell piece there would always be a move, and the game would never end for lack of room
  expect(Math.min(...SHAPES.map((s) => s.cells.length))).toBe(2);
});

test('a single line is worth ten points per cell', () => {
  const move = place(draw('####..', '......', '......', '......', '......', '......'), shape('O'), { x: 4, y: 0 });
  expect([move.lines, move.points]).toEqual([1, 60]);
});

test('at least one piece that fits is always dealt, if there is one', () => {
  const tight = draw('..####', '..####', '######', '######', '######', '######');
  for (let i = 0; i < 200; i++) expect(deal(tight, Math.random)!.some((s) => fits(tight, SHAPES[s]))).toBe(true);
  expect(deal(draw('.#.#.#', '#.#.#.', '.#.#.#', '#.#.#.', '.#.#.#', '#.#.#.'), Math.random)).toBeNull();
  expect(SWAP_PENALTY).toBeGreaterThan(0);
});

test('pointing at an edge cell keeps the piece inside', () => {
  const board = createBoard(6);
  for (const s of SHAPES)
    for (let i = 0; i < 36; i++) expect(canPlace(board, s, placementAt(board, s, { x: i % 6, y: Math.floor(i / 6) }))).toBe(true);
  expect(placements(board, SHAPES[shape('O')])).toHaveLength(25);
});

test('the streak grows with consecutive moves, multiplies by how many there are and breaks when time runs out', () => {
  expect([1, 2, 3, 4, 5, 6, 9].map(streakTimes)).toEqual([1, 2, 2, 3, 3, 4, 4]);
  expect(nextStreak(0, null)).toBe(1);
  expect(nextStreak(3, STREAK_SECONDS)).toBe(4);
  expect(nextStreak(3, STREAK_SECONDS + 0.1)).toBe(1);
});

test('on a rectangular board its rows and columns count', () => {
  const wide = createBoard(7, 5);
  expect(wide.cells).toHaveLength(35);
  expect(canPlace(wide, SHAPES[shape('I')], { x: 3, y: 4 })).toBe(true);
  expect(canPlace(wide, SHAPES[shape('I')], { x: 4, y: 4 })).toBe(false);
  // A row of seven and a column of five at once
  const move = place(draw('#......', '#......', '#......', '.......', '..#####'), shape('V'), { x: 0, y: 3 });
  expect(move.lines).toBe(2);
  expect(move.cleared).toHaveLength(7 + 5 - 1);
});
