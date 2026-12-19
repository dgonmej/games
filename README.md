# games

Web de [games.dgonmej.com](https://games.dgonmej.com): ocho juegos y prototipos de 2017 y 2018, rehechos uno a uno.
Estática, con [Astro](https://astro.build) y los componentes de [dgonmej-ui](https://ui.dgonmej.com). En español en la raíz
y en inglés en `/en/`.

```bash
npm install
npm run dev        # http://localhost:4327
npm run check      # tipos
npm run test:e2e   # compila y prueba todas las páginas en 4 anchos, claro y oscuro (npx playwright install webkit la primera vez)
```

## Cómo está hecha

- `src/lib/projects.ts`: los ocho proyectos, con sus textos en los dos idiomas. La portada, las fichas (`/blockbreaker/`) y el sitemap salen de ahí.
- `src/lib/i18n.ts`: los textos fijos.
- `src/lib/board.ts`: el tablero de la portada. Cada proyecto es una pieza: con contorno si está por rehacer y rellena si está hecho.
- `src/games/`: los juegos. Cada uno en su carpeta, con las reglas aparte de la pantalla, y su página en `src/components/` sobre `GamePage.astro` (niveles, marcador y pausa); `drag.ts` (arrastrar con dedo o ratón) y `sounds.ts` (sonidos hechos con Web Audio) son comunes.
- `src/games/cinemadg/`: DG Cines. No es un juego, así que tiene página propia (`CinemaPage.astro`); el plano de la sala está en `theatre.json` y el generador de QR, en `qr.ts`.
- `src/games/voting/`: lo común de las votaciones (votos, gráficos y resultados), con `VoteResults.astro` y `voting.css`.
- `src/games/bestfilm/` y `src/games/marvelapi/`: Best Film y Marvel API, también con página propia (`BestFilmPage.astro` y `MarvelPage.astro`).
- `src/games/gastrobar/`: GastroBar, con página propia (`GastroBarPage.astro`). La carta está en `menu.ts` y el arrastre para ordenar, en `sortable.ts`.
- `src/games/diegufy/`: DieguFy, con página propia (`DieguFyPage.astro`). La lista está en `list.ts` y los archivos (canciones, vídeos, subtítulos y niveles del ecualizador), en `public/diegufy/`.
- `src/games/erasmusplus/`: Erasmus+, con página propia (`ErasmusPage.astro`). Los datos están en `data.json` y el mapa, en `europe.json`.
- `scripts/europe.mjs`: dibuja ese mapa a partir de los contornos de Natural Earth (dominio público). Se ejecuta a mano.
- `scripts/levels.mjs`: saca de cada canción los niveles del ecualizador. Se ejecuta a mano, al cambiar una.
- `scripts/heroes.mjs`: trae los personajes de Marvel API y sus fotos de superhero-api y los deja en el repo (`heroes.json` y `public/heroes/`). Se ejecuta a mano: ni la compilación ni la web dependen de esa fuente.
- `src/lib/films.ts` y `src/assets/films/`: las diez películas y sus carteles, que comparten los dos.
- `src/assets/originals/`: capturas de los originales (siguen publicados en dgonmej.github.io).
- `src/lib/og.ts`: la imagen al compartir, generada al compilar con la plantilla de la familia (`og-card.mjs`, copia de brand-generator).
- Los iconos y la página 404 de `public/` los genera brand-generator (`node icons.mjs games` y `node error-pages.mjs games`).

Al rehacer un proyecto, pon en `projects.ts` `status: 'done'`, `path` con la ruta de la versión nueva y `compare` con las capturas de las dos
versiones (la nueva, en `src/assets/remakes/`). Si guarda algo en el
navegador, añádelo a la página legal de dgonmej.com (`portfolio/src/components/LegalPage.astro`).

## Al clonar el repositorio

```bash
git config core.hooksPath .githooks
```

Activa la comprobación del `package-lock.json` en Linux (con Docker) antes de subir.

## Despliegue

Al fusionar en `main`, «Comprobar» prueba la web y, si pasa, «Desplegar» la sube a `/srv/apps/games`. La configuración de
nginx está en `deploy/`.

## Licencia

El código es MIT. Los carteles de las películas, la música y los vídeos de DieguFy, y las marcas y mapas de las capturas, son de sus dueños.
