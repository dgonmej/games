/* DieguFy en la página: un solo <video> para toda la lista. El HTML está en components/DieguFyPage.astro. */
import type { Lang } from '../../lib/i18n.ts';
import { clock, levelsAt, LIST, step, titleOf } from './list.ts';
import { playerText } from './text.ts';

type UiButton = HTMLElement & { disabled: boolean; label: string };
type FullscreenVideo = HTMLVideoElement & { webkitEnterFullscreen?: () => void };

const JUMP = 10;
const SKIP_MS = 10_000;

export function mountDieguFy(root: HTMLElement) {
  const lang = document.documentElement.lang as Lang;
  const t = playerText[lang];
  const $ = <T extends Element = HTMLElement>(name: string) => root.querySelector<T>(`[data-${name}]`)!;
  const base = root.dataset.files!;
  const media = $<FullscreenVideo>('media');
  const seek = $<HTMLInputElement>('seek');
  const volume = $<HTMLInputElement>('volume');
  const rows = [...root.querySelectorAll<HTMLButtonElement>('[data-item]')];
  const bars = [...root.querySelectorAll<HTMLElement>('[data-bars] i')];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');

  let current = 0;
  let subtitles = false;
  let seeking = false;
  let failures = 0; // Seguidos: si falla la lista entera, se para
  let skipTimer = 0;
  let frame = 0;
  const levels = new Map<string, string>();

  const item = () => LIST[current];
  const duration = () => (Number.isFinite(media.duration) && media.duration > 0 ? media.duration : item().duration);

  // ---------- Pintar

  function paintTime() {
    const time = seeking ? Number(seek.value) : media.currentTime;
    const total = duration();
    seek.max = String(total);
    if (!seeking) seek.value = String(time);
    seek.style.setProperty('--done', `${(time / total) * 100}%`);
    seek.setAttribute('aria-valuetext', t.positionValue(clock(time), clock(total)));
    $('time').textContent = clock(time);
    $('duration').textContent = clock(total);
  }

  function paintPlaying() {
    const playing = !media.paused;
    root.toggleAttribute('data-playing', playing);
    $<UiButton>('play').label = playing ? t.pause : t.play;
    $('play').querySelector('dgonmej-ui-icon')!.setAttribute('name', playing ? 'pause' : 'play');
    cancelAnimationFrame(frame);
    if (playing) frame = requestAnimationFrame(paintBars);
  }

  function paintBars() {
    const data = levels.get(item().id);
    if (data && !reduced.matches) levelsAt(data, media.currentTime).forEach((v, i) => bars[i].style.setProperty('--level', v.toFixed(3)));
    if (!media.paused && item().type === 'audio') frame = requestAnimationFrame(paintBars);
  }

  function paintVolume() {
    const value = media.muted ? 0 : media.volume;
    volume.value = String(Math.round(value * 10));
    volume.style.setProperty('--done', `${value * 100}%`);
    volume.setAttribute('aria-valuetext', `${Math.round(value * 100)} %`);
    $<UiButton>('mute').label = value ? t.mute : t.unmute;
    $('mute').querySelector('dgonmej-ui-icon')!.setAttribute('name', value ? 'speaker' : 'speaker-off');
  }

  function paintSubtitles() {
    const video = item().type === 'video';
    for (const track of media.textTracks) track.mode = video && subtitles ? 'showing' : 'disabled';
    $<UiButton>('subtitles').label = subtitles ? t.subtitlesOff : t.subtitlesOn;
    $('subtitles').classList.toggle('on', subtitles);
    $<UiButton>('subtitles').disabled = !video;
    $<UiButton>('fullscreen').disabled = !video;
  }

  // ---------- La lista

  function load(index: number) {
    clearTimeout(skipTimer);
    current = index;
    const now = item();
    const title = titleOf(now, lang);
    $('error').textContent = '';
    root.dataset.type = now.type;
    $('title').textContent = title;
    $('kind').textContent = now.type === 'audio' ? now.artist : t.video;
    rows.forEach((row, i) => (i === index ? row.setAttribute('aria-current', 'true') : row.removeAttribute('aria-current')));

    media.replaceChildren();
    if (now.type === 'video') {
      const track = Object.assign(document.createElement('track'), { kind: 'subtitles', srclang: lang, label: lang === 'es' ? 'Español' : 'English', src: `${base}${now.id}.${lang}.vtt` });
      media.append(track);
      media.poster = `${base}${now.id}.webp`;
    } else {
      media.removeAttribute('poster');
      root.style.setProperty('--song', now.color);
      bars.forEach((bar) => bar.style.removeProperty('--level'));
      if (!levels.has(now.id))
        fetch(`${base}${now.id}.txt`)
          .then((r) => (r.ok ? r.text() : ''))
          .then((text) => levels.set(now.id, text))
          .catch(() => {}); // Sin niveles, las barras se quedan quietas
    }
    media.src = `${base}${now.file}`;
    paintSubtitles();
    paintTime();

    if ('mediaSession' in navigator)
      navigator.mediaSession.metadata = new MediaMetadata({ title, artist: now.type === 'audio' ? now.artist : 'DieguFy', artwork: now.type === 'video' ? [{ src: media.poster, type: 'image/webp' }] : [{ src: '/android-chrome-512x512.png', sizes: '512x512', type: 'image/png' }] });
  }

  function play() {
    clearTimeout(skipTimer);
    if (media.error) load(current);
    // Si se cambia de pista antes de empezar, play() se rechaza: no es un fallo. Los de verdad llegan por «error»
    media.play().catch(() => paintPlaying());
  }

  function go(index: number) {
    load(index);
    play();
    $('live').textContent = t.now(titleOf(item(), lang));
  }

  const jump = (by: number) => {
    media.currentTime = Math.min(duration(), Math.max(0, media.currentTime + by));
    paintTime();
  };
  const toggle = () => (media.paused ? play() : media.pause());
  const manual = (index: number) => {
    failures = 0;
    go(index);
  };

  // ---------- Botones

  $('play').addEventListener('ui-click', () => {
    if (media.error) failures = 0;
    toggle();
  });
  $('previous').addEventListener('ui-click', () => manual(step(current, -1)));
  $('next').addEventListener('ui-click', () => manual(step(current, 1)));
  $('back').addEventListener('ui-click', () => jump(-JUMP));
  $('forward').addEventListener('ui-click', () => jump(JUMP));
  rows.forEach((row, i) => row.addEventListener('click', () => (i === current && !media.error ? toggle() : manual(i))));
  media.addEventListener('click', toggle);

  seek.addEventListener('input', () => {
    seeking = true;
    paintTime();
  });
  seek.addEventListener('change', () => {
    media.currentTime = Number(seek.value);
    seeking = false;
    paintTime();
  });

  volume.addEventListener('input', () => {
    media.volume = Number(volume.value) / 10;
    media.muted = media.volume === 0;
  });
  $('mute').addEventListener('ui-click', () => {
    media.muted = !media.muted;
    if (!media.muted && media.volume === 0) media.volume = 0.5;
  });
  // En el iPhone y el iPad el volumen solo cambia con sus botones. Se mira el aparato porque probar a cambiarlo no
  // sirve: Safari puede devolver el valor puesto aunque no lo aplique. El iPad se presenta como un Mac, pero táctil
  $('volume-box').hidden = /iPhone|iPod|iPad/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);

  $('subtitles').addEventListener('ui-click', () => {
    subtitles = !subtitles;
    paintSubtitles();
  });
  $('fullscreen').addEventListener('ui-click', () => {
    if (media.requestFullscreen) media.requestFullscreen().catch(() => {});
    else media.webkitEnterFullscreen?.();
  });

  // ---------- Lo que cuenta el reproductor

  for (const name of ['play', 'pause']) media.addEventListener(name, paintPlaying);
  for (const name of ['timeupdate', 'durationchange', 'seeked']) media.addEventListener(name, paintTime);
  media.addEventListener('seeked', paintBars);
  media.addEventListener('volumechange', paintVolume);
  media.addEventListener('playing', () => (failures = 0));
  media.addEventListener('ended', () => go(step(current, 1)));
  media.addEventListener('error', () => {
    if (!media.error) return;
    failures++;
    paintPlaying();
    const stop = failures >= LIST.length;
    $('error').textContent = stop ? t.stopped : t.error;
    clearTimeout(skipTimer);
    if (!stop) skipTimer = window.setTimeout(() => go(step(current, 1)), SKIP_MS);
  });

  // Pantalla de bloqueo, auriculares y teclas multimedia
  if ('mediaSession' in navigator) {
    const actions: [MediaSessionAction, MediaSessionActionHandler][] = [
      ['play', play],
      ['pause', () => media.pause()],
      ['previoustrack', () => manual(step(current, -1))],
      ['nexttrack', () => manual(step(current, 1))],
      ['seekto', (d) => (media.currentTime = d.seekTime ?? media.currentTime)],
    ];
    for (const [action, handler] of actions)
      try {
        navigator.mediaSession.setActionHandler(action, handler);
      } catch {
        // Acción que este navegador no conoce
      }
  }

  load(0);
  paintPlaying();
  paintVolume();
  for (const name of ['play', 'previous', 'next', 'back', 'forward', 'mute']) $<UiButton>(name).disabled = false;
  for (const el of [seek, volume, ...rows]) el.disabled = false;
}
