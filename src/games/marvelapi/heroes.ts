/* The characters: scripts/heroes.mjs leaves the data in heroes.json and the photos in public/heroes. The best known come first. */
import type { Lang } from '../../lib/i18n.ts';
import data from './heroes.json';

export interface Hero {
  id: string;
  name: string;
  /** Marvel, DC or the film, series or video game; with two names, Spanish and English */
  from: string | string[];
  real?: string;
  /** First appearance */
  first?: string;
  side?: 'good' | 'bad' | 'neutral';
  /** Intelligence, strength, speed, durability, power and combat, from 0 to 100 */
  stats: number[];
}

export type Group = 'marvel' | 'others';

export const heroes = data as Hero[];
export const PER_PAGE = 20;

export const groupOf = (hero: Hero): Group => (hero.from === 'Marvel' ? 'marvel' : 'others');
export const originOf = (hero: Hero, lang: Lang) => (typeof hero.from === 'string' ? hero.from : hero.from[lang === 'es' ? 0 : 1]);
export const photoOf = (id: string) => `${import.meta.env?.BASE_URL ?? '/'}heroes/${id}.webp`;

/** Without accents, hyphens or spaces: «spiderman» finds Spider-Man */
const plain = (text: string) => text.normalize('NFD').toLowerCase().replace(/[^a-z0-9]/g, '');

/** By name, by identity or by where they are from */
export function search(group: Group, query: string): Hero[] {
  const q = plain(query);
  return heroes.filter((h) => groupOf(h) === group && (!q || [h.name, h.real ?? '', ...[h.from].flat()].some((text) => plain(text).includes(q))));
}

const escape = (text: string) => text.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);

/** A card. Used by the page at build time (the first batch) and by the browser (the rest). */
export const card = (hero: Hero, lang: Lang, label: string, i: number, ready: boolean) =>
  `<li><button type="button" data-card="${hero.id}" aria-label="${escape(label)}" aria-haspopup="dialog"${ready ? '' : ' disabled'}><img src="${photoOf(hero.id)}" alt="" width="320" height="427" loading="${i < 5 ? 'eager' : 'lazy'}" decoding="async"><span><strong>${escape(hero.name)}</strong>${groupOf(hero) === 'others' ? `<small>${escape(originOf(hero, lang))}</small>` : ''}</span></button></li>`;
