/* Profesiones: las reglas y partidas con teclado, con toques y arrastrando */
import { expect, test, type Page } from '@playwright/test';
import { PROFESSION_ART, TOOL_ART, type ToolId } from '../src/games/professions/art.ts';
import { HAND, LEVELS, PROFESSIONS, TOOLS, createDeck, ownerOf, type Level } from '../src/games/professions/rules.ts';
import { gameText } from '../src/games/professions/text.ts';

const slot = (page: Page, i: number) => page.locator('[data-slot]').nth(i);
const score = (page: Page) => page.locator('[data-score]');

async function start(page: Page, level = 'Fácil', path = '/profesiones/jugar/', button = 'Empezar') {
  await page.goto(path);
  await page.locator('[data-level]').getByText(level).click();
  await page.getByRole('button', { name: button }).click();
  await expect(page.locator('[data-bins]')).toBeVisible();
}

/** El primer material a la vista y la posición de su profesión */
async function next(page: Page, lang: 'es' | 'en' = 'es') {
  const names = await page.locator('[data-slot]').evaluateAll((els) => els.map((el) => ((el as HTMLButtonElement).disabled ? '' : el.getAttribute('aria-label')!)));
  const i = names.findIndex(Boolean);
  const tool = (Object.keys(TOOL_ART) as ToolId[]).find((id) => gameText[lang].tools[id] === names[i])!;
  return { i, bin: PROFESSIONS.indexOf(ownerOf(tool)) };
}

test('cada material tiene su dibujo y una sola profesión, y se reparten por igual', () => {
  const all = PROFESSIONS.flatMap((p) => TOOLS[p]);
  expect([...all].sort()).toEqual(Object.keys(TOOL_ART).sort());
  expect(new Set(all).size).toBe(16);
  expect([...PROFESSIONS].sort()).toEqual(Object.keys(PROFESSION_ART).sort());
  for (const level of Object.keys(LEVELS) as Level[]) {
    const deck = createDeck(level);
    expect(new Set(deck).size).toBe(LEVELS[level].each * 4);
    for (const p of PROFESSIONS) expect(deck.filter((tool) => ownerOf(tool) === p)).toHaveLength(LEVELS[level].each);
  }
  for (const { tools } of Object.values(gameText)) expect(new Set(Object.values(tools)).size, 'nombres sin repetir').toBe(16);
});

test('una partida con el teclado, y el tiempo sigue ahí al volver', async ({ page }) => {
  await start(page, 'Difícil');
  for (let n = 1; n <= 16; n++) {
    const { i, bin } = await next(page);
    await page.keyboard.press(String(i + 1));
    await expect(slot(page, i)).toHaveAttribute('aria-pressed', 'true');
    await page.keyboard.press(String(bin + 1));
    if (n < 16) await expect(score(page)).toHaveText(`${n}/16`);
  }
  await expect(page.getByRole('heading', { name: 'Todo en su sitio' })).toBeFocused();
  await expect(page.locator('[data-verdict]')).toHaveText('Sin fallos. Es tu mejor tiempo en este nivel.');
  const time = await page.locator('[data-result]').textContent();
  await page.reload();
  await expect(page.locator('[data-scores] li')).toHaveCount(0); // el nivel fácil
  await page.locator('[data-level]').getByText('Difícil').click();
  await expect(page.locator('[data-scores] li')).toHaveText([`Sin fallos${time}`]);
});

test('un fallo suma cinco segundos y el material vuelve a su sitio', async ({ page }) => {
  await start(page);
  const { i, bin } = await next(page);
  const name = await slot(page, i).getAttribute('aria-label');
  await slot(page, i).click();
  await page.locator('[data-bin]').nth((bin + 1) % 4).click();
  await expect(score(page)).toHaveText('0/8');
  await expect(slot(page, i)).toHaveAttribute('aria-label', name!);
  await expect(page.locator('[data-live]')).toContainText('5 segundos más');
  expect(Number((await page.locator('[data-time]').textContent())!.split(':')[1])).toBeGreaterThanOrEqual(5);
  // Sin nada elegido, tocar una profesión no hace nada
  await page.locator('[data-bin]').nth(bin).click();
  await expect(score(page)).toHaveText('0/8');
});

test('una partida arrastrando con el ratón', async ({ page }) => {
  await start(page);
  // Soltar lejos no coloca nada ni cuenta como fallo
  await slot(page, 0).hover();
  await page.mouse.down();
  await page.mouse.move(5, 5, { steps: 5 });
  await page.mouse.up();
  await expect(score(page)).toHaveText('0/8');
  await expect(page.locator('.floating')).toHaveCount(0);
  for (let n = 0; n < 8; n++) {
    const { i, bin } = await next(page);
    const to = (await page.locator('[data-bin]').nth(bin).boundingBox())!;
    await slot(page, i).hover();
    await page.mouse.down();
    await page.mouse.move(to.x + to.width / 2, to.y + to.height / 2, { steps: 6 });
    await expect(page.locator('[data-bin]').nth(bin)).toHaveClass(/over/);
    await page.mouse.up();
  }
  await expect(page.locator('[data-verdict]')).toContainText('Sin fallos');
});

test.describe('en el móvil', () => {
  test.use({ viewport: { width: 375, height: 667 }, hasTouch: true, isMobile: true });

  test('una partida tocando el material y la profesión', async ({ page }) => {
    await start(page, 'Easy', '/en/profesiones/play/', 'Start');
    for (let n = 0; n < 8; n++) {
      const { i, bin } = await next(page, 'en');
      await slot(page, i).tap();
      await page.locator('[data-bin]').nth(bin).tap();
    }
    await expect(page.getByRole('heading', { name: 'Everything in its place' })).toBeVisible();
  });

  test('arrastrando con el dedo', async ({ page }) => {
    await start(page);
    const { i, bin } = await next(page);
    const to = (await page.locator('[data-bin]').nth(bin).boundingBox())!;
    // El material va por encima del dedo: el dedo queda más abajo
    await slot(page, i).evaluate((el, at) => {
      const box = el.getBoundingClientRect();
      el.setPointerCapture = () => {};
      const send = (type: string, x: number, y: number) => el.dispatchEvent(new PointerEvent(type, { pointerId: 1, pointerType: 'touch', isPrimary: true, bubbles: true, clientX: x, clientY: y }));
      send('pointerdown', box.x + 20, box.y + 20);
      send('pointermove', box.x + 20, box.y - 10);
      send('pointermove', at.x, at.y);
      send('pointerup', at.x, at.y);
    }, { x: to.x + to.width / 2, y: to.y + to.height / 2 + 38 + 56 });
    await expect(score(page)).toHaveText('1/8');
  });
});

test('la pausa para el reloj y esconde los materiales; al terminar antes no se guarda el tiempo', async ({ page }) => {
  await page.clock.install();
  await start(page);
  await page.clock.runFor(3_000);
  await page.keyboard.press('p');
  await expect(page.getByRole('heading', { name: 'En pausa' })).toBeVisible();
  await expect(slot(page, HAND - 1)).toBeHidden();
  const time = await page.locator('[data-time]').textContent();
  await page.clock.runFor(30_000);
  await expect(page.locator('[data-time]')).toHaveText(time!);
  await page.getByRole('button', { name: 'Terminar la partida' }).click();
  await expect(page.getByRole('heading', { name: 'Partida terminada' })).toBeVisible();
  await expect(page.locator('[data-scores] li')).toHaveCount(0);
});

test('todo cabe en la pantalla sin desplazarse', async ({ page }) => {
  await start(page, 'Difícil');
  for (const [width, height] of [[320, 568], [375, 667], [390, 844], [667, 375], [844, 390], [768, 1024], [1024, 768], [1280, 720], [1920, 1080]]) {
    await page.setViewportSize({ width, height });
    const box = await page.locator('.console').evaluate((el) => {
      const b = el.getBoundingClientRect();
      return { left: b.left, right: b.right, bottom: b.bottom + scrollY };
    });
    expect(box.left, `${width} × ${height}`).toBeGreaterThanOrEqual(0);
    expect(box.right, `${width} × ${height}`).toBeLessThanOrEqual(width);
    expect(box.bottom, `${width} × ${height}`).toBeLessThanOrEqual(height);
  }
});
