/**
 * Sounds for the Baca Angka game, synthesised with Web Audio so there is
 * nothing to download. The main voice is an angklung: a bamboo tube and its
 * octave tube, struck several times in quick succession the way a shaken
 * angklung frame rattles, slowing as the shake dies away.
 *
 * The AudioContext is created on first use. Browsers only allow sound after a
 * user gesture, so call `sound.unlock()` from the Start tap.
 */

/** C major pentatonic from C5. A run of correct answers climbs it. */
const SCALE = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66, 1318.51, 1567.98, 1760, 2093];

type Audio = { c: AudioContext; out: GainNode; noise: AudioBuffer };
let audio: Audio | null = null;

function get(): Audio | null {
  if (typeof window === "undefined") return null;
  if (!audio) {
    const AC = window.AudioContext ?? (window as typeof window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AC) return null;
    try {
      const c = new AC();
      const out = c.createGain();
      out.gain.value = 0.5;
      const comp = c.createDynamicsCompressor();
      comp.threshold.value = -16;
      comp.ratio.value = 4;
      out.connect(comp).connect(c.destination);
      const noise = c.createBuffer(1, Math.floor(c.sampleRate * 0.2), c.sampleRate);
      const d = noise.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      audio = { c, out, noise };
    } catch {
      return null;
    }
  }
  if (audio.c.state === "suspended") void audio.c.resume().catch(() => {});
  return audio;
}

/** A short band of noise: the knock of bamboo on bamboo, or a clock tick. */
function knock(a: Audio, t: number, freq: number, vol: number, len = 0.03) {
  const src = a.c.createBufferSource();
  src.buffer = a.noise;
  const bp = a.c.createBiquadFilter();
  bp.type = "bandpass";
  bp.frequency.value = freq;
  bp.Q.value = 3;
  const g = a.c.createGain();
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + len);
  src.connect(bp).connect(g).connect(a.out);
  src.start(t);
  src.stop(t + len + 0.02);
}

/** One angklung note, `at` seconds from now. */
function angklung(a: Audio, freq: number, at = 0, { strikes = 6, vol = 0.2 } = {}) {
  const { c } = a;
  const t0 = c.currentTime + 0.01 + at;
  const env = c.createGain();
  env.gain.setValueAtTime(0.0001, t0);
  let t = t0;
  let amp = vol;
  let gap = 0.058;
  for (let i = 0; i < strikes; i++) {
    env.gain.linearRampToValueAtTime(amp, t + 0.007);
    env.gain.exponentialRampToValueAtTime(amp * 0.14, t + gap * 0.94);
    t += gap;
    gap *= 1.09;
    amp *= 0.7;
  }
  env.gain.exponentialRampToValueAtTime(0.0001, t + 0.5);
  env.connect(a.out);
  // the tube, its octave tube, and a faint woody overtone
  for (const [ratio, weight] of [
    [1, 1],
    [2, 0.42],
    [3.01, 0.07],
  ]) {
    const o = c.createOscillator();
    o.type = "sine";
    o.frequency.value = freq * ratio;
    o.detune.value = (Math.random() - 0.5) * 8;
    const g = c.createGain();
    g.gain.value = weight;
    o.connect(g).connect(env);
    o.start(t0);
    o.stop(t + 0.55);
  }
  knock(a, t0, freq * 2.4, vol * 0.45, 0.025);
}

const note = (i: number) => SCALE[Math.max(0, Math.min(SCALE.length - 1, i))];

export const sound = {
  /** Create or resume the audio context. Call from a tap or key press. */
  unlock() {
    get();
  },

  /** A correct answer. Each one in a row is a step higher; at the top it rocks between the top two notes. */
  correct(streak: number) {
    const a = get();
    if (!a) return;
    const top = SCALE.length - 1;
    const i = streak - 1 <= top ? streak - 1 : top - ((streak - 1 - top) % 2);
    angklung(a, note(i));
  },

  /** Every fifth in a row: a quick run up the scale on top of the note. */
  bonus() {
    const a = get();
    if (!a) return;
    [5, 7, 9].forEach((n, k) => angklung(a, note(n), 0.09 + k * 0.07, { strikes: 4, vol: 0.13 }));
  },

  /** A wrong answer: a soft wooden thud, nothing harsh. */
  miss() {
    const a = get();
    if (!a) return;
    const { c } = a;
    const t = c.currentTime + 0.01;
    const o = c.createOscillator();
    o.type = "triangle";
    o.frequency.setValueAtTime(210, t);
    o.frequency.exponentialRampToValueAtTime(96, t + 0.2);
    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(0.26, t + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.3);
    o.connect(g).connect(a.out);
    o.start(t);
    o.stop(t + 0.32);
    knock(a, t, 420, 0.14, 0.06);
  },

  /** A countdown beat: 3, 2, 1. */
  beat() {
    const a = get();
    if (a) angklung(a, note(2), 0, { strikes: 2, vol: 0.15 });
  },

  /** The tile turns over and the clock starts. */
  go() {
    const a = get();
    if (!a) return;
    angklung(a, note(5), 0, { strikes: 7, vol: 0.18 });
    angklung(a, note(7), 0.015, { strikes: 7, vol: 0.09 });
  },

  /** A tick for each of the last five seconds. */
  tick() {
    const a = get();
    if (a) knock(a, a.c.currentTime + 0.01, 2600, 0.07, 0.018);
  },

  /** Time's up: a settling phrase, or a climbing one for a new best. */
  end(best: boolean) {
    const a = get();
    if (!a) return;
    const phrase = best ? [0, 2, 3, 5, 7, 8, 10] : [7, 5, 4, 2, 0];
    phrase.forEach((n, k) => angklung(a, note(n), k * (best ? 0.085 : 0.13), { strikes: 4, vol: best ? 0.16 : 0.13 }));
  },

  /** Picking a tile up: a light knock of bamboo. */
  tap() {
    const a = get();
    if (a) knock(a, a.c.currentTime + 0.005, 1900, 0.12, 0.035);
  },

  /** A blocked tile: a dull knock, lower than a tap. */
  blocked() {
    const a = get();
    if (a) knock(a, a.c.currentTime + 0.005, 380, 0.16, 0.06);
  },

  /** A tile turning over: a short brush of noise. */
  flip() {
    const a = get();
    if (!a) return;
    const { c } = a;
    const t = c.currentTime + 0.005;
    const src = c.createBufferSource();
    src.buffer = a.noise;
    const bp = c.createBiquadFilter();
    bp.type = "bandpass";
    bp.Q.value = 1.2;
    bp.frequency.setValueAtTime(900, t);
    bp.frequency.exponentialRampToValueAtTime(3200, t + 0.09);
    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(0.09, t + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.11);
    src.connect(bp).connect(g).connect(a.out);
    src.start(t);
    src.stop(t + 0.13);
  },

  /** Two tiles matched: a note and its third. Quick matches in a row climb the scale. */
  match(combo: number) {
    const a = get();
    if (!a) return;
    const i = Math.min(combo, SCALE.length - 3);
    angklung(a, note(i), 0, { strikes: 6, vol: 0.18 });
    angklung(a, note(i + 2), 0.05, { strikes: 5, vol: 0.1 });
  },

  /** Shuffling the tiles: a scatter of knocks. */
  shuffle() {
    const a = get();
    if (!a) return;
    const t = a.c.currentTime + 0.01;
    for (let k = 0; k < 9; k++) knock(a, t + k * 0.04 + Math.random() * 0.02, 700 + Math.random() * 1800, 0.09, 0.03);
  },

  /** A cleared board or a solved puzzle. */
  win() {
    sound.end(true);
  },
};
