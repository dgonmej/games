/*
 * El tablero de la portada y de la imagen al compartir: 8 × 4 casillas cubiertas por ocho piezas, una por
 * proyecto. Cada número es el proyecto (su posición en projects.ts); las de abajo caen primero.
 */
const LAYOUT = ['77775666', '04455536', '04412233', '00111223'];

export const COLS = 8;
export const ROWS = 4;
/** Lado de la casilla */
export const STEP = 20;

/** Las casillas [x, y] de la pieza de un proyecto, en el tablero */
const cellsOf = (index: number) => LAYOUT.flatMap((row, y) => [...row].flatMap((n, x) => (Number(n) === index ? [[x, y]] : [])));

/** El contorno de unas casillas: de una pieza, con un hueco alrededor (`inset`) y las esquinas redondeadas */
function outline(cells: number[][], inset = 1.2, radius = 4.5) {
  const has = (x: number, y: number) => cells.some((c) => c[0] === x && c[1] === y);
  // Los lados que dan fuera, en el sentido del reloj: de cada esquina, la siguiente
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
    // Hacia dentro es a la derecha del avance: se suma lo de los dos lados que se juntan en la esquina
    const x = p[0] * STEP + inset * (-ay - by);
    const y = p[1] * STEP + inset * (ax + bx);
    path.push(`${path.length ? 'L' : 'M'}${x - ax * radius} ${y - ay * radius}Q${x} ${y} ${x + bx * radius} ${y + by * radius}`);
  });
  return `${path.join('')}Z`;
}

/** La pieza de un proyecto en su sitio del tablero; con `turned`, el tablero puesto de pie (4 × 8) */
export const boardPiece = (index: number, turned = false) => outline(cellsOf(index).map(([x, y]) => (turned ? [y, x] : [x, y])));

/** La pieza suelta, desde la esquina, con su tamaño */
export function piece(index: number) {
  const cells = cellsOf(index);
  const left = Math.min(...cells.map((c) => c[0]));
  const top = Math.min(...cells.map((c) => c[1]));
  const own = cells.map(([x, y]) => [x - left, y - top]);
  return { path: outline(own), width: (Math.max(...own.map((c) => c[0])) + 1) * STEP, height: (Math.max(...own.map((c) => c[1])) + 1) * STEP };
}

/** Coral de la pieza: entre el claro y el vivo del degradado de la marca, para que se distingan unas de otras */
const FROM = [253, 164, 164];
const TO = [244, 63, 94];
export const pieceColor = (index: number) => {
  // De tres en tres, para que las piezas vecinas no tengan tonos seguidos
  const t = ((index * 3) % 8) / 7;
  return `rgb(${FROM.map((c, i) => Math.round(c + (TO[i] - c) * t)).join(' ')})`;
};
