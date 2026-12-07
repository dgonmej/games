/* Best Film: el recuento, los gráficos y la votación con teclado y en el móvil */
import { expect, test, type Page } from '@playwright/test';
import { SIZE, slicePath } from '../src/games/voting/charts.ts';
import { films } from '../src/lib/films.ts';
import { count } from '../src/games/voting/votes.ts';

const ids = films.map((f) => f.id);
const PAGE = '/bestfilm/votar/';
const rows = (page: Page) => page.locator('[data-rows] tr');

async function vote(page: Page, film: string, button = 'Votar') {
  await page.locator(`[data-card="${film}"]`).click();
  await page.getByRole('button', { name: button, exact: true }).click();
  await expect(page.getByRole('dialog')).toBeHidden();
}

test('el recuento ordena, reparte y empata', () => {
  const results = count(['moana', 'coco', 'moana', 'coco', 'why-him'], ids);
  expect(results).toHaveLength(10);
  expect(results.slice(0, 4).map((r) => [r.id, r.votes, r.place])).toEqual([['coco', 2, 1], ['moana', 2, 1], ['why-him', 1, 3], ['guardians', 0, 4]]);
  expect(results.reduce((n, r) => n + r.share, 0)).toBeCloseTo(1);
  expect(count([], ids).every((r) => r.share === 0)).toBe(true);
});

test('los trozos de la tarta: media vuelta, más de media y la vuelta entera', () => {
  const c = SIZE / 2;
  expect(slicePath(0, 0.5, 0)).toBe(`M${c} 8A172 172 0 0 1 ${c} 352L${c} ${c}z`);
  expect(slicePath(0, 0.75, 0)).toContain('A172 172 0 1 1 8 180');
  expect(slicePath(0, 1, 84).match(/M/g)).toHaveLength(2);
});

test('se vota con el teclado y los votos siguen ahí al volver', async ({ page }) => {
  await page.goto(PAGE);
  await expect(page.locator('[data-empty]')).toBeVisible();
  const card = page.locator('[data-card="coco"]');
  await card.focus();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('dialog', { name: 'Coco' })).toBeVisible();
  // Salir con Escape no vota y devuelve el foco
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toBeHidden();
  await expect(card).toBeFocused();
  await expect(page.locator('[data-tally]')).toBeHidden();
  await page.keyboard.press('Enter');
  await page.getByRole('button', { name: 'Votar', exact: true }).focus();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('heading', { name: 'Resultados' })).toBeFocused();
  await expect(page.locator('[data-headline]')).toHaveText('Va ganando Coco, con 1 voto.');
  await page.reload();
  await expect(rows(page).first()).toHaveText(/Coco1100\s?%/);
});

test('los tres gráficos cuentan lo mismo, y sin pedir nada fuera de la web', async ({ page, baseURL }) => {
  const outside: string[] = [];
  page.on('request', (r) => !r.url().startsWith(baseURL!) && !r.url().startsWith('data:') && outside.push(r.url()));
  await page.goto(PAGE);
  for (const film of ['coco', 'coco', 'moana']) await vote(page, film);
  const svg = page.locator('[data-svg]');
  await expect(svg.locator('.bar')).toHaveCount(2);
  for (const name of ['Tarta', 'Dónut']) {
    await page.locator('[data-chart]').getByText(name).click();
    await expect(svg.locator('[data-mark]')).toHaveCount(2);
    await expect(svg.locator('.label text')).toHaveText([/67\s?%/, /33\s?%/]);
  }
  await expect(svg.locator('.total')).toHaveText('3');
  // Al señalar una película en la tabla, se destaca en el gráfico
  await rows(page).nth(1).hover();
  await expect(svg.locator('[data-mark="moana"]')).toHaveClass(/on/);
  await expect(page.locator('[data-readout]')).toHaveText(/Vaiana: 1 voto, 33\s?%/);
  expect(outside).toEqual([]);
});

test('se quita el último voto, y borrarlos todos pide confirmación', async ({ page }) => {
  await page.goto(PAGE);
  await vote(page, 'coco');
  await vote(page, 'moana');
  await expect(page.locator('[data-headline]')).toHaveText('Empate a 1 voto: Coco y Vaiana.');
  await page.getByRole('button', { name: 'Quitar el último voto' }).click();
  await expect(page.locator('[data-headline]')).toHaveText('Va ganando Coco, con 1 voto.');
  await page.getByRole('button', { name: 'Empezar de cero' }).click();
  await page.getByRole('button', { name: 'Cancelar' }).click();
  await expect(page.getByRole('dialog')).toBeHidden();
  await expect(rows(page)).toHaveCount(10);
  await page.getByRole('button', { name: 'Empezar de cero' }).click();
  await page.getByRole('button', { name: 'Borrar los votos' }).click();
  await expect(page.locator('[data-empty]')).toBeVisible();
  expect(await page.evaluate(() => localStorage.getItem('games-bestfilm'))).toBeNull();
});

test.describe('en el móvil', () => {
  test.use({ viewport: { width: 320, height: 568 }, hasTouch: true, isMobile: true });

  test('se vota tocando y los resultados caben', async ({ page }) => {
    await page.goto('/en/bestfilm/vote/');
    await page.locator('[data-card="moana"]').tap();
    await page.getByRole('button', { name: 'Vote', exact: true }).tap();
    await expect(page.locator('[data-headline]')).toHaveText('Moana is winning, with 1 vote.');
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  });
});
