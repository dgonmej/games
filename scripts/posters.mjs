/*
 * The posters of the ten films in src/lib/films.ts: node scripts/posters.mjs
 * Our own drawings, with no logos, actors or official artwork: each one hints at the plot with an object or a place. They
 * carry no text, so the same file works in both languages (the title is always next to it). Run by hand, when one changes.
 */
import sharp from 'sharp';

const OUT = new URL('../src/assets/films/', import.meta.url);
const W = 640;
const H = 960;

/** The same numbers on every run, so that running it again does not change the files */
function random(seed) {
  let s = seed;
  return (from, to) => {
    s = (s * 16807) % 2147483647;
    return from + (s / 2147483647) * (to - from);
  };
}
const many = (n, draw) => Array.from({ length: n }, (_, i) => draw(i)).join('');
const gradient = (id, stops, angle = 90) =>
  `<linearGradient id="${id}" gradientTransform="rotate(${angle} .5 .5)">${stops.map((c, i) => `<stop offset="${i / (stops.length - 1)}" stop-color="${c}"/>`).join('')}</linearGradient>`;
const glow = (id, color) => `<radialGradient id="${id}"><stop offset="0" stop-color="${color}"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></radialGradient>`;
const sky = (...stops) => `<defs>${gradient('sky', stops)}</defs><rect width="${W}" height="${H}" fill="url(#sky)"/>`;
const stars = (seed, n, bottom, color = '#fff') => {
  const r = random(seed);
  return many(n, () => `<circle cx="${r(0, W)}" cy="${r(0, bottom)}" r="${r(0.8, 2.8)}" fill="${color}" opacity="${r(0.35, 0.95)}"/>`);
};
const wave = (y, height, length, shift, color) => {
  let d = `M${-length + shift} ${y}`;
  for (let x = -length + shift; x < W + length; x += length) d += `q${length / 4} ${-height} ${length / 2} 0t${length / 2} 0`;
  return `<path d="${d}V${H}H${-length}Z" fill="${color}"/>`;
};

const posters = {
  // A guitar among marigold petals
  coco() {
    const r = random(11);
    const petal = () => `<ellipse cx="${r(0, W)}" cy="${r(0, H)}" rx="${r(7, 15)}" ry="${r(4, 8)}" fill="${['#ff9f1c', '#ffbf47', '#f26a1b'][Math.floor(r(0, 3))]}" transform="rotate(${r(0, 180)} ${W / 2} ${H / 2})"/>`;
    const flower = (x, y, s) =>
      `<g transform="translate(${x} ${y}) scale(${s})">${[
        [46, '#e8590c', 14],
        [33, '#ff922b', 11],
        [19, '#ffc078', 8],
      ]
        .map(([d, c, n]) => many(n, (i) => `<circle cx="${d * Math.cos((i * 2 * Math.PI) / n)}" cy="${d * Math.sin((i * 2 * Math.PI) / n)}" r="13" fill="${c}"/>`))
        .join('')}<circle r="12" fill="#e8590c"/></g>`;
    return `${sky('#2b1055', '#6a1b6e', '#c2415b')}<defs>${glow('halo', '#ffb347')}</defs><circle cx="320" cy="560" r="400" fill="url(#halo)" opacity=".7"/>${many(70, petal)}
      <g transform="rotate(14 320 520)">
        <rect x="300" y="150" width="40" height="370" rx="6" fill="#5a2a1a"/>${many(9, (i) => `<rect x="300" y="${205 + i * 32}" width="40" height="4" fill="#e9c46a"/>`)}
        <path d="M288 80h64l-8 82h-48z" fill="#3b1a10"/>${many(3, (i) => `<circle cx="282" cy="${98 + i * 24}" r="8" fill="#f1e3c6"/><circle cx="358" cy="${98 + i * 24}" r="8" fill="#f1e3c6"/>`)}
        <path d="M320 450c-70 0-112 40-108 96 2 34 22 48 18 76-5 32-48 50-48 116 0 74 60 112 138 112s138-38 138-112c0-66-43-84-48-116-4-28 16-42 18-76 4-56-38-96-108-96z" fill="#d9772b" stroke="#fff1d0" stroke-width="10"/>
        <circle cx="320" cy="610" r="50" fill="#3b1a10" stroke="#fff1d0" stroke-width="8"/><rect x="262" y="752" width="116" height="18" rx="6" fill="#3b1a10"/>
        ${many(6, (i) => `<path d="M${306 + i * 5.6} 100V760" stroke="#fff8e7" stroke-width="1.8"/>`)}
      </g>${[[70, 890, 1.5], [200, 935, 1.2], [330, 910, 1.4], [470, 940, 1.2], [590, 885, 1.6], [600, 70, 1], [40, 60, 1.1]].map((f) => flower(...f)).join('')}`;
  },

  // A stolen orb, adrift among planets
  guardians() {
    return `${sky('#0b0722', '#2a1161', '#7b1e7a')}${stars(5, 170, H)}<defs>${glow('neb', '#ff4fa3')}${glow('neb2', '#27c4ff')}${gradient('p1', ['#ffb36b', '#d1495b'], 40)}${gradient('p2', ['#5ce1e6', '#1d4e89'], 50)}${gradient('orb', ['#f8f9fa', '#8d99ae', '#2b2d42'], 60)}</defs>
      <circle cx="120" cy="330" r="340" fill="url(#neb)" opacity=".45"/><circle cx="560" cy="700" r="360" fill="url(#neb2)" opacity=".4"/>
      <circle cx="520" cy="190" r="92" fill="url(#p1)"/><ellipse cx="520" cy="190" rx="160" ry="30" fill="none" stroke="#ffd6a5" stroke-width="11" transform="rotate(-18 520 190)"/><path d="M430.600 168.300a92 92 0 0 1 178.800 0z" fill="url(#p1)" transform="rotate(-18 520 190)"/>
      <circle cx="60" cy="860" r="210" fill="url(#p2)"/><circle cx="110" cy="160" r="26" fill="#cdb4db"/>
      <circle cx="330" cy="500" r="190" fill="#b26bff" opacity=".16"/><circle cx="330" cy="500" r="150" fill="#d9a6ff" opacity=".22"/>
      <circle cx="330" cy="500" r="108" fill="url(#orb)"/><path d="M226 474c60 34 148 34 208 0M226 526c60-34 148-34 208 0" fill="none" stroke="#1b1d30" stroke-width="7"/><circle cx="330" cy="500" r="25" fill="#c77dff"/><circle cx="330" cy="500" r="12" fill="#fff"/>
      <path d="M640 640L395 540" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".6"/><path d="M600 690L400 572" stroke="#ff9ff3" stroke-width="3" stroke-linecap="round" opacity=".6"/>`;
  },

  // A lonely island with a staircase, over a plain of red salt
  'last-jedi'() {
    return `${sky('#1c0b12', '#7a1420', '#f0603f', '#ffd9b0')}${stars(9, 60, 300)}<circle cx="320" cy="455" r="130" fill="#ffe8cf"/>
      <path d="M80 660l90-150 50 40 90-210 60 90 40-40 80 150 40-20 70 140z" fill="#2a0d14"/><path d="M310 340l60 90-30 70 40 60-60 100H180l90-150z" fill="#43151d"/>
      ${many(13, (i) => `<rect x="${352 - i * 5 + (i % 2) * 5}" y="${452 + i * 16}" width="${24 + i * 2}" height="6" rx="2" fill="#ffd9b0" opacity=".85"/>`)}
      <rect y="655" width="640" height="305" fill="#f6ece6"/>
      ${many(9, (i) => `<path d="M320 655L${-260 + i * 145} 960h${26 + Math.abs(i - 4) * 9}z" fill="#c1121f" opacity="${0.92 - Math.abs(i - 4) * 0.09}"/>`)}
      <path d="M0 655h640v10H0z" fill="#7a1420"/><g fill="#fff" opacity=".85"><path d="M120 250q16-14 28 0 12-14 28 0-16-5-28 8-12-13-28-8z"/><path d="M470 190q13-11 22 0 10-11 22 0-13-4-22 6-9-10-22-6z"/></g>`;
  },

  // Lightning on a broken bridge of colors
  ragnarok() {
    const bands = ['#ff595e', '#ff924c', '#ffca3a', '#8ac926', '#1982c4', '#6a4c93'];
    return `${sky('#08150f', '#0f5132', '#9bc53d')}<defs>${glow('flash', '#eaffd0')}</defs><circle cx="400" cy="330" r="380" fill="url(#flash)" opacity=".75"/>
      <g fill="#0b2b1d">${many(7, (i) => `<ellipse cx="${i * 110}" cy="${50 + (i % 3) * 26}" rx="130" ry="66"/>`)}</g><g fill="#123f2a">${many(6, (i) => `<ellipse cx="${40 + i * 125}" cy="${14 + (i % 2) * 22}" rx="120" ry="56"/>`)}</g>
      <path d="M420 100L300 370h76l-62 220 190-300h-84l70-190z" fill="#fdffe0" stroke="#d8f57a" stroke-width="8" stroke-linejoin="round"/>
      <path d="M0 720l80-130 50 60 70-160 70 150 40-60 60 140zM420 720l60-90 40 40 70-130 50 80v100z" fill="#07281a"/>
      ${bands.map((c, i) => `<path d="M0 ${690 + i * 22}L250 ${640 + i * 22}l${i % 2 ? 26 : 8} 10-16 12L0 ${712 + i * 22}z" fill="${c}"/><path d="M640 ${690 + i * 22}L400 ${642 + i * 22}l${i % 2 ? -30 : -8} 11 18 11L640 ${712 + i * 22}z" fill="${c}"/>`).join('')}
      <g fill="#ffca3a">${[[290, 735, 20], [335, 790, -15], [362, 715, 40], [312, 850, 60]].map(([x, y, a], i) => `<path d="M${x} ${y}l20-8 8 16-22 10z" fill="${bands[i]}" transform="rotate(${a} ${x} ${y})"/>`).join('')}</g>
      <path d="M0 960V850l110-26 90 60 60 76zM640 960V842l-120-20-80 70-50 68z" fill="#04160e"/>`;
  },

  // Homework on a rooftop, and a bird of prey over the city
  homecoming() {
    const r = random(23);
    const tower = (x, w, top, color, lit) => `<rect x="${x}" y="${top}" width="${w}" height="${H - top}" fill="${color}"/>${many(Math.floor((760 - top) / 34), (row) => many(Math.floor((w - 14) / 22), (col) => (r(0, 1) < lit ? `<rect x="${x + 11 + col * 22}" y="${top + 18 + row * 34}" width="10" height="16" fill="#ffd166"/>` : '')))}`;
    return `${sky('#10214f', '#3a5ba9', '#f28482', '#ffd6a5')}<circle cx="430" cy="300" r="118" fill="#fff3d6"/>
      ${[[0, 90, 420], [95, 70, 340], [180, 100, 470], [300, 60, 380], [375, 110, 500], [500, 60, 360], [570, 80, 450]].map(([x, w, t]) => tower(x, w, t, '#33477f', 0.22)).join('')}
      ${[[-10, 80, 570], [80, 110, 520], [210, 80, 610], [330, 90, 590], [440, 80, 540], [540, 110, 600]].map(([x, w, t]) => tower(x, w, t, '#182650', 0.45)).join('')}
      <path d="M0 0c-30-6-60-30-84-66-22 2-44-4-62-18 6 34 34 66 74 86-10 8-22 12-36 14 30 16 66 14 96 2l18 26 16-20c34 0 64-18 84-48 18-10 30-26 36-46-20 14-42 20-64 18-26 18-50 38-78 52z" fill="#1a1433" transform="translate(170 215) rotate(-12)"/>
      <rect y="775" width="640" height="185" fill="#0c1430"/><rect y="775" width="640" height="16" fill="#26376f"/>
      <g transform="translate(205 610)"><path d="M75 26V6a40 30 0 0 1 80 0v20" fill="none" stroke="#8f1d2c" stroke-width="14"/><rect x="20" y="14" width="190" height="205" rx="58" fill="#d62839"/><path d="M20 92h190" stroke="#8f1d2c" stroke-width="6"/><rect x="48" y="118" width="134" height="78" rx="16" fill="#ba2233"/><path d="M62 138h106" stroke="#ffd166" stroke-width="6" stroke-linecap="round"/></g>
      <g transform="translate(425 757)"><rect y="42" width="140" height="28" rx="4" fill="#2a9d8f"/><rect x="8" y="14" width="126" height="28" rx="4" fill="#ffd166"/><rect x="-4" y="-14" width="132" height="28" rx="4" fill="#4d7cff"/><path d="M12 0h70" stroke="#fff" stroke-width="5"/></g>`;
  },

  // Three fathers in sunglasses, keeping an eye on three hearts
  'es-por-tu-bien'() {
    const face = (x, y, skin, hair, extra) =>
      `<g transform="translate(${x} ${y})"><path d="M-92 300c0-90 40-134 92-134s92 44 92 134z" fill="${hair}"/><rect x="-24" y="120" width="48" height="62" fill="${skin}"/><rect x="-68" y="-40" width="136" height="190" rx="66" fill="${skin}"/>${extra}<g fill="#15151c"><rect x="-62" y="26" width="54" height="38" rx="14"/><rect x="8" y="26" width="54" height="38" rx="14"/><rect x="-14" y="32" width="28" height="8"/></g><path d="M-52 34l18 0-14 20z" fill="#fff" opacity=".3"/><path d="M-22 112q22-12 44 0" fill="none" stroke="#5b2b1f" stroke-width="7" stroke-linecap="round"/></g>`;
    const heart = (x, y, s, a) => `<path d="M0 30C-60-10-34-52 0-22 34-52 60-10 0 30z" fill="#ff4d6d" transform="translate(${x} ${y}) rotate(${a}) scale(${s})"/>`;
    return `${sky('#ffd23f', '#ff9f1c')}<g fill="#fff" opacity=".22">${many(12, (i) => `<path d="M320 420L${320 + 900 * Math.cos((i * Math.PI) / 6)} ${420 + 900 * Math.sin((i * Math.PI) / 6)}L${320 + 900 * Math.cos((i * Math.PI) / 6 + 0.26)} ${420 + 900 * Math.sin((i * Math.PI) / 6 + 0.26)}z"/>`)}</g>
      ${heart(150, 170, 1.5, -14)}${heart(320, 120, 1.9, 0)}${heart(490, 170, 1.5, 14)}
      ${face(125, 560, '#e0a27a', '#274060', '<path d="M-70 20c-6-74 30-92 70-92s78 18 70 92c-14-40-34-52-70-52s-56 12-70 52z" fill="#8d99ae"/>')}
      ${face(515, 560, '#c98a62', '#3a5a40', '<path d="M-44 96c10-16 78-16 88 0 8 40-14 60-44 60s-52-20-44-60z" fill="#3b2418"/>')}
      ${face(320, 610, '#f0bd94', '#9b2226', '<path d="M-96-16h192l-26-22c-4-44-26-62-70-62s-66 18-70 62z" fill="#15151c"/><rect x="-71" y="-46" width="142" height="14" fill="#ffd23f"/><path d="M-40 96q20-18 40-4 20-14 40 4-20 12-40 4-20 8-40-4z" fill="#5b2b1f"/>')}`;
  },

  // The longest Christmas: a perfect tree, crowned by a phone
  'why-him'() {
    const r = random(31);
    const tier = (y, w, h, c) => `<path d="M320 ${y}L${320 + w} ${y + h}q${-w / 2} 34 ${-w} 26q${-w / 2} 8 ${-w}-26z" fill="${c}"/>`;
    const balls = [[320, 420, '#ffd166'], [270, 480, '#ef476f'], [372, 500, '#4cc9f0'], [240, 590, '#ffd166'], [320, 570, '#ef476f'], [410, 600, '#ffd166'], [200, 720, '#4cc9f0'], [285, 690, '#ffd166'], [365, 710, '#ef476f'], [450, 722, '#4cc9f0']];
    return `${sky('#7d1128', '#c8553d')}<g fill="#fff">${many(70, () => `<circle cx="${r(0, W)}" cy="${r(0, 820)}" r="${r(2, 6)}" opacity="${r(0.3, 0.85)}"/>`)}</g><defs>${glow('warm', '#ffe5b4')}</defs><circle cx="320" cy="270" r="250" fill="url(#warm)" opacity=".75"/>
      <rect y="830" width="640" height="130" fill="#4a0d18"/><rect x="288" y="760" width="64" height="100" fill="#5b3a29"/>${tier(580, 205, 190, '#0b5d46')}${tier(450, 165, 185, '#127a5b')}${tier(330, 122, 170, '#1b9a72')}
      ${balls.map(([x, y, c]) => `<circle cx="${x}" cy="${y}" r="17" fill="${c}"/><circle cx="${x - 5}" cy="${y - 6}" r="4.500" fill="#fff" opacity=".7"/>`).join('')}
      <g transform="rotate(8 320 255)"><rect x="272" y="160" width="96" height="180" rx="18" fill="#15151c"/><rect x="281" y="172" width="78" height="156" rx="9" fill="#e8f7ff"/><path d="M320 268c-44-30-25-60 0-38 25-22 44 8 0 38z" fill="#ef476f"/><rect x="298" y="290" width="44" height="9" rx="4.500" fill="#4cc9f0"/></g>
      ${[[70, 800, 120, 90, '#ffd166', '#c8553d'], [205, 838, 84, 62, '#4cc9f0', '#fff'], [440, 796, 130, 98, '#f1faee', '#ef476f']].map(([x, y, w, h, c, b]) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6" fill="${c}"/><path d="M${x + w / 2 - 8} ${y}h16v${h}h-16z" fill="${b}"/><path d="M${x + w / 2} ${y}c-40-34-50 0 0 0 50 0 40-34 0 0z" fill="none" stroke="${b}" stroke-width="8"/>`).join('')}`;
  },

  // Five coins half buried in a quarry
  'power-rangers'() {
    const coin = (x, y, s, c, dark) => `<g transform="translate(${x} ${y}) scale(${s})"><circle r="78" fill="${c}" opacity=".25"/><circle r="60" fill="${dark}"/><circle r="52" fill="${c}"/><circle r="38" fill="none" stroke="${dark}" stroke-width="5"/><path d="M0-24L20 0 0 24-20 0z" fill="#fff" opacity=".85"/></g>`;
    const list = [[320, 380, 1.45, '#ff3b30', '#8f1610'], [165, 500, 1.1, '#2f7bff', '#123a8c'], [475, 500, 1.1, '#ffcc00', '#9a7400'], [235, 655, 1, '#ff6fb5', '#a32a68'], [410, 655, 1, '#3a3f4b', '#0c0e13']];
    return `${sky('#071a2b', '#12506b', '#f4a259')}${stars(41, 90, 380)}
      ${list.map(([x, y, , c]) => `<path d="M${x - 26} ${y}L${x + (x - 320) * 0.9 - 60}-20h120L${x + 26} ${y}z" fill="${c === '#3a3f4b' ? '#c9d1e0' : c}" opacity=".26"/>`).join('')}
      <path d="M0 620l70-60 50 20 60-90 80 110 60-40 70 60 80-130 70 90 50-30 50 50v360H0z" fill="#3d2c2e"/><path d="M0 760l110-60 90 40 110-50 130 60 90-50 110 50v210H0z" fill="#241a1e"/>
      ${list.map((c) => coin(...c)).join('')}<path d="M0 850l90-40 80 30 90-44 110 40 90-36 80 40 100-30v150H0z" fill="#120d11"/>`;
  },

  // A canoe with its sail up, on the way past the reef
  moana() {
    return `${sky('#0077b6', '#48cae4', '#ffe8a3', '#ffb385')}<circle cx="430" cy="500" r="105" fill="#fff6d5"/><g fill="#fff" opacity=".8"><path d="M60 190q30-46 78-24 30-40 74-6 48-8 50 30z"/><path d="M430 130q22-34 58-18 22-28 56-4 36-6 38 22z"/></g>
      <path d="M0 600q50-90 110-96 40-46 90 14 50 24 70 82z" fill="#1b6b52"/><path d="M60 600q60-60 130-62 40 24 60 62z" fill="#2a9d6f"/>
      ${wave(600, 14, 160, 0, '#0096c7')}${wave(660, 20, 220, 60, '#0083b3')}
      <g transform="rotate(-5 330 700)"><path d="M352 300V724" stroke="#6b3e1f" stroke-width="12" stroke-linecap="round"/><path d="M344 712C190 660 170 440 236 316c20 60 70 90 108 96z" fill="#fff1d6"/><path d="M344 712C190 660 170 440 236 316" fill="none" stroke="#8a5a2b" stroke-width="9" stroke-linecap="round"/>
        <path d="M212 470q70 40 132 40M212 530q70 44 132 46M232 600q60 34 112 40" fill="none" stroke="#e76f51" stroke-width="9"/>
        <path d="M170 712h330q-22 62-84 62H252q-60 0-82-62z" fill="#7f4a24"/><path d="M170 712h330l-6 16H178z" fill="#a9683a"/><path d="M230 800h260q-10 24-40 24H262q-24 0-32-24z" fill="#5c3317"/><path d="M280 768v36M430 768v36" stroke="#5c3317" stroke-width="9"/></g>
      ${wave(800, 24, 240, 20, '#0077b6')}${wave(866, 26, 200, 110, '#023e8a')}<path d="M40 850q40-16 80 0M430 905q50-18 100 0M210 930q34-12 68 0" fill="none" stroke="#caf0f8" stroke-width="6" stroke-linecap="round" opacity=".8"/>`;
  },

  // A small plane trailing smoke towards a hidden island
  'wonder-woman'() {
    return `${sky('#12355b', '#3f88c5', '#f7b267', '#f4845f')}<circle cx="170" cy="330" r="96" fill="#fff1c9"/><g fill="#fff" opacity=".35"><ellipse cx="520" cy="420" rx="190" ry="26"/><ellipse cx="110" cy="480" rx="170" ry="20"/><ellipse cx="420" cy="130" rx="150" ry="18"/></g>
      <path d="M600 60C540 90 500 130 440 190l-22-16C480 110 540 60 620 20z" fill="#2b2d42" opacity=".55"/>
      <g transform="translate(360 235) rotate(142)"><path d="M-110-8C-60-26 60-26 100-6v16C60 26-60 22-110 6z" fill="#6b705c"/><path d="M-112-8l-16-44h26l26 38z" fill="#a44a3f"/><rect x="-6" y="-70" width="58" height="13" rx="6" fill="#a44a3f"/><rect x="-10" y="22" width="66" height="13" rx="6" fill="#a44a3f"/><path d="M4-58V24M42-58V24" stroke="#3a3a32" stroke-width="5"/><circle cx="102" cy="2" r="11" fill="#2b2d42"/><ellipse cx="114" cy="2" rx="5" ry="50" fill="#fff" opacity=".6"/></g>
      ${wave(690, 10, 180, 0, '#1b6ca8')}
      <path d="M150 720l40-150 60-30 30-90 70 20 50-60 70 80 30 90 60 30 40 110v80H150z" fill="#e9d8a6"/><path d="M280 450l70 20 50-60 70 80-60-10-40 40-50-40z" fill="#52796f"/><path d="M190 570l60-30 40 20 60-10 70 24 80-14 60 40 30 10 10 60-90-30-90 20-100-24-110 26z" fill="#74a57f"/>
      <g fill="#fff8ea">${[350, 376, 402, 428].map((x) => `<rect x="${x}" y="505" width="10" height="46"/>`).join('')}<path d="M338 505l56-30 56 30zM340 551h110v10H340z"/></g><path d="M470 600q-14 60 4 130h22q-14-70-4-130z" fill="#fff" opacity=".9"/>
      ${wave(760, 16, 210, 40, '#155a8a')}${wave(840, 20, 250, 130, '#0f3d66')}<path d="M190 782q40-12 80 0M400 800q44-14 88 0M60 890q50-14 100 0" fill="none" stroke="#d7efff" stroke-width="5" stroke-linecap="round" opacity=".8"/>`;
  },
};

for (const [id, draw] of Object.entries(posters)) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${draw()}</svg>`;
  const { size } = await sharp(Buffer.from(svg)).jpeg({ quality: 88, mozjpeg: true }).toFile(new URL(`${id}.jpg`, OUT).pathname);
  console.log(id, `${Math.round(size / 1024)} KB`);
}
