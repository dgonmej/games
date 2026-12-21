/*
 * Plantilla común de las imágenes al compartir (Open Graph, 1200 × 630) de la familia dgonmej, la del manual de
 * marca (brand/figma, «Imágenes al compartir: actual y propuesta»): fondo tinta con los brillos de cada web, firma
 * arriba, titular grande a la izquierda, subtítulo, dominio abajo y un elemento propio a la derecha.
 *
 * El original está en brand-generator/og-card.mjs; portfolio, links y games llevan una copia en src/lib/og-card.mjs porque
 * generan su imagen al compilar. Si cambias algo, cópialo a todos.
 *
 * Todo el texto va en trazados (fontkit), así que no depende de las fuentes de la máquina. `font(peso)` debe
 * devolver Sora en ese peso (400, 600, 700 u 800) abierta con fontkit.
 */
export const W = 1200, H = 630;
export const INK = '#0b1416';
const WHITE = '#ffffff';
const r2 = (n) => Math.round(n * 100) / 100;

export const svgUri = (svg) => `data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}`;
/** Ancho y alto de un SVG (atributos width/height o viewBox) */
export function svgSize(svg) {
  const w = svg.match(/<svg[^>]*\swidth="([\d.]+)/), h = svg.match(/<svg[^>]*\sheight="([\d.]+)/);
  if (w && h) return { w: Number(w[1]), h: Number(h[1]) };
  const vb = svg.match(/viewBox="[\d.\s-]*?([\d.]+)\s+([\d.]+)"/);
  return { w: Number(vb[1]), h: Number(vb[2]) };
}

export function createCard(font) {
  // ---------- Texto
  const width = (f, t, size, ls = 0) => {
    const p = f.layout(t).positions;
    return p.reduce((w, q, i) => w + q.xAdvance + (i < p.length - 1 ? ls * f.unitsPerEm : 0), 0) * (size / f.unitsPerEm);
  };
  /** Línea de texto con la línea base en y; ancla start | middle */
  const line = (f, t, size, x, y, fill, { ls = 0, anchor = 'start', opacity } = {}) => {
    const run = f.layout(t), s = size / f.unitsPerEm;
    let x0 = anchor === 'middle' ? x - width(f, t, size, ls) / 2 : x;
    let out = `<g fill="${fill}"${opacity != null ? ` fill-opacity="${opacity}"` : ''}>`;
    run.glyphs.forEach((g, i) => { out += `<path transform="translate(${r2(x0)} ${r2(y)}) scale(${r2(s * 1e4) / 1e4} ${-r2(s * 1e4) / 1e4})" d="${g.path.toSVG()}"/>`; x0 += (run.positions[i].xAdvance + ls * f.unitsPerEm) * s; });
    return out + '</g>';
  };
  /** Parte el texto en líneas que caben en `max` px; «\n» fuerza un salto (para no dejar una palabra sola) */
  const wrap = (f, t, size, max, ls = 0) => {
    const lines = [];
    for (const para of t.split('\n')) {
      let cur = '';
      for (const word of para.split(' ')) {
        const next = cur ? `${cur} ${word}` : word;
        if (cur && width(f, next, size, ls) > max) { lines.push(cur); cur = word; } else cur = next;
      }
      if (cur) lines.push(cur);
    }
    return lines;
  };
  /** Línea base de una línea de altura lh que empieza en top (el reparto de Figma: media interlínea arriba y abajo) */
  const baseline = (f, size, lh, top) => {
    const s = size / f.unitsPerEm;
    return top + (lh - (f.ascent - f.descent) * s) / 2 + f.ascent * s;
  };
  /** Bloque de texto de varias líneas desde top; devuelve { svg, height } */
  const block = (f, t, size, max, lhPct, x, top, fill, opts = {}) => {
    const lh = size * lhPct, lines = wrap(f, t, size, max, opts.ls);
    return { svg: lines.map((l, i) => line(f, l, size, x, baseline(f, size, lh, top + i * lh), fill, opts)).join(''), height: lines.length * lh, lines: lines.length };
  };

  // ---------- Piezas
  const grad = (id, c) => `<linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${c.from}"/><stop offset="1" stop-color="${c.to}"/></linearGradient>`;
  /** Brillo radial elíptico como los del manual: centro (cx, cy) y radios (rx, ry) en fracciones del marco */
  const glow = (id, cx, cy, rx, ry, color, alpha, until = 0.7) => `<radialGradient id="${id}" cx="0" cy="0" r="1" gradientTransform="translate(${cx} ${cy}) scale(${rx} ${ry})"><stop offset="0" stop-color="${color}" stop-opacity="${alpha}"/><stop offset="${until}" stop-color="${color}" stop-opacity="0"/></radialGradient>`;
  const shadow = (id, dy, blur, color, alpha) => `<filter id="${id}" x="-40%" y="-40%" width="180%" height="200%"><feDropShadow dx="0" dy="${dy}" stdDeviation="${blur / 2}" flood-color="${color}" flood-opacity="${alpha}"/></filter>`;
  /** Pastilla con texto en Sora ExtraBold; devuelve { svg, w, h } */
  const pill = (t, size, [pt, pr, pb, pl], x, y, fill, color) => {
    const f = font(800), lh = size * 1.25, w = width(f, t, size) + pl + pr, h = lh + pt + pb;
    return { w, h, svg: `<rect x="${r2(x)}" y="${r2(y)}" width="${r2(w)}" height="${r2(h)}" rx="${r2(h / 2)}" fill="${fill}"/>${line(f, t, size, x + pl, baseline(f, size, lh, y + pt), color)}` };
  };
  const glass = (x, y, w, h, rad) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rad}" fill="${WHITE}" fill-opacity="0.07" filter="url(#glass)"/><rect x="${x + 0.5}" y="${y + 0.5}" width="${w - 1}" height="${h - 1}" rx="${rad - 0.5}" fill="none" stroke="${WHITE}" stroke-opacity="0.14"/>`;

  // ---------- Elementos propios (en la zona de 420 × 486 de la derecha)
  /** El avatar sobre el degradado de la web (tarjeta 4:5 del manual, a 1,45) */
  const avatar = (avatarSvg, c) => {
    const s = 1.45, cw = 240 * s, ch = 300 * s, x = (420 - cw) / 2 + 20, y = (486 - ch) / 2;
    const { w, h } = svgSize(avatarSvg), aw = 221, ah = (221 * h) / w;
    return `<defs><linearGradient id="av-g" x1="0.05" y1="0.13" x2="0.39" y2="1.07"><stop offset="0" stop-color="${c.from}"/><stop offset="1" stop-color="${c.to}"/></linearGradient>
${glow('av-b', 0.5, 1, 0.7, 0.6, c.b1, 0.55, 0.75)}${shadow('av-s', 28, 56, '#000000', 0.45)}<clipPath id="av-c"><rect width="240" height="300" rx="20"/></clipPath></defs>
<rect x="${r2(x)}" y="${r2(y)}" width="${r2(cw)}" height="${r2(ch)}" rx="${r2(20 * s)}" fill="${INK}" filter="url(#av-s)"/>
<g transform="translate(${r2(x)} ${r2(y)}) scale(${s})" clip-path="url(#av-c)"><rect width="240" height="300" fill="url(#av-g)"/><rect width="240" height="300" fill="url(#av-b)"/>
<image href="${svgUri(avatarSvg)}" x="9.5" y="${r2(300 - ah)}" width="${aw}" height="${r2(ah)}"/></g>`;
  };
  /** Filas de enlaces en vidrio: [{ name, detail, icon }] con icon = contenido de un SVG de 24 × 24 ya coloreado */
  const links = (rows, c) => {
    const f7 = font(700), f4 = font(400);
    let out = `<defs>${grad('ln-g', c)}</defs>`;
    const n = rows.length, gap = 14, rh = 90, top = (486 - (n * rh + (n - 1) * gap)) / 2;
    rows.forEach((row, i) => {
      const y = top + i * (rh + gap);
      out += glass(20, y, 400, rh, 22);
      out += `<rect x="38" y="${y + 18}" width="54" height="54" rx="16" fill="url(#ln-g)"/><svg x="51" y="${y + 31}" width="28" height="28" viewBox="0 0 24 24">${row.icon}</svg>`;
      out += line(f7, row.name, 26, 110, baseline(f7, 26, 31.2, y + 14), WHITE, { ls: -0.02 });
      out += line(f4, row.detail, 19, 110, baseline(f4, 19, 28.5, y + 50), WHITE, { opacity: 0.62 });
    });
    return out;
  };
  /** Panel de vidrio con componentes de dgonmej-ui: monograma, interruptor, segmentado, botón y casilla */
  const components = (monoSvg, c) => {
    const f6 = font(600), f7 = font(700), f4 = font(400), px = 20, py = 39;
    const { w } = svgSize(monoSvg), monoW = (w / 256) * 72;
    const cells = [['Día', 5, 114], ['Semana', 114, 222], ['Mes', 222, 331]];
    let out = `<defs>${grad('cp-g', c)}${shadow('cp-k', 2, 6, '#000000', 0.25)}${shadow('cp-b', 10, 24, c.b2, 0.35)}</defs>${glass(px, py, 400, 408, 32)}<g transform="translate(${px} ${py})">`;
    out += `<image href="${svgUri(monoSvg)}" x="32" y="32" width="${r2(monoW)}" height="${r2(monoW)}"/>`;
    out += `<rect x="272" y="40" width="96" height="56" rx="28" fill="url(#cp-g)"/><circle cx="340" cy="68" r="23" fill="${WHITE}" filter="url(#cp-k)"/>`;
    out += `<rect x="32" y="144" width="336" height="60" rx="30" fill="${WHITE}" fill-opacity="0.1"/><rect x="146" y="149" width="108" height="50" rx="25" fill="${WHITE}" fill-opacity="0.92"/>`;
    for (const [t, a, b] of cells) out += line(f6, t, 19, 32 + (a + b) / 2, baseline(f6, 19, 28.5, 159.75), t === 'Semana' ? INK : WHITE, { anchor: 'middle', opacity: t === 'Semana' ? undefined : 0.7 });
    out += `<rect x="32" y="232" width="336" height="64" rx="32" fill="url(#cp-g)" filter="url(#cp-b)"/>${line(f7, 'Guardar cambios', 22, 200, baseline(f7, 22, 26.4, 250.8), INK, { anchor: 'middle', ls: -0.02 })}`;
    out += `<rect x="32" y="330" width="36" height="36" rx="10" fill="url(#cp-g)"/><path d="M41 348.5l6 6 12-12" fill="none" stroke="${INK}" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/>`;
    out += line(f4, 'Modo oscuro de serie', 20, 84, baseline(f4, 20, 30, 333), WHITE, { opacity: 0.8 });
    return out + '</g>';
  };
  /** Los monogramas de la familia en rejilla 3 + 3 (o 3 + 2) */
  const family = (monoSvgs) => {
    const L = 112, G = 28, y0 = (486 - (2 * L + G)) / 2, x1 = (420 - (3 * L + 2 * G)) / 2 + 20, x2 = monoSvgs.length > 5 ? x1 : (420 - (2 * L + G)) / 2 + 20;
    const pos = [[x1, y0], [x1 + L + G, y0], [x1 + 2 * (L + G), y0], [x2, y0 + L + G], [x2 + L + G, y0 + L + G], [x2 + 2 * (L + G), y0 + L + G]];
    let out = `<defs>${shadow('fm-s', 16, 32, '#000000', 0.4)}</defs>`;
    monoSvgs.forEach((svg, i) => {
      const s = svgSize(svg).w / 256 * L, [x, y] = pos[i];
      out += `<rect x="${x}" y="${y}" width="${L}" height="${L}" rx="${r2(L * 0.28)}" fill="${INK}" filter="url(#fm-s)"/><image href="${svgUri(svg)}" x="${x}" y="${y}" width="${r2(s)}" height="${r2(s)}"/>`;
    });
    return out;
  };

  /**
   * La imagen completa.
   * c: colores de la web { from, to, b1, b2 }; signature: SVG de la firma en oscuro; tag: pastilla junto a la firma (brand);
   * title, sub, domain: textos; visual: SVG del elemento propio (de avatar, links, components o family).
   * @param {{ c: { from: string, to: string, b1: string, b2: string }, signature: string, tag?: string, title: string, sub: string, domain: string, visual: string }} opts
   */
  const card = ({ c, signature, tag, title, sub, domain, visual }) => {
    const f8 = font(800), f4 = font(400);
    const fs = svgSize(signature), fw = fs.w * 1.4, fh = fs.h * 1.4;
    let tagSvg = '';
    if (tag) { const p0 = pill(tag, 22, [3, 14, 4, 14], 0, 0, 'none', INK); const p = pill(tag, 22, [3, 14, 4, 14], 72 + fw + 14, 64 + (fh - p0.h) / 2, 'url(#g)', INK); tagSvg = p.svg; }
    // Titular y subtítulo, centrados en vertical alrededor de y = 330
    const tLh = 72 * 1.04, sLh = 28 * 1.35;
    const tLines = wrap(f8, title, 72, 600, -0.03).length, sLines = wrap(f4, sub, 28, 560).length;
    const top = Math.round(330 - (tLines * tLh + 20 + sLines * sLh) / 2);
    const t = block(f8, title, 72, 600, 1.04, 72, top, WHITE, { ls: -0.03 });
    const s = block(f4, sub, 28, 560, 1.35, 72, top + t.height + 20, WHITE, { opacity: 0.72 });
    const d0 = pill(domain, 24, [9, 20, 10, 20], 0, 0, 'none', INK);
    const d = pill(domain, 24, [9, 20, 10, 20], 72, H - 64 - d0.h, 'url(#g)', INK);
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
<defs>${grad('g', c)}${glow('h1', 0, 0, 0.75, 0.95, c.b1, 0.5)}${glow('h2', 1, 1, 0.65, 0.85, c.b2, 0.42)}${shadow('glass', 24, 48, '#000000', 0.35)}</defs>
<rect width="${W}" height="${H}" fill="${INK}"/><rect width="${W}" height="${H}" fill="url(#h1)"/><rect width="${W}" height="${H}" fill="url(#h2)"/>
<image href="${svgUri(signature)}" x="72" y="64" width="${r2(fw)}" height="${r2(fh)}"/>${tagSvg}
${t.svg}${s.svg}${d.svg}
<g transform="translate(708 72)">${visual}</g>
</svg>`;
  };

  return { card, avatar, links, components, family, width, line, wrap, baseline, block };
}
