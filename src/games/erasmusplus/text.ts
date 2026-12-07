/* Los textos de Erasmus+, en los dos idiomas */
import type { Lang } from '../../lib/i18n.ts';
import type { Kind } from './stays.ts';

const es = {
  title: 'Erasmus+',
  description: 'Las ciudades de Europa a las que fueron de Erasmus el alumnado y el profesorado del CIFP César Manrique, en un mapa y con filtros por ciclo y país.',
  lead: 'De Tenerife a Europa: las ciudades a las que fueron de Erasmus el alumnado y el profesorado del CIFP César Manrique.',
  project: 'Sobre este proyecto',
  filters: 'Filtros',
  kind: 'Quién',
  course: 'Ciclo o familia profesional',
  country: 'País',
  all: { kind: 'Todo el mundo', course: 'Todos', country: 'Todos' },
  kinds: { staff: 'Profesorado', intermediate: 'Grado medio', higher: 'Grado superior' } as Record<Kind, string>,
  clear: 'Quitar filtros',
  map: 'Mapa',
  back: 'Ver toda Europa',
  list: 'Ciudades',
  found: (cities: number, countries: number) => `${cities === 1 ? '1 ciudad' : `${cities} ciudades`} en ${countries === 1 ? '1 país' : `${countries} países`}`,
  cities: (n: number) => (n === 1 ? '1 ciudad' : `${n} ciudades`),
  stays: (n: number) => (n === 1 ? '1 ciclo' : `${n} ciclos`),
  home: 'Tenerife',
  note: 'Datos de 2017. Fue una práctica que pidió el propio centro; esta no es su web oficial.',
  school: 'Web del CIFP César Manrique',
  source: 'Mapa hecho con Natural Earth.',
};

export type ErasmusText = typeof es;

const en: ErasmusText = {
  title: 'Erasmus+',
  description: 'The European cities where students and staff of CIFP César Manrique went on Erasmus, on a map and with filters by course and country.',
  lead: 'From Tenerife to Europe: the cities where students and staff of CIFP César Manrique went on Erasmus.',
  project: 'About this project',
  filters: 'Filters',
  kind: 'Who',
  course: 'Course or field',
  country: 'Country',
  all: { kind: 'Everyone', course: 'All', country: 'All' },
  kinds: { staff: 'Staff', intermediate: 'Intermediate vocational', higher: 'Higher vocational' },
  clear: 'Clear filters',
  map: 'Map',
  back: 'See all of Europe',
  list: 'Cities',
  found: (cities, countries) => `${cities === 1 ? '1 city' : `${cities} cities`} in ${countries === 1 ? '1 country' : `${countries} countries`}`,
  cities: (n) => (n === 1 ? '1 city' : `${n} cities`),
  stays: (n) => (n === 1 ? '1 course' : `${n} courses`),
  home: 'Tenerife',
  note: 'Data from 2017. It was an assignment the school itself asked for; this isn’t its official website.',
  school: 'CIFP César Manrique website',
  source: 'Map made with Natural Earth.',
};

export const erasmusText: Record<Lang, ErasmusText> = { es, en };
