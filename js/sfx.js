// Small synthesised sounds, no audio files. They only play after a tap, and a switch in the header turns
// them off. The choice is remembered on this device.

const KEY = 'hklearn.sound';
let ctx = null;

export function isOn() {
  try { return localStorage.getItem(KEY) !== 'off'; } catch { return true; }
}
export function setOn(on) {
  try { localStorage.setItem(KEY, on ? 'on' : 'off'); } catch { /* private mode */ }
}

function audio() {
  if (!isOn()) return null;
  try {
    if (!ctx) {
      const C = window.AudioContext || window.webkitAudioContext;
      if (!C) return null;
      ctx = new C();
    }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  } catch { return null; }
}

function tone(freq, at, dur, type = 'sine', vol = 0.1, slideTo = null) {
  const a = audio();
  if (!a) return;
  const o = a.createOscillator(), g = a.createGain();
  const t0 = a.currentTime + at;
  o.type = type;
  o.frequency.setValueAtTime(freq, t0);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(vol, t0 + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  o.connect(g).connect(a.destination);
  o.start(t0);
  o.stop(t0 + dur + 0.03);
}

// A major pentatonic ladder, so the right answer notes climb as a streak grows and always sound pleasant.
const LADDER = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66, 1318.5, 1568];

export const sfx = {
  ok(combo = 0) {
    const i = Math.min(LADDER.length - 3, Math.max(0, combo - 1));
    tone(LADDER[i], 0, 0.16, 'triangle', 0.11);
    tone(LADDER[i + 2], 0.07, 0.24, 'triangle', 0.1);
  },
  coin() {
    tone(1318.5, 0, 0.09, 'square', 0.04);
    tone(1760, 0.07, 0.2, 'square', 0.04);
  },
  streak(n = 3) {
    const base = Math.min(4, Math.max(0, n - 3));
    [0, 2, 4, 5].forEach((k, j) => tone(LADDER[Math.min(LADDER.length - 1, base + k)], j * 0.075, 0.22, 'triangle', 0.11));
  },
  oops() {
    tone(330, 0, 0.22, 'sine', 0.07, 247);
  },
  eat() {
    [0, 0.14, 0.28].forEach((t) => tone(180, t, 0.09, 'sine', 0.08, 120));
  },
  grow() {
    [0, 4, 7, 12, 16].forEach((k, j) => tone(392 * 2 ** (k / 12), j * 0.1, 0.3, 'triangle', 0.1));
  },
  tap() {
    tone(660, 0, 0.07, 'sine', 0.06);
  },
};

export const { ok, coin, streak, oops, eat, grow, tap } = sfx;
