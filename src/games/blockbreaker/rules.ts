/*
 * Las reglas de BlockBreaker, sin nada de pantalla: tablero, figuras, líneas, puntos y rachas.
 * Las figuras no se giran al jugar: cada posición de una forma es una figura distinta.
 */
export type Level = 'easy' | 'medium' | 'hard';

/** El nivel marca el tiempo; el tablero se elige aparte, y empieza con el tamaño del nivel */
export const LEVELS: Record<Level, { size: number; seconds: number }> = {
  easy: { size: 10, seconds: 180 },
  medium: { size: 8, seconds: 120 },
  hard: { size: 6, seconds: 60 },
};

/** Lados posibles del tablero, en casillas: puede ser rectangular */
export const MIN_SIDE = 5;
export const MAX_SIDE = 12;
export const isSide = (n: unknown): n is number => Number.isInteger(n) && (n as number) >= MIN_SIDE && (n as number) <= MAX_SIDE;

export const TRAY = 3;
export const POINTS_PER_CELL = 10;
/** Segundos que cuesta cambiar las figuras cuando ninguna cabe */
export const SWAP_PENALTY = 5;

export interface Point {
  x: number;
  y: number;
}

export interface Shape {
  /** La forma: da el color y el nombre, y es la misma en todas sus posiciones */
  id: string;
  /** Grados que está girada */
  turn: number;
  cells: Point[];
  width: number;
  height: number;
}

/** Una forma en todas sus posiciones distintas: cada una es una figura */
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
  // Las siete formas del original, que solo salían en una posición
  ...shape('O', 1, '##', '##'),
  ...shape('I', 2, '####'),
  ...shape('T', 4, '###', '.#.'),
  ...shape('S', 2, '.##', '##.'),
  ...shape('Z', 2, '##.', '.##'),
  ...shape('L', 4, '#.', '#.', '##'),
  ...shape('J', 4, '.#', '.#', '##'),
  // Las nuevas
  ...shape('I2', 2, '##'),
  ...shape('I3', 2, '###'),
  ...shape('V', 4, '#.', '##'),
  ...shape('X', 1, '.#.', '###', '.#.'),
];

/** Cada casilla, fila a fila, guarda la figura que la ocupa (su posición en SHAPES) o null */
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
  /** Casillas que ocupa la figura */
  placed: number[];
  /** Casillas que se vacían, sin repetir las de los cruces */
  cleared: number[];
  lines: number;
  points: number;
}

/** Coloca la figura (tiene que caber) y vacía a la vez las filas y columnas completas */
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

/** Tres figuras al azar. Si alguna cabe, al menos una de las tres también; si no cabe ninguna, null */
export function deal(board: Board, random = Math.random): number[] | null {
  const any = <T>(from: T[]) => from[Math.floor(random() * from.length)];
  // Primero la forma y luego la posición: si no, saldrían sobre todo las que tienen cuatro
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
 * Dónde poner la figura al señalar una casilla: el sitio que la cubre y la deja más centrada en ella.
 * Si ninguno que la cubra vale, el centrado, aunque no quepa (para enseñar que no se puede).
 */
export function placementAt(board: Board, s: Shape, target: Point): Point {
  const distance = (p: Point) => Math.hypot(p.x + (s.width - 1) / 2 - target.x, p.y + (s.height - 1) / 2 - target.y);
  const options = s.cells.map((c) => ({ x: target.x - c.x, y: target.y - c.y })).sort((a, b) => distance(a) - distance(b));
  return options.find((p) => canPlace(board, s, p)) ?? clampTo(board, s, options[0]);
}

/** La posición más cercana que deja la figura dentro del tablero */
export const clampTo = (board: Board, s: Shape, p: Point): Point => ({
  x: Math.min(Math.max(p.x, 0), board.width - s.width),
  y: Math.min(Math.max(p.y, 0), board.height - s.height),
});

// ---------- Rachas

/**
 * Racha: jugadas seguidas que completan alguna línea, sin dejar pasar más de STREAK_SECONDS entre una y la
 * siguiente. Según cuántas lleva, los puntos se multiplican; si se pasa el tiempo, vuelve a cero.
 * Completar varias líneas a la vez ya se premia aparte (ver place), así que aquí cuenta cada jugada una vez.
 */
export const STREAK_SECONDS = 8;
export const STREAK_STEPS = [
  { moves: 2, times: 2 },
  { moves: 4, times: 3 },
  { moves: 6, times: 4 },
];

/** Lo que multiplica una racha de tantas jugadas: 1 si aún no es racha */
export const streakTimes = (moves: number) => STREAK_STEPS.findLast((step) => moves >= step.moves)?.times ?? 1;

/** Las jugadas de la racha tras otra que completa líneas, con «gap» segundos desde la anterior (o null si no había) */
export const nextStreak = (current: number, gap: number | null) => (gap !== null && gap <= STREAK_SECONDS ? current + 1 : 1);
