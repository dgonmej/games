/*
 * The Erasmus+ map: node scripts/europe.mjs ne_50m_admin_0_countries.geojson
 * The outlines are from Natural Earth (public domain): https://github.com/nvkelso/natural-earth-vector
 * Projects the countries, clips them to what is visible and leaves one path per country. Run by hand.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { FRAME, project } from '../src/games/erasmusplus/projection.ts';

const MARGIN = 60;
const MIN = -MARGIN;
const MAX = { x: FRAME.width + MARGIN, y: FRAME.height + MARGIN };
const { features } = JSON.parse(readFileSync(process.argv[2], 'utf8'));

/** Clips an outline along one side (Sutherland-Hodgman) */
function cut(ring, axis, limit, keepLess) {
  const inside = (p) => (keepLess ? p[axis] <= limit : p[axis] >= limit);
  const out = [];
  ring.forEach((b, i) => {
    const a = ring.at(i - 1);
    if (inside(a) !== inside(b)) {
      const t = (limit - a[axis]) / (b[axis] - a[axis]);
      out.push({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });
    }
    if (inside(b)) out.push(b);
  });
  return out;
}

function path(ring) {
  // What lies on the other side of the world cannot be projected properly
  if (ring.some(([lon, lat]) => lat < -30 || lon < -100 || lon > 150)) return '';
  let points = ring.slice(0, -1).map(([lon, lat]) => project(lat, lon));
  for (const [axis, limit, less] of [['x', MIN, false], ['x', MAX.x, true], ['y', MIN, false], ['y', MAX.y, true]]) points = points.length ? cut(points, axis, limit, less) : points;
  const round = points.map((p) => [Math.round(p.x), Math.round(p.y)]).filter((p, i, all) => i === 0 || p[0] !== all[i - 1][0] || p[1] !== all[i - 1][1]);
  if (round.length < 3) return '';
  return `M${round[0]}l${round.slice(1).map((p, i) => [p[0] - round[i][0], p[1] - round[i][1]].join(' ').replace(' -', '-')).join(' ').replaceAll(' -', '-')}z`;
}

const countries = {};
for (const { properties, geometry } of features) {
  const polygons = geometry.type === 'Polygon' ? [geometry.coordinates] : geometry.coordinates;
  const d = polygons.flat().map(path).join('');
  if (d) countries[properties.ADM0_A3] = d;
}
const json = JSON.stringify(countries, null, 1);
writeFileSync(new URL('../src/games/erasmusplus/europe.json', import.meta.url), `${json}\n`);
console.log(Object.keys(countries).length, 'países,', json.length, 'bytes');
