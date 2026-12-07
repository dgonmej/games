/* Los textos que comparten los juegos, en los dos idiomas */
import type { Lang } from '../lib/i18n.ts';

const es = {
  back: 'Sobre este proyecto',
  level: 'Nivel',
  levels: { easy: 'Fácil', medium: 'Medio', hard: 'Difícil' },
  start: 'Empezar',
  again: 'Jugar otra vez',
  howTo: 'Cómo se juega',
  time: 'Tiempo',
  pause: 'Pausar',
  resume: 'Seguir jugando',
  quit: 'Terminar la partida',
  paused: 'En pausa',
  mute: 'Quitar el sonido',
  unmute: 'Poner el sonido',
};

export type CommonText = typeof es;

const en: CommonText = {
  back: 'About this project',
  level: 'Level',
  levels: { easy: 'Easy', medium: 'Medium', hard: 'Hard' },
  start: 'Start',
  again: 'Play again',
  howTo: 'How to play',
  time: 'Time',
  pause: 'Pause',
  resume: 'Keep playing',
  quit: 'End the game',
  paused: 'Paused',
  mute: 'Turn sound off',
  unmute: 'Turn sound on',
};

export const commonText: Record<Lang, CommonText> = { es, en };
