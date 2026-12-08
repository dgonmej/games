/*
 * Cada página carga sin errores en la consola y sin desbordar a lo ancho, en móvil, tableta y escritorio,
 * en claro y en oscuro; y los archivos que genera la web responden.
 */
import { expect, test, type Page } from '@playwright/test';

const IDS = ['erasmusplus', 'gastrobar', 'profesiones', 'bestfilm', 'blockbreaker', 'marvelapi', 'diegufy', 'cinemadg'];
/** Las versiones nuevas de los proyectos hechos */
const GAMES = ['/blockbreaker/jugar/', '/en/blockbreaker/play/', '/profesiones/jugar/', '/en/profesiones/play/', '/cinemadg/cartelera/', '/en/cinemadg/listings/', '/bestfilm/votar/', '/en/bestfilm/vote/', '/marvelapi/votar/', '/en/marvelapi/vote/', '/gastrobar/carta/', '/en/gastrobar/menu/', '/diegufy/escuchar/', '/en/diegufy/play/', '/erasmusplus/mapa/', '/en/erasmusplus/map/'];
const PAGES = [...['', 'en/'].flatMap((lang) => [`/${lang}`, ...IDS.map((id) => `/${lang}${id}/`)]), ...GAMES];
const FILES = ['/robots.txt', '/sitemap.xml', '/og.png', '/en/og.png', '/404.html', '/favicon.ico', '/site.webmanifest'];
const WIDTHS = [320, 375, 768, 1280];
const SCHEMES = ['light', 'dark'] as const;

/** Lo que sobresale a lo ancho (0 si nada) y el elemento responsable, para el mensaje de error */
async function overflow(page: Page) {
  return page.evaluate(() => {
    const width = document.documentElement.clientWidth;
    const excess = document.documentElement.scrollWidth - width;
    if (excess <= 0) return { excess: 0, culprit: '' };
    const culprit = [...document.querySelectorAll('body *')].find((el) => el.getBoundingClientRect().right > width + 1);
    const describe = (el: Element) => `${el.tagName.toLowerCase()}${el.id ? `#${el.id}` : ''}${el.classList.length ? `.${[...el.classList].join('.')}` : ''}`;
    return { excess, culprit: culprit ? describe(culprit) : '' };
  });
}

for (const scheme of SCHEMES)
  for (const width of WIDTHS)
    test(`las páginas a ${width} px en ${scheme === 'light' ? 'claro' : 'oscuro'}`, async ({ page }) => {
      await page.emulateMedia({ colorScheme: scheme });
      await page.setViewportSize({ width, height: 800 });
      const errors: string[] = [];
      page.on('console', (m) => m.type() === 'error' && errors.push(`${page.url()}: ${m.text()}`));
      page.on('pageerror', (e) => errors.push(`${page.url()}: ${e.message}`));
      for (const path of PAGES) {
        const res = await page.goto(path);
        expect(res?.status(), path).toBe(200);
        await expect(page.locator('main')).toBeVisible();
        const { excess, culprit } = await overflow(page);
        expect(excess, `${path} desborda ${excess} px por ${culprit}`).toBe(0);
      }
      expect(errors).toEqual([]);
    });

test('los archivos que genera la web responden', async ({ request }) => {
  for (const path of FILES) expect((await request.get(path)).status(), path).toBe(200);
});

test('la portada enlaza con los ocho proyectos y cada ficha, con su original', async ({ page }) => {
  await page.goto('/');
  const cards = page.getByRole('main').getByRole('listitem').getByRole('link');
  await expect(cards).toHaveCount(IDS.length);
  expect(await cards.evaluateAll((els) => els.map((el) => el.getAttribute('href')))).toEqual(IDS.map((id) => `/${id}/`));
  await cards.first().click();
  await expect(page).toHaveURL(/\/erasmusplus\/$/);
  await expect(page.getByRole('link', { name: 'Abrir la de 2017' })).toHaveAttribute('href', 'https://dgonmej.github.io/ErasmusPlus/');
});

test('la ficha de un proyecto rehecho enseña las dos versiones', async ({ page }) => {
  await page.goto('/blockbreaker/');
  const compare = page.getByRole('region', { name: 'Antes y ahora' });
  await expect(compare.getByRole('img', { name: /BlockBreaker en 20(18|26)/ })).toHaveCount(2);
  await expect(compare.getByRole('link', { name: 'Jugar a la de 2018' })).toHaveAttribute('href', 'https://dgonmej.github.io/BlockBreaker/');
  await compare.getByRole('link', { name: 'Jugar a la de 2026' }).click();
  await expect(page).toHaveURL(/\/blockbreaker\/jugar\/$/);
});

test('cada página enlaza con su versión en el otro idioma', async ({ page, request }) => {
  const alternates = () => page.locator('link[rel="alternate"][hreflang]').evaluateAll((els) => els.map((el) => [el.getAttribute('hreflang'), new URL((el as HTMLLinkElement).href).pathname]));
  for (const path of ['/', '/blockbreaker/']) {
    const expected = [['es', path], ['en', `/en${path}`], ['x-default', path]];
    await page.goto(path);
    await expect(page.locator('html')).toHaveAttribute('lang', 'es');
    expect(await alternates()).toEqual(expected);
    await page.getByRole('link', { name: 'English' }).click();
    await expect(page).toHaveURL(new RegExp(`/en${path}$`));
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    expect(await alternates()).toEqual(expected);
    // En inglés se navega sin salir del inglés
    const internal = await page.locator('a[href^="/"]').evaluateAll((els) => els.map((el) => [el.getAttribute('hreflang'), el.getAttribute('href')!] as const));
    expect(internal.filter(([lang, href]) => lang !== 'es' && !href.startsWith('/en/'))).toEqual([]);
  }
  expect(await (await request.get('/sitemap.xml')).text()).toContain('<loc>https://games.dgonmej.com/en/blockbreaker/</loc>');
});

test('la comprobación de desbordes detecta uno puesto a propósito', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 });
  await page.goto(PAGES[0]);
  await page.evaluate(() => {
    const wide = document.createElement('div');
    wide.id = 'too-wide';
    wide.style.width = '600px';
    wide.style.height = '1px';
    document.querySelector('main')!.append(wide);
  });
  const { excess, culprit } = await overflow(page);
  expect(excess).toBeGreaterThan(0);
  expect(culprit).toContain('too-wide');
});

test('en las fichas, todo arranca en el borde izquierdo de la web', async ({ page }) => {
  for (const width of [375, 768, 1280]) {
    await page.setViewportSize({ width, height: 900 });
    for (const path of ['/erasmusplus/', '/en/erasmusplus/']) {
      await page.goto(path);
      const edges = await page.locator('.back, .intro, .compare h2, .versions, .was, .plan').evaluateAll((els) => els.map((el) => Math.round(el.getBoundingClientRect().left)));
      const left = await page.locator('main').evaluate((el) => Math.round(el.getBoundingClientRect().left));
      expect(edges, `${path} a ${width} px`).toEqual(Array(6).fill(left));
    }
  }
});
