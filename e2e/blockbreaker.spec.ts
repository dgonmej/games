/*
 * BlockBreaker en el navegador: con teclado, con toques y arrastrando. El azar va fijo y solo salen cuadrados, así
 * que tres seguidos completan dos filas del tablero de 6 × 6: 12 casillas × 10 puntos × 2 líneas.
 */
import { expect, test, type Page } from '@playwright/test';

const TWO_ROWS = '240';

async function start(page: Page, path = '/blockbreaker/jugar/', level = 'Difícil', button = 'Empezar') {
  await page.addInitScript(() => (Math.random = () => 0));
  await page.goto(path);
  await page.getByRole('radio', { name: level }).or(page.getByRole('tab', { name: level })).or(page.getByRole('button', { name: level })).first().click();
  await page.getByRole('button', { name: button }).click();
  await expect(page.locator('[data-board]')).toBeVisible();
}

const score = (page: Page) => page.locator('[data-score]');
const blocks = (page: Page) => page.locator('[data-board] .block:not(.leaving)');

/** El centro de una casilla del tablero de 6 × 6 */
async function cell(page: Page, x: number, y: number) {
  const box = (await page.locator('[data-board]').boundingBox())!;
  const step = box.width / 6;
  return { x: box.x + (x + 0.5) * step, y: box.y + (y + 0.5) * step, step };
}

test('no se puede empezar hasta que el juego está listo', async ({ page }) => {
  let release = () => {};
  const held = new Promise<void>((resolve) => (release = resolve));
  await page.route(/BlockBreakerPage.*\.js/, async (route) => {
    await held;
    await route.continue();
  });
  await page.goto('/blockbreaker/jugar/', { waitUntil: 'commit' });
  const button = page.getByRole('button', { name: 'Empezar' });
  await expect(button).toBeDisabled();
  release();
  await expect(button).toBeEnabled();
  await button.click();
  await expect(page.locator('[data-board]')).toBeVisible();
});

test('una partida con el teclado', async ({ page }) => {
  await start(page);
  for (const [key, column] of [['1', 0], ['2', 2], ['3', 4]] as const) {
    await page.keyboard.press(key);
    for (let i = 0; i < 6; i++) await page.keyboard.press('ArrowUp');
    for (let i = 0; i < 6; i++) await page.keyboard.press('ArrowLeft');
    for (let i = 0; i < column; i++) await page.keyboard.press('ArrowRight');
    await expect(page.locator('[data-live]')).toContainText(`Fila 1, columna ${column + 1}`);
    if (column === 4) await expect(page.locator('.cell.line')).toHaveCount(12);
    await page.keyboard.press('Enter');
  }
  await expect(score(page)).toHaveText(TWO_ROWS);
  await expect(blocks(page)).toHaveCount(0);
  await expect(page.locator('[data-board]')).toBeFocused();

  // Donde no cabe, no se suelta
  await page.keyboard.press('1');
  await page.keyboard.press('Enter');
  await page.keyboard.press('2');
  await page.keyboard.press('Escape');
  await page.keyboard.press('Enter');
  await expect(blocks(page)).toHaveCount(4);

  await page.keyboard.press('p');
  await expect(page.getByRole('heading', { name: 'En pausa' })).toBeVisible();
  await page.getByRole('button', { name: 'Terminar la partida' }).press('Enter');
  await expect(page.getByRole('heading', { name: 'Partida terminada' })).toBeFocused();
  await expect(page.locator('[data-result]')).toHaveText('240 puntos');
});

test('una partida arrastrando con el ratón', async ({ page }) => {
  await start(page);
  for (const [slot, column] of [[0, 0], [1, 2], [2, 4]]) {
    await page.locator('[data-slot]').nth(slot).hover();
    await page.mouse.down();
    const to = await cell(page, column, 4);
    await page.mouse.move(to.x + to.step / 2, to.y + to.step / 2, { steps: 8 });
    await expect(page.locator('.cell.ghost')).toHaveCount(4);
    await page.mouse.up();
  }
  await expect(score(page)).toHaveText(TWO_ROWS);

  // Soltar lejos del tablero no coloca nada
  await page.locator('[data-slot]').first().hover();
  await page.mouse.down();
  await page.mouse.move(5, 5, { steps: 5 });
  await page.mouse.up();
  await expect(blocks(page)).toHaveCount(0);
  await expect(page.locator('.floating')).toHaveCount(0);
});

test.describe('en el móvil', () => {
  test.use({ viewport: { width: 375, height: 667 }, hasTouch: true, isMobile: true });

  test('tocando la figura y la casilla', async ({ page }) => {
    await start(page, '/en/blockbreaker/play/', 'Hard', 'Start');
    for (const [slot, column] of [[0, 0], [1, 2], [2, 4]]) {
      await page.locator('[data-slot]').nth(slot).tap();
      const to = await cell(page, column, 0);
      await page.touchscreen.tap(to.x, to.y);
    }
    await expect(score(page)).toHaveText(TWO_ROWS);
  });

  test('arrastrando con el dedo', async ({ page }) => {
    await start(page);
    for (const [slot, column] of [[0, 0], [1, 2], [2, 4]]) {
      const to = await cell(page, column, 2);
      // La figura va por encima del dedo: para dejarla en las filas 3 y 4, el dedo queda más abajo
      await page.locator('[data-slot]').nth(slot).evaluate((el, at) => {
        const box = el.getBoundingClientRect();
        el.setPointerCapture = () => {};
        const send = (type: string, x: number, y: number) => el.dispatchEvent(new PointerEvent(type, { pointerId: 1, pointerType: 'touch', isPrimary: true, bubbles: true, clientX: x, clientY: y }));
        send('pointerdown', box.x + 20, box.y + 20);
        send('pointermove', box.x + 20, box.y - 20);
        send('pointermove', at.x, at.y);
        send('pointerup', at.x, at.y);
      }, { x: to.x + to.step / 2, y: to.y + to.step * 1.5 + 56 });
      await expect(blocks(page)).toHaveCount(slot === 2 ? 0 : (slot + 1) * 4);
    }
    await expect(score(page)).toHaveText(TWO_ROWS);
  });
});

test('el tablero y las figuras caben en la pantalla sin desplazarse', async ({ page }) => {
  await start(page);
  for (const [width, height] of [[320, 568], [375, 667], [390, 844], [667, 375], [844, 390], [768, 1024], [1024, 768], [1280, 720], [1920, 1080]]) {
    await page.setViewportSize({ width, height });
    const box = (await page.locator('.console').boundingBox())!;
    const scroll = await page.evaluate(() => scrollY);
    expect(box.x, `${width} × ${height}`).toBeGreaterThanOrEqual(0);
    expect(box.x + box.width, `${width} × ${height}`).toBeLessThanOrEqual(width);
    expect(box.y + scroll + box.height, `${width} × ${height}`).toBeLessThanOrEqual(height);
    expect((await page.locator('[data-board]').boundingBox())!.width, `${width} × ${height}`).toBeGreaterThan(220);
  }
});

test('la pausa para el reloj, esconde el tablero y salta al cambiar de pestaña', async ({ page }) => {
  await page.clock.install();
  await start(page);
  await page.keyboard.press('1');
  await page.keyboard.press('Enter');
  await page.clock.runFor(5_000);
  await page.evaluate(() => {
    Object.defineProperty(document, 'hidden', { configurable: true, get: () => true });
    document.dispatchEvent(new Event('visibilitychange'));
  });
  await expect(page.getByRole('heading', { name: 'En pausa' })).toBeVisible();
  await expect(blocks(page).first()).toBeHidden();
  const time = await page.locator('[data-time]').textContent();
  await page.clock.runFor(30_000);
  await expect(page.locator('[data-time]')).toHaveText(time!);
  await page.getByRole('button', { name: 'Seguir jugando' }).click();
  await expect(blocks(page).first()).toBeVisible();
  await page.clock.runFor(10_000);
  await expect(page.locator('[data-time]')).not.toHaveText(time!);
});

test('al acabar el tiempo se guarda la puntuación, con nombre, y sigue ahí al volver', async ({ page }) => {
  await page.clock.install();
  await start(page);
  for (const [slot, column] of [[0, 0], [1, 2], [2, 4]]) {
    await page.locator('[data-slot]').nth(slot).click();
    const to = await cell(page, column, 0);
    await page.mouse.click(to.x, to.y);
  }
  await expect(score(page)).toHaveText(TWO_ROWS);
  await page.clock.runFor(61_000);
  await expect(page.getByRole('heading', { name: 'Se acabó el tiempo' })).toBeVisible();
  await page.getByRole('textbox', { name: 'Tu nombre' }).fill('Ada');
  await expect(page.locator('[data-scores] li')).toHaveText(['Ada240']);

  await page.reload();
  await expect(page.locator('[data-scores] li')).toHaveCount(0); // el nivel fácil, sin partidas
  await page.locator('[data-level]').getByText('Difícil').click();
  await expect(page.locator('[data-scores] li')).toHaveText(['Ada240']);
});

test('si ninguna figura cabe, se cambian y se pierden cinco segundos', async ({ page }) => {
  await start(page);
  // Con estos cuatro cuadrados no hay sitio para un quinto, pero sí para la barra, que sale en el reparto nuevo
  for (const [i, [x, y]] of [[1, 1], [4, 1], [1, 4], [4, 4]].entries()) {
    await page.locator('[data-slot]').nth(i % 3).click();
    const to = await cell(page, x, y);
    await page.mouse.click(to.x, to.y);
  }
  await expect(blocks(page)).toHaveCount(16);
  await expect(page.locator('[data-notice]')).toHaveText('Ninguna cabía: figuras nuevas y 5 segundos menos');
  await expect(page.getByRole('button', { name: 'Figura 1: barra de cuatro' })).toBeEnabled();
  expect(Number((await page.locator('[data-time]').textContent())!.split(':')[1])).toBeLessThanOrEqual(55);
});

test('la partida a medias sigue donde se dejó tras recargar', async ({ page }) => {
  await start(page);
  for (const [slot, column] of [[0, 0], [1, 2]]) {
    await page.locator('[data-slot]').nth(slot).click();
    const to = await cell(page, column, 0);
    await page.mouse.click(to.x, to.y);
  }
  await expect(blocks(page)).toHaveCount(8);
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Tienes una partida a medias' })).toBeVisible();
  await expect(page.locator('[data-saved-info]')).toContainText('Nivel difícil, con 0 puntos');
  await expect(page.getByRole('button', { name: 'Empezar otra' })).toBeVisible();
  await page.getByRole('button', { name: 'Seguir la partida' }).click();
  await expect(blocks(page)).toHaveCount(8);
  await expect(page.getByRole('button', { name: /^Figura 3/ })).toBeEnabled();
  await expect(page.locator('[data-slot]').nth(0)).toBeDisabled();
  await page.locator('[data-slot]').nth(2).click();
  const to = await cell(page, 4, 0);
  await page.mouse.click(to.x, to.y);
  await expect(score(page)).toHaveText(TWO_ROWS);
  // Terminarla la quita: ya no se ofrece al volver
  await page.keyboard.press('p');
  await page.getByRole('button', { name: 'Terminar la partida' }).click();
  await page.reload();
  await expect(page.locator('[data-saved-game]')).toBeHidden();
  await expect(page.getByRole('button', { name: 'Empezar', exact: true })).toBeVisible();
});

test('el nombre es el mismo en los dos juegos, y «Borrar mis datos» lo quita todo', async ({ page }) => {
  await start(page);
  await page.locator('[data-slot]').nth(0).click();
  const to = await cell(page, 0, 0);
  await page.mouse.click(to.x, to.y);
  await page.goto('/profesiones/jugar/');
  await page.getByRole('textbox', { name: 'Tu nombre' }).fill('Grace');
  await page.goto('/blockbreaker/jugar/');
  await expect(page.getByRole('textbox', { name: 'Tu nombre' })).toHaveValue('Grace');
  await expect(page.locator('[data-saved-game]')).toBeVisible();

  await page.getByRole('button', { name: 'Borrar mis datos' }).click();
  await expect(page.getByRole('dialog', { name: '¿Borrar tus datos?' })).toBeVisible();
  await page.getByRole('button', { name: 'Borrar', exact: true }).click();
  await expect(page.getByRole('textbox', { name: 'Tu nombre' })).toHaveValue('');
  await expect(page.locator('[data-saved-game]')).toBeHidden();
  expect(await page.evaluate(() => Object.keys(localStorage).filter((k) => k.startsWith('games-')))).toEqual([]);
  await page.goto('/profesiones/jugar/');
  await expect(page.getByRole('textbox', { name: 'Tu nombre' })).toHaveValue('');
});

test('el nombre de antes del perfil común no se pierde', async ({ page }) => {
  await page.addInitScript(() => {
    if (!localStorage.getItem('games-player')) localStorage.setItem('games-blockbreaker', JSON.stringify({ name: 'Ana', scores: { easy: [{ name: 'Ana', points: 120 }] } }));
  });
  await page.goto('/blockbreaker/jugar/');
  await expect(page.getByRole('textbox', { name: 'Tu nombre' })).toHaveValue('Ana');
  await expect(page.locator('[data-scores] li')).toHaveText(['Ana120']);
  await page.goto('/profesiones/jugar/');
  await expect(page.getByRole('textbox', { name: 'Tu nombre' })).toHaveValue('Ana');
});

/** Elige el tablero como lo haría el desplegable: cambia el valor y avisa */
async function boardSize(page: Page, width: number, height: number) {
  await page.evaluate(([w, h]) => {
    for (const [name, value] of [['width', w], ['height', h]] as const) {
      const el = document.querySelector<HTMLElement & { value: string }>(`[data-${name}]`)!;
      el.value = String(value);
      el.dispatchEvent(new CustomEvent('ui-change', { bubbles: true }));
    }
  }, [width, height]);
}

test('el tablero puede ser rectangular, y sus récords van aparte', async ({ page }) => {
  await page.addInitScript(() => (Math.random = () => 0));
  await page.goto('/blockbreaker/jugar/');
  await page.locator('[data-level]').getByText('Difícil').click();
  await boardSize(page, 8, 5);
  await expect(page.locator('[data-level-info]')).toHaveText('Tablero de 8 × 5 y un minuto.');
  await page.getByRole('button', { name: 'Empezar' }).click();
  await expect(page.locator('[data-board] .cell')).toHaveCount(40);
  const box = (await page.locator('[data-board]').boundingBox())!;
  expect(box.width / box.height).toBeCloseTo(8 / 5, 1);
  // Cuatro cuadrados llenan dos filas de ocho: 16 casillas × 10 puntos × 2 líneas
  const step = box.width / 8;
  for (const [slot, column] of [[0, 0], [1, 2], [2, 4], [0, 6]]) {
    await page.locator('[data-slot]').nth(slot).click();
    await page.mouse.click(box.x + (column + 0.5) * step, box.y + 0.5 * step);
  }
  await expect(score(page)).toHaveText('320');
  await page.keyboard.press('p');
  await page.getByRole('button', { name: 'Terminar la partida' }).click();
  await expect(page.locator('[data-scores] li')).toHaveText(['Sin nombre320']);
  await boardSize(page, 6, 6);
  await expect(page.locator('[data-scores] li')).toHaveCount(0);
  await page.locator('[data-level]').getByText('Medio').click();
  await expect(page.locator('[data-level-info]')).toHaveText('Tablero de 8 × 8 y 2 minutos.');
});

test('dos jugadas seguidas con línea son racha ×2: más puntos, otros colores y aviso; sin línea en 8 s se pierde', async ({ page }) => {
  await page.clock.install();
  await start(page);
  const rows = async (y: number) => {
    for (const [slot, column] of [[0, 0], [1, 2], [2, 4]]) {
      await page.locator('[data-slot]').nth(slot).click();
      const to = await cell(page, column, y);
      await page.mouse.click(to.x, to.y);
    }
  };
  await rows(0);
  await expect(score(page)).toHaveText(TWO_ROWS);
  await expect(page.locator('main')).not.toHaveAttribute('data-streak');
  await rows(2);
  // La segunda vale el doble: 240 + 480
  await expect(score(page)).toHaveText('720');
  await expect(page.locator('main')).toHaveAttribute('data-streak', '2');
  await expect(page.locator('[data-streak-banner]')).toHaveText('¡Racha ×2!');
  await expect(page.locator('[data-streak-clock]')).toBeVisible();
  await page.clock.runFor(9_000);
  await expect(page.locator('main')).not.toHaveAttribute('data-streak');
  await expect(page.locator('[data-streak-banner]')).toHaveText('Racha perdida');
  await expect(page.locator('[data-streak-clock]')).toBeHidden();
});
