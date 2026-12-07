/* Los textos comunes de las votaciones, en los dos idiomas */
import type { Lang } from '../../lib/i18n.ts';

const es = {
  privacy: 'Los votos se guardan solo en este navegador y no piden ningún dato.',
  project: 'Sobre este proyecto',
  see: (title: string) => `${title}, ver y votar`,
  seeResults: 'Ver los resultados',
  vote: 'Votar',
  close: 'Cerrar',
  results: 'Resultados',
  chart: 'Tipo de gráfico',
  charts: { bars: 'Barras', pie: 'Tarta', donut: 'Dónut' },
  chartLabel: 'Gráfico de los votos. Los mismos datos están en la tabla.',
  votes: 'Votos',
  share: 'Porcentaje',
  rest: 'El resto',
  voteCount: (n: number): string => (n === 1 ? '1 voto' : `${n} votos`),
  unit: (n: number): string => (n === 1 ? 'voto' : 'votos'),
  winning: (title: string, votes: string) => `Va ganando ${title}, con ${votes}.`,
  tie: (titles: string, votes: string) => `Empate a ${votes}: ${titles}.`,
  voted: (title: string) => `Voto para ${title}.`,
  undo: 'Quitar el último voto',
  undone: (title: string) => `Quitado el voto a ${title}.`,
  reset: 'Empezar de cero',
  resetTitle: '¿Borrar todos los votos?',
  resetInfo: 'No se pueden recuperar.',
  resetYes: 'Borrar los votos',
  resetNo: 'Cancelar',
};

type Common = typeof es;

const en: Common = {
  privacy: 'Votes are saved only in this browser and ask for no details.',
  project: 'About this project',
  see: (title: string) => `${title}, see and vote`,
  seeResults: 'See the results',
  vote: 'Vote',
  close: 'Close',
  results: 'Results',
  chart: 'Chart type',
  charts: { bars: 'Bars', pie: 'Pie', donut: 'Doughnut' },
  chartLabel: 'Chart of the votes. The same data is in the table.',
  votes: 'Votes',
  share: 'Share',
  rest: 'Everyone else',
  voteCount: (n: number) => (n === 1 ? '1 vote' : `${n} votes`),
  unit: (n: number) => (n === 1 ? 'vote' : 'votes'),
  winning: (title: string, votes: string) => `${title} is winning, with ${votes}.`,
  tie: (titles: string, votes: string) => `A tie at ${votes}: ${titles}.`,
  voted: (title: string) => `Vote for ${title}.`,
  undo: 'Remove the last vote',
  undone: (title: string) => `Vote for ${title} removed.`,
  reset: 'Start over',
  resetTitle: 'Delete all the votes?',
  resetInfo: 'They can’t be recovered.',
  resetYes: 'Delete the votes',
  resetNo: 'Cancel',
};

export const votingText: Record<Lang, Common> = { es, en };

/** Lo que pone cada votación: qué se vota, sin votos y con muchos empatados */
export interface VotingText extends Common {
  item: string;
  empty: string;
  bigTie: (n: number, votes: string) => string;
}
