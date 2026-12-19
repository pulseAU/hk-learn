// What is inside the machine on a given day, and how rare each plush is. It is a pyramid. Plenty of
// ordinary toys at the bottom, a few uncommon ones above them, a handful of rare ones and one golden
// plush on top. The same day always gives the same stock, and a toy that has been won stays out of the
// machine until tomorrow.

// A small seeded random number generator (the same one the simulation uses). Kept here so the stock can be
// worked out without loading the physics library.
function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Order is top of the pyramid first. `stock` is how many of that tier go in the machine each day.
export const TIERS = [
  { id: 'legend', species: null, stock: 1, value: 40 },
  { id: 'rare', species: ['unicorn'], stock: 4, value: 25 },
  { id: 'uncommon', species: ['tiger', 'octopus'], stock: 10, value: 14 },
  { id: 'common', species: ['panda', 'fox', 'rabbit'], stock: 25, value: 8 },
];
export const ALL_SPECIES = ['panda', 'fox', 'tiger', 'rabbit', 'octopus', 'unicorn'];
export const STOCK_SIZE = TIERS.reduce((n, t) => n + t.stock, 0);

export const tierOf = (species, golden) => (golden ? 'legend' : (TIERS.find((t) => t.species && t.species.includes(species)) || TIERS[3]).id);
export const tierInfo = (id) => TIERS.find((t) => t.id === id) || TIERS[3];
export const toyValue = (species, golden) => tierInfo(tierOf(species, golden)).value;

// A number for the date, so everyone gets the same machine on the same day.
export const daySeed = (day) => [...String(day)].reduce((n, ch) => (Math.imul(n, 31) + ch.charCodeAt(0)) >>> 0, 7) || 1;

function shuffle(list, rand) {
  for (let i = list.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [list[i], list[j]] = [list[j], list[i]]; }
  return list;
}

// Returns the toys in the order they are dropped in. Ordinary toys go in first, so they end up underneath,
// and the rare ones and the golden plush are dropped last and land on top of the heap.
export function makeStock(seed) {
  const rand = rng(seed * 7 + 3);
  const make = (tier, n) => Array.from({ length: n }, (_, k) => {
    const species = tier.species ? tier.species[(k + Math.floor(rand() * 3)) % tier.species.length] : ALL_SPECIES[Math.floor(rand() * ALL_SPECIES.length)];
    return { species, variant: tier.id === 'legend' ? 0 : Math.floor(rand() * 3), golden: tier.id === 'legend', tier: tier.id };
  });
  const by = Object.fromEntries(TIERS.map((t) => [t.id, shuffle(make(t, t.stock), rand)]));
  // Mix the neighbouring tiers a little, so the layers overlap instead of being three flat sheets.
  const lower = shuffle([...by.common, ...by.uncommon.slice(0, 3)], rand);
  const middle = shuffle([...by.uncommon.slice(3), ...by.rare.slice(0, 1)], rand);
  const top = shuffle([...by.rare.slice(1), ...by.legend], rand);
  const order = [...lower, ...middle, ...top];
  // The golden plush is always the last one dropped, so it ends up on the very top.
  const g = order.findIndex((t) => t.golden);
  order.push(order.splice(g, 1)[0]);
  return order.map((t, i) => ({ ...t, id: i }));
}

export const remaining = (stock, taken) => {
  const gone = new Set(taken || []);
  const out = Object.fromEntries(TIERS.map((t) => [t.id, 0]));
  for (const s of stock) if (!gone.has(s.id)) out[s.tier]++;
  return out;
};
