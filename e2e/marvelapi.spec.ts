/* Marvel API: los datos, la búsqueda y las páginas, y la votación */
import { existsSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import { COLUMNS } from '../src/games/voting/charts.ts';
import { REST, count, top } from '../src/games/voting/votes.ts';
import data from '../src/games/marvelapi/heroes.json' with { type: 'json' };

const PAGE = '/marvelapi/votar/';
const cards = (page: Page) => page.locator('[data-card]');
const ids = data.map((h) => h.id);
const idOf = (name: string) => data.find((h) => h.name === name)!.id;

async function vote(page: Page, name: string) {
  await page.locator(`[data-card="${idOf(name)}"]`).click();
  await page.getByRole('button', { name: 'Votar', exact: true }).click();
  await expect(page.getByRole('dialog')).toBeHidden();
}

test('cada personaje tiene su foto, su origen y un nombre que no se repite', () => {
  expect(new Set(ids).size).toBe(data.length);
  expect(new Set(data.map((h) => h.name)).size).toBe(data.length);
  expect(data.filter((h) => !existsSync(`public/heroes/${h.id}.webp`))).toEqual([]);
  expect(data.every((h) => h.from.length > 0 && h.stats.length === 6 && h.stats.every((n) => n >= 0 && n <= 100))).toBe(true);
  // Los que venían con la editorial mal
  expect(['Thor', 'Deadpool', 'Superman', 'Nightwing'].map((name) => data.find((h) => h.name === name)!.from)).toEqual(['Marvel', 'Marvel', 'DC', 'DC']);
});

test('con más de diez votados, los últimos se suman en «El resto»', () => {
  const votes = ids.slice(0, 12).flatMap((id, i) => Array<string>(i < 2 ? 3 : 1).fill(id));
  const shown = top(count(votes, ids), COLUMNS);
  expect(shown).toHaveLength(10);
  expect(shown.at(-1)).toMatchObject({ id: REST, votes: 3 });
  expect(shown.reduce((n, r) => n + r.votes, 0)).toBe(votes.length);
  expect(top(count(votes.slice(0, 7), ids), COLUMNS).some((r) => r.id === REST)).toBe(false);
});

test('se cambia de grupo, se busca y se pasa de página, sin pedir nada fuera de la web', async ({ page, baseURL }) => {
  const outside: string[] = [];
  page.on('request', (r) => !r.url().startsWith(baseURL!) && !r.url().startsWith('data:') && outside.push(r.url()));
  await page.goto(PAGE);
  await expect(cards(page)).toHaveCount(20);
  await page.getByRole('button', { name: 'Siguiente' }).click();
  await expect(page.locator('[data-page]')).toHaveText('Página 2 de 16');
  await expect(page.getByRole('heading', { name: 'Elige personaje' })).toBeFocused();
  // Sin guion, y por su identidad
  const search = page.getByRole('searchbox', { name: 'Buscar' });
  await search.fill('spiderman');
  await expect(page.locator(`[data-card="${idOf('Spider-Man')}"]`)).toBeVisible();
  await search.fill('tony stark');
  await expect(page.locator(`[data-card="${idOf('Iron Man')}"]`)).toBeVisible();
  // Quien no es de Marvel se encuentra con un clic
  await search.fill('batman');
  await expect(page.locator('[data-nobody-text]')).toHaveText('Nadie responde a «batman» por aquí.');
  await page.getByRole('button', { name: 'Buscar en otros héroes' }).click();
  await expect(page.locator(`[data-card="${idOf('Batman')}"]`)).toBeVisible();
  await search.fill('<b>nadie');
  await expect(cards(page)).toHaveCount(0);
  await expect(page.getByRole('button', { name: /^Buscar en/ })).toBeHidden();
  expect(outside).toEqual([]);
});

test('se vota con el teclado a los dos grupos y los votos siguen ahí al volver', async ({ page }) => {
  await page.goto(PAGE);
  await page.locator(`[data-card="${idOf('Hulk')}"]`).focus();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('dialog', { name: 'Hulk' })).toBeVisible();
  await expect(page.locator('[data-fact-real] dd')).toHaveText('Bruce Banner');
  await page.getByRole('button', { name: 'Votar', exact: true }).focus();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('heading', { name: 'Resultados' })).toBeFocused();
  await vote(page, 'Hulk');
  await page.locator('[data-group]').getByText('Otros héroes').click();
  await vote(page, 'Yoda');
  await expect(page.locator('[data-headline]')).toHaveText('Va ganando Hulk, con 2 votos. Marvel 2, otros héroes 1.');
  await page.reload();
  await expect(page.locator('[data-rows] tr')).toHaveText([/Hulk267\s?%/, /Yoda133\s?%/]);
  await expect(page.locator('[data-svg] .bar')).toHaveCount(2);
});

test.describe('en el móvil', () => {
  test.use({ viewport: { width: 320, height: 568 }, hasTouch: true, isMobile: true });

  test('se vota tocando, y la ficha y los resultados caben', async ({ page }) => {
    await page.goto('/en/marvelapi/vote/');
    await page.locator(`[data-card="${idOf('Thor')}"]`).tap();
    await page.getByRole('button', { name: 'Vote', exact: true }).tap();
    await expect(page.locator('[data-headline]')).toHaveText('Thor is winning, with 1 vote. Marvel 1, other heroes 0.');
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  });
});
