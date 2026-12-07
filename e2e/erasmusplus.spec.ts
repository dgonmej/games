/* Erasmus+: los filtros, el mapa y la lista, con ratón y con teclado */
import { expect, test, type Page } from '@playwright/test';
import { FRAME } from '../src/games/erasmusplus/projection.ts';
import { choices, cities, cluster, countries, courses, frame, locate, NONE, search } from '../src/games/erasmusplus/stays.ts';

const PAGE = '/erasmusplus/mapa/';
const map = (page: Page) => page.getByRole('region', { name: 'Mapa' });
const markers = (page: Page) => page.locator('.marker');
const rows = (page: Page) => page.locator('[data-city]:visible');

async function open(page: Page) {
  await page.goto(PAGE);
  await expect(markers(page)).toHaveCount(10);
}

test('los datos están completos y las ciudades caen dentro del mapa', () => {
  expect(cities).toHaveLength(26);
  for (const c of cities) {
    expect(countries[c.country], c.id).toBeTruthy();
    for (const s of c.stays) expect(courses[s.course], `${c.id}: ${s.course}`).toBeTruthy();
    expect(c.x > 0 && c.x < FRAME.width && c.y > 0 && c.y < FRAME.height, c.id).toBe(true);
  }
});

test('ninguna combinación que se pueda elegir se queda sin ciudades', () => {
  for (const kind of ['', ...choices(NONE).kind])
    for (const course of ['', ...choices({ ...NONE, kind }).course])
      for (const country of ['', ...choices({ kind, course, country: '' }).country]) {
        const found = search({ kind, course, country });
        expect(found.length, `${kind} ${course} ${country}`).toBeGreaterThan(0);
        expect(found.every((c) => c.stays.every((s) => (!kind || s.kind === kind) && (!course || s.course === course)))).toBe(true);
      }
});

test('en cada país se ven todas sus ciudades, y las de Malta van juntas', () => {
  for (const country of Object.keys(countries)) {
    const found = search({ ...NONE, country });
    const view = frame(found);
    for (const c of found) {
      const p = locate(c, view);
      expect(p.x > 0.03 && p.x < 0.97 && p.y > 0.03 && p.y < 0.97, c.id).toBe(true);
    }
    expect(cluster(found, view), country).toHaveLength(country === 'MLT' ? 1 : found.length);
  }
});

test('con el teclado, del mapa a un país, a una ciudad y vuelta', async ({ page }) => {
  await open(page);
  await map(page).getByRole('button', { name: 'Reino Unido, 5 ciudades' }).focus();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('status')).toHaveText('5 ciudades en 1 país');
  await expect(page.getByRole('combobox', { name: 'País' })).toHaveValue('GBR');
  const back = map(page).getByRole('button', { name: 'Ver toda Europa' });
  await expect(back).toBeFocused();

  const london = map(page).getByRole('button', { name: 'Londres' });
  await london.focus();
  await page.keyboard.press('Enter');
  await expect(london).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('[data-city="london"]')).toHaveAttribute('open', '');
  await expect(page.locator('[data-routes] .on')).toHaveCount(1);

  await back.focus();
  await page.keyboard.press('Enter');
  await expect(markers(page)).toHaveCount(10);
  await expect(map(page).getByRole('button', { name: 'Reino Unido, 5 ciudades' })).toBeFocused();
});

test('los filtros se encadenan y se quitan', async ({ page }) => {
  await open(page);
  await page.getByRole('combobox', { name: 'Quién' }).selectOption({ label: 'Profesorado' });
  const expected = search({ ...NONE, kind: 'staff' });
  await expect(rows(page)).toHaveCount(expected.length);
  await expect(page.getByRole('combobox', { name: 'País' }).locator('option')).toHaveCount(new Set(expected.map((c) => c.country)).size + 1);
  const course = page.getByRole('combobox', { name: 'Ciclo' });
  await expect(course.locator('option', { hasText: 'Desarrollo de Aplicaciones Web' })).toHaveCount(0);
  await course.selectOption({ label: 'Comercio y Marketing' });
  await expect(rows(page)).toHaveCount(search({ ...NONE, kind: 'staff', course: 'commerce' }).length);
  await page.getByRole('button', { name: 'Quitar filtros' }).click();
  await expect(rows(page)).toHaveCount(26);
  await expect(page.getByRole('button', { name: 'Quitar filtros' })).toBeHidden();
});

test('a 320 px los nombres de las ciudades no se pisan', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 });
  await open(page);
  for (const country of Object.keys(countries)) {
    await page.getByRole('combobox', { name: 'País' }).selectOption(country);
    const overlaps = await page.locator('.marker .name').evaluateAll((els) => {
      const boxes = els.map((el) => ({ text: el.textContent, r: el.getBoundingClientRect() }));
      return boxes.flatMap((a, i) => boxes.slice(i + 1).filter((b) => a.r.left < b.r.right && a.r.right > b.r.left && a.r.top < b.r.bottom && a.r.bottom > b.r.top).map((b) => `${a.text} y ${b.text}`));
    });
    expect(overlaps, country).toEqual([]);
  }
});
