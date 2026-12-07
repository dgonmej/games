/* Marvel API en la página: grupos, búsqueda, páginas y ficha. El recuento, en voting/page.ts; el HTML, en components/MarvelPage.astro. */
import type { Lang } from '../../lib/i18n.ts';
import { COLUMNS } from '../voting/charts.ts';
import { mountVoting, type UiDialog, type UiSegmented } from '../voting/page.ts';
import { top } from '../voting/votes.ts';
import { PER_PAGE, card, groupOf, heroes, originOf, photoOf, search, type Group } from './heroes.ts';
import { heroText } from './text.ts';

type UiField = HTMLElement & { value: string; placeholder: string };
type UiButton = HTMLElement & { disabled: boolean };

export function mountMarvel(root: HTMLElement) {
  const lang = document.documentElement.lang as Lang;
  const t = heroText[lang];
  const $ = <T extends Element = HTMLElement>(name: string) => root.querySelector<T>(`[data-${name}]`)!;
  const byId = new Map(heroes.map((h) => [h.id, h]));
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');

  const { vote } = mountVoting(root, {
    key: 'games-marvelapi',
    ids: heroes.map((h) => h.id),
    t,
    titleOf: (id) => byId.get(id)!.name,
    poster: photoOf,
    shown: (results) => top(results, COLUMNS),
    note: (votes) => {
      const marvel = votes.filter((id) => groupOf(byId.get(id)!) === 'marvel').length;
      return t.duel(marvel, votes.length - marvel);
    },
  });

  // ---------- La rejilla

  const groupEl = $<UiSegmented>('group');
  const field = $<UiField>('search');
  let group: Group = 'marvel';
  let query = '';
  let page = 1;

  function paint() {
    const found = search(group, query);
    const pages = Math.max(1, Math.ceil(found.length / PER_PAGE));
    page = Math.min(page, pages);
    const from = (page - 1) * PER_PAGE;
    $('cards').innerHTML = found.slice(from, from + PER_PAGE).map((h, i) => card(h, lang, t.see(h.name), i, true)).join('');
    $('found').textContent = t.found(found.length);
    $('nobody').hidden = found.length > 0;
    $('pager').hidden = pages === 1;
    $('page').textContent = t.page(page, pages);
    $<UiButton>('prev').disabled = page === 1;
    $<UiButton>('next').disabled = page === pages;
    if (found.length) return;
    const other: Group = group === 'marvel' ? 'others' : 'marvel';
    $('nobody-text').textContent = t.nobody(query.trim());
    $('look-in').textContent = t.lookIn[other];
    $('look-in').hidden = !search(other, query).length;
  }

  function setGroup(next: Group) {
    group = next;
    groupEl.value = next;
    field.placeholder = t.searchHint[next];
    page = 1;
    paint();
  }

  groupEl.options = (Object.keys(t.groups) as Group[]).map((value) => ({ value, label: t.groups[value] }));
  groupEl.value = group;
  groupEl.addEventListener('ui-change', (e) => setGroup((e as CustomEvent<{ value: Group }>).detail.value));
  for (const type of ['ui-input', 'ui-change'])
    field.addEventListener(type, () => {
      if (field.value === query) return;
      query = field.value;
      page = 1;
      paint();
    });
  $('look-in').addEventListener('ui-click', () => {
    setGroup(group === 'marvel' ? 'others' : 'marvel');
    $('heading').focus({ preventScroll: true });
  });

  function turn(by: number) {
    page += by;
    paint();
    // Al principio de la tanda nueva, también para quien va con teclado o lector de pantalla
    $('heading').scrollIntoView({ behavior: reduced.matches ? 'auto' : 'smooth', block: 'start' });
    $('heading').focus({ preventScroll: true });
    $('live').textContent = $('page').textContent;
  }
  $('prev').addEventListener('ui-click', () => turn(-1));
  $('next').addEventListener('ui-click', () => turn(1));

  // ---------- La ficha

  const dialog = $<UiDialog>('dialog');
  let viewing = '';

  function fact(name: string, text?: string) {
    const el = $(`fact-${name}`);
    el.hidden = !text;
    el.querySelector('dd')!.textContent = text ?? '';
  }

  $('cards').addEventListener('click', (e) => {
    const id = (e.target as Element).closest<HTMLElement>('[data-card]')?.dataset.card;
    if (!id) return;
    const hero = byId.get(id)!;
    viewing = id;
    $<HTMLImageElement>('photo').src = photoOf(id);
    fact('real', hero.real);
    fact('from', originOf(hero, lang));
    fact('first', hero.first);
    fact('side', hero.side && t.sides[hero.side]);
    root.querySelectorAll<HTMLElement>('[data-stat]').forEach((el, i) => {
      el.style.setProperty('--value', String(hero.stats[i] / 100));
      el.querySelector('dd')!.textContent = String(hero.stats[i]);
    });
    dialog.heading = hero.name;
    dialog.show();
  });
  dialog.addEventListener('ui-close', (e) => {
    if ((e as CustomEvent<{ returnValue: string }>).detail.returnValue === 'vote') vote(viewing);
  });

  paint();
}
