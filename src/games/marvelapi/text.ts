/* Los textos de Marvel API, en los dos idiomas. Los de cualquier votación, en voting/text.ts. */
import type { Lang } from '../../lib/i18n.ts';
import { votingText } from '../voting/text.ts';

const es = {
  ...votingText.es,
  title: 'Marvel API',
  description: 'Vota a tu personaje favorito entre más de quinientos, de Marvel y de otros mundos, y mira los resultados en barras, tarta o dónut.',
  lead: 'De Marvel o de cualquier otro mundo: elige a tu favorito y que hablen los votos.',
  heroes: 'Elige personaje',
  group: 'De dónde son',
  groups: { marvel: 'Marvel', others: 'Otros héroes' },
  search: 'Buscar',
  searchHint: { marvel: 'Spider-Man, Tony Stark…', others: 'Batman, Star Wars…' },
  found: (n: number) => (n === 1 ? '1 personaje' : `${n} personajes`),
  nobody: (query: string) => `Nadie responde a «${query}» por aquí.`,
  lookIn: { marvel: 'Buscar en Marvel', others: 'Buscar en otros héroes' },
  prev: 'Anterior',
  next: 'Siguiente',
  pages: 'Páginas',
  page: (n: number, total: number) => `Página ${n} de ${total}`,
  real: 'Identidad',
  from: 'De',
  first: 'Primera aparición',
  side: 'Bando',
  sides: { good: 'El del bien', bad: 'El del mal', neutral: 'Va por libre' },
  stats: ['Inteligencia', 'Fuerza', 'Velocidad', 'Resistencia', 'Poder', 'Combate'],
  item: 'Personaje',
  empty: 'Aún no hay votos. Elige a alguien y estrena la urna.',
  bigTie: (n: number, votes: string) => `${n} personajes empatados a ${votes}. Esto solo se arregla con otro voto.`,
  duel: (marvel: number, others: number) => `Marvel ${marvel}, otros héroes ${others}.`,
  source: 'Datos y fotos:',
  rights: 'Los personajes y sus imágenes son de sus dueños. Esta web no tiene relación con Marvel ni con las demás editoriales.',
};

export type HeroText = typeof es;

const en: HeroText = {
  ...votingText.en,
  title: 'Marvel API',
  description: 'Vote for your favourite among more than five hundred characters, from Marvel and other worlds, and see the results as bars, a pie or a doughnut.',
  lead: 'From Marvel or any other world: choose your favourite and let the votes do the talking.',
  heroes: 'Choose a character',
  group: 'Where they’re from',
  groups: { marvel: 'Marvel', others: 'Other heroes' },
  search: 'Search',
  searchHint: { marvel: 'Spider-Man, Tony Stark…', others: 'Batman, Star Wars…' },
  found: (n: number) => (n === 1 ? '1 character' : `${n} characters`),
  nobody: (query: string) => `Nobody here answers to “${query}”.`,
  lookIn: { marvel: 'Search in Marvel', others: 'Search in other heroes' },
  prev: 'Previous',
  next: 'Next',
  pages: 'Pages',
  page: (n: number, total: number) => `Page ${n} of ${total}`,
  real: 'Identity',
  from: 'From',
  first: 'First appearance',
  side: 'Side',
  sides: { good: 'Good', bad: 'Evil', neutral: 'Their own' },
  stats: ['Intelligence', 'Strength', 'Speed', 'Durability', 'Power', 'Combat'],
  item: 'Character',
  empty: 'No votes yet. Choose someone and cast the first one.',
  bigTie: (n: number, votes: string) => `${n} characters tied at ${votes}. Only another vote can fix this.`,
  duel: (marvel: number, others: number) => `Marvel ${marvel}, other heroes ${others}.`,
  source: 'Data and pictures:',
  rights: 'The characters and their images belong to their owners. This site has no connection with Marvel or the other publishers.',
};

export const heroText: Record<Lang, HeroText> = { es, en };
