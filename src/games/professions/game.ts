/*
 * Profesiones en la página: une las reglas (rules.ts) con el arrastre, los toques, el teclado, el reloj y el sonido.
 * El HTML está en components/ProfessionsPage.astro y components/GamePage.astro.
 */
import type { Lang } from '../../lib/i18n.ts';
import { draggable } from '../drag.ts';
import { createSounds } from '../sounds.ts';
import { TOOL_ART, svg, type ProfessionId, type ToolId } from './art.ts';
import { HAND, LEVELS, PENALTY, PROFESSIONS, createDeck, ownerOf, type Level } from './rules.ts';
import { addTime, load, save } from './store.ts';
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

  const bins = PROFESSIONS.map((id) => root.querySelector<HTMLButtonElement>(`[data-bin="${id}"]`)!);
  const slots = [...root.querySelectorAll<HTMLButtonElement>('[data-slot]')];
  const levelEl = $<UiSegmented>('level');

  const saved = load();
  const sounds = createSounds();
  sounds.muted = saved.muted;

  let level: Level = 'easy';
  let deck: ToolId[] = [];
  let hand: (ToolId | null)[] = [];
  let placed: Record<ProfessionId, ToolId[]> = { carpenter: [], cook: [], fisherman: [], programmer: [] };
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
  const total = () => LEVELS[level].each * PROFESSIONS.length;
  const placedCount = () => PROFESSIONS.reduce((n, p) => n + placed[p].length, 0);
  const elapsed = () => (active() ? before + performance.now() - since : before);
  const announce = (message: string) => ($('live').textContent = message);

  // ---------- Pintar

  const art = (tool: ToolId) => {
    const el = document.createElement('span');
    el.className = 'tool-art';
    el.innerHTML = svg(TOOL_ART[tool]);
    return el;
  };

  function paintSlot(i: number) {
    const tool = hand[i];
    const content = slots[i].querySelector('.content')!;
    slots[i].disabled = !tool;
    slots[i].setAttribute('aria-label', tool ? t.tools[tool] : '');
    if (!tool) return content.replaceChildren();
    const name = document.createElement('span');
    name.className = 'name';
    name.textContent = t.tools[tool];
    content.replaceChildren(art(tool), ...(LEVELS[level].names ? [name] : []));
  }

  function paintBin(i: number) {
    const id = PROFESSIONS[i];
    const { each } = LEVELS[level];
    bins[i].querySelector('.placed')!.replaceChildren(
      ...Array.from({ length: each }, (_, n) => {
        const spot = document.createElement('span');
        spot.className = 'spot';
        if (placed[id][n]) spot.append(art(placed[id][n]));
        return spot;
      }),
    );
    bins[i].classList.toggle('full', placed[id].length === each);
    bins[i].setAttribute('aria-label', t.bin(t.professions[id], placed[id].length, each));
  }

  const paintScore = () => ($('score').textContent = `${placedCount()}/${total()}`);

  function formatTime(ms: number) {
    // Se trunca a décimas: redondear podría dar 60,0 segundos
    const d = Math.floor(ms / 100);
    return `${Math.floor(d / 600)}:${tenths.format((d % 600) / 10)}`;
  }

  function tick() {
    const seconds = Math.floor(elapsed() / 1000);
    $('time').textContent = `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
  }

  function paintTimes() {
    $('level-info').textContent = t.levelInfo(total(), LEVELS[level].names);
    const list = saved.times[level];
    $('no-scores').hidden = list.length > 0;
    $('scores').replaceChildren(
      ...list.map((time, i) => {
        const li = document.createElement('li');
        li.classList.toggle('current', i === place);
        const detail = document.createElement('span');
        detail.textContent = t.misses(time.misses);
        const value = document.createElement('strong');
        value.textContent = formatTime(time.ms);
        li.append(detail, value);
        return li;
      }),
    );
  }

  function paintSound() {
    const button = $<UiButton>('sound');
    button.label = saved.muted ? t.unmute : t.mute;
    button.querySelector('dgonmej-ui-icon')!.setAttribute('name', saved.muted ? 'speaker-off' : 'speaker');
  }

  // ---------- Partida

  function start() {
    sounds.unlock();
    deck = createDeck(level);
    hand = deck.splice(0, HAND);
    placed = { carpenter: [], cook: [], fisherman: [], programmer: [] };
    misses = 0;
    place = -1;
    before = 0;
    playing = true;
    setPaused(false);
    select(null);
    root.dataset.view = 'play';
    $('gain').textContent = '';
    slots.forEach((_, i) => paintSlot(i));
    bins.forEach((_, i) => paintBin(i));
    paintScore();
    tick();
    window.scrollTo({ top: 0 });
    slots[0].focus({ preventScroll: true });
    sounds.start();
  }

  function setPaused(value: boolean) {
    clearInterval(clock);
    if (value) {
      cancelDrags.forEach((cancel) => cancel());
      before = elapsed();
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
    if (won) {
      place = addTime(saved, level, { ms: Math.round(before), misses });
      save(saved);
    }
    $('over-title').textContent = won ? t.won : t.ended;
    $('result').textContent = won ? formatTime(before) : t.endedResult(placedCount(), total());
    $('verdict').textContent = won ? `${t.misses(misses)}. ${place === 0 ? t.record : place > 0 ? t.top : t.missed}` : t.endedInfo;
    $('start-label').textContent = t.again;
    $('over').hidden = false;
    $('intro').hidden = true;
    paintTimes();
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

  /** Lleva el material elegido a esa profesión; false si no es la suya */
  function give(bin: number) {
    if (!active()) return false;
    const tool = selected === null ? null : hand[selected];
    if (!tool || selected === null) {
      announce(t.pickFirst);
      return false;
    }
    const id = PROFESSIONS[bin];
    const slot = selected;
    select(null);

    if (ownerOf(tool) !== id) {
      misses++;
      before += PENALTY * 1000;
      tick();
      const gain = $('gain');
      gain.textContent = t.penalty;
      gain.animate([{ opacity: 1 }, { opacity: 1, offset: 0.7 }, { opacity: 0 }], { duration: 1600, fill: 'forwards' });
      if (!reduced.matches) bins[bin].animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-6px)' }, { transform: 'translateX(6px)' }, { transform: 'translateX(0)' }], { duration: 220 });
      sounds.denied();
      announce(t.miss(t.tools[tool], t.professions[id]));
      return false;
    }

    placed[id].push(tool);
    hand[slot] = deck.shift() ?? null;
    paintSlot(slot);
    paintBin(bin);
    paintScore();
    const spots = [...bins[bin].querySelectorAll<HTMLElement>('.spot')];
    const full = placed[id].length === LEVELS[level].each;
    if (!reduced.matches) {
      if (hand[slot]) slots[slot].querySelector('.content')!.animate([{ opacity: 0, transform: 'scale(0.7)' }, {}], { duration: 200, easing: EASE });
      if (full) celebrate(bins[bin].querySelector<HTMLElement>('.portrait')!, spots);
      else spots[placed[id].length - 1].animate([{ transform: 'scale(1.7)' }, {}], { duration: 260, easing: EASE });
    }
    const left = total() - placedCount();
    if (!left) {
      finish(true);
      return true;
    }
    if (full) sounds.lines(1);
    else sounds.drop();
    announce(t.hit(t.tools[tool], t.professions[id], left));
    if (slots[slot].disabled && (document.activeElement === slots[slot] || document.activeElement === document.body)) focusHand();
    return true;
  }

  /** Profesión completa: salta quien la ejerce y detrás, uno a uno, sus materiales */
  function celebrate(portrait: HTMLElement, spots: HTMLElement[]) {
    const jump = (height: number) => [{ transform: 'translateY(0)' }, { transform: `translateY(-${height}%)`, offset: 0.4 }, { transform: 'translateY(0)' }];
    portrait.animate(jump(14), { duration: 380, easing: 'ease-out' });
    spots.forEach((spot, i) => spot.animate(jump(45), { duration: 320, delay: 80 + i * 60, easing: 'ease-out' }));
  }

  // ---------- Dedo y ratón

  /** La profesión sobre la que está el centro de la copia que se arrastra, o null */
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
    if (selected !== null) announce(t.picked(t.tools[hand[slot]!]));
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

  levelEl.options = (Object.keys(LEVELS) as Level[]).map((value) => ({ value, label: t.levels[value] }));
  levelEl.value = level;
  levelEl.addEventListener('ui-change', () => {
    level = levelEl.value as Level;
    place = -1;
    paintTimes();
  });

  paintSound();
  paintTimes();
  $('start').removeAttribute('disabled');
}
