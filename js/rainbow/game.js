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

// Aim and throw. The player places a target. The ring around it breathes in and out, and the token lands
// somewhere inside that ring, so the best moment to throw is when the ring is small.
export const SIGMA_MIN = 0.42;
export const SIGMA_MAX = 2.6;
export const BREATH = 1.7; // seconds for one in-and-out
export const sigmaAt = (t) => SIGMA_MIN + (SIGMA_MAX - SIGMA_MIN) * (0.5 + 0.5 * Math.sin((t / BREATH) * Math.PI * 2 - Math.PI / 2 + Math.PI));

const gauss = (rand) => Math.sqrt(-2 * Math.log(1 - rand())) * Math.cos(2 * Math.PI * rand());
export const START = { x: BOARD.w / 2, y: BOARD.h + 9 }; // where the player stands, below the board

export function throwToken(aim, sigma, rand = Math.random) {
  const land = { x: aim.x + gauss(rand) * sigma, y: aim.y + gauss(rand) * sigma };
  // the board is slippery, so the token carries on a little in the direction it was thrown
  const dx = land.x - START.x, dy = land.y - START.y, len = Math.hypot(dx, dy) || 1;
  const slide = 0.15 + rand() * 0.75;
  const final = { x: land.x + (dx / len) * slide + (rand() - 0.5) * 0.5, y: land.y + (dy / len) * slide + (rand() - 0.5) * 0.5 };
  return { land, final, slide };
}

export const ROUND_TOKENS = 5;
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
