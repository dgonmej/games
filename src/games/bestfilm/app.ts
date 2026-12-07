/* Best Film en la página: las películas y su ficha. El recuento, en voting/page.ts; el HTML, en components/BestFilmPage.astro. */
import type { Lang } from '../../lib/i18n.ts';
import { films } from '../../lib/films.ts';
import { mountVoting, type UiDialog } from '../voting/page.ts';
import { voteText } from './text.ts';

export function mountBestFilm(root: HTMLElement) {
  const lang = document.documentElement.lang as Lang;
  const all = <T extends HTMLElement>(name: string) => [...root.querySelectorAll<T>(`[data-${name}]`)];
  const ids = films.map((f) => f.id);
  const titleOf = (id: string) => films.find((f) => f.id === id)![lang].title;
  const posters = new Map(all('card').map((el) => [el.dataset.card!, el.querySelector('img')!]));
  const poster = (id: string) => posters.get(id)!.currentSrc || posters.get(id)!.src;

  // Las columnas, siempre en el orden de la cartelera: así no bailan con cada voto
  const { vote } = mountVoting(root, { key: 'games-bestfilm', ids, t: voteText[lang], titleOf, poster, order: ids });

  const dialog = root.querySelector<UiDialog>('[data-dialog]')!;
  let viewing = '';
  for (const card of all<HTMLButtonElement>('card')) {
    card.addEventListener('click', () => {
      viewing = card.dataset.card!;
      for (const el of all('film')) el.hidden = el.dataset.film !== viewing;
      dialog.heading = titleOf(viewing);
      dialog.show();
    });
    card.disabled = false;
  }
  dialog.addEventListener('ui-close', (e) => {
    if ((e as CustomEvent<{ returnValue: string }>).detail.returnValue === 'vote') vote(viewing);
  });
}
