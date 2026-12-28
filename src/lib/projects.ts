/*
 * The eight projects, from oldest to newest. The date is that of the last push to the original repo.
 * When remaking one: `status: 'done'`, `path` with the new version's path and `compare` with the «Antes y ahora» screenshots;
 * its home page piece fills in by itself.
 */
import type { ImageMetadata } from 'astro';
import bestfilm from '../assets/originals/bestfilm.jpg';
import bestfilmPlay from '../assets/originals/bestfilm-play.jpg';
import blockbreaker from '../assets/originals/blockbreaker.jpg';
import blockbreakerPlay from '../assets/originals/blockbreaker-play.jpg';
import cinemadg from '../assets/originals/cinemadg.jpg';
import cinemadgPlay from '../assets/originals/cinemadg-play.jpg';
import diegufy from '../assets/originals/diegufy.jpg';
import diegufyPlay from '../assets/originals/diegufy-play.jpg';
import erasmusplus from '../assets/originals/erasmusplus.jpg';
import erasmusplusPlay from '../assets/originals/erasmusplus-play.jpg';
import gastrobar from '../assets/originals/gastrobar.jpg';
import gastrobarPlay from '../assets/originals/gastrobar-play.jpg';
import marvelapi from '../assets/originals/marvelapi.jpg';
import marvelapiPlay from '../assets/originals/marvelapi-play.jpg';
import profesiones from '../assets/originals/profesiones.jpg';
import profesionesPlay from '../assets/originals/profesiones-play.jpg';
import bestfilmEn from '../assets/remakes/bestfilm-en.jpg';
import bestfilmEs from '../assets/remakes/bestfilm-es.jpg';
import blockbreakerEn from '../assets/remakes/blockbreaker-en.jpg';
import blockbreakerEs from '../assets/remakes/blockbreaker-es.jpg';
import cinemadgEn from '../assets/remakes/cinemadg-en.jpg';
import cinemadgEs from '../assets/remakes/cinemadg-es.jpg';
import diegufyEn from '../assets/remakes/diegufy-en.jpg';
import diegufyEs from '../assets/remakes/diegufy-es.jpg';
import erasmusplusEn from '../assets/remakes/erasmusplus-en.jpg';
import erasmusplusEs from '../assets/remakes/erasmusplus-es.jpg';
import gastrobarEn from '../assets/remakes/gastrobar-en.jpg';
import gastrobarEs from '../assets/remakes/gastrobar-es.jpg';
import marvelapiEn from '../assets/remakes/marvelapi-en.jpg';
import marvelapiEs from '../assets/remakes/marvelapi-es.jpg';
import profesionesEn from '../assets/remakes/profesiones-en.jpg';
import profesionesEs from '../assets/remakes/profesiones-es.jpg';
import { homePath, type Alternates, type Lang } from './i18n.ts';

interface Text {
  name: string;
  /** One sentence, for the home page and search engines */
  summary: string;
  was: string;
  keeps: string[];
  changes: string[];
}

export interface Project {
  id: string;
  /** Original repo at github.com/dgonmej; it is also its path on dgonmej.github.io */
  repo: string;
  /** Year and month: YYYY-MM */
  date: string;
  tech: string[];
  image: ImageMetadata;
  status: 'pending' | 'done';
  /** Path of the new version in each language, once it exists */
  path?: Alternates;
  /** Both versions at the same moment, with 1280 × 800 screenshots, and the new one's year */
  compare?: { before: ImageMetadata; after: Record<Lang, ImageMetadata>; year: string };
  /** It is played (otherwise, opened) */
  game?: boolean;
  /** The original is published, but no longer works */
  broken?: boolean;
  es: Text;
  en: Text;
}

export const projects: Project[] = [
  {
    id: 'erasmusplus',
    repo: 'ErasmusPlus',
    date: '2017-12',
    tech: ['JavaScript', 'Bootstrap', 'Google Maps'],
    image: erasmusplus,
    status: 'done',
    path: { es: 'erasmusplus/mapa/', en: 'en/erasmusplus/map/' },
    compare: { before: erasmusplusPlay, after: { es: erasmusplusEs, en: erasmusplusEn }, year: '2026' },
    es: {
      name: 'Erasmus+',
      summary: 'Mapa de las estancias Erasmus de un instituto, con filtros por ciclo y país.',
      was: 'Una web para buscar en qué ciudades de Europa habían estado el alumnado y el profesorado de Erasmus. Elegías el tipo de movilidad, el ciclo y el país, y el mapa ponía las marcas.',
      keeps: ['Los datos: movilidad, ciclo, país y ciudad', 'Los filtros encadenados'],
      changes: ['Un mapa propio en SVG, sin Google Maps ni su clave', 'Los viajes salen de Tenerife, donde está el centro', 'Las ciudades, también en una lista', 'Todo se actualiza al elegir: sin botón de buscar', 'Los filtros se combinan: antes, buscar por ciclo o por país no tenía en cuenta quién viajaba', 'Corregidos los nombres mal escritos'],
    },
    en: {
      name: 'Erasmus+',
      summary: 'A map of a school’s Erasmus stays, with filters by course and country.',
      was: 'A website to find which European cities the school’s Erasmus students and teachers had been to. You chose the type of mobility, the course and the country, and the map placed the markers.',
      keeps: ['The data: mobility, course, country and city', 'The chained filters'],
      changes: ['Its own SVG map, without Google Maps or its key', 'The journeys start in Tenerife, where the school is', 'The cities in a list too', 'Everything updates as you choose: no search button', 'Filters combine: before, searching by course or country ignored who was travelling', 'Misspelt names corrected'],
    },
  },
  {
    id: 'gastrobar',
    repo: 'GastroBar',
    date: '2018-01',
    tech: ['JavaScript', 'localStorage'],
    image: gastrobar,
    status: 'done',
    path: { es: 'gastrobar/carta/', en: 'en/gastrobar/menu/' },
    compare: { before: gastrobarPlay, after: { es: gastrobarEs, en: gastrobarEn }, year: '2026' },
    es: {
      name: 'GastroBar',
      summary: 'La carta de un restaurante: añadir, tachar, ordenar y borrar platos por categoría.',
      was: 'Un gestor para la carta de un restaurante. Cada plato era entrante, primero, segundo o postre, con su color, y todo se guardaba en el navegador.',
      keeps: ['Las cuatro categorías y la selección por categoría', 'Añadir, renombrar, tachar, ordenar y borrar', 'La carta sigue ahí al volver'],
      changes: ['La carta va en una pizarra, siempre ordenada por categorías', 'Dentro de cada una, los platos se colocan arrastrando o desde su menú', 'Botones con nombre, no solo iconos', 'Lo tachado sigue tachado al volver: antes se olvidaba', 'Deshacer al borrar', 'Una carta de ejemplo para empezar', 'Cabe en el móvil'],
    },
    en: {
      name: 'GastroBar',
      summary: 'A restaurant menu: add, cross out, sort and delete dishes by category.',
      was: 'A manager for a restaurant menu. Each dish was a starter, first course, second course or dessert, with its own colour, and everything was saved in the browser.',
      keeps: ['The four categories and selecting by category', 'Adding, renaming, crossing out, sorting and deleting', 'The menu is still there when you come back'],
      changes: ['The menu is on a blackboard, always sorted by category', 'Within each one, you arrange the dishes by dragging or from their menu', 'Buttons with names, not just icons', 'What you cross out stays crossed out: before, it was forgotten', 'Undo after deleting', 'A sample menu to start with', 'It fits on a phone'],
    },
  },
  {
    id: 'profesiones',
    repo: 'Drag-Drop',
    date: '2018-01',
    tech: ['jQuery', 'jQuery UI'],
    image: profesiones,
    status: 'done',
    path: { es: 'profesiones/jugar/', en: 'en/profesiones/play/' },
    compare: { before: profesionesPlay, after: { es: profesionesEs, en: profesionesEn }, year: '2026' },
    game: true,
    es: {
      name: 'Clasifica',
      summary: 'Minijuego de llevar cada cosa a su grupo, con siete temas: de las profesiones a Canarias.',
      was: 'Un juego de arrastrar y soltar. Dieciséis materiales mezclados y cuatro profesiones: el martillo, al carpintero; la sartén, al cocinero.',
      keeps: ['Las cuatro profesiones, con cuatro materiales cada una', 'Tres niveles de dificultad'],
      changes: ['Antes se llamaba Profesiones: ahora tiene siete temas y en cada partida salen cuatro grupos al azar', 'Más de 350 dibujos: profesiones, animales, comida, deportes, instrumentos, reciclaje y Canarias', 'Se juega con el dedo, con el ratón y con el teclado', 'También sin arrastrar: tocas el material y luego la profesión', 'Cuenta el tiempo: antes todo el mundo acababa con los mismos puntos', 'Los dibujos, hechos de cero y con el mismo estilo', 'Cabe en el móvil'],
    },
    en: {
      name: 'Sort it',
      summary: 'A mini-game about taking each thing to its group, with seven themes: from trades to the Canary Islands.',
      was: 'A drag-and-drop game. Sixteen shuffled tools and four professions: the hammer goes to the carpenter, the frying pan to the cook.',
      keeps: ['The four professions, with four tools each', 'Three difficulty levels'],
      changes: ['It used to be Professions: now it has seven themes, and every game deals four groups at random', 'Over 350 drawings: trades, animals, food, sports, instruments, recycling and the Canary Islands', 'Playable by touch, mouse and keyboard', 'Dragging is optional: tap the tool, then the profession', 'The clock counts: before, everyone ended up with the same points', 'The drawings, made from scratch in a single style', 'It fits on a phone'],
    },
  },
  {
    id: 'bestfilm',
    repo: 'BestFilm',
    date: '2018-01',
    tech: ['jQuery', 'JSON', 'Google Charts'],
    image: bestfilm,
    status: 'done',
    path: { es: 'bestfilm/votar/', en: 'en/bestfilm/vote/' },
    compare: { before: bestfilmPlay, after: { es: bestfilmEs, en: bestfilmEn }, year: '2026' },
    es: {
      name: 'Best Film',
      summary: 'Votación a la mejor de diez películas, con los resultados en gráficos.',
      was: 'Un prototipo de votación: diez películas leídas de un JSON, un formulario para votar y los resultados en barras, tarta y dónut.',
      keeps: ['Las diez películas', 'Los tres gráficos: barras, tarta y dónut', 'Los votos, guardados en el navegador'],
      changes: ['Gráficos propios en SVG, sin Google Charts', 'Los carteles son dibujos propios, y con ellos están hechos la tarta y el dónut', 'Los resultados, también en una tabla', 'Se vota con un botón: antes pedía nombre, correo y hasta el cumpleaños', 'Se puede quitar un voto o empezar de cero', 'Sin votos lo dice: antes los resultados salían en blanco'],
    },
    en: {
      name: 'Best Film',
      summary: 'Vote for the best of ten films and see the results in charts.',
      was: 'A voting prototype: ten films read from a JSON file, a form to vote, and the results as bars, a pie and a doughnut.',
      keeps: ['The ten films', 'The three charts: bars, pie and doughnut', 'The votes, saved in the browser'],
      changes: ['Its own SVG charts, without Google Charts', 'The posters are our own drawings, and the pie and the doughnut are made of them', 'The results in a table too', 'One button to vote: before, it asked for your name, email and even your birthday', 'You can remove a vote or start over', 'With no votes it says so: before, the results were blank'],
    },
  },
  {
    id: 'blockbreaker',
    repo: 'BlockBreaker',
    date: '2018-02',
    tech: ['jQuery', 'jQuery UI', 'Bootstrap'],
    image: blockbreaker,
    status: 'done',
    path: { es: 'blockbreaker/jugar/', en: 'en/blockbreaker/play/' },
    compare: { before: blockbreakerPlay, after: { es: blockbreakerEs, en: blockbreakerEn }, year: '2026' },
    game: true,
    es: {
      name: 'BlockBreaker',
      summary: 'Encaja figuras en el tablero y completa líneas antes de que se acabe el tiempo.',
      was: 'Un juego de encajar figuras contra el reloj. Las líneas valían en horizontal y en vertical, y cuanto más pequeño era el tablero, menos tiempo tenías.',
      keeps: ['Tres niveles: 10×10 en tres minutos, 8×8 en dos y 6×6 en uno', 'Las figuras, de tres en tres', 'Las puntuaciones, guardadas en el navegador'],
      changes: ['Se juega con el dedo, con el ratón y con el teclado', 'De siete figuras a 28: las de antes en todas sus posiciones y cuatro formas nuevas', 'Si ninguna figura cabe, se cambian: antes te quedabas mirando el reloj', 'Las figuras ya no pueden quedar medio fuera del tablero', 'Una fila y una columna a la vez cuentan las dos', 'Sonidos nuevos, hechos por el navegador', 'Fuera el registro de mentira: basta un nombre para la puntuación', 'Tablero a medida, de 5 a 12 casillas por lado y también rectangular', 'Rachas: líneas seguidas multiplican los puntos y aceleran la música', 'La partida a medias sigue al volver'],
    },
    en: {
      name: 'BlockBreaker',
      summary: 'Fit shapes on the board and complete lines before time runs out.',
      was: 'A game about fitting shapes against the clock. Lines counted both across and down, and the smaller the board, the less time you had.',
      keeps: ['Three levels: 10×10 in three minutes, 8×8 in two and 6×6 in one', 'The shapes, three at a time', 'The scores, saved in the browser'],
      changes: ['Playable by touch, mouse and keyboard', 'From seven shapes to 28: the old ones in every position, plus four new forms', 'If no shape fits, they’re swapped: before, you were left watching the clock', 'Shapes can no longer hang off the board', 'A row and a column at once both count', 'New sounds, made by the browser', 'No more pretend sign-up: a name is enough for the score', 'A custom board, 5 to 12 squares a side, rectangles too', 'Streaks: lines in a row multiply the points and speed up the music', 'An unfinished game carries on when you come back'],
    },
  },
  {
    id: 'marvelapi',
    repo: 'MarvelApi',
    date: '2018-02',
    tech: ['jQuery', 'Marvel API', 'Google Charts'],
    image: marvelapi,
    status: 'done',
    path: { es: 'marvelapi/votar/', en: 'en/marvelapi/vote/' },
    compare: { before: marvelapiPlay, after: { es: marvelapiEs, en: marvelapiEn }, year: '2026' },
    broken: true,
    es: {
      name: 'Marvel API',
      summary: 'Votación al personaje favorito, de Marvel o de otros mundos. El original ya no carga: la API de Marvel no responde.',
      was: 'La idea de Best Film, pero con datos en directo: cómics y personajes pedidos a la API de Marvel. Hoy esa API devuelve un error y solo se ve la pantalla de disculpas, que al menos quedó bonita.',
      keeps: ['Los personajes de Marvel', 'El botón para cambiar de grupo', 'El voto y los resultados en gráficos'],
      changes: ['Los datos vienen de otra fuente y están guardados en la web: si esa fuente falla, aquí no se nota', 'Otros héroes: DC, Star Wars, Dragon Ball y compañía. Los cómics, de momento, se quedan fuera', 'Un buscador y páginas de veinte: antes salían cien de golpe', 'Cada ficha dice quién es y cómo anda de poderes', 'Gráficos propios en SVG, hechos con las fotos', 'Se vota sin dar datos personales'],
    },
    en: {
      name: 'Marvel API',
      summary: 'Vote for your favourite character, from Marvel or other worlds. The original no longer loads: the Marvel API isn’t responding.',
      was: 'The Best Film idea, but with live data: comics and characters requested from the Marvel API. Today that API returns an error and all you see is the apology screen, which at least turned out nice.',
      keeps: ['The Marvel characters', 'The switch between groups', 'Voting and the result charts'],
      changes: ['The data comes from another source and is stored in the site: if that source fails, nobody notices', 'Other heroes: DC, Star Wars, Dragon Ball and company. Comics are out for now', 'A search box and pages of twenty: before, a hundred came at once', 'Each card says who they are and how their powers measure up', 'Its own SVG charts, made of the pictures', 'Voting without giving personal data'],
    },
  },
  {
    id: 'diegufy',
    repo: 'DieguFy',
    date: '2018-02',
    tech: ['jQuery', 'SVG', 'Audio y vídeo HTML5'],
    image: diegufy,
    status: 'done',
    path: { es: 'diegufy/escuchar/', en: 'en/diegufy/play/' },
    compare: { before: diegufyPlay, after: { es: diegufyEs, en: diegufyEn }, year: '2026' },
    es: {
      name: 'DieguFy',
      summary: 'Reproductor de música y vídeo con lista de reproducción y ecualizador animado.',
      was: 'Un reproductor para el navegador, con un nombre que no necesita explicación. Mezclaba canciones y vídeos en la misma lista, con un botón de subtítulos que no hacía nada y un ecualizador que se movía.',
      keeps: ['Canciones y vídeos en la misma lista', 'Anterior, siguiente, saltos de diez segundos y volumen', 'Al acabar uno empieza el siguiente', 'El ecualizador'],
      changes: ['El ecualizador sigue a la música: antes se movía por su cuenta', 'Los subtítulos funcionan y cuentan lo que se ve', 'La barra sirve para ir a cualquier punto', 'Canciones y vídeos nuevos, con licencia libre y sus créditos', 'Vuelve a haber vídeo de prueba: el original ya no carga', 'Pantalla completa, y controles en la pantalla de bloqueo', 'Fuera el inicio de sesión de mentira'],
    },
    en: {
      name: 'DieguFy',
      summary: 'A music and video player with a playlist and an animated equaliser.',
      was: 'A browser player whose name needs no explanation. It mixed songs and videos in one playlist, with a subtitles button that did nothing and a moving equaliser.',
      keeps: ['Songs and videos in one playlist', 'Previous, next, ten-second jumps and volume', 'When one ends, the next begins', 'The equaliser'],
      changes: ['The equaliser follows the music: before, it moved on its own', 'Subtitles work, and describe what’s on screen', 'You can use the bar to go to any point', 'New songs and videos, freely licensed and credited', 'There’s a test video again: the original no longer loads', 'Full screen, and lock screen controls', 'No more pretend login'],
    },
  },
  {
    id: 'cinemadg',
    repo: 'CinemaDG',
    date: '2018-03',
    tech: ['jQuery', 'SVG', 'JSON'],
    image: cinemadg,
    status: 'done',
    path: { es: 'cinemadg/cartelera/', en: 'en/cinemadg/listings/' },
    compare: { before: cinemadgPlay, after: { es: cinemadgEs, en: cinemadgEn }, year: '2026' },
    es: {
      name: 'DG Cines',
      summary: 'Compra simulada de entradas de cine, eligiendo butaca en el plano de la sala.',
      was: 'La simulación de una compra completa: cartelera, sesión, butaca y entrada con su código QR. La sala se dibujaba en SVG a partir de un JSON.',
      keeps: ['Las diez películas, con sus sesiones', 'La sala en SVG, dibujada a partir de un JSON', 'Las butacas que compras siguen ocupadas al volver'],
      changes: ['Los carteles son dibujos propios', 'Las butacas se eligen también con teclado y lector de pantalla', 'El QR se genera de verdad: al escanearlo, la entrada se abre en el móvil', 'Ya hay gente en la sala: antes siempre estaba vacía', 'Queda claro que es una simulación, y no pide nombre ni correo', 'Fuera las esperas de mentira de tres segundos', 'Cabe en el móvil'],
    },
    en: {
      name: 'DG Cines',
      summary: 'A simulated cinema ticket purchase, choosing your seat on the theatre plan.',
      was: 'A full purchase, simulated: listings, showtime, seat and a ticket with its QR code. The theatre was drawn in SVG from a JSON file.',
      keeps: ['The ten films, with their showtimes', 'The SVG theatre, drawn from a JSON file', 'The seats you buy are still taken when you come back'],
      changes: ['The posters are our own drawings', 'Seats can also be chosen by keyboard and screen reader', 'The QR code is really generated: scan it and the ticket opens on your phone', 'There are people in the theatre: before, it was always empty', 'It’s clear that it’s a simulation, and it asks for no name or email', 'No more pretend three-second waits', 'It fits on a phone'],
    },
  },
];

export const doneCount = projects.filter((p) => p.status === 'done').length;

/** A project's page in each language */
export const projectPaths = (p: Project): Alternates => ({ es: `${homePath.es}${p.id}/`, en: `${homePath.en}${p.id}/` });

export const originalUrl = (p: Project) => `https://dgonmej.github.io/${p.repo}/`;
export const codeUrl = (p: Project) => `https://github.com/dgonmej/${p.repo}`;

/** «febrero de 2018» or «February 2018» */
export const formatDate = (p: Project, lang: Lang) =>
  new Intl.DateTimeFormat(lang === 'es' ? 'es-ES' : 'en-GB', { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${p.date}-01T00:00:00Z`));

/** The technologies, with those that have a translatable name in its language */
export const techIn = (p: Project, lang: Lang) => p.tech.map((t) => (lang === 'en' && t === 'Audio y vídeo HTML5' ? 'HTML5 audio and video' : t));
