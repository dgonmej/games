/* La carta: los platos, lo que se hace con ellos y su copia en el navegador (está en la página legal de dgonmej.com) */
import type { Lang } from '../../lib/i18n.ts';

export const COURSES = ['starter', 'first', 'second', 'dessert'] as const;
export type Course = (typeof COURSES)[number];

export interface Dish {
  id: number;
  course: Course;
  name: string;
  /** Tachado: hoy no hay */
  off: boolean;
}

const KEY = 'games-gastrobar';
export const MAX_NAME = 80;

const isCourse = (x: unknown): x is Course => COURSES.includes(x as Course);
export const cleanName = (name: string) => name.replace(/\s+/g, ' ').trim().slice(0, MAX_NAME);

/** La carta va siempre por categorías; dentro de cada una, en el orden que se le dé */
export const sorted = (dishes: Dish[]) => COURSES.flatMap((c) => dishes.filter((d) => d.course === c));

let lastId = 0;
export const dish = (course: Course, name: string, off = false): Dish => ({ id: ++lastId, course, name, off });

/** null si no se ha guardado ninguna; vacía, si se ha vaciado */
export function load(): Dish[] | null {
  try {
    const raw: unknown = JSON.parse(localStorage.getItem(KEY) ?? 'null');
    if (!Array.isArray(raw)) return null;
    return sorted(raw.flatMap((d) => (isCourse(d?.course) && typeof d.name === 'string' && cleanName(d.name) ? [dish(d.course, cleanName(d.name), d.off === true)] : [])));
  } catch {
    return null; // Sin almacenamiento o con datos rotos: la carta de ejemplo
  }
}

export function save(dishes: Dish[]) {
  try {
    localStorage.setItem(KEY, JSON.stringify(dishes.map(({ course, name, off }) => ({ course, name, off }))));
  } catch {
    // Navegación privada o sin espacio: la carta funciona hasta cerrar la página
  }
}

/** Cambia de sitio un plato: delante de otro, o al final de una categoría */
export function place(dishes: Dish[], id: number, course: Course, before: number | null): Dish[] {
  const moving = dishes.find((d) => d.id === id);
  if (!moving || before === id) return dishes;
  const rest = dishes.filter((d) => d.id !== id);
  const at = rest.findIndex((d) => d.id === before);
  rest.splice(at < 0 ? rest.length : at, 0, { ...moving, course });
  return sorted(rest);
}

/** Un puesto arriba (-1) o abajo (1) dentro de su categoría */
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

/** La carta de ejemplo, con las lentejas agotadas */
export const sample = (lang: Lang) => COURSES.flatMap((c) => SAMPLE[lang][c].map((name, i) => dish(c, name, c === 'first' && i === 1)));
