/*
 * The game's texts in both languages. Used by the page at build time and by the game in the browser.
 * The names of the themes, their groups and their items are in each theme (themes/).
 */
import type { Lang } from '../../lib/i18n.ts';
import { commonText } from '../text.ts';
import { PENALTY } from './rules.ts';

const es = {
  ...commonText.es,
  title: 'Clasifica',
  description: 'Juega a Clasifica en el navegador: lleva cada cosa a su grupo lo más rápido que puedas, con siete temas, de las profesiones a Canarias. En el móvil, con ratón o con teclado.',
  lead: 'Lleva cada cosa a su grupo lo más rápido que puedas. Elige tema: en cada partida salen cuatro grupos al azar.',
  theme: 'Tema',
  levelInfo: (count: number, names: boolean) => `${count} cosas${names ? '.' : ', y sin sus nombres.'}`,
  best: 'Tus mejores tiempos',
  noScores: 'Aún no hay ninguno con este tema y nivel.',
  rules: [
    'Arrastra cada cosa a su grupo, o tócala y luego toca el grupo.',
    `Cada fallo suma ${PENALTY} segundos y la cosa vuelve a su sitio.`,
    'Cada tema tiene muchos grupos: en cada partida salen cuatro, así que ninguna es igual.',
    'Con teclado: de 1 a 4 para elegir, de 1 a 4 otra vez para el grupo, Escape para dejarlo y P para la pausa.',
  ],
  score: 'Colocadas',
  pausedInfo: 'Las cosas se esconden para que no las vayas pensando.',
  tray: 'Cosas por colocar',
  bins: 'Grupos',
  bin: (name: string, placed: number, total: number) => `${name}, ${placed} de ${total}`,
  picked: (item: string) => `${item}: elige el grupo`,
  pickFirst: 'Elige antes qué colocar',
  hit: (item: string, group: string, left: number) => `${item}, en ${group}. ${left === 1 ? 'Queda una' : `Quedan ${left}`}`,
  miss: (item: string, group: string) => `${item} no va en ${group}: ${PENALTY} segundos más`,
  penalty: `+${PENALTY} s`,
  misses: (n: number) => (n === 0 ? 'Sin fallos' : n === 1 ? 'Un fallo' : `${n} fallos`),
  won: 'Todo en su sitio',
  ended: 'Partida terminada',
  endedResult: (placed: number, total: number) => `${placed} de ${total}`,
  endedInfo: 'Los tiempos solo se guardan si acabas la partida.',
  record: 'Es tu mejor tiempo con este tema y nivel.',
  savedInfo: (theme: string, level: string, placed: number, total: number, time: string) => `${theme}, nivel ${level.toLowerCase()}, con ${placed} de ${total} colocadas en ${time}.`,
  resumed: (placed: number, total: number) => `Partida recuperada: ${placed} de ${total} colocadas`,
  top: 'Entra entre tus cinco mejores tiempos.',
  missed: 'Esta vez no entra entre tus cinco mejores tiempos.',
};

const en: typeof es = {
  ...commonText.en,
  title: 'Sort it',
  description: 'Play Sort it in your browser: take each thing to its group as fast as you can, with seven themes, from trades to the Canary Islands. By touch, mouse or keyboard.',
  lead: 'Take each thing to its group as fast as you can. Pick a theme: every game deals four groups at random.',
  theme: 'Theme',
  levelInfo: (count, names) => `${count} things${names ? '.' : ', without their names.'}`,
  best: 'Your best times',
  noScores: 'None with this theme and level yet.',
  rules: [
    'Drag each thing to its group, or tap it and then tap the group.',
    `Each mistake adds ${PENALTY} seconds and the thing goes back.`,
    'Every theme has lots of groups: each game deals four, so no two are the same.',
    'By keyboard: 1 to 4 to choose, 1 to 4 again for the group, Escape to put it back and P to pause.',
  ],
  score: 'Placed',
  pausedInfo: 'Everything is hidden so you can’t think ahead.',
  tray: 'Things to place',
  bins: 'Groups',
  bin: (name, placed, total) => `${name}, ${placed} of ${total}`,
  picked: (item) => `${item}: choose the group`,
  pickFirst: 'Choose something to place first',
  hit: (item, group, left) => `${item}, in ${group}. ${left} left`,
  miss: (item, group) => `${item} doesn’t go in ${group}: ${PENALTY} more seconds`,
  penalty: `+${PENALTY} s`,
  misses: (n) => (n === 0 ? 'No mistakes' : n === 1 ? 'One mistake' : `${n} mistakes`),
  won: 'Everything in its place',
  ended: 'Game ended',
  endedResult: (placed, total) => `${placed} of ${total}`,
  endedInfo: 'Times are only saved if you finish the game.',
  record: 'It’s your best time with this theme and level.',
  savedInfo: (theme, level, placed, total, time) => `${theme}, ${level.toLowerCase()} level, with ${placed} of ${total} placed in ${time}.`,
  resumed: (placed, total) => `Game restored: ${placed} of ${total} placed`,
  top: 'It’s in your five best times.',
  missed: 'Not in your five best times this time.',
};

export const gameText: Record<Lang, typeof es> = { es, en };
