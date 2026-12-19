// The rules of the rainbow coin toss. Pure maths, no drawing, so it can be tested on its own.
//
// How the real game works (Hong Kong indoor playgrounds): you throw a token onto a big printed board of
// rainbows. The token only wins if it lands completely inside a colour band without touching the black
// outline. Red is the widest band and pays least, blue is the smallest and pays most. The board is slippery,
// so a token can slide after it lands, and a touch of the black line loses.
//
// Units: the token has radius 1. Board coordinates run right (x) and down (y), as on the screen.

export const COIN_R = 1;
export const LINE = 0.1; // half the thickness of the black outline
export const BOARD = { w: 50, h: 46 };

// From the middle outwards. inner/outer are radii of the rainbow, in token radii.
export const ZONES = [
  { id: 'blue', inner: 0, outer: 2.4, prize: { kind: 'plush', tier: 'rare' } },
  { id: 'green', inner: 2.4, outer: 5.1, prize: { kind: 'plush', tier: 'common' } },
  { id: 'yellow', inner: 5.1, outer: 8.0, prize: { kind: 'coins', coins: 4 } },
  { id: 'red', inner: 8.0, outer: 11.1, prize: { kind: 'coins', coins: 2 } },
];
export const ZONE_BY_ID = Object.fromEntries(ZONES.map((z) => [z.id, z]));
export const RAINBOW_R = ZONES[ZONES.length - 1].outer;
export const CIRCLE_R = 1.5;
export const CIRCLE_PRIZE = { kind: 'coins', coins: 4 };

// Where the rainbows sit. Each is a half circle standing on a flat base line at (x, y).
export const RAINBOWS = [];
export const CIRCLES = [];
(function layout() {
  const rows = [13.6, 28.0, 42.4];
  for (const [i, y] of rows.entries()) {
    const shift = i % 2 ? 0 : 0;
    RAINBOWS.push({ x: 11.9 + shift, y }, { x: 38.1 - shift, y });
  }
  // small animal circles in the gaps between rows, and along the border
  const faces = ['panda', 'fox', 'rabbit', 'tiger', 'octopus', 'unicorn'];
  let n = 0;
  for (const y of [15.15, 29.55, 43.95]) for (let x = 2.6; x <= 47.6; x += 4.5) {
    CIRCLES.push({ x: +x.toFixed(2), y, face: faces[n++ % faces.length] });
  }
})();

// What happens to a token that has come to rest at (x, y).
// zone: blue/green/yellow/red/circle when it sits wholly inside one, 'line' when it touches a black line
// while sitting on a rainbow, 'none' when it is on plain board or off the board.
export function judge(x, y) {
  if (x < COIN_R * 0.5 || x > BOARD.w - COIN_R * 0.5 || y > BOARD.h + COIN_R * 0.3) return { zone: 'none', gap: Infinity };
  let best = { zone: 'none', gap: Infinity };
  for (const r of RAINBOWS) {
    const dx = x - r.x, dy = r.y - y; // dy counts upwards from the base line
    const d = Math.hypot(dx, dy);
    if (d > RAINBOW_R + COIN_R || dy < -COIN_R) continue;
    const roomIn = (zone) => Math.min(zone.inner > 0 ? d - COIN_R - LINE - zone.inner : Infinity, zone.outer - LINE - COIN_R - d, dy - COIN_R - LINE);
    for (const zone of ZONES) {
      const room = roomIn(zone);
      if (room >= 0 && d >= zone.inner && d < zone.outer) return { zone: zone.id, gap: -room, margin: room };
    }
    // on the rainbow but not wholly inside a band, so the token touches a black line
    const band = ZONES.find((z) => d >= z.inner && d < z.outer) || ZONES[ZONES.length - 1];
    const gap = Math.max(0.0001, -roomIn(band));
    if (best.zone === 'none' || gap < best.gap) best = { zone: 'line', gap, near: band.id };
  }
  for (const c of CIRCLES) {
    const d = Math.hypot(x - c.x, y - c.y);
    const room = CIRCLE_R - LINE - COIN_R - d;
    if (room >= 0) return { zone: 'circle', gap: -room, margin: room, face: c.face };
    if (d < CIRCLE_R + COIN_R && (best.zone === 'none' || -room < best.gap)) best = { zone: 'line', gap: -room, near: 'circle' };
  }
  return best;
}

export const PRIZE_OF = (zone) => (zone === 'circle' ? CIRCLE_PRIZE : ZONE_BY_ID[zone]?.prize || null);

// ---- the throw -----------------------------------------------------------------------------------
// You stand some way back from the board and toss the token. Three things decide where it ends up.
//   yaw    which way you point, left or right
//   elev   how high you lob it. A low, flat throw skids a long way on the glass. A high lob lands softly.
//   power  how hard you throw, set by how far you pull back
// The board is glass, so after it lands the token bounces a little and slides.
export const G = 817;              // gravity, in token radii per second squared (about 980 cm/s2)
export const HAND_H = 9;           // height of the hand above the glass
export const THROW_DIST = 16;      // how far in front of the board you stand
export const START = { x: BOARD.w / 2, y: BOARD.h + THROW_DIST };
export const V_MIN = 70, V_MAX = 210;
export const ELEV_MIN = (12 * Math.PI) / 180, ELEV_MAX = (62 * Math.PI) / 180, ELEV_DEFAULT = (40 * Math.PI) / 180;
export const YAW_MAX = (16 * Math.PI) / 180;
export const powerOf = (v) => Math.max(0, Math.min(1, (v - V_MIN) / (V_MAX - V_MIN)));
export const speedOf = (p) => V_MIN + (V_MAX - V_MIN) * Math.max(0, Math.min(1, p));

const REST = 0.2;                  // how much of its drop speed the token keeps when it bounces
const MU = 0.14;                   // friction of the acrylic board. Low, so the token glides
const STRIP = { y0: BOARD.h + 0.4, y1: BOARD.h + 1.9 }; // the rubber strip along the front stops a sliding token
const gauss = (rand) => Math.sqrt(-2 * Math.log(1 - rand())) * Math.cos(2 * Math.PI * rand());

// The unsteadiness of your hand. It grows a little the harder you throw. HAND scales it so the win rates stay
// the same whatever distance you stand at.
const HAND = 1.7;
export function handNoise(p) {
  return { yaw: (0.0014 + 0.0016 * p) * HAND, speed: (0.0016 + 0.0020 * p) * HAND, elev: 0.0020 * HAND };
}
export function release(shot, rand = Math.random) {
  const n = handNoise(powerOf(shot.v));
  return { yaw: shot.yaw + gauss(rand) * n.yaw, elev: shot.elev + gauss(rand) * n.elev, v: shot.v * (1 + gauss(rand) * n.speed) };
}

// Flies the token and returns its path. Without a random function the result is exact, which is what the
// aiming guide shows. With one, the bounce and the skid vary a little.
export function simulate(shot, rand = null) {
  const dirx = Math.sin(shot.yaw), diry = -Math.cos(shot.yaw), c = Math.cos(shot.elev);
  let x = START.x, y = START.y, h = HAND_H, t = 0;
  let vx = shot.v * c * dirx, vy = shot.v * c * diry, vh = shot.v * Math.sin(shot.elev);
  const path = [[0, x, y, h]];
  let land = null, sliding = false, bounces = 0, rest = false;
  const dt = 1 / 240;
  for (let i = 0; i < 240 * 7 && !rest; i++) {
    t += dt;
    if (!sliding) {
      vh -= G * dt;
      h += vh * dt;
    }
    x += vx * dt; y += vy * dt;
    if (!sliding && h <= 0 && vh < 0) {
      h = 0;
      const drop = -vh;
      bounces++;
      if (!land) land = { x, y, t, drop };
      let a = Math.atan2(vy, vx), sp = Math.hypot(vx, vy) * 0.82;
      if (rand) { a += gauss(rand) * 0.03; sp *= 1 + gauss(rand) * 0.02; }
      vx = Math.cos(a) * sp; vy = Math.sin(a) * sp;
      vh = drop * REST * (rand ? 1 + gauss(rand) * 0.1 : 1);
      if (vh < 16 || bounces > 5) { vh = 0; sliding = true; }
    }
    if (sliding) {
      let sp = Math.hypot(vx, vy);
      const drag = MU * G * (y > STRIP.y0 && y < STRIP.y1 ? 30 : 1);
      sp -= drag * dt;
      if (sp <= 2) { rest = true; sp = 0; }
      const k = sp / (Math.hypot(vx, vy) || 1);
      vx *= k; vy *= k;
    }
    // the sides and the back of the table
    if (x < 0.6) { x = 0.6; vx = Math.abs(vx) * 0.55; }
    if (x > BOARD.w - 0.6) { x = BOARD.w - 0.6; vx = -Math.abs(vx) * 0.55; }
    if (y < 0.6) { y = 0.6; vy = Math.abs(vy) * 0.55; }
    if (i % 4 === 3 || rest) path.push([t, x, y, h]);
  }
  return { path, land: land || { x, y, t, drop: 0 }, final: { x, y }, time: t, bounces };
}

// How far the resting token is likely to wander from the guide, so the aiming ring can show it honestly.
export function scatterOf(shot) {
  let seed = 7;
  const rnd = () => { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; };
  const xs = [], ys = [], lx = [], ly = [];
  for (let i = 0; i < 16; i++) { const r = simulate(release(shot, rnd), rnd); xs.push(r.final.x); ys.push(r.final.y); lx.push(r.land.x); ly.push(r.land.y); }
  const sd = (a) => { const m = a.reduce((s, v) => s + v, 0) / a.length; return Math.sqrt(a.reduce((s, v) => s + (v - m) ** 2, 0) / a.length); };
  // r is how far the token may wander from where it comes to rest. rLand is the same for the first touch.
  return { sx: sd(xs), sy: sd(ys), r: Math.max(0.7, Math.hypot(sd(xs), sd(ys)) * 1.1), rLand: Math.max(0.6, Math.hypot(sd(lx), sd(ly)) * 1.3) };
}

// Works out the throw that rests exactly on a target, for a chosen lob. Used by the tests, and handy for demos.
export function aimFor(target, elev = ELEV_DEFAULT) {
  let yaw = Math.atan2(target.x - START.x, START.y - target.y);
  let v = 200;
  for (let round = 0; round < 10; round++) {
    let lo = V_MIN * 0.6, hi = V_MAX;
    for (let k = 0; k < 28; k++) {
      v = (lo + hi) / 2;
      const f = simulate({ yaw, elev, v }).final;
      const along = (f.x - START.x) * Math.sin(yaw) + (START.y - f.y) * Math.cos(yaw);
      const want = (target.x - START.x) * Math.sin(yaw) + (START.y - target.y) * Math.cos(yaw);
      if (along < want) lo = v; else hi = v;
    }
    const f = simulate({ yaw, elev, v }).final;
    const side = (f.x - target.x) * Math.cos(yaw) + (f.y - target.y) * Math.sin(yaw);
    yaw -= Math.atan2(side, Math.hypot(f.x - START.x, f.y - START.y));
  }
  return { yaw, elev, v };
}

export const ROUND_TOKENS = 1; // one throw a go, then the table resets
export function describe(result) {
  if (result.zone === 'none') return 'miss';
  if (result.zone === 'line') return result.gap < 0.3 ? 'close' : 'line';
  return 'win';
}

// A plush prize is chosen when it is won. Green gives an ordinary plush. Blue gives a rare one, and now and
// then the golden plush.
const POOL = { common: ['panda', 'fox', 'rabbit'], rare: ['unicorn'] };
const ANY = ['panda', 'fox', 'tiger', 'rabbit', 'octopus', 'unicorn'];
export function rollPlush(tier, rand = Math.random) {
  if (tier === 'rare' && rand() < 0.25) return { species: ANY[Math.floor(rand() * ANY.length)], variant: 0, golden: true };
  const pool = POOL[tier] || POOL.common;
  return { species: pool[Math.floor(rand() * pool.length)], variant: Math.floor(rand() * 3), golden: false };
}
