/* Efectos de sonido y música hechos con el navegador (Web Audio), sin archivos. */
type Note = [frequency: number, start: number, duration: number];

/** La música de las rachas: más rápida y con más capas en cada nivel (0 es sin música) */
const GROOVES = [
  null,
  null,
  { bpm: 118, layers: 1 },
  { bpm: 136, layers: 2 },
  { bpm: 156, layers: 3 },
];
/** Bajo y arpegio en la menor, fa, do y sol: cuatro compases que se repiten */
const BASS = [110, 87.31, 130.81, 98];
const ARPEGGIO = [
  [440, 523.25, 659.25, 523.25],
  [349.23, 440, 523.25, 440],
  [523.25, 659.25, 783.99, 659.25],
  [392, 493.88, 587.33, 493.88],
];

export function createSounds() {
  let context: AudioContext | undefined;
  let muted = false;

  function play(notes: Note[], type: OscillatorType = 'triangle', volume = 0.16) {
    if (muted || !context) return;
    for (const [frequency, start, duration] of notes) {
      const from = context.currentTime + start;
      const oscillator = new OscillatorNode(context, { type, frequency });
      const gain = new GainNode(context, { gain: 0 });
      gain.gain.setValueAtTime(0, from);
      gain.gain.linearRampToValueAtTime(volume, from + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0001, from + duration);
      oscillator.connect(gain).connect(context.destination);
      oscillator.start(from);
      oscillator.stop(from + duration);
    }
  }

  /** Golpe de ruido corto: el plato */
  function hat(at: number, volume: number) {
    if (!context) return;
    const length = Math.floor(context.sampleRate * 0.05);
    const buffer = context.createBuffer(1, length, context.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / length);
    const source = new AudioBufferSourceNode(context, { buffer });
    const filter = new BiquadFilterNode(context, { type: 'highpass', frequency: 7000 });
    const gain = new GainNode(context, { gain: volume });
    source.connect(filter).connect(gain).connect(context.destination);
    source.start(at);
  }

  function tone(frequency: number, at: number, duration: number, type: OscillatorType, volume: number) {
    if (!context) return;
    const oscillator = new OscillatorNode(context, { type, frequency });
    const gain = new GainNode(context, { gain: 0 });
    gain.gain.setValueAtTime(0, at);
    gain.gain.linearRampToValueAtTime(volume, at + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, at + duration);
    oscillator.connect(gain).connect(context.destination);
    oscillator.start(at);
    oscillator.stop(at + duration);
  }

  // La música va por semicorcheas: se programan un poco por delante, con un reloj que mira cada 25 ms
  let groove = 0;
  let step = 0;
  let nextAt = 0;
  let timer = 0;

  function schedule() {
    const g = GROOVES[groove];
    if (!context || !g || muted) return;
    const sixteenth = 60 / g.bpm / 4;
    while (nextAt < context.currentTime + 0.12) {
      const bar = Math.floor(step / 16) % 4;
      const beat = step % 16;
      if (beat % 4 === 0) tone(BASS[bar] / 2, nextAt, sixteenth * 3, 'sine', 0.22);
      if (beat % 4 === 2) hat(nextAt, 0.05);
      if (g.layers >= 2 && beat % 2 === 0) tone(BASS[bar], nextAt, sixteenth * 1.5, 'square', 0.025);
      if (g.layers >= 3) tone(ARPEGGIO[bar][beat % 4], nextAt, sixteenth * 0.9, 'triangle', 0.05);
      if (g.layers >= 1 && beat % 8 === 4) tone(ARPEGGIO[bar][2], nextAt, sixteenth * 2, 'triangle', 0.06);
      nextAt += sixteenth;
      step++;
    }
  }

  return {
    /** La música de la racha: 0 la para; 2, 3 y 4 la ponen cada vez más rápida */
    groove(level: number) {
      const next = GROOVES[level] ? level : 0;
      if (next === groove) return;
      groove = next;
      clearInterval(timer);
      if (!groove || !context) return;
      if (nextAt < context.currentTime) {
        nextAt = context.currentTime + 0.05;
        step = 0;
      }
      timer = window.setInterval(schedule, 25);
      schedule();
    },
    /** Dentro de una pulsación: los navegadores no dejan sonar nada antes */
    unlock() {
      try {
        context ??= new AudioContext();
        void context.resume();
      } catch {
        // Sin Web Audio se juega en silencio
      }
    },
    set muted(value: boolean) {
      muted = value;
    },
    start: () => play([[392, 0, 0.14], [523, 0.1, 0.14], [659, 0.2, 0.24]]),
    pick: () => play([[440, 0, 0.06]], 'sine', 0.1),
    drop: () => play([[196, 0, 0.1], [294, 0.03, 0.08]]),
    denied: () => play([[165, 0, 0.1], [139, 0.08, 0.14]], 'square', 0.05),
    /** Más líneas a la vez, más notas */
    lines: (count: number) => play([523, 659, 784, 1047, 1319, 1568].slice(0, count + 2).map((f, i) => [f, i * 0.07, 0.22])),
    swap: () => play([[330, 0, 0.1], [262, 0.09, 0.1], [330, 0.18, 0.12]]),
    tick: () => play([[880, 0, 0.05]], 'sine', 0.1),
    end: () => play([[523, 0, 0.2], [392, 0.16, 0.2], [330, 0.32, 0.2], [262, 0.48, 0.5]]),
  };
}
