/*
 * Una votación en la página: une los votos (votes.ts) con los gráficos (charts.ts) y la tabla de components/VoteResults.astro.
 * Quién se puede votar y cómo se elige es cosa de cada página, que llama a `vote`.
 */
import type { Lang } from '../../lib/i18n.ts';
import { SIZE, draw, type Chart } from './charts.ts';
import type { VotingText } from './text.ts';
import { REST, count, load, save, type Result } from './votes.ts';

export type UiDialog = HTMLElement & { heading: string; show(): void };
export type UiSegmented = HTMLElement & { value: string; options: { value: string; label: string }[] };

interface Options {
  /** La clave de localStorage */
  key: string;
  ids: string[];
  t: VotingText;
  titleOf: (id: string) => string;
  poster: (id: string) => string;
  /** Qué resultados se enseñan, si no son todos */
  shown?: (results: Result[]) => Result[];
  /** El orden de las columnas, si no es el de los resultados */
  order?: string[];
  /** Una frase más detrás de quién va ganando */
  note?: (votes: string[]) => string;
}

export function mountVoting(root: HTMLElement, { key, ids, t, titleOf, poster, shown = (r) => r, order, note }: Options) {
  const locale = (document.documentElement.lang as Lang) === 'es' ? 'es-ES' : 'en-GB';
  const $ = <T extends Element = HTMLElement>(name: string) => root.querySelector<T>(`[data-${name}]`)!;
  const percentFormat = new Intl.NumberFormat(locale, { style: 'percent', maximumFractionDigits: 0 });
  const percent = (share: number) => percentFormat.format(share);
  const list = new Intl.ListFormat(locale);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const nameOf = (id: string) => (id === REST ? t.rest : titleOf(id));

  const resetDialog = $<UiDialog>('reset-dialog');
  const chartEl = $<UiSegmented>('chart');
  const svg = $<SVGSVGElement>('svg');

  let votes = load(key, ids);
  let chart: Chart = 'bars';
  let results: Result[] = [];

  function headline(all: Result[]) {
    const first = all.filter((r) => r.place === 1);
    const n = t.voteCount(first[0].votes);
    if (first.length === 1) return t.winning(titleOf(first[0].id), n);
    return first.length <= 3 ? t.tie(list.format(first.map((r) => titleOf(r.id))), n) : t.bigTie(first.length, n);
  }

  function cell(tag: 'td' | 'th', text: string) {
    const el = document.createElement(tag);
    el.textContent = text;
    return el;
  }

  function paintChart() {
    svg.innerHTML = draw(chart, results, { order: order ?? results.map((r) => r.id), poster, percent, total: [String(votes.length), t.unit(votes.length)] });
    svg.dataset.kind = chart;
    $('readout').textContent = '';
  }

  function paint() {
    const all = count(votes, ids);
    results = shown(all);
    const any = votes.length > 0;
    $('empty').hidden = any;
    $('tally').hidden = !any;
    $('go-results').hidden = !any;
    $('headline').textContent = any ? `${headline(all)} ${note?.(votes) ?? ''}`.trim() : '';
    if (!any) return;
    paintChart();
    $('rows').replaceChildren(
      ...results.map((r) => {
        const tr = document.createElement('tr');
        tr.dataset.mark = r.id;
        const name = cell('th', nameOf(r.id));
        name.setAttribute('scope', 'row');
        tr.append(name, cell('td', String(r.votes)), cell('td', percent(r.share)));
        if (!r.votes) tr.className = 'none';
        return tr;
      }),
    );
  }

  /** Lo señalado se destaca en el gráfico y en la tabla, y sus datos salen escritos debajo del gráfico */
  function point(id: string | null) {
    const result = results.find((r) => r.id === id);
    for (const el of $('tally').querySelectorAll<HTMLElement | SVGElement>('[data-mark]')) el.classList.toggle('on', el.dataset.mark === id);
    svg.classList.toggle('pointing', Boolean(result?.votes));
    $('readout').textContent = result ? `${nameOf(result.id)}: ${t.voteCount(result.votes)}, ${percent(result.share)}` : '';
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

  function showResults() {
    $('results').scrollIntoView({ behavior: reduced.matches ? 'auto' : 'smooth', block: 'start' });
    $('results-heading').focus({ preventScroll: true });
  }

  function change(next: string[], message: string) {
    votes = next;
    save(key, votes);
    paint();
    $('live').textContent = `${message} ${$('headline').textContent}`.trim();
  }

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
    votes = load(key, ids);
    paint();
  });

  svg.setAttribute('viewBox', `0 0 ${SIZE} ${SIZE}`);
  paint();

  return {
    vote(id: string) {
      change([...votes, id], t.voted(titleOf(id)));
      showResults();
    },
  };
}
