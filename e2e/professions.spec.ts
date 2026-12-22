/* Clasifica (formerly Profesiones): the themes, the rules and games with the keyboard, with taps and by dragging */
import { expect, test, type Page } from '@playwright/test';
import { GROUPS, HAND, LEVELS, THEMES, createRound, groupOfItem, showNames, type Level, type Theme } from '../src/games/professions/rules.ts';

const slot = (page: Page, i: number) => page.locator('[data-slot]').nth(i);
const score = (page: Page) => page.locator('[data-score]');

async function start(page: Page, level = 'Fácil', path = '/profesiones/jugar/', button = 'Empezar') {
  await page.goto(path);
  await page.locator('[data-level]').getByText(level).click();
  await page.getByRole('button', { name: button }).click();
  await expect(page.locator('[data-bins]')).toBeVisible();
}

/** The first item in view and its group's slot (the groups are random: it is found by its name) */
async function next(page: Page, lang: 'es' | 'en' = 'es', theme: Theme = THEMES[0]) {
  const names = await page.locator('[data-slot]').evaluateAll((els) => els.map((el) => ((el as HTMLButtonElement).disabled ? '' : el.getAttribute('aria-label')!)));
  const i = names.findIndex(Boolean);
  const item = theme.groups.flatMap((g) => g.items).find((it) => it.name[lang] === names[i])!;
  const groups = await page.locator('[data-bin]').evaluateAll((els) => els.map((el) => (el as HTMLElement).dataset.group));
  return { i, bin: groups.indexOf(groupOfItem(theme, item.id)!.id) };
}

test('each theme has its groups with a drawing and a name, and each item belongs to a single group', () => {
  expect(new Set(THEMES.map((t) => t.id)).size).toBe(THEMES.length);
  for (const theme of THEMES) {
    expect(theme.groups.length, theme.id).toBeGreaterThanOrEqual(8);
    const items = theme.groups.flatMap((g) => g.items);
    expect(items.length, `${theme.id}: at least 48 items`).toBeGreaterThanOrEqual(48);
    expect(new Set(items.map((i) => i.id)).size, `${theme.id}: no repeated items`).toBe(items.length);
    expect(new Set(theme.groups.map((g) => g.id)).size, `${theme.id}: no repeated groups`).toBe(theme.groups.length);
    for (const g of theme.groups) {
      expect(g.items.length, `${theme.id}/${g.id}`).toBeGreaterThanOrEqual(LEVELS.hard.each);
      expect(g.art.length, `${theme.id}/${g.id}: drawing`).toBeGreaterThan(40);
    }
    for (const lang of ['es', 'en'] as const) {
      expect(new Set(items.map((i) => i.name[lang].toLowerCase())).size, `${theme.id}: no repeated names in ${lang}`).toBe(items.length);
      expect(new Set(theme.groups.map((g) => g.name[lang])).size, `${theme.id}: no repeated groups in ${lang}`).toBe(theme.groups.length);
    }
    for (const i of items) expect(i.art.length, `${theme.id}/${i.id}: drawing`).toBeGreaterThan(40);
  }
});

test('each game deals four groups from the theme and the same number of items from each', () => {
  for (const theme of THEMES)
    for (const level of Object.keys(LEVELS) as Level[]) {
      const round = createRound(theme, level);
      expect(new Set(round.groups).size).toBe(GROUPS);
      expect(new Set(round.deck).size).toBe(LEVELS[level].each * GROUPS);
      for (const id of round.groups) expect(round.deck.filter((item) => groupOfItem(theme, item)?.id === id)).toHaveLength(LEVELS[level].each);
      expect(typeof showNames(theme, level)).toBe('boolean');
    }
});

test('a game with the keyboard, and the time is still there on return', async ({ page }) => {
  await start(page, 'Difícil');
  for (let n = 1; n <= 16; n++) {
    const { i, bin } = await next(page);
    await page.keyboard.press(String(i + 1));
    await expect(slot(page, i)).toHaveAttribute('aria-pressed', 'true');
    await page.keyboard.press(String(bin + 1));
    if (n < 16) await expect(score(page)).toHaveText(`${n}/16`);
  }
  await expect(page.getByRole('heading', { name: 'Todo en su sitio' })).toBeFocused();
  await expect(page.locator('[data-verdict]')).toHaveText('Sin fallos. Es tu mejor tiempo con este tema y nivel.');
  const time = await page.locator('[data-result]').textContent();
  await page.reload();
  await expect(page.locator('[data-scores] li')).toHaveCount(0); // the easy level
  await page.locator('[data-level]').getByText('Difícil').click();
  await expect(page.locator('[data-scores] li')).toHaveText([`Sin nombreSin fallos${time}`]);
});

test('a mistake adds five seconds and the item goes back to its place', async ({ page }) => {
  await start(page);
  const { i, bin } = await next(page);
  const name = await slot(page, i).getAttribute('aria-label');
  await slot(page, i).click();
  await page.locator('[data-bin]').nth((bin + 1) % 4).click();
  await expect(score(page)).toHaveText('0/8');
  await expect(slot(page, i)).toHaveAttribute('aria-label', name!);
  await expect(page.locator('[data-live]')).toContainText('5 segundos más');
  expect(Number((await page.locator('[data-time]').textContent())!.split(':')[1])).toBeGreaterThanOrEqual(5);
  // With nothing picked, tapping a profession does nothing
  await page.locator('[data-bin]').nth(bin).click();
  await expect(score(page)).toHaveText('0/8');
});

test('a game dragging with the mouse', async ({ page }) => {
  await start(page);
  // Dropping far away places nothing and does not count as a mistake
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

test.describe('on mobile', () => {
  test.use({ viewport: { width: 375, height: 667 }, hasTouch: true, isMobile: true });

  test('a game tapping the item and the profession', async ({ page }) => {
    await start(page, 'Easy', '/en/profesiones/play/', 'Start');
    for (let n = 0; n < 8; n++) {
      const { i, bin } = await next(page, 'en');
      await slot(page, i).tap();
      await page.locator('[data-bin]').nth(bin).tap();
    }
    await expect(page.getByRole('heading', { name: 'Everything in its place' })).toBeVisible();
  });

  test('dragging with a finger', async ({ page }) => {
    await start(page);
    const { i, bin } = await next(page);
    const to = (await page.locator('[data-bin]').nth(bin).boundingBox())!;
    // The item sits above the finger: the finger is lower down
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

test('pause stops the clock and hides the items; ending early does not save the time', async ({ page }) => {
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

test('everything fits on the screen without scrolling', async ({ page }) => {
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

test('the unfinished game resumes where it was left after reloading, and once finished it is no longer offered', async ({ page }) => {
  await start(page);
  for (let n = 1; n <= 2; n++) {
    const { i, bin } = await next(page);
    await page.keyboard.press(String(i + 1));
    await page.keyboard.press(String(bin + 1));
  }
  await expect(score(page)).toHaveText('2/8');
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Tienes una partida a medias' })).toBeVisible();
  await expect(page.locator('[data-saved-info]')).toContainText('Profesiones, nivel fácil, con 2 de 8 colocadas');
  await page.getByRole('button', { name: 'Seguir la partida' }).click();
  await expect(score(page)).toHaveText('2/8');
  await expect(page.locator('.bin .spot img, .bin .spot .tool-art')).toHaveCount(2);
  for (let n = 3; n <= 8; n++) {
    const { i, bin } = await next(page);
    await page.keyboard.press(String(i + 1));
    await page.keyboard.press(String(bin + 1));
  }
  await expect(page.getByRole('heading', { name: 'Todo en su sitio' })).toBeVisible();
  await expect(page.locator('[data-saved-game]')).toBeHidden();
  await page.reload();
  await expect(page.locator('[data-saved-game]')).toBeHidden();
});

/** Changes the theme in the dropdown */
async function chooseTheme(page: Page, id: string) {
  await page.evaluate((value) => {
    const el = document.querySelector<HTMLElement & { value: string }>('[data-theme-select]')!;
    el.value = value;
    el.dispatchEvent(new CustomEvent('ui-change', { bubbles: true }));
  }, id);
}

test('with another theme its groups come up, its times are kept separately and the unfinished game remembers it', async ({ page }) => {
  const theme = THEMES.find((t) => t.id === 'canarias')!;
  await page.goto('/profesiones/jugar/');
  await chooseTheme(page, theme.id);
  await page.getByRole('button', { name: 'Empezar' }).click();
  const groups = await page.locator('[data-bin]').evaluateAll((els) => els.map((el) => (el as HTMLElement).dataset.group));
  expect(groups.every((id) => theme.groups.some((g) => g.id === id))).toBe(true);
  // In Canarias the names are always shown
  await expect(page.locator('[data-slot] .name').first()).toBeVisible();
  const { i, bin } = await next(page, 'es', theme);
  await page.keyboard.press(String(i + 1));
  await page.keyboard.press(String(bin + 1));
  await expect(score(page)).toHaveText('1/8');
  await page.reload();
  await expect(page.locator('[data-saved-info]')).toContainText('Canarias, nivel fácil, con 1 de 8 colocadas');
  await page.getByRole('button', { name: 'Seguir la partida' }).click();
  expect(await page.locator('[data-bin]').evaluateAll((els) => els.map((el) => (el as HTMLElement).dataset.group))).toEqual(groups);
  for (let n = 1; n < 8; n++) {
    const next1 = await next(page, 'es', theme);
    await page.keyboard.press(String(next1.i + 1));
    await page.keyboard.press(String(next1.bin + 1));
  }
  await expect(page.getByRole('heading', { name: 'Todo en su sitio' })).toBeVisible();
  await expect(page.locator('[data-scores] li')).toHaveCount(1);
  // Profesiones does not have that time
  await chooseTheme(page, 'professions');
  await expect(page.locator('[data-scores] li')).toHaveCount(0);
});

test('with the longest names, everything still fits on the phone screen', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 });
  for (const id of ['sports', 'canarias']) {
    await page.goto('/profesiones/jugar/');
    await chooseTheme(page, id);
    await page.locator('[data-level]').getByText('Medio').click();
    await page.getByRole('button', { name: 'Empezar' }).click();
    const box = await page.locator('.console').evaluate((el) => {
      const b = el.getBoundingClientRect();
      return { right: b.right, bottom: b.bottom + scrollY };
    });
    expect(box.right, id).toBeLessThanOrEqual(320);
    expect(box.bottom, id).toBeLessThanOrEqual(568);
  }
});
