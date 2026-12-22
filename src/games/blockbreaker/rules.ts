/*
 * BlockBreaker's rules, with nothing about the screen: board, pieces, lines, points and streaks.
 * Pieces are not rotated while playing: each orientation of a shape is a different piece.
 */
export type Level = 'easy' | 'medium' | 'hard';

/** The level sets the time; the board is chosen separately, and starts at the level's size */
export const LEVELS: Record<Level, { size: number; seconds: number }> = {
  easy: { size: 10, seconds: 180 },
  medium: { size: 8, seconds: 120 },
  hard: { size: 6, seconds: 60 },
};

/** Possible board sides, in cells: it can be rectangular */
export const MIN_SIDE = 5;
export const MAX_SIDE = 12;
export const isSide = (n: unknown): n is number => Number.isInteger(n) && (n as number) >= MIN_SIDE && (n as number) <= MAX_SIDE;

export const TRAY = 3;
export const POINTS_PER_CELL = 10;
/** Seconds it costs to swap the pieces when none fits */
export const SWAP_PENALTY = 5;

export interface Point {
  x: number;
  y: number;
}

export interface Shape {
  /** The shape: it gives the color and the name, and is the same in all its orientations */
  id: string;
  /** Degrees it is rotated */
  turn: number;
  cells: Point[];
  width: number;
  height: number;
}

/** A shape in all its distinct orientations: each one is a piece */
function shape(id: string, positions: number, ...rows: string[]): Shape[] {
  return Array.from({ length: positions }, (_, i) => {
    const current = rows;
    rows = [...current[0]].map((_, x) => current.map((row) => row[x]).reverse().join(''));
    return {
      id,
      turn: i * 90,
      cells: current.flatMap((row, y) => [...row].flatMap((c, x) => (c === '#' ? [{ x, y }] : []))),
      width: current[0].length,
      height: current.length,
    };
  });
}

export const SHAPES: Shape[] = [
  // The original's seven shapes, which only came in one orientation
  ...shape('O', 1, '##', '##'),
  ...shape('I', 2, '####'),
  ...shape('T', 4, '###', '.#.'),
  ...shape('S', 2, '.##', '##.'),
  ...shape('Z', 2, '##.', '.##'),
  ...shape('L', 4, '#.', '#.', '##'),
  ...shape('J', 4, '.#', '.#', '##'),
  // The new ones
  ...shape('I2', 2, '##'),
  ...shape('I3', 2, '###'),
  ...shape('V', 4, '#.', '##'),
  ...shape('X', 1, '.#.', '###', '.#.'),
];

/** Each cell, row by row, holds the piece that occupies it (its index in SHAPES) or null */
export interface Board {
  width: number;
  height: number;
  cells: (number | null)[];
}

export const createBoard = (width: number, height = width): Board => ({ width, height, cells: Array(width * height).fill(null) });

const at = (board: Board, x: number, y: number) => y * board.width + x;
const shapeCells = (board: Board, s: Shape, p: Point) => s.cells.map((c) => at(board, p.x + c.x, p.y + c.y));
export const pointOf = (board: Board, i: number): Point => ({ x: i % board.width, y: Math.floor(i / board.width) });

export function canPlace(board: Board, s: Shape, p: Point) {
  if (p.x < 0 || p.y < 0 || p.x + s.width > board.width || p.y + s.height > board.height) return false;
  return shapeCells(board, s, p).every((i) => board.cells[i] === null);
}

export function placements(board: Board, s: Shape): Point[] {
  return board.cells.map((_, i) => pointOf(board, i)).filter((p) => canPlace(board, s, p));
}

export const fits = (board: Board, s: Shape) => placements(board, s).length > 0;

export interface Move {
  board: Board;
  /** Cells the piece occupies */
  placed: number[];
  /** Cells that are cleared, without repeating those at crossings */
  cleared: number[];
  lines: number;
  points: number;
}

/** Places the piece (it must fit) and clears the full rows and columns at once */
export function place(board: Board, shapeIndex: number, p: Point): Move {
  const { width, height } = board;
  const s = SHAPES[shapeIndex];
  const placed = shapeCells(board, s, p);
  const cells = [...board.cells];
  for (const i of placed) cells[i] = shapeIndex;

  const range = (n: number) => Array.from({ length: n }, (_, i) => i);
  const rows = range(height).map((y) => range(width).map((x) => y * width + x));
  const columns = range(width).map((x) => range(height).map((y) => y * width + x));
  const full = [...rows, ...columns].filter((line) => line.every((i) => cells[i] !== null));
  const cleared = [...new Set(full.flat())];
  for (const i of cleared) cells[i] = null;

  return { board: { width, height, cells }, placed, cleared, lines: full.length, points: cleared.length * POINTS_PER_CELL * full.length };
}

/** Three random pieces. If any fits, at least one of the three does too; if none fits, null */
export function deal(board: Board, random = Math.random): number[] | null {
  const any = <T>(from: T[]) => from[Math.floor(random() * from.length)];
  // First the shape and then the orientation: otherwise the ones with four would come up most
  const pick = (from: number[]) => {
    const id = any([...new Set(from.map((i) => SHAPES[i].id))]);
    return any(from.filter((i) => SHAPES[i].id === id));
  };
  const all = SHAPES.map((_, i) => i);
  const valid = all.filter((i) => fits(board, SHAPES[i]));
  if (!valid.length) return null;
  const tray = Array.from({ length: TRAY }, () => pick(all));
  if (!tray.some((i) => valid.includes(i))) tray[Math.floor(random() * TRAY)] = pick(valid);
  return tray;
}

/**
 * Where to put the piece when pointing at a cell: the spot that covers it and leaves it most centered on it.
 * If none that covers it is valid, the centered one, even if it does not fit (to show that it cannot go there).
 */
export function placementAt(board: Board, s: Shape, target: Point): Point {
  const distance = (p: Point) => Math.hypot(p.x + (s.width - 1) / 2 - target.x, p.y + (s.height - 1) / 2 - target.y);
  const options = s.cells.map((c) => ({ x: target.x - c.x, y: target.y - c.y })).sort((a, b) => distance(a) - distance(b));
  return options.find((p) => canPlace(board, s, p)) ?? clampTo(board, s, options[0]);
}

/** The closest position that keeps the piece inside the board */
export const clampTo = (board: Board, s: Shape, p: Point): Point => ({
  x: Math.min(Math.max(p.x, 0), board.width - s.width),
  y: Math.min(Math.max(p.y, 0), board.height - s.height),
});

// ---------- Rachas

/**
 * Streak: consecutive moves that complete some line, with no more than STREAK_SECONDS between one and the
 * next. Depending on how many there are, points are multiplied; if the time runs out, it goes back to zero.
 * Completing several lines at once is already rewarded separately (see place), so here each move counts once.
 */
export const STREAK_SECONDS = 8;
export const STREAK_STEPS = [
  { moves: 2, times: 2 },
  { moves: 4, times: 3 },
  { moves: 6, times: 4 },
];

/** The multiplier for a streak of that many moves: 1 if it is not a streak yet */
export const streakTimes = (moves: number) => STREAK_STEPS.findLast((step) => moves >= step.moves)?.times ?? 1;

/** The streak's moves after another one that completes lines, «gap» seconds after the previous one (or null if there was none) */
export const nextStreak = (current: number, gap: number | null) => (gap !== null && gap <= STREAK_SECONDS ? current + 1 : 1);
