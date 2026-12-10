/*
 * Clasifica en la página: une las reglas (rules.ts) y los temas (themes/) con el arrastre, los toques, el teclado,
 * el reloj y el sonido. El HTML está en components/ProfessionsPage.astro y components/GamePage.astro.
 */
import type { Lang } from '../../lib/i18n.ts';
import { draggable } from '../drag.ts';
import { mountPlayer } from '../player.ts';
import { createSounds } from '../sounds.ts';
import { svg } from './kit.ts';
import { GROUPS, HAND, LEVELS, PENALTY, THEMES, createRound, groupOf, groupOfItem, itemOf, showNames, themeOf, type Group, type Level, type Theme } from './rules.ts';
import { addTime, load, save, timesKey, type SavedGame } from './store.ts';
import { gameText } from './text.ts';

type UiSegmented = HTMLElement & { value: string; options: { value: string; label: string }[] };
type UiButton = HTMLElement & { label: string };

const EASE = 'cubic-bezier(0.32, 0.72, 0, 1)';

export function mountProfessions(root: HTMLElement) {
  const lang = document.documentElement.lang as Lang;
  const t = gameText[lang];
  const $ = <T extends HTMLElement>(name: string) => root.querySelector<T>(`[data-${name}]`)!;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const tenths = new Intl.NumberFormat(lang, { minimumIntegerDigits: 2, minimumFractionDigits: 1, maximumFractionDigits: 1 });

  const bins = [...root.querySelectorAll<HTMLButtonElement>('[data-bin]')];
  const slots = [...root.querySelectorAll<HTMLButtonElement>('[data-slot]')];
  const levelEl = $<UiSegmented>('level');
  const themeEl = $<UiSegmented>('theme-select');

  let saved = load();
  const sounds = createSounds();
  sounds.muted = saved.muted;

  let theme: Theme = THEMES[0];
  let level: Level = 'easy';
  /** Los grupos de la partida, en el orden de las casillas */
  let groups: Group[] = [];
  let deck: string[] = [];
  let hand: (string | null)[] = [];
  /** Lo colocado en cada casilla */
  let placed: string[][] = [];
  let misses = 0;
  let playing = false;
  let paused = false;
  /** Milisegundos hasta la última medida, y cuándo fue */
  let before = 0;
  let since = 0;
  let clock = 0;
  let selected: number | null = null;
  /** El puesto de la última partida en la lista, para resaltarlo */
  let place = -1;
  const cancelDrags: (() => void)[] = [];

  const active = () => playing && !paused;
  const total = () => LEVELS[level].each * GROUPS;
  const placedCount = () => placed.reduce((n, list) => n + list.length, 0);
  const elapsed = () => (active() ? before + performance.now() - since : before);
  const announce = (message: string) => ($('live').textContent = message);
  const nameOf = (id: string) => itemOf(theme, id)!.name[lang];

  // ---------- Pintar

  const art = (id: string) => {
    const el = document.createElement('span');
    el.className = 'tool-art';
    el.innerHTML = svg(itemOf(theme, id)!.art);
    return el;
  };

  function paintSlot(i: number) {
    const id = hand[i];
    const content = slots[i].querySelector('.content')!;
    slots[i].disabled = !id;
    slots[i].setAttribute('aria-label', id ? nameOf(id) : '');
    if (!id) return content.replaceChildren();
    const name = document.createElement('span');
    name.className = 'name';
    name.textContent = nameOf(id);
    content.replaceChildren(art(id), ...(showNames(theme, level) ? [name] : []));
  }

  /** Las casillas de los grupos de esta partida: dibujo y nombre */
  function buildBins() {
    bins.forEach((bin, i) => {
      bin.dataset.group = groups[i].id;
      bin.querySelector('.portrait')!.innerHTML = svg(groups[i].art);
      bin.querySelector('.name')!.textContent = groups[i].name[lang];
    });
    root.dataset.sortTheme = theme.id;
  }

  function paintBin(i: number) {
    const { each } = LEVELS[level];
    bins[i].querySelector('.placed')!.replaceChildren(
      ...Array.from({ length: each }, (_, n) => {
        const spot = document.createElement('span');
        spot.className = 'spot';
        if (placed[i][n]) spot.append(art(placed[i][n]));
        return spot;
      }),
    );
    bins[i].classList.toggle('full', placed[i].length === each);
    bins[i].setAttribute('aria-label', t.bin(groups[i].name[lang], placed[i].length, each));
  }

  const paintScore = () => ($('score').textContent = `${placedCount()}/${total()}`);

  function formatTime(ms: number) {
    // Se trunca a décimas: redondear podría dar 60,0 segundos
    const d = Math.floor(ms / 100);
    return `${Math.floor(d / 600)}:${tenths.format((d % 600) / 10)}`;
  }

  const clockText = (ms: number) => {
    const seconds = Math.floor(ms / 1000);
    return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
  };

  const tick = () => ($('time').textContent = clockText(elapsed()));

  function paintTimes() {
    $('level-info').textContent = t.levelInfo(total(), showNames(theme, level));
    const list = saved.times[timesKey(theme.id, level)] ?? [];
    $('no-scores').hidden = list.length > 0;
    $('scores').replaceChildren(
      ...list.map((time, i) => {
        const li = document.createElement('li');
        li.classList.toggle('current', i === place);
        const name = document.createElement('span');
        name.textContent = time.name || t.anonymous;
        const detail = document.createElement('small');
        detail.textContent = t.misses(time.misses);
        name.append(detail);
        const value = document.createElement('strong');
        value.textContent = formatTime(time.ms);
        li.append(name, value);
        return li;
      }),
    );
  }

  /** La partida a medias, si la hay, y el botón de empezar */
  function paintSetup() {
    const game = saved.current;
    $('saved-game').hidden = !game;
    if (game) {
      const done = game.placed.reduce((n, list) => n + list.length, 0);
      $('saved-info').textContent = t.savedInfo(themeOf(game.theme)!.name[lang], t.levels[game.level], done, LEVELS[game.level].each * GROUPS, clockText(game.ms));
    }
    $('start-label').textContent = game ? t.startOther : $('over').hidden ? t.start : t.again;
    $('start').setAttribute('variant', game ? 'secondary' : 'primary');
  }

  function paintSound() {
    const button = $<UiButton>('sound');
    button.label = saved.muted ? t.unmute : t.mute;
    button.querySelector('dgonmej-ui-icon')!.setAttribute('name', saved.muted ? 'speaker-off' : 'speaker');
  }

  // ---------- Partida

  function start() {
    const round = createRound(theme, level);
    groups = round.groups.map((id) => groupOf(theme, id)!);
    deck = round.deck;
    hand = deck.splice(0, HAND);
    placed = groups.map(() => []);
    misses = 0;
    before = 0;
    play();
  }

  /** Sigue la partida guardada, donde se dejó */
  function resumeSaved() {
    const game = saved.current;
    if (!game) return;
    theme = themeOf(game.theme)!;
    themeEl.value = theme.id;
    level = game.level;
    levelEl.value = level;
    groups = game.groups.map((id) => groupOf(theme, id)!);
    deck = [...game.deck];
    hand = [...game.hand];
    placed = game.placed.map((list) => [...list]);
    misses = game.misses;
    before = game.ms;
    play();
    announce(t.resumed(placedCount(), total()));
  }

  function play() {
    sounds.unlock();
    place = -1;
    playing = true;
    setPaused(false);
    select(null);
    root.dataset.view = 'play';
    $('gain').textContent = '';
    buildBins();
    slots.forEach((_, i) => paintSlot(i));
    bins.forEach((_, i) => paintBin(i));
    paintScore();
    tick();
    persist();
    window.scrollTo({ top: 0 });
    focusHand();
    sounds.start();
  }

  /** Guarda la partida en marcha, para seguirla si se cierra la página */
  function persist() {
    if (!playing) return;
    saved.current = { theme: theme.id, level, groups: groups.map((g) => g.id), deck, hand, placed, misses, ms: Math.round(elapsed()) } satisfies SavedGame;
    save(saved);
  }

  function setPaused(value: boolean) {
    clearInterval(clock);
    if (value) {
      cancelDrags.forEach((cancel) => cancel());
      before = elapsed();
      persist();
    }
    paused = value;
    root.classList.toggle('paused', value);
    $('pause-panel').hidden = !value;
    $('bins').inert = value;
    $('tray').inert = value;
    $('pause').toggleAttribute('disabled', value);
    if (value) return;
    since = performance.now();
    clock = window.setInterval(tick, 100);
  }

  function pause() {
    if (!active()) return;
    setPaused(true);
    $('resume').focus();
  }

  function resume() {
    if (!paused) return;
    setPaused(false);
    focusHand();
  }

  const focusHand = () => slots.find((s) => !s.disabled)?.focus({ preventScroll: true });

  function finish(won: boolean) {
    before = elapsed();
    clearInterval(clock);
    playing = false;
    select(null);
    if (won) place = addTime(saved, timesKey(theme.id, level), { ms: Math.round(before), misses, name: player.name() });
    saved.current = null;
    save(saved);
    $('over-title').textContent = won ? t.won : t.ended;
    $('result').textContent = won ? formatTime(before) : t.endedResult(placedCount(), total());
    $('verdict').textContent = won ? `${t.misses(misses)}. ${place === 0 ? t.record : place > 0 ? t.top : t.missed}` : t.endedInfo;
    $('over').hidden = false;
    $('intro').hidden = true;
    paintTimes();
    paintSetup();
    root.dataset.view = 'setup';
    window.scrollTo({ top: 0 });
    $('over-title').focus({ preventScroll: true });
    if (won) sounds.lines(4);
    else sounds.end();
  }

  function select(slot: number | null) {
    selected = slot !== null && hand[slot] ? slot : null;
    slots.forEach((el, i) => el.setAttribute('aria-pressed', String(selected === i)));
    $('bins').classList.toggle('aiming', selected !== null);
    over(null);
  }

  const over = (bin: number | null) => bins.forEach((el, i) => el.classList.toggle('over', i === bin));

  /** Lleva lo elegido a ese grupo; false si no es el suyo */
  function give(bin: number) {
    if (!active()) return false;
    const id = selected === null ? null : hand[selected];
    if (!id || selected === null) {
      announce(t.pickFirst);
      return false;
    }
    const target = groups[bin];
    const slot = selected;
    select(null);

    if (groupOfItem(theme, id)?.id !== target.id) {
      misses++;
      before += PENALTY * 1000;
      tick();
      const gain = $('gain');
      gain.textContent = t.penalty;
      gain.animate([{ opacity: 1 }, { opacity: 1, offset: 0.7 }, { opacity: 0 }], { duration: 1600, fill: 'forwards' });
      if (!reduced.matches) bins[bin].animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-6px)' }, { transform: 'translateX(6px)' }, { transform: 'translateX(0)' }], { duration: 220 });
      sounds.denied();
      announce(t.miss(nameOf(id), target.name[lang]));
      persist();
      return false;
    }

    placed[bin].push(id);
    hand[slot] = deck.shift() ?? null;
    paintSlot(slot);
    paintBin(bin);
    paintScore();
    const spots = [...bins[bin].querySelectorAll<HTMLElement>('.spot')];
    const full = placed[bin].length === LEVELS[level].each;
    if (!reduced.matches) {
      if (hand[slot]) slots[slot].querySelector('.content')!.animate([{ opacity: 0, transform: 'scale(0.7)' }, {}], { duration: 200, easing: EASE });
      if (full) celebrate(bins[bin].querySelector<HTMLElement>('.portrait')!, spots);
      else spots[placed[bin].length - 1].animate([{ transform: 'scale(1.7)' }, {}], { duration: 260, easing: EASE });
    }
    const left = total() - placedCount();
    if (!left) {
      finish(true);
      return true;
    }
    persist();
    if (full) sounds.lines(1);
    else sounds.drop();
    announce(t.hit(nameOf(id), target.name[lang], left));
    if (slots[slot].disabled && (document.activeElement === slots[slot] || document.activeElement === document.body)) focusHand();
    return true;
  }

  /** Grupo completo: salta su dibujo y detrás, uno a uno, lo que se ha colocado */
  function celebrate(portrait: HTMLElement, spots: HTMLElement[]) {
    const jump = (height: number) => [{ transform: 'translateY(0)' }, { transform: `translateY(-${height}%)`, offset: 0.4 }, { transform: 'translateY(0)' }];
    portrait.animate(jump(14), { duration: 380, easing: 'ease-out' });
    spots.forEach((spot, i) => spot.animate(jump(45), { duration: 320, delay: 80 + i * 60, easing: 'ease-out' }));
  }

  // ---------- Dedo y ratón

  /** El grupo sobre el que está el centro de la copia que se arrastra, o null */
  function under(box: DOMRect) {
    const x = box.x + box.width / 2;
    const y = box.y + box.height / 2;
    const i = bins.findIndex((el) => {
      const b = el.getBoundingClientRect();
      return x >= b.left - 4 && x <= b.right + 4 && y >= b.top - 4 && y <= b.bottom + 4;
    });
    return i < 0 ? null : i;
  }

  function pick(slot: number) {
    sounds.pick();
    select(selected === slot ? null : slot);
    if (selected !== null) announce(t.picked(nameOf(hand[slot]!)));
  }

  slots.forEach((slot, i) => {
    slot.addEventListener('click', () => active() && pick(i));
    cancelDrags.push(
      draggable(slot, {
        create() {
          if (!active() || !hand[i]) return null;
          sounds.pick();
          select(i);
          slot.classList.add('dragging');
          const copy = art(hand[i]!);
          copy.classList.add('floating');
          return copy;
        },
        move: (box) => over(under(box)),
        drop(box) {
          const bin = under(box);
          return bin === null ? false : give(bin);
        },
        end() {
          slot.classList.remove('dragging');
          select(null);
        },
      }),
    );
  });

  bins.forEach((bin, i) => bin.addEventListener('click', () => give(i)));

  // ---------- Teclado

  root.addEventListener('keydown', (e) => {
    if (!playing || e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
    if (e.key.toLowerCase() === 'p') {
      e.preventDefault();
      return paused ? resume() : pause();
    }
    if (paused) return;
    if (e.key === 'Escape') return select(null);
    const n = ['1', '2', '3', '4'].indexOf(e.key);
    if (n < 0) return;
    e.preventDefault();
    if (selected !== null) give(n);
    else if (hand[n]) pick(n);
  });

  // ---------- Botones y opciones

  $('start').addEventListener('ui-click', start);
  $('continue').addEventListener('ui-click', resumeSaved);
  $('pause').addEventListener('ui-click', pause);
  $('resume').addEventListener('ui-click', resume);
  $('quit').addEventListener('ui-click', () => {
    setPaused(false);
    finish(false);
  });
  $('sound').addEventListener('ui-click', () => {
    saved.muted = !saved.muted;
    sounds.muted = saved.muted;
    save(saved);
    paintSound();
  });
  document.addEventListener('visibilitychange', () => document.hidden && pause());
  // Al cerrar o recargar sin pasar por la pausa (en el móvil, la pausa ya la guarda)
  addEventListener('pagehide', persist);

  themeEl.options = THEMES.map((th) => ({ value: th.id, label: th.name[lang] }));
  themeEl.value = theme.id;
  themeEl.addEventListener('ui-change', () => {
    theme = themeOf(themeEl.value) ?? THEMES[0];
    place = -1;
    paintTimes();
  });

  levelEl.options = (Object.keys(LEVELS) as Level[]).map((value) => ({ value, label: t.levels[value] }));
  levelEl.value = level;
  levelEl.addEventListener('ui-change', () => {
    level = levelEl.value as Level;
    place = -1;
    paintTimes();
  });

  const player = mountPlayer(root, t, {
    onName(name) {
      // El último tiempo es de quien acaba de jugar: se lleva el nombre nuevo
      const last = saved.times[timesKey(theme.id, level)]?.[place];
      if (!last) return;
      last.name = name;
      save(saved);
      paintTimes();
    },
    onForget() {
      saved = load();
      sounds.muted = saved.muted;
      place = -1;
      paintSound();
      paintTimes();
      paintSetup();
    },
  });

  paintSound();
  paintTimes();
  paintSetup();
  $('start').removeAttribute('disabled');
}
