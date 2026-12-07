/*
 * Las diez películas de la cartelera de 2018, con los datos del films.json original. Las sinopsis están escritas de nuevo.
 * Sus carteles, en film-posters.ts: así estos datos se pueden usar también en el navegador y en las pruebas.
 */

interface FilmText {
  title: string;
  genre: string;
  plot: string;
}

export interface Film {
  /** También es el nombre de su cartel en assets/films */
  id: string;
  year: number;
  minutes: number;
  /** Código del tráiler en YouTube */
  trailer: string;
  showtimes: string[];
  es: FilmText;
  en: FilmText;
}

export const films: Film[] = [
  {
    id: 'coco',
    year: 2017,
    minutes: 109,
    trailer: 'zNCz4mQzfEI',
    showtimes: ['16:50', '18:30', '20:15', '22:25'],
    es: { title: 'Coco', genre: 'Animación y aventura', plot: 'En casa de Miguel la música está prohibida, y Miguel solo quiere tocar la guitarra. El Día de Muertos acaba al otro lado, con unos antepasados que tienen mucho que contarle.' },
    en: { title: 'Coco', genre: 'Animation and adventure', plot: 'Music is banned in Miguel’s house, and all Miguel wants is to play the guitar. On the Day of the Dead he ends up on the other side, with ancestors who have a lot to tell him.' },
  },
  {
    id: 'guardians',
    year: 2014,
    minutes: 122,
    trailer: 'F60FZKt_36s',
    showtimes: ['18:30', '22:25'],
    es: { title: 'Guardianes de la Galaxia', genre: 'Ciencia ficción y acción', plot: 'Peter Quill roba una esfera que medio universo quiere. Para salir vivo se alía con una asesina, un forzudo literal, un mapache armado y un árbol de pocas palabras.' },
    en: { title: 'Guardians of the Galaxy', genre: 'Science fiction and action', plot: 'Peter Quill steals an orb that half the universe is after. To stay alive he teams up with an assassin, a very literal strongman, an armed raccoon and a tree of few words.' },
  },
  {
    id: 'last-jedi',
    year: 2017,
    minutes: 151,
    trailer: 'anOJjqQb8x0',
    showtimes: ['16:50', '18:30', '20:15', '22:25'],
    es: { title: 'Star Wars: Los últimos Jedi', genre: 'Ciencia ficción y aventura', plot: 'Rey encuentra a Luke Skywalker, que no tiene ninguna gana de ser encontrado. Mientras, la Resistencia huye con la Primera Orden pegada a los talones.' },
    en: { title: 'Star Wars: The Last Jedi', genre: 'Science fiction and adventure', plot: 'Rey finds Luke Skywalker, who has no wish to be found. Meanwhile, the Resistance is on the run with the First Order close behind.' },
  },
  {
    id: 'ragnarok',
    year: 2017,
    minutes: 130,
    trailer: 'Cdp7Xo0x0Uw',
    showtimes: ['16:50', '18:30'],
    es: { title: 'Thor: Ragnarok', genre: 'Acción y fantasía', plot: 'Sin martillo y en la otra punta del universo, Thor tiene que volver a Asgard antes de que Hela acabe con todo. Primero le toca pelear con un compañero de trabajo.' },
    en: { title: 'Thor: Ragnarok', genre: 'Action and fantasy', plot: 'With no hammer and at the far end of the universe, Thor has to get back to Asgard before Hela destroys it all. First he must fight a friend from work.' },
  },
  {
    id: 'homecoming',
    year: 2017,
    minutes: 133,
    trailer: '3fX1O-xKsFg',
    showtimes: ['20:15', '22:25'],
    es: { title: 'Spider-Man: Homecoming', genre: 'Acción y aventura', plot: 'Después de pelear junto a los Vengadores, Peter Parker vuelve al instituto y a los deberes. Le cuesta, sobre todo cuando aparece el Buitre.' },
    en: { title: 'Spider-Man: Homecoming', genre: 'Action and adventure', plot: 'After fighting alongside the Avengers, Peter Parker goes back to school and homework. It isn’t easy, least of all when the Vulture turns up.' },
  },
  {
    id: 'es-por-tu-bien',
    year: 2017,
    minutes: 93,
    trailer: 'wetn6tObiUQ',
    showtimes: ['18:30', '20:15', '22:25'],
    es: { title: 'Es por tu bien', genre: 'Comedia', plot: 'Tres padres descubren que sus hijas tienen novio, y ninguno les gusta. Deciden unirse para librarse de los tres, con más empeño que talento.' },
    en: { title: 'Es por tu bien', genre: 'Comedy', plot: 'Three fathers find out that their daughters have boyfriends, and they like none of them. They join forces to get rid of all three, with more effort than talent.' },
  },
  {
    id: 'why-him',
    year: 2016,
    minutes: 111,
    trailer: 'Uhyl9TTMppc',
    showtimes: ['16:50', '18:30', '20:15'],
    es: { title: '¿Tenía que ser él?', genre: 'Comedia', plot: 'Ned va a conocer al novio de su hija: un millonario de Silicon Valley sin filtro ninguno. Son las Navidades más largas de su vida.' },
    en: { title: 'Why Him?', genre: 'Comedy', plot: 'Ned is about to meet his daughter’s boyfriend: a Silicon Valley millionaire with no filter at all. It’s the longest Christmas of his life.' },
  },
  {
    id: 'power-rangers',
    year: 2017,
    minutes: 123,
    trailer: '5kIe6UZHSXw',
    showtimes: ['16:50', '22:25'],
    es: { title: 'Power Rangers', genre: 'Acción y ciencia ficción', plot: 'Cinco adolescentes de Angel Grove encuentran unas monedas y, con ellas, superpoderes. Tienen poco tiempo para aprender a ser un equipo.' },
    en: { title: 'Power Rangers', genre: 'Action and science fiction', plot: 'Five teenagers from Angel Grove find some coins and, with them, superpowers. They have little time to learn how to be a team.' },
  },
  {
    id: 'moana',
    year: 2016,
    minutes: 107,
    trailer: 'tmpTGztGJ8E',
    showtimes: ['16:50', '18:30', '22:25'],
    es: { title: 'Vaiana', genre: 'Animación y aventura', plot: 'Para salvar su isla, Vaiana cruza el océano en busca de Maui, un semidiós con un anzuelo mágico y muy buena opinión de sí mismo.' },
    en: { title: 'Moana', genre: 'Animation and adventure', plot: 'To save her island, Moana crosses the ocean in search of Maui, a demigod with a magic fish hook and a very high opinion of himself.' },
  },
  {
    id: 'wonder-woman',
    year: 2017,
    minutes: 141,
    trailer: 'gOfmwQijKFg',
    showtimes: ['16:50', '20:15', '22:25'],
    es: { title: 'Wonder Woman', genre: 'Acción y fantasía', plot: 'Un piloto se estrella en la isla de las amazonas y cuenta que fuera hay una guerra mundial. Diana deja su casa para pararla.' },
    en: { title: 'Wonder Woman', genre: 'Action and fantasy', plot: 'A pilot crashes on the island of the Amazons and tells them there’s a world war outside. Diana leaves home to stop it.' },
  },
];
