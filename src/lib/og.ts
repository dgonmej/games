/*
 * Image shown when the link is shared (Open Graph, 1200 × 630), generated at build time with the dgonmej family
 * template (og-card.mjs, a copy from brand-generator): signature, headline, domain and, on the right, the home page board.
 * The signature is the brand manual's SVG (brand/svg/firma/games-oscuro.svg).
 */
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { createRequire } from 'node:module';
import sharp from 'sharp';
import { COLS, ROWS, STEP, boardPiece, pieceColor } from './board.ts';
import { createCard } from './og-card.mjs';
import { site, ui, type Lang } from './i18n.ts';
import { projects } from './projects.ts';

const require = createRequire(import.meta.url);
const fontkit = require('fontkit');
const fonts: Record<number, unknown> = {};
const sora = (weight: number) => (fonts[weight] ??= fontkit.openSync(require.resolve(`@fontsource/sora/files/sora-latin-${weight}-normal.woff2`)));

export const OG_WIDTH = 1200;
export const OG_HEIGHT = 630;

// games colors in the manual (Coral)
const CORAL = { from: '#fda4a4', to: '#f43f5e', b1: '#f43f5e', b2: '#ef4444' };

/** The board stood upright: 4 × 8 cells in the 420 × 486 area on the right */
function board() {
  const scale = 486 / (COLS * STEP);
  const left = 420 - ROWS * STEP * scale;
  const pieces = projects.map((_, i) => `<path d="${boardPiece(i, true)}" fill="${pieceColor(i)}"/>`);
  return `<g transform="translate(${left} 0) scale(${scale})">${pieces.join('')}</g>`;
}

export async function ogPng(lang: Lang) {
  const svg = createCard(sora).card({
    c: CORAL,
    signature: readFileSync(resolve('src/assets/og/signature.svg'), 'utf8'),
    title: ui[lang].ogTitle,
    sub: ui[lang].ogSub,
    domain: new URL(site.url).host,
    visual: board(),
  });
  return sharp(Buffer.from(svg)).png().toBuffer();
}
