/* Los textos del juego en los dos idiomas. Los usa la página al compilar y el juego en el navegador. */
import type { Lang } from '../../lib/i18n.ts';
import { commonText } from '../text.ts';
import type { ProfessionId, ToolId } from './art.ts';
import { PENALTY } from './rules.ts';

const es = {
  ...commonText.es,
  title: 'Profesiones',
  description: 'Juega a Profesiones en el navegador: lleva cada material a su profesión lo más rápido que puedas. En el móvil, con ratón o con teclado.',
  lead: 'Lleva cada material a su profesión lo más rápido que puedas. Parece fácil hasta que corre el reloj.',
  levelInfo: (count: number, names: boolean) => `${count} materiales${names ? '.' : ', y sin sus nombres.'}`,
  best: 'Tus mejores tiempos',
  noScores: 'Aún no hay ninguno en este nivel.',
  rules: [
    'Arrastra cada material a su profesión, o tócalo y luego toca la profesión.',
    `Cada fallo suma ${PENALTY} segundos y el material vuelve a su sitio.`,
    'Con teclado: de 1 a 4 para elegir material, de 1 a 4 otra vez para la profesión, Escape para dejarlo y P para la pausa.',
  ],
  score: 'Colocados',
  pausedInfo: 'Los materiales se esconden para que no los vayas pensando.',
  tray: 'Materiales',
  bins: 'Profesiones',
  bin: (name: string, placed: number, total: number) => `${name}, ${placed} de ${total}`,
  tools: {
    nails: 'Clavos', wood: 'Madera', hammer: 'Martillo', tape: 'Metro',
    pot: 'Caldero', cutlery: 'Cubiertos', hat: 'Gorro', pan: 'Sartén',
    hook: 'Anzuelo', rod: 'Caña', reel: 'Carrete', bait: 'Cebo',
    search: 'Buscador', laptop: 'Portátil', mouse: 'Ratón', keyboard: 'Teclado',
  } as Record<ToolId, string>,
  professions: { carpenter: 'Carpintería', cook: 'Cocina', fisherman: 'Pesca', programmer: 'Programación' } as Record<ProfessionId, string>,
  picked: (tool: string) => `${tool}: elige la profesión`,
  pickFirst: 'Elige antes un material',
  hit: (tool: string, profession: string, left: number) => `${tool}, en ${profession}. ${left === 1 ? 'Queda uno' : `Quedan ${left}`}`,
  miss: (tool: string, profession: string) => `${tool} no es de ${profession}: ${PENALTY} segundos más`,
  penalty: `+${PENALTY} s`,
  misses: (n: number) => (n === 0 ? 'Sin fallos' : n === 1 ? 'Un fallo' : `${n} fallos`),
  won: 'Todo en su sitio',
  ended: 'Partida terminada',
  endedResult: (placed: number, total: number) => `${placed} de ${total}`,
  endedInfo: 'Los tiempos solo se guardan si acabas la partida.',
  record: 'Es tu mejor tiempo en este nivel.',
  top: 'Entra entre tus cinco mejores tiempos.',
  missed: 'Esta vez no entra entre tus cinco mejores tiempos.',
};

const en: typeof es = {
  ...commonText.en,
  title: 'Professions',
  description: 'Play Professions in your browser: take each tool to its trade as fast as you can. By touch, mouse or keyboard.',
  lead: 'Take each tool to its trade as fast as you can. It looks easy until the clock is running.',
  levelInfo: (count, names) => `${count} tools${names ? '.' : ', without their names.'}`,
  best: 'Your best times',
  noScores: 'None at this level yet.',
  rules: [
    'Drag each tool to its trade, or tap it and then tap the trade.',
    `Each mistake adds ${PENALTY} seconds and the tool goes back.`,
    'By keyboard: 1 to 4 to choose a tool, 1 to 4 again for the trade, Escape to put it back and P to pause.',
  ],
  score: 'Placed',
  pausedInfo: 'The tools are hidden so you can’t think ahead.',
  tray: 'Tools',
  bins: 'Trades',
  bin: (name, placed, total) => `${name}, ${placed} of ${total}`,
  tools: {
    nails: 'Nails', wood: 'Wood', hammer: 'Hammer', tape: 'Tape',
    pot: 'Pot', cutlery: 'Cutlery', hat: 'Hat', pan: 'Pan',
    hook: 'Hook', rod: 'Rod', reel: 'Reel', bait: 'Bait',
    search: 'Search', laptop: 'Laptop', mouse: 'Mouse', keyboard: 'Keyboard',
  },
  professions: { carpenter: 'Carpentry', cook: 'Cooking', fisherman: 'Fishing', programmer: 'Programming' },
  picked: (tool) => `${tool}: choose the trade`,
  pickFirst: 'Choose a tool first',
  hit: (tool, profession, left) => `${tool}, in ${profession}. ${left} left`,
  miss: (tool, profession) => `${tool} doesn’t belong in ${profession}: ${PENALTY} more seconds`,
  penalty: `+${PENALTY} s`,
  misses: (n) => (n === 0 ? 'No mistakes' : n === 1 ? 'One mistake' : `${n} mistakes`),
  won: 'Everything in its place',
  ended: 'Game ended',
  endedResult: (placed, total) => `${placed} of ${total}`,
  endedInfo: 'Times are only saved if you finish the game.',
  record: 'It’s your best time at this level.',
  top: 'It’s in your five best times.',
  missed: 'Not in your five best times this time.',
};

export const gameText: Record<Lang, typeof es> = { es, en };
