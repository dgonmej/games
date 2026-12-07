/* Los textos de DieguFy, en los dos idiomas */
import type { Lang } from '../../lib/i18n.ts';

const es = {
  title: 'DieguFy',
  description: 'Un reproductor con canciones y vídeos en la misma lista, saltos de diez segundos, subtítulos y un ecualizador que sigue a la música.',
  lead: 'Canciones y vídeos en la misma lista. Elige uno y el resto va sonando detrás.',
  project: 'Sobre este proyecto',
  player: 'Reproductor',
  list: 'La lista',
  song: 'Canción',
  video: 'Vídeo',
  position: 'Posición',
  positionValue: (now: string, total: string) => `${now} de ${total}`,
  play: 'Reproducir',
  pause: 'Pausar',
  previous: 'Anterior',
  next: 'Siguiente',
  back: 'Retroceder 10 segundos',
  forward: 'Avanzar 10 segundos',
  mute: 'Quitar el sonido',
  unmute: 'Poner el sonido',
  volume: 'Volumen',
  subtitlesOn: 'Poner subtítulos',
  subtitlesOff: 'Quitar subtítulos',
  fullscreen: 'Pantalla completa',
  error: 'No se ha podido reproducir. En diez segundos pasa al siguiente.',
  stopped: 'No se ha podido reproducir nada de la lista. Comprueba la conexión y dale a reproducir.',
  now: (title: string) => `Suena: ${title}`,
  credits: 'La música y los vídeos son de sus autores.',
};

export type PlayerText = typeof es;

const en: PlayerText = {
  title: 'DieguFy',
  description: 'A player with songs and videos in one playlist, ten-second jumps, subtitles and an equaliser that follows the music.',
  lead: 'Songs and videos in the same playlist. Pick one and the rest play after it.',
  project: 'About this project',
  player: 'Player',
  list: 'The playlist',
  song: 'Song',
  video: 'Video',
  position: 'Position',
  positionValue: (now, total) => `${now} of ${total}`,
  play: 'Play',
  pause: 'Pause',
  previous: 'Previous',
  next: 'Next',
  back: 'Back 10 seconds',
  forward: 'Forward 10 seconds',
  mute: 'Mute',
  unmute: 'Unmute',
  volume: 'Volume',
  subtitlesOn: 'Turn subtitles on',
  subtitlesOff: 'Turn subtitles off',
  fullscreen: 'Full screen',
  error: 'This one couldn’t be played. Moving on to the next in ten seconds.',
  stopped: 'Nothing in the playlist could be played. Check your connection and press play.',
  now: (title) => `Now playing: ${title}`,
  credits: 'The music and videos belong to their authors.',
};

export const playerText: Record<Lang, PlayerText> = { es, en };
