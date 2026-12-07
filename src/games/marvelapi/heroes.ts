/* Los personajes: los datos los deja scripts/heroes.mjs en heroes.json, y las fotos en public/heroes. Los más conocidos van delante. */
import type { Lang } from '../../lib/i18n.ts';
import data from './heroes.json';

export interface Hero {
  id: string;
  name: string;
  /** Marvel, DC o la película, serie o videojuego; con dos nombres, español e inglés */
  from: string | string[];
  real?: string;
  /** Primera aparición */
  first?: string;
  side?: 'good' | 'bad' | 'neutral';
  /** Inteligencia, fuerza, velocidad, resistencia, poder y combate, de 0 a 100 */
  stats: number[];
}

export type Group = 'marvel' | 'others';

export const heroes = data as Hero[];
export const PER_PAGE = 20;

export const groupOf = (hero: Hero): Group => (hero.from === 'Marvel' ? 'marvel' : 'others');
export const originOf = (hero: Hero, lang: Lang) => (typeof hero.from === 'string' ? hero.from : hero.from[lang === 'es' ? 0 : 1]);
export const photoOf = (id: string) => `${import.meta.env?.BASE_URL ?? '/'}heroes/${id}.webp`;

/** Sin tildes, guiones ni espacios: «spiderman» encuentra a Spider-Man */
const plain = (text: string) => text.normalize('NFD').toLowerCase().replace(/[^a-z0-9]/g, '');

/** Por nombre, por identidad o por de dónde es */
export function search(group: Group, query: string): Hero[] {
  const q = plain(query);
  return heroes.filter((h) => groupOf(h) === group && (!q || [h.name, h.real ?? '', ...[h.from].flat()].some((text) => plain(text).includes(q))));
}

const escape = (text: string) => text.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);

/** Una tarjeta. La usan la página al compilar (la primera tanda) y el navegador (las demás). */
export const card = (hero: Hero, lang: Lang, label: string, i: number, ready: boolean) =>
  `<li><button type="button" data-card="${hero.id}" aria-label="${escape(label)}" aria-haspopup="dialog"${ready ? '' : ' disabled'}><img src="${photoOf(hero.id)}" alt="" width="320" height="427" loading="${i < 5 ? 'eager' : 'lazy'}" decoding="async"><span><strong>${escape(hero.name)}</strong>${groupOf(hero) === 'others' ? `<small>${escape(originOf(hero, lang))}</small>` : ''}</span></button></li>`;
