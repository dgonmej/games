/*
 * Los niveles del ecualizador de DieguFy: node scripts/levels.mjs
 * Analiza cada canción de public/diegufy/ y deja al lado un .txt con 10 muestras por segundo de 16 bandas, un
 * carácter (0-9a-z) por banda. Así el ecualizador sigue a la música sin pasar el sonido por Web Audio, que en el
 * iPhone lo corta al bloquear la pantalla. Se ejecuta a mano, al cambiar una canción.
 */
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { webkit } from '@playwright/test';

const DIR = new URL('../public/diegufy/', import.meta.url);
const browser = await webkit.launch();
const page = await browser.newPage();

for (const file of readdirSync(DIR).filter((f) => f.endsWith('.m4a'))) {
  const base64 = readFileSync(new URL(file, DIR)).toString('base64');
  const levels = await page.evaluate(async (data) => {
    const BANDS = 16;
    const FPS = 10;
    const SIZE = 2048;
    const bytes = Uint8Array.from(atob(data), (c) => c.charCodeAt(0));
    const audio = await new OfflineAudioContext(1, 1, 44100).decodeAudioData(bytes.buffer);
    const channels = Array.from({ length: audio.numberOfChannels }, (_, i) => audio.getChannelData(i));
    const edges = Array.from({ length: BANDS + 1 }, (_, i) => 50 * (12000 / 50) ** (i / BANDS));
    const window = Float32Array.from({ length: SIZE }, (_, i) => 0.5 - 0.5 * Math.cos((2 * Math.PI * i) / SIZE));

    function fft(re, im) {
      for (let i = 1, j = 0; i < SIZE; i++) {
        let bit = SIZE >> 1;
        for (; j & bit; bit >>= 1) j ^= bit;
        j ^= bit;
        if (i < j) [re[i], re[j]] = [re[j], re[i]];
      }
      for (let len = 2; len <= SIZE; len <<= 1)
        for (let i = 0; i < SIZE; i += len)
          for (let k = 0; k < len / 2; k++) {
            const a = (-2 * Math.PI * k) / len;
            const p = i + k;
            const q = p + len / 2;
            const x = re[q] * Math.cos(a) - im[q] * Math.sin(a);
            const y = re[q] * Math.sin(a) + im[q] * Math.cos(a);
            re[q] = re[p] - x;
            im[q] = im[p] - y;
            re[p] += x;
            im[p] += y;
          }
    }

    const frames = [];
    for (let f = 0; f < Math.floor(audio.duration * FPS); f++) {
      const from = Math.floor((f * audio.sampleRate) / FPS);
      const re = new Float32Array(SIZE);
      const im = new Float32Array(SIZE);
      for (let i = 0; i < SIZE; i++) for (const c of channels) re[i] += ((c[from + i] ?? 0) * window[i]) / channels.length;
      fft(re, im);
      frames.push(
        Array.from({ length: BANDS }, (_, b) => {
          const lo = Math.max(1, Math.round((edges[b] * SIZE) / audio.sampleRate));
          const hi = Math.max(lo + 1, Math.round((edges[b + 1] * SIZE) / audio.sampleRate));
          let peak = 0;
          for (let i = lo; i < hi; i++) peak = Math.max(peak, Math.hypot(re[i], im[i]));
          return 20 * Math.log10(peak + 1e-6);
        }),
      );
    }
    // Cada banda, respecto a lo más alto que llega en la canción: si no, los graves se lo comen todo
    const top = Array.from({ length: BANDS }, (_, b) => frames.map((f) => f[b]).sort((x, y) => x - y)[Math.floor(frames.length * 0.98)]);
    return frames.map((f) => f.map((db, b) => Math.round(35 * Math.min(1, Math.max(0, 1 + (db - top[b]) / 36))).toString(36)).join('')).join('');
  }, base64);
  writeFileSync(new URL(file.replace('.m4a', '.txt'), DIR), levels);
  console.log(file, levels.length);
}
await browser.close();
