/*
 * DieguFy: the playlist, the controls and what happens when a track ends or fails. Playback is simulated: in
 * continuous integration there is not always anything to decode with.
 */
import { devices, expect, test, type Page } from '@playwright/test';
import { readFileSync, statSync } from 'node:fs';
import { BANDS, clock, levelsAt, LIST, step } from '../src/games/diegufy/list.ts';

const PAGE = '/diegufy/escuchar/';
const FILES = 'public/diegufy/';
const button = (page: Page, name: string) => page.getByRole('region', { name: 'Reproductor' }).getByRole('button', { name, exact: true });
const title = (page: Page) => page.locator('[data-title]');
const emit = (page: Page, event: string) => page.locator('video').evaluate((v, name) => v.dispatchEvent(new Event(name)), event);

async function open(page: Page) {
  await page.addInitScript(() => {
    const state = { paused: true, time: 0, error: null as object | null };
    Object.assign(window, { fake: state });
    const proto = HTMLMediaElement.prototype;
    Object.defineProperty(proto, 'paused', { get: () => state.paused });
    Object.defineProperty(proto, 'error', { get: () => state.error });
    Object.defineProperty(proto, 'duration', { get: () => NaN });
    Object.defineProperty(proto, 'currentTime', { get: () => state.time, set: (v: number) => (state.time = v) });
    Object.defineProperty(proto, 'src', {
      get(this: HTMLElement) {
        return this.dataset.src ?? '';
      },
      set(this: HTMLElement, v: string) {
        this.dataset.src = v;
        Object.assign(state, { paused: true, time: 0, error: null });
      },
    });
    proto.play = async function () {
      state.paused = false;
      this.dispatchEvent(new Event('play'));
    };
    proto.pause = function () {
      state.paused = true;
      this.dispatchEvent(new Event('pause'));
    };
  });
  await page.goto(PAGE);
  await expect(page.locator('[data-item]').first()).toBeEnabled();
}

test('the playlist wraps around, the clock and the levels', () => {
  expect(step(LIST.length - 1, 1)).toBe(0);
  expect(step(0, -1)).toBe(LIST.length - 1);
  expect([clock(0), clock(65.9), clock(NaN)]).toEqual(['0:00', '1:05', '0:00']);
  const levels = 'z'.repeat(BANDS) + '0'.repeat(BANDS);
  expect(levelsAt(levels, 0)[0]).toBe(1);
  expect(levelsAt(levels, 0.05)[0]).toBeCloseTo(0.5);
  expect(levelsAt(levels, 99)).toEqual(Array(BANDS).fill(0));
});

test('each track has its files', () => {
  for (const item of LIST) {
    expect(statSync(FILES + item.file).size, item.file).toBeGreaterThan(100_000);
    if (item.type === 'audio') expect(readFileSync(`${FILES}${item.id}.txt`, 'utf8').length / BANDS / 10, item.id).toBeCloseTo(item.duration, -1);
    else for (const lang of ['es', 'en']) expect(readFileSync(`${FILES}${item.id}.${lang}.vtt`, 'utf8')).toMatch(/^WEBVTT\n/);
  }
});

test('each track is credited, with its source and its license', async ({ page }) => {
  await page.goto(PAGE);
  const credits = page.getByRole('region', { name: 'Créditos y licencias' }).getByRole('listitem');
  await expect(credits).toHaveCount(LIST.length);
  for (const [i, { credit }] of LIST.entries()) {
    await expect(credits.nth(i)).toContainText(credit.author);
    await expect(credits.nth(i).getByRole('link', { name: credit.work })).toHaveAttribute('href', credit.source);
    await expect(credits.nth(i).getByRole('link', { name: credit.license })).toHaveAttribute('href', credit.licenseUrl);
  }
});

test('play, pause, skip ten seconds and change track', async ({ page }) => {
  await open(page);
  await button(page, 'Reproducir').click();
  await expect(button(page, 'Pausar')).toBeVisible();
  await button(page, 'Avanzar 10 segundos').click();
  await button(page, 'Avanzar 10 segundos').click();
  await button(page, 'Retroceder 10 segundos').click();
  await expect(page.locator('[data-time]')).toHaveText('0:10');
  await button(page, 'Retroceder 10 segundos').click();
  await button(page, 'Retroceder 10 segundos').click();
  await expect(page.locator('[data-time]')).toHaveText('0:00');
  await button(page, 'Pausar').click();
  await expect(button(page, 'Reproducir')).toBeVisible();

  await button(page, 'Anterior').click();
  await expect(title(page)).toHaveText('Por las dunas de Christmas Valley');
  await button(page, 'Siguiente').click();
  await expect(title(page)).toHaveText('Night Owl');
  await page.getByRole('button', { name: /Airplane Mode/ }).click();
  await expect(title(page)).toHaveText('Airplane Mode');
  await expect(page.locator('[aria-current="true"]')).toHaveCount(1);
  await expect(page.locator('video')).toHaveAttribute('data-src', '/diegufy/airplane-mode.m4a');
});

test('with the keyboard you can seek anywhere and change the volume', async ({ page }) => {
  await open(page);
  await page.getByRole('slider', { name: 'Posición' }).focus();
  await page.keyboard.press('ArrowRight');
  await expect(page.locator('[data-time]')).toHaveText('0:01');
  const volume = page.getByRole('slider', { name: 'Volumen' });
  await volume.focus();
  await page.keyboard.press('ArrowLeft');
  await expect(volume).toHaveAttribute('aria-valuetext', '90 %');
  await button(page, 'Quitar el sonido').click();
  await expect(volume).toHaveValue('0');
  await button(page, 'Poner el sonido').click();
  await expect(volume).toHaveValue('9');
});

test('when one ends the next plays, and subtitles only go with videos', async ({ page }) => {
  await open(page);
  await expect(button(page, 'Poner subtítulos')).toBeDisabled();
  await emit(page, 'ended');
  await expect(title(page)).toHaveText('Vídeo de prueba');
  await expect(button(page, 'Pausar')).toBeVisible();
  await button(page, 'Poner subtítulos').click();
  await expect(button(page, 'Quitar subtítulos')).toBeVisible();
  expect(await page.locator('video').evaluate((v: HTMLVideoElement) => v.textTracks[0].mode)).toBe('showing');
  await emit(page, 'ended');
  await expect(title(page)).toHaveText('Airplane Mode');
  await expect(button(page, 'Quitar subtítulos')).toBeDisabled();
});

test('if a track fails, it warns and moves to the next; if they all fail, it stops', async ({ page }) => {
  await page.clock.install();
  await open(page);
  const fail = () =>
    page.locator('video').evaluate((v) => {
      Object.assign((window as unknown as { fake: object }).fake, { error: { code: 4 }, paused: true });
      v.dispatchEvent(new Event('error'));
    });
  for (let i = 0; i < LIST.length - 1; i++) {
    await fail();
    await expect(page.getByRole('alert')).toContainText('pasa al siguiente');
    await page.clock.runFor(10_500);
    await expect(page.getByRole('alert')).toBeEmpty();
  }
  await expect(title(page)).toHaveText('Por las dunas de Christmas Valley');
  await fail();
  await expect(page.getByRole('alert')).toContainText('nada de la lista');
  await page.clock.runFor(20_000);
  await expect(title(page)).toHaveText('Por las dunas de Christmas Valley');
});

test('on iPhone the volume slider, which does nothing there, is hidden, but the mute button is shown', async ({ browser }) => {
  const context = await browser.newContext({ ...devices['iPhone 15'] });
  const page = await context.newPage();
  await open(page);
  await expect(page.getByRole('slider', { name: 'Volumen' })).toBeHidden();
  await expect(button(page, 'Quitar el sonido')).toBeVisible();
  await context.close();
});
