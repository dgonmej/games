/* The original's data (city, country, mobility type and course) and how they are filtered. They are in data.json. */
import type { Lang } from '../../lib/i18n.ts';
import data from './data.json' with { type: 'json' };
import { FRAME, project, type Point } from './projection.ts';

export const KINDS = ['staff', 'intermediate', 'higher'] as const;
export type Kind = (typeof KINDS)[number];
type Name = Record<Lang, string>;

export interface Stay {
  kind: Kind;
  course: string;
}

export interface City extends Point {
  id: string;
  country: string;
  name: Name;
  stays: Stay[];
}

/** Empty means «all» */
export interface Filters {
  kind: string;
  course: string;
  country: string;
}

export const countries: Record<string, Name> = data.countries;
export const courses: Record<string, Name> = data.courses;
export const cities: City[] = data.cities.map(({ id, country, es, en, lat, lon, stays }) => ({
  id,
  country,
  name: { es, en },
  ...project(lat, lon),
  stays: stays.map((s) => {
    const [kind, course] = s.split(' ');
    return { kind: kind as Kind, course };
  }),
}));

/** The starting point, in Santa Cruz de Tenerife: everyone sets off from there */
export const HOME = project(28.4636, -16.2518);

export const NONE: Filters = { kind: '', course: '', country: '' };

const fits = (stay: Stay, f: Filters) => (!f.kind || stay.kind === f.kind) && (!f.course || stay.course === f.course);

/** The matching cities, each with only its matching stays */
export const search = (f: Filters): City[] =>
  cities
    .filter((c) => !f.country || c.country === f.country)
    .map((c) => ({ ...c, stays: c.stays.filter((s) => fits(s, f)) }))
    .filter((c) => c.stays.length);

/** What can be picked in each filter given the other two: that way a search never comes up empty */
export function choices(f: Filters) {
  const of = (key: keyof Filters) => search({ ...f, [key]: '' });
  return {
    kind: new Set<string>(of('kind').flatMap((c) => c.stays.map((s) => s.kind))),
    course: new Set(of('course').flatMap((c) => c.stays.map((s) => s.course))),
    country: new Set(of('country').map((c) => c.country)),
  };
}

// ---------- The map

export interface View {
  scale: number;
  x: number;
  y: number;
}

const MIN_WIDTH = 420; // km: any closer and the outlines look rough

/** The view that shows all those points. Without points, the whole map */
export function frame(points: Point[]): View {
  if (!points.length) return { scale: 1, x: 0, y: 0 };
  const xs = points.map((p) => p.x);
  const ys = points.map((p) => p.y);
  const [left, right, top, bottom] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  const width = Math.max(MIN_WIDTH, (right - left) * 1.6, ((bottom - top) * 1.4 * FRAME.width) / FRAME.height);
  const height = (width * FRAME.height) / FRAME.width;
  const clamp = (v: number, max: number) => Math.min(Math.max(v, 0), max);
  return { scale: FRAME.width / width, x: clamp((left + right - width) / 2, FRAME.width - width), y: clamp((top + bottom - height) / 2, FRAME.height - height) };
}

/** Where a point falls in that view, from 0 to 1 */
export const locate = (p: Point, v: View): Point => ({ x: ((p.x - v.x) * v.scale) / FRAME.width, y: ((p.y - v.y) * v.scale) / FRAME.height });

export const middle = (points: Point[]): Point => ({ x: points.reduce((n, p) => n + p.x, 0) / points.length, y: points.reduce((n, p) => n + p.y, 0) / points.length });

/** Groups the cities that would overlap on the map (Malta's are three kilometers apart) */
export function cluster(list: City[], v: View, gap = 0.06): City[][] {
  const groups: City[][] = [];
  for (const city of list) {
    const a = locate(city, v);
    const near = groups.find((g) => {
      const b = locate(g[0], v);
      return Math.hypot(a.x - b.x, ((a.y - b.y) * FRAME.height) / FRAME.width) < gap;
    });
    if (near) near.push(city);
    else groups.push([city]);
  }
  return groups;
}

/** The trip from Tenerife, as a curve */
export function route(to: Point): string {
  const [dx, dy] = [to.x - HOME.x, to.y - HOME.y];
  const n = (v: number) => Math.round(v);
  return `M${n(HOME.x)} ${n(HOME.y)}Q${n(HOME.x + dx / 2 + dy * 0.16)} ${n(HOME.y + dy / 2 - dx * 0.16)} ${n(to.x)} ${n(to.y)}`;
}
