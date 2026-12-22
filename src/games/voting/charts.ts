/*
 * The three charts, in SVG. In the pie and the donut each slice is a piece of the poster or photo: ten colors would be indistinguishable.
 * Whatever has votes carries data-mark, to highlight it on hover.
 */
import { REST, type Result } from './votes.ts';

export type Chart = 'bars' | 'pie' | 'donut';

/** Side of the drawing */
export const SIZE = 360;
const RADIUS = 172;
const HOLE = 84;
const GAP = 3;
/** The columns that fit */
export const COLUMNS = 10;

const round = (n: number) => Math.round(n * 100) / 100;
const point = (r: number, turn: number) => [round(SIZE / 2 + r * Math.sin(turn * 2 * Math.PI)), round(SIZE / 2 - r * Math.cos(turn * 2 * Math.PI))];

/** A slice between two turns (0 at the top, 1 when complete), with or without a hole */
export function slicePath(from: number, to: number, hole: number) {
  const ring = (r: number) => `M${SIZE / 2} ${SIZE / 2 - r}a${r} ${r} 0 1 1 0 ${2 * r}a${r} ${r} 0 1 1 0 ${-2 * r}z`;
  if (to - from > 0.9999) return ring(RADIUS) + (hole ? ring(hole) : '');
  const large = to - from > 0.5 ? 1 : 0;
  const [x1, y1] = point(RADIUS, from);
  const [x2, y2] = point(RADIUS, to);
  const [x3, y3] = point(hole, to);
  const [x4, y4] = point(hole, from);
  return `M${x1} ${y1}A${RADIUS} ${RADIUS} 0 ${large} 1 ${x2} ${y2}L${x3} ${y3}${hole ? `A${hole} ${hole} 0 ${large} 0 ${x4} ${y4}` : ''}z`;
}

/** The rectangle the slice takes up, to fit the poster into it */
function box(from: number, to: number, hole: number) {
  const points = Array.from({ length: 33 }, (_, i) => from + ((to - from) * i) / 32).flatMap((turn) => [point(RADIUS, turn), point(hole, turn)]);
  const xs = points.map((p) => p[0]);
  const ys = points.map((p) => p[1]);
  const [x, y] = [Math.min(...xs), Math.min(...ys)];
  return { x, y, width: round(Math.max(...xs) - x), height: round(Math.max(...ys) - y) };
}

function round360(results: Result[], hole: number, poster: (id: string) => string, percent: (share: number) => string) {
  let turn = 0;
  const voted = results.filter((r) => r.votes);
  const slices = voted.map((r) => {
    const from = turn;
    const to = (turn += r.share);
    const b = box(from, to, hole);
    const d = slicePath(from, to, hole);
    const [cx, cy] = voted.length === 1 ? [SIZE / 2, SIZE - 56] : point(hole ? (RADIUS + hole) / 2 : RADIUS * 0.66, (from + to) / 2);
    // Only where it fits; the rest is in the table
    const label = r.share >= 0.1 ? `<g class="label"><rect x="${cx - 27}" y="${cy - 14}" width="54" height="28" rx="14"/><text x="${cx}" y="${cy + 5.5}">${percent(r.share)}</text></g>` : '';
    return `<g data-mark="${r.id}"><clipPath id="slice-${r.id}"><path clip-rule="evenodd" d="${d}"/></clipPath>${r.id === REST ? `<path class="rest" fill-rule="evenodd" d="${d}"/>` : `<image href="${poster(r.id)}" x="${b.x}" y="${b.y}" width="${b.width}" height="${b.height}" preserveAspectRatio="xMidYMin slice" clip-path="url(#slice-${r.id})"/>`}<path class="${voted.length > 1 ? 'edge' : 'hit'}" fill-rule="evenodd" d="${d}" stroke-width="${GAP}"/>${label}</g>`;
  });
  return slices.join('');
}

/** Columns over the posters, in the order of `order`, and always with room for ten */
function bars(results: Result[], order: string[], poster: (id: string) => string) {
  const step = SIZE / COLUMNS;
  const start = (SIZE - step * order.length) / 2;
  const top = 24;
  const base = SIZE - 56;
  const max = Math.max(...results.map((r) => r.votes), 1);
  const columns = order.map((id, i) => {
    const { votes } = results.find((r) => r.id === id)!;
    const height = round(((base - top) * votes) / max);
    const x = start + i * step;
    const y = round(base - height);
    const left = x + (step - 22) / 2;
    const bar = votes ? `<path class="bar" d="M${left} ${base}V${y + 4}q0-4 4-4h14q4 0 4 4V${base}z"/><text x="${x + step / 2}" y="${y - 7}">${votes}</text>` : '';
    const at = `x="${x + 2}" y="${base + 6}" width="${step - 4}" height="${(step - 4) * 1.5}"`;
    const thumb = id === REST ? `<rect class="rest" ${at}/>` : `<image href="${poster(id)}" ${at} preserveAspectRatio="xMidYMid slice"${votes ? '' : ' opacity="0.45"'}/>`;
    return `<g data-mark="${id}"><rect class="hit" x="${x}" width="${step}" height="${SIZE}"/>${bar}${thumb}</g>`;
  });
  return `${columns.join('')}<path class="axis" d="M0 ${base + 0.5}H${SIZE}"/>`;
}

interface Options {
  order: string[];
  poster: (id: string) => string;
  percent: (share: number) => string;
  /** What goes in the donut's hole: the total and its name */
  total: [number: string, unit: string];
}

export function draw(chart: Chart, results: Result[], { order, poster, percent, total }: Options) {
  if (chart === 'bars') return bars(results, order, poster);
  const hole = chart === 'donut' ? HOLE : 0;
  const center = hole ? `<text class="total" x="${SIZE / 2}" y="${SIZE / 2 + 8}">${total[0]}</text><text class="unit" x="${SIZE / 2}" y="${SIZE / 2 + 32}">${total[1]}</text>` : '';
  return round360(results, hole, poster, percent) + center;
}
