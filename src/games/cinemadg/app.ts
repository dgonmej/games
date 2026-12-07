/*
 * DG Cines en la página: la cartelera, la sala y la entrada son vistas de la misma página, cada una con su dirección (#coco/1830),
 * para que funcionen el botón de atrás y el QR. El HTML está en components/CinemaPage.astro.
 */
import type { Lang } from '../../lib/i18n.ts';
import type { Film } from '../../lib/films.ts';
import { createQr, qrPath } from './qr.ts';
import { load, save } from './store.ts';
import { cinemaText } from './text.ts';
import { MAX_SEATS, PRICE, filmHash, neighbour, parseHash, rows, seatOf, seats, sortSeats, takenByOthers, ticketHash, type Ticket } from './theatre.ts';

type UiSegmented = HTMLElement & { value: string; options: { value: string; label: string }[] };
type UiButton = HTMLElement & { disabled: boolean };

const KEYS = ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End'];

export function mountCinema(root: HTMLElement) {
  const lang = document.documentElement.lang as Lang;
  const t = cinemaText[lang];
  const $ = <T extends Element = HTMLElement>(name: string) => root.querySelector<T>(`[data-${name}]`)!;
  const all = <T extends Element = HTMLElement>(name: string) => [...root.querySelectorAll<T>(`[data-${name}]`)];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const locale = lang === 'es' ? 'es-ES' : 'en-GB';
  const money = new Intl.NumberFormat(locale, { style: 'currency', currency: 'EUR' });
  const price = (n: number) => money.format(n * PRICE);
  const seatName = (id: string) => t.seat(seatOf(id).row, seatOf(id).number);
  const list = new Intl.ListFormat(locale);
  /** «Fila 3, butacas 5 y 6», una línea por fila */
  const seatLines = (ids: string[]) =>
    rows.flatMap((row) => {
      const own = row.filter((s) => ids.includes(s.id));
      if (own.length < 2) return own.map((s) => seatName(s.id));
      return [t.rowSeats(own[0].row, list.format(own.map((s) => String(s.number))))];
    });
  const announce = (message: string) => ($('live').textContent = message);

  const pageTitle = document.title;
  const language = document.querySelector<HTMLAnchorElement>('a.language');
  const languagePath = language?.getAttribute('href');
  const timeEl = $<UiSegmented>('time');
  const buyEl = $<UiButton>('buy');
  const seatEls = new Map(all<SVGGElement>('seat').map((el) => [el.dataset.seat!, el]));

  let tickets = load();
  let film: Film | null = null;
  let time = '';
  let chosen: string[] = [];
  let taken = new Set<string>();
  let mine = new Set<string>();
  /** Por dónde iba la cartelera, para volver al mismo sitio */
  let listingsScroll = 0;
  let justBought = false;

  // ---------- La sala

  function paintSeat(id: string) {
    const el = seatEls.get(id)!;
    const state = mine.has(id) ? 'mine' : taken.has(id) ? 'taken' : chosen.includes(id) ? 'chosen' : 'free';
    const busy = state === 'mine' || state === 'taken';
    el.dataset.state = state;
    el.setAttribute('aria-checked', String(state === 'chosen'));
    if (busy) el.setAttribute('aria-disabled', 'true');
    else el.removeAttribute('aria-disabled');
    el.setAttribute('aria-label', busy ? `${seatName(id)}, ${state === 'mine' ? t.mineSeat : t.takenSeat}` : seatName(id));
  }

  /** Solo una butaca está en el orden del tabulador; entre ellas se va con las flechas */
  function setCurrent(id: string, focus = false) {
    for (const [other, el] of seatEls) el.setAttribute('tabindex', other === id ? '0' : '-1');
    if (focus) seatEls.get(id)!.focus();
  }

  function paintSummary() {
    $('summary').textContent = chosen.length ? seatLines(chosen).join('. ') : t.none(price(1));
    $('total').textContent = chosen.length ? price(chosen.length) : '';
    buyEl.textContent = t.buy(chosen.length);
    buyEl.disabled = !chosen.length;
  }

  function toggle(id: string) {
    setCurrent(id);
    if (taken.has(id) || mine.has(id)) return;
    if (!chosen.includes(id) && chosen.length === MAX_SEATS) {
      $('summary').textContent = t.max(MAX_SEATS);
      return;
    }
    chosen = chosen.includes(id) ? chosen.filter((s) => s !== id) : sortSeats([...chosen, id]);
    paintSeat(id);
    paintSummary();
  }

  function openSession(newTime: string) {
    time = newTime;
    chosen = [];
    mine = new Set(tickets.filter((x) => x.film === film!.id && x.time === time).flatMap((x) => x.seats));
    taken = takenByOthers(film!.id, time);
    for (const { id } of seats) paintSeat(id);
    $('legend-mine').hidden = !mine.size;
    const free = seats.filter(({ id }) => !taken.has(id) && !mine.has(id));
    // Se empieza por la butaca libre más centrada hacia el fondo
    const middle = (s: (typeof seats)[number]) => Math.abs(s.col - 6) + Math.abs(s.row - 4);
    setCurrent((free.length ? free : seats).reduce((best, s) => (middle(s) < middle(best) ? s : best)).id);
    paintSummary();
  }

  const seatAt = (e: Event) => (e.target as Element).closest<SVGGElement>('[data-seat]')?.dataset.seat;

  $('seats').addEventListener('click', (e) => {
    const id = seatAt(e);
    if (id) toggle(id);
  });
  $('seats').addEventListener('keydown', (e) => {
    const event = e as unknown as KeyboardEvent;
    const id = seatAt(event);
    if (!id || event.metaKey || event.ctrlKey || event.altKey) return;
    if (KEYS.includes(event.key)) setCurrent(neighbour(id, event.key), true);
    else if (event.key === ' ' || event.key === 'Enter') toggle(id);
    else return;
    event.preventDefault();
  });

  timeEl.addEventListener('ui-change', (e) => {
    openSession((e as CustomEvent<{ value: string }>).detail.value);
    history.replaceState(null, '', filmHash(film!.id, time));
    syncLanguage();
  });

  buyEl.addEventListener('ui-click', () => {
    if (!film || !chosen.length) return;
    const ticket: Ticket = { film: film.id, time, seats: chosen };
    tickets = [ticket, ...tickets];
    save(tickets);
    justBought = true;
    location.hash = ticketHash(ticket);
  });

  // ---------- La entrada

  function paintTicket(ticket: Ticket) {
    const n = ticket.seats.length;
    $('ticket-heading').textContent = t.ticket(n);
    $('ticket-time').textContent = ticket.time;
    $('ticket-seats').replaceChildren(
      ...seatLines(ticket.seats).map((line) => {
        const li = document.createElement('li');
        li.textContent = line;
        return li;
      }),
    );
    $('ticket-total').textContent = price(n);
    const { d, size } = qrPath(createQr(location.origin + location.pathname + ticketHash(ticket)));
    $('qr').setAttribute('viewBox', `0 0 ${size} ${size}`);
    $('qr-path').setAttribute('d', d);
    if (justBought && !reduced.matches) {
      $('ticket').animate([{ transform: 'translateY(-32px)', clipPath: 'inset(100% 0 0)' }, { transform: 'none', clipPath: 'inset(0)' }], { duration: 400, easing: 'cubic-bezier(0.32, 0.72, 0, 1)' });
    }
    justBought = false;
  }

  // ---------- Las entradas guardadas, en la cartelera

  function paintSaved() {
    $('saved').hidden = !tickets.length;
    $('saved-list').replaceChildren(
      ...tickets.map((ticket) => {
        const li = document.createElement('li');
        const a = document.createElement('a');
        const name = document.createElement('strong');
        a.href = ticketHash(ticket);
        name.textContent = (parseHash(filmHash(ticket.film)) as { film: Film }).film[lang].title;
        const info = document.createElement('span');
        info.textContent = `${ticket.time}, ${t.savedSeats(ticket.seats.length)}`;
        a.append(name, info);
        li.append(a);
        return li;
      }),
    );
  }

  $('clear').addEventListener('ui-click', () => {
    tickets = [];
    save(tickets);
    paintSaved();
    announce(t.cleared);
    $('listings-heading').focus({ preventScroll: true });
  });

  // ---------- Las vistas

  /** El otro idioma, en la misma película o entrada */
  function syncLanguage() {
    if (language) language.href = languagePath + location.hash;
  }

  function show(first = false) {
    const route = parseHash(location.hash);
    const previous = root.dataset.view;
    const previousFilm = film;
    if (previous === 'listings' && route.view !== 'listings') listingsScroll = scrollY;
    root.dataset.view = route.view;
    film = route.view === 'listings' ? null : route.film;
    for (const el of all('view')) el.hidden = !el.dataset.view!.split(' ').includes(route.view);
    for (const el of all('film')) el.hidden = el.dataset.film !== film?.id;
    document.title = film ? `${film[lang].title} | ${pageTitle}` : pageTitle;
    syncLanguage();
    announce('');

    if (route.view === 'listings') paintSaved();
    if (route.view === 'film') {
      timeEl.options = route.film.showtimes.map((s) => ({ value: s, label: s }));
      timeEl.value = route.time;
      const image = root.querySelector<HTMLImageElement>(`[data-card="${route.film.id}"] img`)!;
      for (const el of all<HTMLImageElement>('screen-image')) el.src = image.currentSrc || image.src;
      openSession(route.time);
    }
    if (route.view === 'ticket') paintTicket(route.ticket);

    if (first) return;
    if (route.view === 'listings') {
      const card = previousFilm && root.querySelector<HTMLElement>(`[data-card="${previousFilm.id}"]`);
      (card || $<HTMLElement>('listings-heading')).focus({ preventScroll: true });
      scrollTo(0, listingsScroll);
    } else {
      const heading = route.view === 'ticket' ? $('ticket-heading') : root.querySelector<HTMLElement>(`[data-film="${route.film.id}"] h1`)!;
      heading.focus({ preventScroll: true });
      scrollTo(0, 0);
    }
  }

  // El navegador también intenta recolocar la página al volver atrás, pero la vista aún no está puesta
  history.scrollRestoration = 'manual';
  addEventListener('hashchange', () => show());
  // Las compras hechas en otra pestaña
  addEventListener('storage', () => {
    tickets = load();
    if (root.dataset.view === 'listings') paintSaved();
  });
  show(true);
}
