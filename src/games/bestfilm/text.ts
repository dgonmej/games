/* Los textos de Best Film, en los dos idiomas. Los de cualquier votación, en voting/text.ts. */
import type { Lang } from '../../lib/i18n.ts';
import { votingText } from '../voting/text.ts';

const es = {
  ...votingText.es,
  title: 'Best Film',
  description: 'Vota a la mejor de diez películas y mira los resultados en barras, tarta o dónut. Sin registro ni datos personales.',
  lead: 'Diez películas y una sola pregunta: ¿cuál es la mejor? Vota y pásale la pantalla a quien tengas al lado.',
  films: 'Elige tu película',
  minutes: (n: number) => `${n} minutos`,
  trailer: 'Ver el tráiler en YouTube',
  item: 'Película',
  empty: 'Aún no hay votos. Elige una película y estrena la urna.',
  bigTie: (n: number, votes: string) => `${n} películas empatadas a ${votes}. Aquí hace falta alguien que desempate.`,
};

export type VoteText = typeof es;

const en: VoteText = {
  ...votingText.en,
  title: 'Best Film',
  description: 'Vote for the best of ten films and see the results as bars, a pie or a doughnut. No sign-up and no personal data.',
  lead: 'Ten films and a single question: which one is the best? Vote, then pass the screen to whoever’s next to you.',
  films: 'Choose your film',
  minutes: (n: number) => `${n} minutes`,
  trailer: 'Watch the trailer on YouTube (in Spanish)',
  item: 'Film',
  empty: 'No votes yet. Choose a film and cast the first one.',
  bigTie: (n: number, votes: string) => `${n} films tied at ${votes}. Someone needs to break this.`,
};

export const voteText: Record<Lang, VoteText> = { es, en };
