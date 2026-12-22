/* GastroBar: the menu's rules and managing it with the keyboard, mouse and finger */
import { expect, test, type Page } from '@playwright/test';
import { COURSES, place, sample, shift } from '../src/games/gastrobar/menu.ts';

const PAGE = '/gastrobar/carta/';
const row = (page: Page, name: string) => page.locator('[data-id]').filter({ hasText: name });
const names = (page: Page, course: string) => page.locator(`[data-list="${course}"] [data-text]`);
const actions = (page: Page, name: string) => page.getByRole('button', { name: `Acciones de ${name}` });

async function choose(page: Page, name: string, action: string) {
  await actions(page, name).click();
  await row(page, name).getByRole('menuitem', { name: action, exact: true }).click();
}

test('the menu: moving between categories and up or down within one', () => {
  const dishes = sample('es');
  const order = (list: typeof dishes, course: string) => list.filter((d) => d.course === course).map((d) => d.name);
  const [a, b, c] = dishes;
  expect(order(shift(dishes, b.id, -1), 'starter')).toEqual([b.name, a.name, c.name]);
  expect(order(shift(dishes, a.id, 1), 'starter')).toEqual([b.name, a.name, c.name]);
  expect(order(shift(dishes, b.id, 1), 'starter')).toEqual([a.name, c.name, b.name]);
  expect(shift(dishes, a.id, -1)).toBe(dishes);
  expect(shift(dishes, c.id, 1)).toBe(dishes);
  const moved = place(dishes, a.id, 'dessert', null);
  expect(order(moved, 'dessert').at(-1)).toBe(a.name);
  expect(moved.map((d) => COURSES.indexOf(d.course))).toEqual([...moved.map((d) => COURSES.indexOf(d.course))].sort());
});

test('with the keyboard: add, strike through, reorder and edit, and everything is still there on return', async ({ page }) => {
  await page.goto(PAGE);
  const input = page.getByRole('textbox', { name: 'Añadir un postre' });
  await input.focus();
  await page.keyboard.type('  Flan   de huevo ');
  await page.keyboard.press('Enter');
  await expect(names(page, 'dessert').last()).toHaveText('Flan de huevo');
  await expect(input).toBeFocused();
  // Without a name nothing is added
  await page.keyboard.press('Enter');
  await expect(names(page, 'dessert')).toHaveCount(4);

  await actions(page, 'Flan de huevo').focus();
  await page.keyboard.press('Enter');
  await page.getByRole('menuitem', { name: 'Subir' }).focus();
  await page.keyboard.press('Enter');
  await expect(names(page, 'dessert').nth(2)).toHaveText('Flan de huevo');
  await expect(actions(page, 'Flan de huevo')).toBeFocused();

  await choose(page, 'Flan de huevo', 'Tachar');
  await choose(page, 'Salmorejo', 'Editar');
  const field = page.getByRole('textbox', { name: 'Nombre' });
  await field.fill(' ');
  await page.getByRole('button', { name: 'Guardar' }).click();
  await expect(page.getByText('Ponle un nombre para poder servirlo.')).toBeVisible();
  await field.fill('Gazpacho');
  await page.getByRole('combobox', { name: 'Categoría' }).selectOption('starter');
  await field.press('Enter');
  await expect(page.getByRole('dialog')).toBeHidden();

  await page.reload();
  await expect(names(page, 'starter').last()).toHaveText('Gazpacho');
  await expect(row(page, 'Flan de huevo')).toHaveClass(/off/);
  await expect(row(page, 'Flan de huevo').getByRole('checkbox')).toHaveAccessibleName('Flan de huevo (tachado)');
});

test('selecting by category, deleting and undoing', async ({ page }) => {
  await page.goto(PAGE);
  await page.getByRole('button', { name: 'Seleccionar: Primeros' }).click();
  const bar = page.getByRole('region', { name: 'Platos seleccionados' });
  await expect(bar).toContainText('3 platos seleccionados');
  await bar.getByRole('button', { name: 'Borrar' }).click();
  await expect(names(page, 'first')).toHaveCount(0);
  await expect(bar.getByRole('button', { name: 'Deshacer' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(names(page, 'first')).toHaveText(['Salmorejo', 'Lentejas de la abuela', 'Arroz con verduras']);
  await expect(row(page, 'Lentejas')).toHaveClass(/off/);
  await expect(bar).toBeHidden();

  await page.getByRole('button', { name: 'Seleccionar todo' }).click();
  await bar.getByRole('button', { name: 'Destachar' }).click();
  await expect(page.locator('[data-id].off')).toHaveCount(0);
  await page.getByRole('button', { name: 'Seleccionar todo' }).click();
  await bar.getByRole('button', { name: 'Borrar' }).click();
  // Empty stays empty on return, and the sample can be used as a starting point
  await page.reload();
  await expect(page.locator('[data-id]')).toHaveCount(0);
  await page.getByRole('button', { name: 'Poner la carta de ejemplo' }).click();
  await expect(page.locator('[data-id]')).toHaveCount(12);
});

test('reordering by dragging the handle, also into another category', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 1000 });
  await page.goto(PAGE);
  const drag = async (name: string, over: string, y: number) => {
    const from = (await row(page, name).locator('[data-grip]').boundingBox())!;
    const to = (await row(page, over).boundingBox())!;
    await page.mouse.move(from.x + 10, from.y + 20);
    await page.mouse.down();
    await page.mouse.move(to.x + 60, to.y + y, { steps: 8 });
    await page.mouse.up();
  };
  await drag('Pimientos', 'Croquetas', 5);
  await expect(names(page, 'starter')).toHaveText(['Pimientos de Padrón', 'Croquetas de jamón', 'Ensaladilla rusa']);
  await drag('Pimientos', 'Salmorejo', 5);
  await expect(names(page, 'first').first()).toHaveText('Pimientos de Padrón');
  await page.reload();
  await expect(names(page, 'first').first()).toHaveText('Pimientos de Padrón');
  await expect(names(page, 'starter')).toHaveCount(2);
});

test.describe('on mobile', () => {
  test.use({ viewport: { width: 320, height: 568 }, hasTouch: true, isMobile: true });

  test('adding and striking through by tapping, and the bar fits', async ({ page }) => {
    await page.goto('/en/gastrobar/menu/');
    await page.getByRole('textbox', { name: 'Add a starter' }).fill('Olives');
    await page.locator('[data-add="starter"] button').tap();
    await row(page, 'Olives').locator('label').tap();
    await page.getByRole('button', { name: 'Cross out', exact: true }).tap();
    await expect(row(page, 'Olives')).toHaveClass(/off/);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  });
});
