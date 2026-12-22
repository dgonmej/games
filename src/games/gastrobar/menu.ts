/* The menu: the dishes, what can be done with them and their copy in the browser (listed on the dgonmej.com legal page) */
import type { Lang } from '../../lib/i18n.ts';

export const COURSES = ['starter', 'first', 'second', 'dessert'] as const;
export type Course = (typeof COURSES)[number];

export interface Dish {
  id: number;
  course: Course;
  name: string;
  /** Struck through: none today */
  off: boolean;
}

const KEY = 'games-gastrobar';
export const MAX_NAME = 80;

const isCourse = (x: unknown): x is Course => COURSES.includes(x as Course);
export const cleanName = (name: string) => name.replace(/\s+/g, ' ').trim().slice(0, MAX_NAME);

/** The menu is always by category; within each one, in whatever order it is given */
export const sorted = (dishes: Dish[]) => COURSES.flatMap((c) => dishes.filter((d) => d.course === c));

let lastId = 0;
export const dish = (course: Course, name: string, off = false): Dish => ({ id: ++lastId, course, name, off });

/** null if none has been saved; empty, if it has been emptied */
export function load(): Dish[] | null {
  try {
    const raw: unknown = JSON.parse(localStorage.getItem(KEY) ?? 'null');
    if (!Array.isArray(raw)) return null;
    return sorted(raw.flatMap((d) => (isCourse(d?.course) && typeof d.name === 'string' && cleanName(d.name) ? [dish(d.course, cleanName(d.name), d.off === true)] : [])));
  } catch {
    return null; // No storage or broken data: the sample menu
  }
}

export function save(dishes: Dish[]) {
  try {
    localStorage.setItem(KEY, JSON.stringify(dishes.map(({ course, name, off }) => ({ course, name, off }))));
  } catch {
    // Private browsing or out of space: the menu works until the page is closed
  }
}

/** Moves a dish: before another, or to the end of a category */
export function place(dishes: Dish[], id: number, course: Course, before: number | null): Dish[] {
  const moving = dishes.find((d) => d.id === id);
  if (!moving || before === id) return dishes;
  const rest = dishes.filter((d) => d.id !== id);
  const at = rest.findIndex((d) => d.id === before);
  rest.splice(at < 0 ? rest.length : at, 0, { ...moving, course });
  return sorted(rest);
}

/** One place up (-1) or down (1) within its category */
export function shift(dishes: Dish[], id: number, by: -1 | 1): Dish[] {
  const { course } = dishes.find((d) => d.id === id)!;
  const mates = dishes.filter((d) => d.course === course);
  const at = mates.findIndex((d) => d.id === id);
  if (!mates[at + by]) return dishes;
  return place(dishes, id, course, (by < 0 ? mates[at - 1] : mates[at + 2])?.id ?? null);
}

const SAMPLE: Record<Lang, Record<Course, string[]>> = {
  es: {
    starter: ['Croquetas de jamón', 'Ensaladilla rusa', 'Pimientos de Padrón'],
    first: ['Salmorejo', 'Lentejas de la abuela', 'Arroz con verduras'],
    second: ['Bacalao con tomate', 'Carrillera al vino tinto', 'Tortilla de patatas'],
    dessert: ['Tarta de queso', 'Arroz con leche', 'Fruta, que siempre está'],
  },
  en: {
    starter: ['Ham croquettes', 'Potato salad', 'Padrón peppers'],
    first: ['Salmorejo, a cold tomato soup', 'Grandma’s lentils', 'Rice with vegetables'],
    second: ['Cod in tomato sauce', 'Pork cheeks in red wine', 'Spanish omelette'],
    dessert: ['Cheesecake', 'Rice pudding', 'Fruit, always an option'],
  },
};

/** The sample menu, with the lentils sold out */
export const sample = (lang: Lang) => COURSES.flatMap((c) => SAMPLE[lang][c].map((name, i) => dish(c, name, c === 'first' && i === 1)));
