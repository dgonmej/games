/*
 * The board on the home page and in the share image: 8 × 4 cells covered by eight pieces, one per
 * project. Each number is the project (its position in projects.ts); the bottom ones drop first.
 */
const LAYOUT = ['77775666', '04455536', '04412233', '00111223'];

export const COLS = 8;
export const ROWS = 4;
/** Side of a cell */
export const STEP = 20;

/** The [x, y] cells of a project's piece, on the board */
const cellsOf = (index: number) => LAYOUT.flatMap((row, y) => [...row].flatMap((n, x) => (Number(n) === index ? [[x, y]] : [])));

/** The outline of some cells: of a piece, with a gap around it (`inset`) and rounded corners */
function outline(cells: number[][], inset = 1.2, radius = 4.5) {
  const has = (x: number, y: number) => cells.some((c) => c[0] === x && c[1] === y);
  // The sides facing out, clockwise: from each corner, the next one
  const next = new Map<string, number[]>();
  for (const [x, y] of cells) {
    if (!has(x, y - 1)) next.set(`${x},${y}`, [x + 1, y]);
    if (!has(x + 1, y)) next.set(`${x + 1},${y}`, [x + 1, y + 1]);
    if (!has(x, y + 1)) next.set(`${x + 1},${y + 1}`, [x, y + 1]);
    if (!has(x - 1, y)) next.set(`${x},${y + 1}`, [x, y]);
  }
  const points: number[][] = [];
  const start = next.values().next().value!;
  for (let p = start, i = 0; i === 0 || p !== start; p = next.get(`${p}`)!, i++) points.push(p);

  const path: string[] = [];
  points.forEach((p, i) => {
    const before = points.at(i - 1)!;
    const after = points[(i + 1) % points.length];
    const [ax, ay] = [p[0] - before[0], p[1] - before[1]];
    const [bx, by] = [after[0] - p[0], after[1] - p[1]];
    if (ax === bx && ay === by) return;
    // Inwards is to the right of the direction of travel: add the offsets of the two sides that meet at the corner
    const x = p[0] * STEP + inset * (-ay - by);
    const y = p[1] * STEP + inset * (ax + bx);
    path.push(`${path.length ? 'L' : 'M'}${x - ax * radius} ${y - ay * radius}Q${x} ${y} ${x + bx * radius} ${y + by * radius}`);
  });
  return `${path.join('')}Z`;
}

/** A project's piece in its place on the board; with `turned`, the board stood upright (4 × 8) */
export const boardPiece = (index: number, turned = false) => outline(cellsOf(index).map(([x, y]) => (turned ? [y, x] : [x, y])));

/** The piece on its own, from the corner, with its size */
export function piece(index: number) {
  const cells = cellsOf(index);
  const left = Math.min(...cells.map((c) => c[0]));
  const top = Math.min(...cells.map((c) => c[1]));
  const own = cells.map(([x, y]) => [x - left, y - top]);
  return { path: outline(own), width: (Math.max(...own.map((c) => c[0])) + 1) * STEP, height: (Math.max(...own.map((c) => c[1])) + 1) * STEP };
}

/** The piece's coral: between the light and the bright ends of the brand gradient, so they can be told apart */
const FROM = [253, 164, 164];
const TO = [244, 63, 94];
export const pieceColor = (index: number) => {
  // In steps of three, so neighboring pieces do not get consecutive tones
  const t = ((index * 3) % 8) / 7;
  return `rgb(${FROM.map((c, i) => Math.round(c + (TO[i] - c) * t)).join(' ')})`;
};
