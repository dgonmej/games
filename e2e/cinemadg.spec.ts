/* DG Cines: the auditorium, the QR codes and purchases with the keyboard, with the mouse and on mobile */
import { createHash } from 'node:crypto';
import { expect, test, type Page } from '@playwright/test';
import { createQr, qrPath } from '../src/games/cinemadg/qr.ts';
import { MAX_SEATS, neighbour, parseHash, rows, seats, takenByOthers, ticketHash } from '../src/games/cinemadg/theatre.ts';
import { films } from '../src/lib/films.ts';

const PAGE = '/cinemadg/cartelera/';
const seat = (page: Page, id: string) => page.locator(`[data-seats] [data-seat="${id}"]`);
const taken = takenByOthers('coco', '20:15');
const free = seats.map((s) => s.id).filter((id) => !taken.has(id));

test('the auditorium comes from the plan and each showing has room and people, always the same', () => {
  expect(rows.map((r) => r.length)).toEqual([11, 11, 11, 11, 11, 13]);
  for (const film of films)
    for (const time of film.showtimes) {
      const busy = takenByOthers(film.id, time);
      expect([...busy]).toEqual([...takenByOthers(film.id, time)]);
      expect(busy.size).toBeGreaterThan(0);
      expect(busy.size).toBeLessThan(seats.length / 2);
    }
});

test('the arrow keys stay inside the auditorium and cross the aisles', () => {
  expect(neighbour('1-1', 'ArrowUp')).toBe('1-1');
  expect(neighbour('1-1', 'ArrowLeft')).toBe('1-1');
  expect(neighbour('6-13', 'ArrowDown')).toBe('6-13');
  expect(neighbour('3-2', 'ArrowRight')).toBe('3-3');
  expect(neighbour('6-7', 'ArrowUp')).toBe('5-6'); // the middle one, in both rows
  expect(neighbour('3-5', 'End')).toBe('3-11');
});

test('a made-up address leads to the closest thing that exists', () => {
  expect(parseHash('')).toEqual({ view: 'listings' });
  expect(parseHash('#nada/2015')).toEqual({ view: 'listings' });
  expect(parseHash('#coco/9999')).toMatchObject({ view: 'film', time: '16:50' });
  expect(parseHash('#ticket/coco/2015/99-1')).toMatchObject({ view: 'film', time: '20:15' });
  const ticket = { film: 'coco', time: '20:15', seats: ['3-3', '3-4'] };
  expect(parseHash(ticketHash(ticket))).toMatchObject({ view: 'ticket', ticket });
});

test('the QR codes are the ones checked with a real reader', () => {
  const url = 'https://games.dgonmej.com/cinemadg/cartelera/#ticket/coco/2015/3-3.3-4';
  const hash = (text: string) => createHash('sha256').update(createQr(text).map((r) => r.map(Number).join('')).join('\n')).digest('hex').slice(0, 16);
  expect(['DG Cines', url, url.padEnd(120, '.3-5'), url.padEnd(213, '.3-5')].map(hash)).toEqual(['45f6362b73d9d127', 'bd25706400b68cf6', 'a4f377eb11f3f186', '7f3dfaa6e5080bf4']);
  expect(() => createQr('a'.repeat(214))).toThrow(RangeError);
});

test('a whole purchase with the keyboard, and the seats are still taken on return', async ({ page }) => {
  await page.goto(PAGE);
  await page.locator('[data-card="coco"]').focus();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('heading', { name: 'Coco' })).toBeFocused();
  await page.locator('[data-time]').getByText('20:15').click();
  await expect(page).toHaveURL(/#coco\/2015$/);
  // Only one seat is in the tab order
  const current = page.locator('[data-seats] [tabindex="0"]');
  await expect(current).toHaveCount(1);
  await current.focus();
  const start = (await current.getAttribute('data-seat'))!;
  await page.keyboard.press('Space');
  await expect(seat(page, start)).toHaveAttribute('aria-checked', 'true');
  await page.keyboard.press('ArrowLeft');
  await expect(seat(page, neighbour(start, 'ArrowLeft'))).toBeFocused();
  // It is removed the same way it is added
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('Enter');
  await expect(seat(page, start)).toHaveAttribute('aria-checked', 'false');
  await page.keyboard.press('Enter');
  await expect(page.locator('[data-total]')).toHaveText(/8,75/);
  // In WebKit on Mac, Tab skips buttons unless it is enabled in the settings
  await page.getByRole('button', { name: 'Comprar 1 entrada' }).focus();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('heading', { name: 'Tu entrada' })).toBeFocused();

  // The QR leads to this same ticket
  await expect(page.locator('[data-qr-path]')).toHaveAttribute('d', qrPath(createQr(page.url())).d);
  await page.goto(`${PAGE}#coco/2015`);
  await page.reload();
  await expect(seat(page, start)).toHaveAttribute('aria-disabled', 'true');
  await expect(seat(page, start)).toHaveAttribute('aria-label', /ya es tuya/);

  // And they can be deleted
  await page.getByRole('link', { name: 'Cartelera' }).click();
  await expect(page.locator('[data-saved-list] a')).toHaveCount(1);
  await page.getByRole('button', { name: 'Borrar mis entradas' }).click();
  await expect(page.locator('[data-saved]')).toBeHidden();
  await page.goto(`${PAGE}#coco/2015`);
  await expect(seat(page, start)).toHaveAttribute('data-state', 'free');
});

test('taken seats cannot be picked, there is a maximum per purchase and changing showing starts from scratch', async ({ page }) => {
  await page.goto(`${PAGE}#coco/2015`);
  await seat(page, [...taken][0]).click({ force: true });
  await expect(page.getByRole('button', { name: 'Comprar' })).toBeDisabled();
  for (const id of free.slice(0, MAX_SEATS + 1)) await seat(page, id).click();
  await expect(page.locator('[data-seats] [data-state="chosen"]')).toHaveCount(MAX_SEATS);
  await expect(page.locator('[data-summary]')).toHaveText('Son 8 butacas como mucho en cada compra.');
  await page.locator('[data-time]').getByText('16:50').click();
  await expect(page.locator('[data-seats] [data-state="chosen"]')).toHaveCount(0);
});

test('the back button returns to the listings where they were, and the language changes without losing the film', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 667 });
  await page.goto(PAGE);
  await page.locator('[data-card="moana"]').scrollIntoViewIfNeeded();
  const before = await page.evaluate(() => scrollY);
  expect(before).toBeGreaterThan(0);
  await page.locator('[data-card="moana"]').click();
  await expect(page.getByRole('heading', { name: 'Vaiana' })).toBeVisible();
  expect(await page.evaluate(() => scrollY)).toBe(0);
  await page.goBack();
  await expect(page.locator('[data-card="moana"]')).toBeFocused();
  expect(Math.abs((await page.evaluate(() => scrollY)) - before)).toBeLessThan(5);
  await page.goForward();
  await page.getByRole('link', { name: 'English' }).click();
  await expect(page).toHaveURL(/\/en\/cinemadg\/listings\/#moana/);
  await expect(page.getByRole('heading', { name: 'Moana' })).toBeVisible();
});

test.describe('on mobile', () => {
  test.use({ viewport: { width: 320, height: 568 }, hasTouch: true, isMobile: true });

  test('a purchase by tapping, with no overflow in any view', async ({ page }) => {
    const fits = async () => expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    await page.goto('/en/cinemadg/listings/');
    // Desktop WebKit's scrollbar captures taps on the edge; on a phone it is not there
    await page.addStyleTag({ content: 'html { scrollbar-width: none }' });
    await page.locator('[data-card="coco"]').tap();
    await fits();
    // They can be hit with a finger, on the smallest screen too
    expect((await seat(page, '1-1').boundingBox())!.width).toBeGreaterThanOrEqual(23.9);
    const chosen = seats.map((s) => s.id).filter((id) => !takenByOthers('coco', '16:50').has(id)).slice(-MAX_SEATS);
    for (const id of chosen) await seat(page, id).tap();
    await fits();
    await page.getByRole('button', { name: `Buy ${MAX_SEATS} tickets` }).tap();
    await expect(page.getByRole('heading', { name: 'Your tickets' })).toBeVisible();
    await expect(page.locator('[data-ticket-total]')).toHaveText('€70.00');
    await fits();
  });
});
