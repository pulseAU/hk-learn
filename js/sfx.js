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


// ---- the claw machine's own noises: a motor that follows the carriage, a winch for the cable, and clunks
let motor = null;
function noiseBuffer(a) {
  const buf = a.createBuffer(1, a.sampleRate * 0.5, a.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  return buf;
}
function burst(freq, at, dur, vol, type = 'lowpass') {
  const a = audio();
  if (!a) return;
  const src = a.createBufferSource(); src.buffer = noiseBuffer(a);
  const f = a.createBiquadFilter(); f.type = type; f.frequency.value = freq;
  const g = a.createGain(); const t0 = a.currentTime + at;
  g.gain.setValueAtTime(vol, t0); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  src.connect(f).connect(g).connect(a.destination);
  src.start(t0); src.stop(t0 + dur + 0.03);
}
// h is how fast the carriage is moving (0 to 1), v how fast the cable is running (0 to 1). Call it every frame.
function clawMotor(h = 0, v = 0) {
  const a = audio();
  if (!a) { clawMotorStop(); return; }
  if (!motor) {
    const mk = (type, freq) => { const o = a.createOscillator(); o.type = type; o.frequency.value = freq; o.start(); return o; };
    const hum = mk('sawtooth', 60), hum2 = mk('square', 61), whine = mk('triangle', 240), lfo = mk('sine', 9);
    const lp = a.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 420;
    const gain = a.createGain(); gain.gain.value = 0;
    const wg = a.createGain(); wg.gain.value = 0;
    const lg = a.createGain(); lg.gain.value = 0;      // how deep the chugging is
    lfo.connect(lg).connect(gain.gain);
    hum.connect(lp); hum2.connect(lp); lp.connect(gain).connect(a.destination);
    whine.connect(wg).connect(a.destination);
    motor = { hum, hum2, whine, lfo, gain, wg, lg, lp };
  }
  const t = a.currentTime, m = motor;
  m.hum.frequency.setTargetAtTime(52 + h * 70, t, 0.06);
  m.hum2.frequency.setTargetAtTime(53.5 + h * 71, t, 0.06);
  m.lfo.frequency.setTargetAtTime(6 + h * 10, t, 0.08);
  m.lp.frequency.setTargetAtTime(320 + h * 500, t, 0.08);
  m.gain.gain.setTargetAtTime(h > 0.02 ? 0.035 + h * 0.03 : 0, t, 0.05);
  m.lg.gain.setTargetAtTime(h > 0.02 ? 0.012 * h : 0, t, 0.05);
  m.whine.frequency.setTargetAtTime(210 + v * 150, t, 0.08);
  m.wg.gain.setTargetAtTime(v > 0.02 ? 0.018 + v * 0.018 : 0, t, 0.05);
}
function clawMotorStop() {
  if (!motor) return;
  const m = motor; motor = null;
  try { for (const o of [m.hum, m.hum2, m.whine, m.lfo]) o.stop(); } catch { /* already stopped */ }
}
// The prongs closing on a toy, springing open, a toy landing in the bin, and the carriage hitting the end of the rail.
const claw = {
  grab() { burst(900, 0, 0.12, 0.18, 'bandpass'); tone(150, 0, 0.18, 'square', 0.07, 90); },
  open() { tone(520, 0, 0.12, 'triangle', 0.05, 760); burst(1800, 0, 0.06, 0.08, 'highpass'); },
  thud() { tone(120, 0, 0.22, 'sine', 0.2, 55); burst(500, 0, 0.18, 0.2); },
  bump() { burst(700, 0, 0.05, 0.08); },
  win(tier = 0) { [0, 4, 7, 12, 16, 19].slice(0, 3 + tier).forEach((k, j) => tone(523.25 * 2 ** (k / 12), 0.15 + j * 0.09, 0.28, 'triangle', 0.09)); },
};

// The spin-and-grab wheel. A tick each time a peg goes past the arm, a brake squeal, and the arm's result.
const peg = {
  tick(speed = 1) { tone(1500 + Math.min(speed, 3) * 120, 0, 0.025, 'square', 0.025); },
  brake() { tone(900, 0, 0.5, 'sawtooth', 0.025, 220); burst(2400, 0, 0.3, 0.03, 'highpass'); },
  reach() { tone(150, 0, 0.7, 'triangle', 0.05, 320); },
  hit() { burst(1000, 0, 0.08, 0.15, 'bandpass'); tone(660, 0.05, 0.12, 'triangle', 0.1); },
  miss() { tone(300, 0, 0.18, 'sawtooth', 0.045, 150); tone(220, 0.16, 0.25, 'sawtooth', 0.045, 110); },
};
// the rainbow toss
const rainbow = {
  throw() { burst(1800, 0, 0.22, 0.03, 'highpass'); tone(500, 0, 0.3, 'sine', 0.025, 900); },
  land(force = 1) { const f = Math.min(1.4, force); tone(2600, 0, 0.09, 'triangle', 0.05 * f, 2100); tone(3900, 0.015, 0.06, 'triangle', 0.03 * f, 3300); },
  slide() { burst(3200, 0, 0.28, 0.018, 'highpass'); },
  zoom() { tone(300, 0, 0.35, 'sine', 0.02, 760); },
  line() { tone(420, 0, 0.18, 'triangle', 0.05, 330); tone(330, 0.16, 0.3, 'triangle', 0.05, 220); },
  miss() { tone(170, 0, 0.3, 'sine', 0.05, 110); },
};
export { clawMotor, clawMotorStop, claw, peg, rainbow };
export const { ok, coin, streak, oops, eat, grow, tap } = sfx;
