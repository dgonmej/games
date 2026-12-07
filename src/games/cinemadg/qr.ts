/*
 * Generador de códigos QR (ISO/IEC 18004): texto en modo byte, corrección de errores M y versiones 1 a 10 (hasta 213 bytes),
 * de sobra para la dirección de una entrada. Devuelve la cuadrícula: true es un módulo oscuro.
 */

/** Por versión: módulos de corrección por bloque, y cuántos bloques hay de cada número de datos */
const VERSIONS: { ec: number; blocks: [count: number, data: number][]; align: number[] }[] = [
  { ec: 10, blocks: [[1, 16]], align: [] },
  { ec: 16, blocks: [[1, 28]], align: [6, 18] },
  { ec: 26, blocks: [[1, 44]], align: [6, 22] },
  { ec: 18, blocks: [[2, 32]], align: [6, 26] },
  { ec: 24, blocks: [[2, 43]], align: [6, 30] },
  { ec: 16, blocks: [[4, 27]], align: [6, 34] },
  { ec: 18, blocks: [[4, 31]], align: [6, 22, 38] },
  { ec: 22, blocks: [[2, 38], [2, 39]], align: [6, 24, 42] },
  { ec: 22, blocks: [[3, 36], [2, 37]], align: [6, 26, 46] },
  { ec: 26, blocks: [[4, 43], [1, 44]], align: [6, 28, 50] },
];

const MASKS: ((x: number, y: number) => boolean)[] = [
  (x, y) => (x + y) % 2 === 0,
  (_, y) => y % 2 === 0,
  (x) => x % 3 === 0,
  (x, y) => (x + y) % 3 === 0,
  (x, y) => (Math.floor(x / 3) + Math.floor(y / 2)) % 2 === 0,
  (x, y) => ((x * y) % 2) + ((x * y) % 3) === 0,
  (x, y) => (((x * y) % 2) + ((x * y) % 3)) % 2 === 0,
  (x, y) => (((x + y) % 2) + ((x * y) % 3)) % 2 === 0,
];

// ---------- Corrección de errores: Reed-Solomon en GF(256)

const EXP: number[] = [];
const LOG: number[] = [];
for (let i = 0, x = 1; i < 255; i++) {
  EXP[i] = x;
  LOG[x] = i;
  x = x & 128 ? (x << 1) ^ 0x11d : x << 1;
}
const multiply = (a: number, b: number) => (a && b ? EXP[(LOG[a] + LOG[b]) % 255] : 0);

function correction(data: number[], length: number) {
  let generator = [1];
  for (let i = 0; i < length; i++) generator = [...generator, 0].map((c, j) => c ^ (j ? multiply(generator[j - 1], EXP[i]) : 0));
  const rest = [...data, ...Array<number>(length).fill(0)];
  for (let i = 0; i < data.length; i++) {
    const factor = rest[i];
    generator.forEach((c, j) => (rest[i + j] ^= multiply(c, factor)));
  }
  return rest.slice(data.length);
}

// ---------- Datos: cabecera, texto, relleno y bloques intercalados

const capacity = (v: (typeof VERSIONS)[number]) => v.blocks.reduce((n, [count, data]) => n + count * data, 0);

function codewords(bytes: Uint8Array, version: number) {
  const spec = VERSIONS[version - 1];
  const total = capacity(spec);
  const bits: number[] = [];
  const push = (value: number, length: number) => {
    for (let i = length - 1; i >= 0; i--) bits.push((value >> i) & 1);
  };
  push(0b0100, 4);
  push(bytes.length, version < 10 ? 8 : 16);
  bytes.forEach((b) => push(b, 8));
  push(0, Math.min(4, total * 8 - bits.length));
  while (bits.length % 8) bits.push(0);
  const data: number[] = [];
  for (let i = 0; i < bits.length; i += 8) data.push(parseInt(bits.slice(i, i + 8).join(''), 2));
  for (let pad = 0xec; data.length < total; pad ^= 0xec ^ 0x11) data.push(pad);

  let from = 0;
  const blocks = spec.blocks.flatMap(([count, length]) => Array.from({ length: count }, () => data.slice(from, (from += length))));
  const weave = (lists: number[][]) => Array.from({ length: Math.max(...lists.map((l) => l.length)) }, (_, i) => lists.flatMap((l) => (i < l.length ? [l[i]] : []))).flat();
  return [...weave(blocks), ...weave(blocks.map((b) => correction(b, spec.ec)))];
}

// ---------- La cuadrícula

/** Resto de dividir entre el polinomio, para la información de formato y de versión */
function remainder(value: number, polynomial: number, degree: number) {
  let rest = value << degree;
  for (let bit = 31 - Math.clz32(rest); bit >= degree; bit = 31 - Math.clz32(rest)) rest ^= polynomial << (bit - degree);
  return rest;
}

function penalty(grid: boolean[][]) {
  const size = grid.length;
  let points = 0;
  let dark = 0;
  const lines = [...grid, ...grid.map((_, x) => grid.map((row) => row[x]))];
  for (const line of lines) {
    const text = line.map(Number).join('');
    for (const run of text.match(/0{5,}|1{5,}/g) ?? []) points += run.length - 2;
    for (let i = 0; i + 11 <= size; i++) if (['10111010000', '00001011101'].includes(text.slice(i, i + 11))) points += 40;
  }
  for (let y = 0; y < size; y++)
    for (let x = 0; x < size; x++) {
      dark += Number(grid[y][x]);
      if (x && y && grid[y][x] === grid[y - 1][x] && grid[y][x] === grid[y][x - 1] && grid[y][x] === grid[y - 1][x - 1]) points += 3;
    }
  return points + Math.floor(Math.abs((dark * 100) / (size * size) - 50) / 5) * 10;
}

export function createQr(text: string): boolean[][] {
  const bytes = new TextEncoder().encode(text);
  const version = VERSIONS.findIndex((v, i) => bytes.length + (i < 9 ? 2 : 3) <= capacity(v)) + 1;
  if (!version) throw new RangeError(`Demasiado largo para el QR: ${bytes.length} bytes`);
  const size = version * 4 + 17;
  const grid = Array.from({ length: size }, () => Array<boolean>(size).fill(false));
  const fixed = Array.from({ length: size }, () => Array<boolean>(size).fill(false));
  const set = (x: number, y: number, dark: boolean) => {
    if (x < 0 || y < 0 || x >= size || y >= size) return;
    grid[y][x] = dark;
    fixed[y][x] = true;
  };
  /** Cuadrados concéntricos; `light` son las distancias al centro que van en claro */
  const square = (cx: number, cy: number, radius: number, light: number[]) => {
    for (let dy = -radius; dy <= radius; dy++) for (let dx = -radius; dx <= radius; dx++) set(cx + dx, cy + dy, !light.includes(Math.max(Math.abs(dx), Math.abs(dy))));
  };

  for (let i = 0; i < size; i++) {
    set(6, i, i % 2 === 0);
    set(i, 6, i % 2 === 0);
  }
  const { align } = VERSIONS[version - 1];
  const last = align.length - 1;
  align.forEach((y, i) => align.forEach((x, j) => !((!i && !j) || (!i && j === last) || (i === last && !j)) && square(x, y, 2, [1])));
  for (const [x, y] of [[3, 3], [size - 4, 3], [3, size - 4]]) square(x, y, 4, [2, 4]);

  const drawFormat = (mask: number) => {
    // El nivel M es 00, así que solo queda la máscara
    const bits = ((mask << 10) | remainder(mask, 0x537, 10)) ^ 0x5412;
    for (let i = 0; i < 15; i++) {
      const dark = Boolean((bits >> i) & 1);
      if (i < 8) set(size - 1 - i, 8, dark);
      else set(8, size - 15 + i, dark);
      if (i < 6) set(8, i, dark);
      else if (i < 8) set(8, i + 1, dark);
      else if (i === 8) set(7, 8, dark);
      else set(14 - i, 8, dark);
    }
    set(8, size - 8, true);
  };
  drawFormat(0);
  if (version >= 7) {
    const bits = (version << 12) | remainder(version, 0x1f25, 12);
    for (let i = 0; i < 18; i++) {
      const dark = Boolean((bits >> i) & 1);
      const a = size - 11 + (i % 3);
      const b = Math.floor(i / 3);
      set(a, b, dark);
      set(b, a, dark);
    }
  }

  // Los datos, en zigzag de dos columnas desde la esquina de abajo a la derecha
  const bits = codewords(bytes, version).flatMap((c) => Array.from({ length: 8 }, (_, i) => Boolean((c >> (7 - i)) & 1)));
  let at = 0;
  for (let right = size - 1, up = true; right > 0; right -= 2, up = !up) {
    if (right === 6) right--;
    for (let i = 0; i < size; i++) {
      const y = up ? size - 1 - i : i;
      for (const x of [right, right - 1]) if (!fixed[y][x]) grid[y][x] = bits[at++] ?? false;
    }
  }

  const flip = (mask: number) => grid.forEach((row, y) => row.forEach((dark, x) => !fixed[y][x] && MASKS[mask](x, y) && (row[x] = !dark)));
  const scores = MASKS.map((_, mask) => {
    flip(mask);
    drawFormat(mask);
    const points = penalty(grid);
    flip(mask);
    return points;
  });
  const best = scores.indexOf(Math.min(...scores));
  flip(best);
  drawFormat(best);
  return grid;
}

/** El QR en un solo trazo de SVG, con el margen claro de cuatro módulos que pide la norma */
export function qrPath(grid: boolean[][]) {
  const d = grid.flatMap((row, y) => row.flatMap((dark, x) => (dark ? [`M${x + 4} ${y + 4}h1v1h-1z`] : []))).join('');
  return { d, size: grid.length + 8 };
}
