/*
 * Descarga los personajes de Marvel API (datos y fotos) y los deja en el repo: src/games/marvelapi/heroes.json y public/heroes/.
 * Se ejecuta a mano (`node scripts/heroes.mjs`): así ni la compilación ni la web dependen de que la fuente responda.
 * Fuente: https://github.com/akabab/superhero-api (código MIT), en una versión fija.
 */
import { mkdir, writeFile, access } from 'node:fs/promises';
import sharp from 'sharp';

const SOURCE = 'https://cdn.jsdelivr.net/gh/akabab/superhero-api@0.3.0/api';
const root = new URL('..', import.meta.url);

// En la fuente, el campo de la editorial a veces trae otro alias del personaje (Superman, Thor, Deadpool…) o quien publicó
// una adaptación (Los Increíbles salen como Dark Horse). Aquí va de dónde es cada uno, por su número.
const MARVEL = [24, 26, 30, 34, 40, 48, 130, 135, 157, 213, 247, 313, 356, 361, 379, 416, 442, 477, 517, 568, 577, 581, 590, 654, 659, 672, 687, 689, 690, 693, 697, 707, 726];
const DC = [63, 68, 71, 265, 266, 267, 334, 340, 454, 491, 505, 546, 549, 561, 562, 563, 613, 644];
const OTHERS = [
  ['Hellboy', [2, 322]],
  ['Heroes', [7, 178, 220, 239, 437, 440, 449, 469, 492, 647]],
  ['Prototype', [15]],
  ['Alien', [18]],
  [['Buffy, cazavampiros', 'Buffy the Vampire Slayer'], [23, 140]],
  ['Kick-Ass', [82, 327, 383, 548]],
  ['Alphas', [84, 147, 277, 493, 539]],
  [['La mujer biónica', 'The Bionic Woman'], [87]],
  ['Star Wars', [127, 207, 208, 297, 307, 354, 398, 418, 555, 639, 729]],
  [['La mosca', 'The Fly'], [139]],
  ['South Park', [154]],
  ['No Ordinary Family', [200, 364, 365, 636]],
  ['Darkman', [203]],
  [['Los Increíbles', 'The Incredibles'], [209, 236, 351, 476, 696]],
  ['Star Trek', [210, 353, 357, 380, 533, 627]],
  [['Tortugas Ninja', 'Teenage Mutant Ninja Turtles'], [228, 404, 450, 541]],
  [['Misión imposible', 'Mission: Impossible'], [245]],
  ['Godzilla', [287]],
  ['Dragon Ball', [289, 686]],
  ['Hancock', [308]],
  ['Harry Potter', [310]],
  ['Indiana Jones', [341]],
  ['James Bond', [352]],
  ['Jason Bourne', [355]],
  [['Juez Dredd', 'Judge Dredd'], [373]],
  [['Los juegos del hambre', 'The Hunger Games'], [381]],
  ['King Kong', [389]],
  ['Kool-Aid', [393]],
  ['Spawn', [426, 612]],
  ['Halo', [435]],
  ['Naruto', [485]],
  ['One-Punch Man', [502]],
  [['Superpoli de centro comercial', 'Paul Blart: Mall Cop'], [510]],
  ['Predator', [526]],
  ['Rambo', [540]],
  [['El Señor de los Anillos', 'The Lord of the Rings'], [574]],
  ['Savage Dragon', [575]],
  ['Terminator', [649, 650, 651, 652]],
  ['The Cape', [656]],
];
/** Chuck Norris: es una persona real */
const SKIP = [176];
/** Los que comparten nombre llevan detrás el suyo de verdad, menos estos */
const PLAIN = [70];
/** Los más conocidos, delante; el resto, por orden alfabético */
const FIRST = ['Spider-Man', 'Iron Man', 'Captain America', 'Thor', 'Hulk', 'Black Widow', 'Wolverine', 'Black Panther', 'Doctor Strange', 'Scarlet Witch', 'Deadpool', 'Daredevil', 'Storm', 'Thanos', 'Loki', 'Venom', 'Groot', 'Rocket Raccoon', 'Jean Grey', 'Magneto', 'Batman', 'Superman', 'Wonder Woman', 'Joker', 'Harley Quinn', 'Yoda', 'Darth Vader', 'Goku', 'Harry Potter', 'Catwoman', 'Aquaman', 'Hellboy', 'Katniss Everdeen', 'Indiana Jones', 'Spock', 'Supergirl', 'Leonardo', 'Buffy', 'Luke Skywalker', 'Godzilla'];

const from = new Map([...MARVEL.map((id) => [id, 'Marvel']), ...DC.map((id) => [id, 'DC']), ...OTHERS.flatMap(([name, ids]) => ids.map((id) => [id, name]))]);
const publishers = { 'Marvel Comics': 'Marvel', 'DC Comics': 'DC' };

const response = await fetch(`${SOURCE}/all.json`);
if (!response.ok) throw new Error(`La fuente responde ${response.status}`);
const source = (await response.json()).filter((h) => !SKIP.includes(h.id));
const clean = (text) => (!text || text === '-' ? '' : text.trim());

const heroes = source.map((h) => {
  const origin = from.get(h.id) ?? publishers[h.biography.publisher];
  if (!origin) throw new Error(`${h.slug}: falta decir de dónde es (en la fuente, «${h.biography.publisher}»)`);
  const real = clean(h.biography.fullName);
  const shared = source.filter((x) => x.name === h.name).length > 1 && !PLAIN.includes(h.id);
  const first = clean(h.biography.firstAppearance);
  const s = h.powerstats;
  return {
    id: h.slug,
    name: shared && real ? `${h.name} (${real})` : h.name,
    from: origin,
    ...(real && real !== h.name && { real }),
    // Las anotaciones largas, con varias identidades, no se entienden sueltas
    ...(first && first.length <= 60 && !first.startsWith('(') && { first }),
    ...(['good', 'bad', 'neutral'].includes(h.biography.alignment) && { side: h.biography.alignment }),
    // Alguno se pasa de 100
    stats: [s.intelligence, s.strength, s.speed, s.durability, s.power, s.combat].map((n) => Math.min(n, 100)),
  };
});
const missing = FIRST.filter((name) => !heroes.some((h) => h.name === name));
if (missing.length) throw new Error(`No están: ${missing.join(', ')}`);
const rank = (h) => (FIRST.includes(h.name) ? FIRST.indexOf(h.name) : FIRST.length);
heroes.sort((a, b) => rank(a) - rank(b) || a.name.localeCompare(b.name, 'en'));

const photos = new URL('public/heroes/', root);
await mkdir(photos, { recursive: true });
await mkdir(new URL('src/games/marvelapi/', root), { recursive: true });
const queue = [...source];
await Promise.all(
  Array.from({ length: 8 }, async () => {
    for (let h; (h = queue.pop()); ) {
      const file = new URL(`${h.slug}.webp`, photos);
      if (await access(file).then(() => true, () => false)) continue;
      const photo = await fetch(h.images.md);
      if (!photo.ok) throw new Error(`${h.slug}: la foto responde ${photo.status}`);
      await writeFile(file, await sharp(Buffer.from(await photo.arrayBuffer())).resize(320, 427, { fit: 'cover', position: 'top' }).webp({ quality: 70 }).toBuffer());
    }
  }),
);
await writeFile(new URL('src/games/marvelapi/heroes.json', root), `[\n${heroes.map((h) => JSON.stringify(h)).join(',\n')}\n]\n`);
console.log(`${heroes.length} personajes; ${heroes.filter((h) => h.from === 'Marvel').length} de Marvel`);
