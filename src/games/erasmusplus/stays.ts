/* Los datos del original (ciudad, país, tipo de movilidad y ciclo) y cómo se filtran. Están en data.json. */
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

/** Vacío es «todos» */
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

/** El centro, en Santa Cruz de Tenerife: de ahí sale todo el mundo */
export const HOME = project(28.4636, -16.2518);

export const NONE: Filters = { kind: '', course: '', country: '' };

const fits = (stay: Stay, f: Filters) => (!f.kind || stay.kind === f.kind) && (!f.course || stay.course === f.course);

/** Las ciudades que cumplen, cada una solo con las estancias que cumplen */
export const search = (f: Filters): City[] =>
  cities
    .filter((c) => !f.country || c.country === f.country)
    .map((c) => ({ ...c, stays: c.stays.filter((s) => fits(s, f)) }))
    .filter((c) => c.stays.length);

/** Lo que se puede elegir en cada filtro según los otros dos: así nunca sale una búsqueda vacía */
export function choices(f: Filters) {
  const of = (key: keyof Filters) => search({ ...f, [key]: '' });
  return {
    kind: new Set<string>(of('kind').flatMap((c) => c.stays.map((s) => s.kind))),
    course: new Set(of('course').flatMap((c) => c.stays.map((s) => s.course))),
    country: new Set(of('country').map((c) => c.country)),
  };
}

// ---------- El mapa

export interface View {
  scale: number;
  x: number;
  y: number;
}

const MIN_WIDTH = 420; // km: más cerca, los contornos se ven toscos

/** El encuadre que enseña todos esos puntos. Sin puntos, el mapa entero */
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

/** Dónde cae un punto en ese encuadre, de 0 a 1 */
export const locate = (p: Point, v: View): Point => ({ x: ((p.x - v.x) * v.scale) / FRAME.width, y: ((p.y - v.y) * v.scale) / FRAME.height });

export const middle = (points: Point[]): Point => ({ x: points.reduce((n, p) => n + p.x, 0) / points.length, y: points.reduce((n, p) => n + p.y, 0) / points.length });

/** Junta las ciudades que se pisarían en el mapa (las de Malta están a tres kilómetros) */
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

/** El viaje desde Tenerife, en curva */
export function route(to: Point): string {
  const [dx, dy] = [to.x - HOME.x, to.y - HOME.y];
  const n = (v: number) => Math.round(v);
  return `M${n(HOME.x)} ${n(HOME.y)}Q${n(HOME.x + dx / 2 + dy * 0.16)} ${n(HOME.y + dy / 2 - dx * 0.16)} ${n(to.x)} ${n(to.y)}`;
}
