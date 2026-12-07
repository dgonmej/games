/* Best Film en la página: une los votos (votes.ts) con los gráficos (charts.ts). El HTML está en components/BestFilmPage.astro. */
import type { Lang } from '../../lib/i18n.ts';
import { films } from '../../lib/films.ts';
import { SIZE, draw, type Chart } from './charts.ts';
import { voteText } from './text.ts';
import { count, load, save, type Result } from './votes.ts';

type UiDialog = HTMLElement & { heading: string; show(): void };
type UiSegmented = HTMLElement & { value: string; options: { value: string; label: string }[] };

export function mountBestFilm(root: HTMLElement) {
  const lang = document.documentElement.lang as Lang;
  const locale = lang === 'es' ? 'es-ES' : 'en-GB';
  const t = voteText[lang];
  const $ = <T extends Element = HTMLElement>(name: string) => root.querySelector<T>(`[data-${name}]`)!;
  const all = <T extends Element = HTMLElement>(name: string) => [...root.querySelectorAll<T>(`[data-${name}]`)];
  const percentFormat = new Intl.NumberFormat(locale, { style: 'percent', maximumFractionDigits: 0 });
  const percent = (share: number) => percentFormat.format(share);
  const list = new Intl.ListFormat(locale);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const order = films.map((f) => f.id);
  const titleOf = (id: string) => films.find((f) => f.id === id)![lang].title;
  const posters = new Map(all('card').map((el) => [el.dataset.card!, el.querySelector('img')!]));
  const poster = (id: string) => posters.get(id)!.currentSrc || posters.get(id)!.src;

  const dialog = $<UiDialog>('dialog');
  const resetDialog = $<UiDialog>('reset-dialog');
  const chartEl = $<UiSegmented>('chart');
  const svg = $<SVGSVGElement>('svg');

  let votes = load();
  let chart: Chart = 'bars';
  let results: Result[] = [];
  let viewing = '';

  // ---------- Los resultados

  function headline() {
    const top = results.filter((r) => r.place === 1);
    const n = t.voteCount(top[0].votes);
    if (top.length === 1) return t.winning(titleOf(top[0].id), n);
    return top.length <= 3 ? t.tie(list.format(top.map((r) => titleOf(r.id))), n) : t.bigTie(top.length, n);
  }

  function cell(tag: 'td' | 'th', text: string) {
    const el = document.createElement(tag);
    el.textContent = text;
    return el;
  }

  function paintChart() {
    svg.innerHTML = draw(chart, results, { order, poster, percent, total: [String(votes.length), t.unit(votes.length)] });
    svg.dataset.kind = chart;
    $('readout').textContent = '';
  }

  function paint() {
    results = count(votes);
    const any = votes.length > 0;
    $('empty').hidden = any;
    $('tally').hidden = !any;
    $('go-results').hidden = !any;
    $('headline').textContent = any ? headline() : '';
    if (!any) return;
    paintChart();
    $('rows').replaceChildren(
      ...results.map((r) => {
        const tr = document.createElement('tr');
        tr.dataset.mark = r.id;
        const name = cell('th', titleOf(r.id));
        name.setAttribute('scope', 'row');
        tr.append(name, cell('td', String(r.votes)), cell('td', percent(r.share)));
        if (!r.votes) tr.className = 'none';
        return tr;
      }),
    );
  }

  /** La película señalada se destaca en el gráfico y en la tabla, y sus datos salen escritos debajo del gráfico */
  function point(id: string | null) {
    const result = results.find((r) => r.id === id);
    for (const el of all<HTMLElement | SVGElement>('mark')) el.classList.toggle('on', el.dataset.mark === id);
    svg.classList.toggle('pointing', Boolean(result?.votes));
    $('readout').textContent = result ? `${titleOf(result.id)}: ${t.voteCount(result.votes)}, ${percent(result.share)}` : '';
  }

  const markAt = (e: Event) => (e.target as Element).closest<HTMLElement>('[data-mark]')?.dataset.mark ?? null;
  for (const type of ['pointerover', 'click']) $('tally').addEventListener(type, (e) => point(markAt(e)));
  $('tally').addEventListener('pointerleave', (e) => (e as PointerEvent).pointerType === 'mouse' && point(null));

  chartEl.options = (Object.keys(t.charts) as Chart[]).map((value) => ({ value, label: t.charts[value] }));
  chartEl.value = chart;
  chartEl.addEventListener('ui-change', (e) => {
    chart = (e as CustomEvent<{ value: Chart }>).detail.value;
    paintChart();
  });

  // ---------- Votar

  function showResults() {
    $('results').scrollIntoView({ behavior: reduced.matches ? 'auto' : 'smooth', block: 'start' });
    $('results-heading').focus({ preventScroll: true });
  }

  function change(next: string[], message: string) {
    votes = next;
    save(votes);
    paint();
    $('live').textContent = `${message} ${$('headline').textContent}`.trim();
  }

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
    if ((e as CustomEvent<{ returnValue: string }>).detail.returnValue !== 'vote') return;
    change([...votes, viewing], t.voted(titleOf(viewing)));
    showResults();
  });

  $('go-results').addEventListener('click', (e) => {
    e.preventDefault();
    showResults();
  });
  $('undo').addEventListener('ui-click', () => {
    const last = votes.at(-1);
    if (last) change(votes.slice(0, -1), t.undone(titleOf(last)));
    if (!votes.length) $('results-heading').focus({ preventScroll: true });
  });
  $('reset').addEventListener('ui-click', () => resetDialog.show());
  resetDialog.addEventListener('ui-close', (e) => {
    if ((e as CustomEvent<{ returnValue: string }>).detail.returnValue !== 'reset') return;
    change([], t.empty);
    $('results-heading').focus({ preventScroll: true });
  });

  // Los votos hechos en otra pestaña
  addEventListener('storage', () => {
    votes = load();
    paint();
  });

  svg.setAttribute('viewBox', `0 0 ${SIZE} ${SIZE}`);
  paint();
}
