/*
 * Imagen al compartir el enlace (Open Graph, 1200 × 630), generada al compilar con la plantilla de la familia
 * dgonmej (og-card.mjs, copia de brand-generator): firma, titular, dominio y, a la derecha, el tablero de la portada.
 * La firma es el SVG del manual de marca (brand/svg/firma/games-oscuro.svg).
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

// Colores de games en el manual (Coral)
const CORAL = { from: '#fda4a4', to: '#f43f5e', b1: '#f43f5e', b2: '#ef4444' };

/** El tablero puesto de pie: 4 × 8 casillas en la zona de 420 × 486 de la derecha */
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
