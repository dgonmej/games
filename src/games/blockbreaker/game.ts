/*
 * BlockBreaker en la página: une las reglas (rules.ts) con el tablero, el arrastre, el teclado, el reloj y el sonido.
 * El HTML está en components/BlockBreakerPage.astro.
 */
import type { Lang } from '../../lib/i18n.ts';
import { draggable } from '../drag.ts';
import { mountPlayer } from '../player.ts';
import { createSounds } from '../sounds.ts';
import { LEVELS, MAX_SIDE, MIN_SIDE, SHAPES, STREAK_SECONDS, SWAP_PENALTY, canPlace, clampTo, createBoard, deal, fits, nextStreak, place, placementAt, placements, pointOf, streakTimes, type Board, type Level, type Point } from './rules.ts';
import { addScore, load, save, scoreKey, type SavedGame, type Score } from './store.ts';
import { gameText } from './text.ts';

type UiSegmented = HTMLElement & { value: string; options: { value: string; label: string }[] };
type UiSelect = UiSegmented;
type UiButton = HTMLElement & { label: string };

export function mountBlockBreaker(root: HTMLElement) {
  const lang = document.documentElement.lang as Lang;
  const t = gameText[lang];
  const $ = <T extends HTMLElement>(name: string) => root.querySelector<T>(`[data-${name}]`)!;
  const number = new Intl.NumberFormat(lang === 'es' ? 'es-ES' : 'en-GB', { useGrouping: 'always' } as Intl.NumberFormatOptions);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');

  const boardEl = $('board');
  const trayEl = $('tray');
  const slots = [...root.querySelectorAll<HTMLButtonElement>('[data-slot]')];
  const levelEl = $<UiSegmented>('level');
  const widthEl = $<UiSelect>('width');
  const heightEl = $<UiSelect>('height');
  const live = $('live');

  let saved = load();
  const sounds = createSounds();
  sounds.muted = saved.muted;

  let level: Level = 'easy';
  /** El tablero elegido: empieza con el del nivel */
  let width = LEVELS[level].size;
  let height = LEVELS[level].size;
  let board: Board = createBoard(width, height);
  let tray: (number | null)[] = [];
  let score = 0;
  let playing = false;
  let paused = false;
  /** Milisegundos que quedaban en la última medida, y cuándo fue */
  let left = 0;
  let since = 0;
  let clock = 0;
  let lastSecond = 0;
  /** Hueco de la figura elegida y dónde se colocaría */
  let selected: number | null = null;
  let ghost: Point | null = null;
  let entry: Score | null = null;
  let cells: HTMLElement[] = [];
  /** Milisegundos jugados sin contar las pausas: miden el tiempo entre líneas de la racha */
  let playedBase = 0;
  /** Jugadas de la racha y cuándo fue la última (null si no hay racha en marcha) */
  let streakMoves = 0;
  let lastLineAt: number | null = null;
  let cancelDrags: (() => void)[] = [];

  const active = () => playing && !paused;
  const announce = (message: string) => (live.textContent = message);

  // ---------- Pintar

  function block(index: number) {
    const el = document.createElement('span');
    el.className = 'block';
    el.dataset.shape = SHAPES[index].id;
    return el;
  }

  function figure(index: number) {
    const s = SHAPES[index];
    const el = document.createElement('span');
    el.className = 'figure';
    el.style.setProperty('--w', String(s.width));
    el.style.setProperty('--h', String(s.height));
    for (const c of s.cells) {
      const b = block(index);
      b.style.gridArea = `${c.y + 1} / ${c.x + 1}`;
      el.append(b);
    }
    return el;
  }

  function buildBoard() {
    boardEl.style.setProperty('--w', String(board.width));
    boardEl.style.setProperty('--h', String(board.height));
    cells = board.cells.map(() => {
      const el = document.createElement('div');
      el.className = 'cell';
      return el;
    });
    boardEl.replaceChildren(...cells);
  }

  function paintBoard() {
    board.cells.forEach((value, i) => {
      const current = cells[i].querySelector<HTMLElement>('.block:not(.leaving)');
      if (value === null) current?.remove();
      else if (current?.dataset.shape !== SHAPES[value].id) {
        current?.remove();
        cells[i].append(block(value));
      }
    });
  }

  function paintTray() {
    slots.forEach((slot, i) => {
      const index = tray[i] ?? null;
      slot.replaceChildren(...(index === null ? [] : [figure(index)]));
      slot.disabled = index === null;
      slot.setAttribute('aria-pressed', String(selected === i));
      slot.setAttribute('aria-label', index === null ? '' : t.piece(i + 1, t.shapes[SHAPES[index].id], SHAPES[index].turn));
      slot.classList.toggle('stuck', index !== null && !fits(board, SHAPES[index]));
    });
  }

  function paintGhost() {
    for (const cell of cells) cell.classList.remove('ghost', 'no', 'line');
    const index = selected === null ? null : tray[selected];
    if (index === null || index === undefined || !ghost) return;
    const s = SHAPES[index];
    const ok = canPlace(board, s, ghost);
    if (ok) for (const i of place(board, index, ghost).cleared) cells[i].classList.add('line');
    for (const c of s.cells) {
      const cell = cells[(ghost.y + c.y) * board.width + ghost.x + c.x];
      cell.classList.add('ghost');
      cell.classList.toggle('no', !ok);
      cell.dataset.shape = s.id;
    }
  }

  const paintScore = () => ($('score').textContent = number.format(score));

  function paintScores() {
    $('level-info').textContent = t.levelInfo(width, height, LEVELS[level].seconds / 60);
    const list = saved.scores[scoreKey(level, width, height)] ?? [];
    $('no-scores').hidden = list.length > 0;
    $('scores').replaceChildren(
      ...list.map((s) => {
        const li = document.createElement('li');
        li.classList.toggle('current', s === entry);
        const name = document.createElement('span');
        name.textContent = s.name || t.anonymous;
        const points = document.createElement('strong');
        points.textContent = number.format(s.points);
        li.append(name, points);
        return li;
      }),
    );
  }

  /** La partida a medias, si la hay, y el botón de empezar */
  function paintSetup() {
    const game = saved.current;
    $('saved-game').hidden = !game;
    if (game) $('saved-info').textContent = t.savedInfo(t.levels[game.level], number.format(game.score), clockText(game.left));
    $('start-label').textContent = game ? t.startOther : $('over').hidden ? t.start : t.again;
    $('start').setAttribute('variant', game ? 'secondary' : 'primary');
  }

  function paintSound() {
    const button = $<UiButton>('sound');
    button.label = saved.muted ? t.unmute : t.mute;
    button.querySelector('dgonmej-ui-icon')!.setAttribute('name', saved.muted ? 'speaker-off' : 'speaker');
  }

  // ---------- Reloj

  const remaining = () => (active() ? left - (performance.now() - since) : left);
  const played = () => (active() ? playedBase + performance.now() - since : playedBase);
  const clockText = (ms: number) => {
    const seconds = Math.ceil(Math.max(0, ms) / 1000);
    return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
  };

  function tick() {
    const ms = Math.max(0, remaining());
    const seconds = Math.ceil(ms / 1000);
    $('time').textContent = clockText(ms);
    root.classList.toggle('hurry', seconds <= 10);
    if (seconds !== lastSecond && playing) {
      if (seconds <= 5 && seconds > 0) sounds.tick();
      if ([60, 30, 10].includes(seconds) && seconds < LEVELS[level].seconds) announce(t.secondsLeft(seconds));
    }
    lastSecond = seconds;
    paintStreakClock();
    if (ms <= 0 && playing) finish('time');
  }

  function runClock() {
    since = performance.now();
    clearInterval(clock);
    clock = window.setInterval(tick, 100);
  }

  function stopClock() {
    playedBase = played();
    left = Math.max(0, remaining());
    clearInterval(clock);
  }

  // ---------- Partida

  function start() {
    board = createBoard(width, height);
    score = 0;
    tray = deal(board)!;
    left = LEVELS[level].seconds * 1000;
    play();
  }

  /** Sigue la partida guardada, donde se dejó */
  function resumeSaved() {
    const game = saved.current;
    if (!game) return;
    level = game.level;
    levelEl.value = level;
    width = game.width;
    height = game.height;
    widthEl.value = String(width);
    heightEl.value = String(height);
    board = { width, height, cells: [...game.cells] };
    score = game.score;
    tray = [...game.tray];
    left = game.left;
    play();
    announce(t.resumed(number.format(score), clockText(left)));
  }

  function play() {
    sounds.unlock();
    entry = null;
    selected = null;
    ghost = null;
    lastSecond = Math.ceil(left / 1000);
    playedBase = 0;
    endStreak(false);
    playing = true;
    setPaused(false);
    root.dataset.view = 'play';
    $('gain').textContent = '';
    buildBoard();
    paintBoard();
    paintScore();
    paintTray();
    tick();
    persist();
    window.scrollTo({ top: 0 });
    boardEl.focus({ preventScroll: true });
    sounds.start();
  }

  /** Guarda la partida en marcha, para seguirla si se cierra la página */
  function persist() {
    if (!playing) return;
    saved.current = { level, width: board.width, height: board.height, cells: board.cells, tray, score, left: Math.max(0, remaining()) } satisfies SavedGame;
    save(saved);
  }

  function setPaused(value: boolean) {
    if (value) {
      cancelDrags.forEach((cancel) => cancel());
      stopClock();
      persist();
      sounds.groove(0);
    }
    paused = value;
    root.classList.toggle('paused', value);
    $('pause-panel').hidden = !value;
    boardEl.inert = value;
    trayEl.inert = value;
    $('pause').toggleAttribute('disabled', value);
    if (value) return;
    runClock();
    sounds.groove(streakTimes(streakMoves));
  }

  function pause() {
    if (!active()) return;
    setPaused(true);
    $('resume').focus();
  }

  function resume() {
    if (!paused) return;
    setPaused(false);
    boardEl.focus({ preventScroll: true });
  }

  function finish(reason: keyof typeof t.over) {
    cancelDrags.forEach((cancel) => cancel());
    stopClock();
    playing = false;
    select(null);
    endStreak(false);
    const key = scoreKey(level, width, height);
    const best = saved.scores[key]?.[0]?.points ?? 0;
    entry = addScore(saved, key, score, player.name());
    saved.current = null;
    save(saved);
    $('over-title').textContent = t.over[reason];
    $('result').textContent = t.result(number.format(score));
    $('verdict').textContent = score === 0 ? t.zero : !entry ? t.missed : score > best ? t.record : t.top;
    $('over').hidden = false;
    $('intro').hidden = true;
    paintScores();
    paintSetup();
    root.dataset.view = 'setup';
    window.scrollTo({ top: 0 });
    $('over-title').focus({ preventScroll: true });
    sounds.end();
  }

  function select(slot: number | null) {
    selected = slot !== null && tray[slot] != null ? slot : null;
    ghost = null;
    boardEl.classList.toggle('aiming', selected !== null);
    slots.forEach((el, i) => el.setAttribute('aria-pressed', String(selected === i)));
    paintGhost();
  }

  function deny() {
    sounds.denied();
    announce(t.denied);
    if (!reduced.matches) boardEl.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-5px)' }, { transform: 'translateX(5px)' }, { transform: 'translateX(0)' }], { duration: 200 });
  }

  /** Suelta la figura elegida en ese sitio; false si no cabe */
  function drop(p: Point) {
    const index = selected === null ? null : tray[selected];
    if (index === null || index === undefined || !active()) return false;
    if (!canPlace(board, SHAPES[index], p)) {
      deny();
      return false;
    }
    const before = board;
    const move = place(board, index, p);
    const had = document.activeElement === slots[selected!];
    tray[selected!] = null;
    select(null);
    board = move.board;
    paintBoard();
    if (move.lines) {
      const was = streakTimes(streakMoves);
      const now = played();
      streakMoves = nextStreak(streakMoves, lastLineAt === null ? null : (now - lastLineAt) / 1000);
      lastLineAt = now;
      const times = streakTimes(streakMoves);
      const points = move.points * times;
      score += points;
      paintScore();
      clearLines(before, index, move.placed, move.cleared);
      showGain(points, times);
      sounds.lines(move.lines);
      announce(t.cleared(move.lines, number.format(points), number.format(score)));
      if (times > was) showStreak(times);
      paintStreakClock();
    } else {
      sounds.drop();
      announce(t.placed);
    }
    refill();
    persist();
    if (had && playing) boardEl.focus({ preventScroll: true });
    return true;
  }

  /** Figuras nuevas si se han gastado las tres o si ninguna de las que quedan cabe (esto cuesta tiempo) */
  function refill() {
    const rest = tray.filter((i) => i !== null);
    if (rest.some((i) => fits(board, SHAPES[i]))) return paintTray();
    const next = deal(board);
    if (!next) {
      paintTray();
      return finish('full');
    }
    tray = next;
    paintTray();
    if (!rest.length) return;
    left -= SWAP_PENALTY * 1000;
    sounds.swap();
    $('gain').textContent = '';
    $('notice').textContent = t.swapped;
    if (!reduced.matches) trayEl.animate([{ opacity: 0, transform: 'translateY(8px)' }, {}], { duration: 260, easing: 'ease-out' });
    $('notice').animate([{ opacity: 1 }, { opacity: 1, offset: 0.85 }, { opacity: 0 }], { duration: 3500, fill: 'forwards' });
    announce(t.swapped);
    tick();
  }

  /** La línea se deshace desde donde ha caído la figura */
  function clearLines(before: Board, index: number, placed: number[], cleared: number[]) {
    const xy = (i: number) => pointOf(board, i);
    const center = placed.map(xy).reduce((a, c) => ({ x: a.x + c.x / placed.length, y: a.y + c.y / placed.length }), { x: 0, y: 0 });
    for (const i of cleared) {
      const el = block(before.cells[i] ?? index);
      el.classList.add('leaving');
      cells[i].append(el);
      const { x, y } = xy(i);
      const delay = reduced.matches ? 0 : Math.hypot(x - center.x, y - center.y) * 45;
      const frames = reduced.matches ? [{ opacity: 1 }, { opacity: 0 }] : [{ transform: 'scale(1)', filter: 'brightness(1.15)' }, { transform: 'scale(1.12)', filter: 'brightness(1.15)', offset: 0.3 }, { transform: 'scale(0)', opacity: 0 }];
      el.animate(frames, { duration: 300, delay, easing: 'cubic-bezier(0.32, 0.72, 0, 1)', fill: 'both' }).finished.finally(() => el.remove());
    }
  }

  /** Los puntos de la jugada y, en racha, lo que multiplica */
  function showGain(points: number, times: number) {
    const el = $('gain');
    el.textContent = `+${number.format(points)}${times > 1 ? ` ×${times}` : ''}`;
    el.animate([{ opacity: 1 }, { opacity: 1, offset: 0.7 }, { opacity: 0 }], { duration: 1600, fill: 'forwards' });
  }

  // ---------- Rachas

  /** Colores, música y mensaje de la racha */
  function showStreak(times: number) {
    root.dataset.streak = String(times);
    sounds.groove(times);
    banner(t.streak(times), 'up');
    announce(t.streak(times));
  }

  /** Se acaba la racha: por tiempo (con aviso) o porque termina la partida */
  function endStreak(lost: boolean) {
    const had = streakTimes(streakMoves) > 1;
    streakMoves = 0;
    lastLineAt = null;
    delete root.dataset.streak;
    sounds.groove(0);
    $('streak-clock').hidden = true;
    if (lost && had) {
      banner(t.streakLost, 'down');
      announce(t.streakLost);
    }
  }

  /** La barra que se vacía: lo que queda para seguir la racha */
  function paintStreakClock() {
    if (lastLineAt === null || !playing) return;
    const rest = 1 - (played() - lastLineAt) / (STREAK_SECONDS * 1000);
    if (rest <= 0) return endStreak(true);
    const bar = $('streak-clock');
    bar.hidden = false;
    bar.style.setProperty('--rest', rest.toFixed(3));
  }

  /** El mensaje grande sobre el tablero: se queda un momento y se va */
  function banner(text: string, mood: 'up' | 'down') {
    const el = $('streak-banner');
    el.textContent = text;
    el.dataset.mood = mood;
    el.getAnimations().forEach((a) => a.cancel());
    const frames = reduced.matches
      ? [{ opacity: 1 }, { opacity: 1, offset: 0.8 }, { opacity: 0 }]
      : [{ opacity: 0, transform: 'scale(0.6)' }, { opacity: 1, transform: 'scale(1.06)', offset: 0.15 }, { opacity: 1, transform: 'scale(1)', offset: 0.25 }, { opacity: 1, transform: 'scale(1)', offset: 0.8 }, { opacity: 0, transform: 'scale(0.96)' }];
    el.animate(frames, { duration: mood === 'up' ? 1600 : 1300, easing: 'cubic-bezier(0.32, 0.72, 0, 1)', fill: 'forwards' });
  }

  // ---------- Dedo y ratón

  function cellAt(e: PointerEvent | MouseEvent): Point {
    const box = boardEl.getBoundingClientRect();
    const inside = (v: number, n: number) => Math.min(n - 1, Math.max(0, Math.floor(v * n)));
    return { x: inside((e.clientX - box.x) / box.width, board.width), y: inside((e.clientY - box.y) / box.height, board.height) };
  }

  const shapeOf = (slot: number) => SHAPES[tray[slot]!];

  boardEl.addEventListener('pointermove', (e) => {
    if (!active() || selected === null || e.pointerType !== 'mouse') return;
    ghost = placementAt(board, shapeOf(selected), cellAt(e));
    paintGhost();
  });

  boardEl.addEventListener('pointerleave', (e) => {
    if (e.pointerType !== 'mouse' || selected === null) return;
    ghost = null;
    paintGhost();
  });

  boardEl.addEventListener('click', (e) => {
    if (!active() || selected === null) return;
    drop(placementAt(board, shapeOf(selected), cellAt(e)));
  });

  /** El sitio del tablero sobre el que está la copia que se arrastra, con algo de margen fuera; null si está lejos */
  function under(box: DOMRect, slot: number): Point | null {
    const b = boardEl.getBoundingClientRect();
    const step = b.width / board.width;
    const p = { x: Math.round((box.x - b.x) / step), y: Math.round((box.y - b.y) / step) };
    const near = clampTo(board, shapeOf(slot), p);
    return Math.abs(near.x - p.x) > 1 || Math.abs(near.y - p.y) > 1 ? null : near;
  }

  slots.forEach((slot, i) => {
    slot.addEventListener('click', () => {
      if (!active()) return;
      sounds.pick();
      select(selected === i ? null : i);
    });
    cancelDrags.push(
      draggable(slot, {
        create() {
          if (!active() || tray[i] == null) return null;
          sounds.pick();
          select(i);
          slot.classList.add('dragging');
          const copy = figure(tray[i]!);
          copy.classList.add('floating');
          copy.style.setProperty('--c', `${boardEl.clientWidth / board.width}px`);
          return copy;
        },
        move(box) {
          const next = under(box, i);
          if (next?.x === ghost?.x && next?.y === ghost?.y) return;
          ghost = next;
          paintGhost();
        },
        drop(box) {
          const p = under(box, i);
          return p ? drop(p) : false;
        },
        end() {
          slot.classList.remove('dragging');
          select(null);
        },
      }),
    );
  });

  // ---------- Teclado

  const ARROWS: Record<string, Point> = { ArrowLeft: { x: -1, y: 0 }, ArrowRight: { x: 1, y: 0 }, ArrowUp: { x: 0, y: -1 }, ArrowDown: { x: 0, y: 1 } };

  function aim(p: Point) {
    ghost = clampTo(board, shapeOf(selected!), p);
    paintGhost();
    const ok = canPlace(board, shapeOf(selected!), ghost);
    announce(t.ghost(ghost.y + 1, ghost.x + 1, ok, ok ? place(board, tray[selected!]!, ghost).lines : 0));
  }

  /** Para empezar a mover con el teclado: el sitio válido más cercano al centro */
  function firstPlace(): Point {
    const s = shapeOf(selected!);
    const middle = { x: Math.floor((board.width - s.width) / 2), y: Math.floor((board.height - s.height) / 2) };
    const far = (p: Point) => Math.hypot(p.x - middle.x, p.y - middle.y);
    return placements(board, s).sort((a, b) => far(a) - far(b))[0] ?? middle;
  }

  root.addEventListener('keydown', (e) => {
    if (!playing || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key.toLowerCase() === 'p') {
      e.preventDefault();
      return paused ? resume() : pause();
    }
    if (paused) return;
    const slot = ['1', '2', '3'].indexOf(e.key);
    if (slot >= 0 && tray[slot] != null) {
      e.preventDefault();
      sounds.pick();
      select(slot);
      boardEl.focus({ preventScroll: true });
      return aim(firstPlace());
    }
    if (selected === null) return;
    if (e.key === 'Escape') return select(null);
    const step = ARROWS[e.key];
    if (step) {
      e.preventDefault();
      boardEl.focus({ preventScroll: true });
      return aim(ghost ? { x: ghost.x + step.x, y: ghost.y + step.y } : firstPlace());
    }
    if ((e.key === 'Enter' || e.key === ' ') && e.target === boardEl) {
      e.preventDefault();
      if (ghost) drop(ghost);
      else aim(firstPlace());
    }
  });

  // ---------- Botones y opciones

  $('start').addEventListener('ui-click', start);
  $('continue').addEventListener('ui-click', resumeSaved);
  $('pause').addEventListener('ui-click', pause);
  $('resume').addEventListener('ui-click', resume);
  $('quit').addEventListener('ui-click', () => {
    setPaused(false);
    finish('quit');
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

  levelEl.options = (Object.keys(LEVELS) as Level[]).map((value) => ({ value, label: t.levels[value] }));
  levelEl.value = level;
  levelEl.addEventListener('ui-change', () => {
    level = levelEl.value as Level;
    // Cada nivel propone su tablero; luego se puede cambiar
    width = height = LEVELS[level].size;
    widthEl.value = heightEl.value = String(width);
    paintScores();
  });

  const sides = Array.from({ length: MAX_SIDE - MIN_SIDE + 1 }, (_, i) => String(MIN_SIDE + i)).map((value) => ({ value, label: value }));
  for (const el of [widthEl, heightEl]) {
    el.options = sides;
    el.addEventListener('ui-change', () => {
      width = Number(widthEl.value);
      height = Number(heightEl.value);
      paintScores();
    });
  }
  widthEl.value = String(width);
  heightEl.value = String(height);

  const player = mountPlayer(root, t, {
    onName(name) {
      // La última puntuación es de quien acaba de jugar: se lleva el nombre nuevo
      if (!entry) return;
      entry.name = name;
      save(saved);
      paintScores();
    },
    onForget() {
      saved = load();
      sounds.muted = saved.muted;
      entry = null;
      paintSound();
      paintScores();
      paintSetup();
    },
  });

  paintSound();
  paintScores();
  paintSetup();
  $('start').removeAttribute('disabled');
}
