/* Efectos de sonido hechos con el navegador (Web Audio), sin archivos. */
type Note = [frequency: number, start: number, duration: number];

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

  return {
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
