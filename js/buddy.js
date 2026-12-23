// The buddy. Practice earns coins, coins buy food, hats and rooms, and growing up
// needs both XP and coins. It is deliberately gentle. Nothing is lost when a child
// is away, the buddy just gets sleepy, and it cheers when they come back.

import { bi } from './util.js';
import { toyValue } from './claw/stock.js';

export const STAGES = [
  { id: 0, xp: 0, cost: 0, scale: 0.8, name: bi('寶寶', 'Baby') },
  { id: 1, xp: 150, cost: 40, scale: 0.9, name: bi('小勇士', 'Rookie') },
  { id: 2, xp: 500, cost: 100, scale: 1, name: bi('英雄', 'Hero') },
  { id: 3, xp: 1200, cost: 200, scale: 1.08, name: bi('傳奇', 'Legend') },
];

// power is what feeding adds, full is how much it fills the tummy bar (0 to 100)
export const FOODS = [
  { id: 'apple', emoji: '🍎', cost: 3, power: 2, full: 20, name: bi('蘋果', 'Apple') },
  { id: 'dumpling', emoji: '🥟', cost: 6, power: 4, full: 30, name: bi('餃子', 'Dumpling') },
  { id: 'rice', emoji: '🍙', cost: 8, power: 5, full: 40, name: bi('飯糰', 'Rice ball') },
  { id: 'tea', emoji: '🧋', cost: 10, power: 7, full: 40, name: bi('奶茶', 'Milk tea') },
  { id: 'cake', emoji: '🧁', cost: 12, power: 9, full: 50, name: bi('杯子蛋糕', 'Cupcake') },
  { id: 'icecream', emoji: '🍦', cost: 15, power: 12, full: 60, name: bi('雪糕', 'Ice cream') },
];

// pos is where the item sits on the buddy
export const HATS = [
  { id: 'flower', emoji: '🌸', cost: 12, pos: 'top', name: bi('小花', 'Flower') },
  { id: 'cap', emoji: '🧢', cost: 15, pos: 'top', name: bi('鴨舌帽', 'Cap') },
  { id: 'bow', emoji: '🎀', cost: 15, pos: 'top', name: bi('蝴蝶結', 'Bow') },
  { id: 'tophat', emoji: '🎩', cost: 25, pos: 'top', name: bi('高帽子', 'Top hat') },
  { id: 'shades', emoji: '🕶️', cost: 25, pos: 'face', name: bi('太陽眼鏡', 'Sunglasses') },
  { id: 'phones', emoji: '🎧', cost: 30, pos: 'top', name: bi('耳機', 'Headphones') },
  { id: 'grad', emoji: '🎓', cost: 35, pos: 'top', name: bi('畢業帽', 'Graduation cap') },
  { id: 'crown', emoji: '👑', cost: 60, pos: 'top', name: bi('皇冠', 'Crown') },
];

// Worn at the neck or on the back. One outfit at a time, and each pet wears its own. Hats stay a separate slot.
export const OUTFITS = [
  { id: 'bowtie', emoji: '🎀', cost: 15, name: bi('蝴蝶領結', 'Bow tie') },
  { id: 'bell', emoji: '🔔', cost: 18, name: bi('鈴鐺頸圈', 'Bell collar') },
  { id: 'bandana', emoji: '🧣', cost: 20, name: bi('藍色頭巾', 'Bandana') },
  { id: 'medal', emoji: '🏅', cost: 30, name: bi('金牌', 'Gold medal') },
  { id: 'lei', emoji: '🌺', cost: 35, name: bi('花環', 'Flower garland') },
  { id: 'wings', emoji: '🪽', cost: 60, name: bi('天使翅膀', 'Angel wings') },
];

// A badge sits beside the child's name, on every page. One badge at a time.
export const BADGES = [
  { id: 'star', emoji: '⭐', cost: 10, name: bi('閃亮之星', 'Shining star') },
  { id: 'rocket', emoji: '🚀', cost: 15, name: bi('火箭', 'Rocket') },
  { id: 'book', emoji: '📚', cost: 15, name: bi('小書蟲', 'Bookworm') },
  { id: 'hk', emoji: '🏙️', cost: 20, name: bi('香港小市民', 'Hong Kong kid') },
  { id: 'tram', emoji: '🚋', cost: 25, name: bi('叮叮', 'Ding ding tram') },
  { id: 'trophy', emoji: '🏆', cost: 40, name: bi('冠軍', 'Champion') },
];

export const ROOMS = [
  { id: 'meadow', cost: 0, name: bi('草地', 'Meadow'), bg: 'linear-gradient(180deg,#cfeaff 0%,#e6f7ff 55%,#b8e6a8 56%,#9ad98a 100%)', decor: ['☁️', '🌳', '🌼'] },
  { id: 'beach', cost: 30, name: bi('沙灘', 'Beach'), bg: 'linear-gradient(180deg,#bfe9ff 0%,#8fd3f5 48%,#f6e3a4 49%,#efd58a 100%)', decor: ['☀️', '🌴', '🐚'] },
  { id: 'candy', cost: 40, name: bi('糖果屋', 'Candy land'), bg: 'linear-gradient(180deg,#ffd6ec 0%,#ffe9f5 55%,#ffc2dc 56%,#ffadc9 100%)', decor: ['🍭', '🧁', '🍬'] },
  { id: 'snow', cost: 40, name: bi('雪地', 'Snowfield'), bg: 'linear-gradient(180deg,#d6e6ff 0%,#eef4ff 55%,#ffffff 56%,#e5eefc 100%)', decor: ['❄️', '⛄', '🌲'] },
  { id: 'space', cost: 50, name: bi('太空', 'Space'), bg: 'linear-gradient(180deg,#0f1b4d 0%,#2b2f77 60%,#4b3f8f 100%)', decor: ['🪐', '⭐', '🚀'] },
  { id: 'castle', cost: 60, name: bi('城堡', 'Castle'), bg: 'linear-gradient(180deg,#ffe3b0 0%,#ffeed2 55%,#d9c3a0 56%,#c9ae86 100%)', decor: ['🏰', '🚩', '🌷'] },
  { id: 'city', cost: 70, name: bi('夜景', 'City night'), bg: 'linear-gradient(180deg,#141b3f 0%,#2a3a7a 60%,#3b4d94 100%)', decor: ['🌃', '🌙', '✨'] },
];

export const BUDDY_SPECIES = ['panda', 'fox', 'tiger', 'rabbit', 'octopus', 'unicorn', 'cat', 'dog', 'penguin', 'dragon', 'owl', 'frog'];
export const COMPANION_COST = 30;

export const newBuddy = () => ({ coins: 0, power: 0, full: 60, fedAt: 0, stage: 0, own: [], hat: null, outfit: null, badge: null, room: 'meadow', companions: [], companionMeals: {}, pets: {}, toys: [], clawFree: 1, clawPlays: 0, pegFree: 1, pegPlays: 0, rbFree: 1, rbRounds: 0 });

// Older records have no buddy at all, so fill in whatever is missing.
export function normalise(b) {
  const companions = Array.isArray(b?.companions) ? [...new Set(b.companions.filter((id) => BUDDY_SPECIES.includes(id)))] : [];
  const companionMeals = Object.fromEntries(companions.flatMap((id) => {
    const meal = b?.companionMeals?.[id];
    return Number.isFinite(meal?.full) && Number.isFinite(meal?.fedAt) ? [[id, meal]] : [];
  }));
  // Each room pet has its own growth stage, hat and power. The main pet keeps its own at the top level.
  const pets = Object.fromEntries(companions.map((id) => {
    const p = b?.pets?.[id] || {};
    const stage = Number.isInteger(p.stage) ? Math.max(0, Math.min(STAGES.length - 1, p.stage)) : 0;
    return [id, { stage, hat: HATS.some((h) => h.id === p.hat) ? p.hat : null, outfit: OUTFITS.some((o) => o.id === p.outfit) ? p.outfit : null, power: Number.isFinite(p.power) && p.power > 0 ? p.power : 0 }];
  }));
  return {
    ...newBuddy(), ...b,
    own: [...(b?.own || [])],
    toys: [...(b?.toys || [])],
    companions,
    companionMeals,
    pets,
    outfit: OUTFITS.some((o) => o.id === b?.outfit) ? b.outfit : null,
    badge: BADGES.some((x) => x.id === b?.badge) ? b.badge : null,
  };
}

// One pet's own stage, hat and power. 'main' is the pet the child picked first, the rest are room pets.
export const newPet = () => ({ stage: 0, hat: null, outfit: null, power: 0 });
export function petOf(b, member = 'main') {
  if (member === 'main') return { stage: b.stage || 0, hat: b.hat || null, outfit: b.outfit || null, power: b.power || 0 };
  return { ...newPet(), ...(b.pets?.[member] || {}) };
}
const setPet = (b, member, patch) => (member === 'main' ? { ...b, ...patch } : { ...b, pets: { ...(b.pets || {}), [member]: { ...petOf(b, member), ...patch } } });

export function buyCompanion(b, id, main) {
  if (!BUDDY_SPECIES.includes(id)) return { b, ok: false, reason: 'unknown' };
  const owned = b.companions || [];
  if (id === main || owned.includes(id)) return { b, ok: false, reason: 'owned' };
  if (b.coins < COMPANION_COST) return { b, ok: false, reason: 'coins' };
  return { ok: true, b: { ...b, coins: b.coins - COMPANION_COST, companions: [...owned, id] } };
}

const find = (list, id) => list.find((x) => x.id === id);
export const food = (id) => find(FOODS, id);
export const hat = (id) => find(HATS, id);
export const room = (id) => find(ROOMS, id) || ROOMS[0];

// ---- earning

// Coins for one answer. A first try right answer earns 2, a quick one 1 more, a combo 1 more,
// a fix it question 1 more, and getting it right after a hint earns 1.
export function coinsForAnswer({ firstTry, speed = 0, combo = 0, fix = false }) {
  if (!firstTry) return 1;
  return 2 + (speed > 0 ? 1 : 0) + (combo > 0 ? 1 : 0) + (fix ? 1 : 0);
}
export const DAILY_BONUS = 5;

// Streak milestones pay a bonus the moment the streak reaches them, so keeping a run going feels worth it.
export const MILESTONES = { 5: 3, 10: 5, 15: 8, 20: 12 };
export const milestoneCoins = (combo) => MILESTONES[combo] || 0;

export function earn(b, n) {
  return { ...b, coins: b.coins + n };
}

// ---- care

const HOUR = 3600 * 1000;
// The tummy bar falls slowly but never below 20, so the buddy is never in trouble.
export function fullness(b, now = Date.now()) {
  if (!b.fedAt) return Math.max(20, Math.min(100, b.full));
  const hours = Math.max(0, (now - b.fedAt) / HOUR);
  return Math.round(Math.max(20, Math.min(100, b.full - hours * 1.5)));
}

const newCompanionMeal = { full: 60, fedAt: 0 };
export function memberFullness(b, member, now = Date.now()) {
  const meal = member === 'main' ? b : b.companionMeals?.[member] || newCompanionMeal;
  return fullness(meal, now);
}

// happy, hungry for a snack, or sleepy because practice has been missed for two days
export function mood(b, lastDay, now = Date.now()) {
  if (lastDay) {
    const d = new Date(lastDay + 'T00:00:00');
    if (!Number.isNaN(d.getTime()) && (now - d.getTime()) / (24 * HOUR) >= 2.5) return 'sleepy';
  }
  return fullness(b, now) < 40 ? 'hungry' : 'happy';
}

// The main pet's power also counts the child's practice. A room pet's power is what it has been fed.
export const power = (b, xp, member = 'main') => (member === 'main' ? Math.floor(xp / 10) : 0) + petOf(b, member).power;

export function stageIndexFor(xp) {
  let i = 0;
  STAGES.forEach((s) => { if (xp >= s.xp) i = s.id; });
  return i;
}

// ---- spending. Each returns { b, ok, reason? } and leaves the original untouched.

export function feed(b, id, now = Date.now(), member = 'main') {
  const f = food(id);
  if (!f || (member !== 'main' && !b.companions?.includes(member))) return { b, ok: false, reason: 'unknown' };
  const cur = memberFullness(b, member, now);
  if (cur >= 100) return { b, ok: false, reason: 'full' };
  if (b.coins < f.cost) return { b, ok: false, reason: 'coins' };
  const meal = { full: Math.min(100, cur + f.full), fedAt: now };
  const next = setPet({ ...b, coins: b.coins - f.cost }, member, { power: petOf(b, member).power + f.power });
  if (member === 'main') return { ok: true, b: { ...next, ...meal } };
  return { ok: true, b: { ...next, companionMeals: { ...b.companionMeals, [member]: meal } } };
}

// Hats are bought once and shared. Each pet wears its own.
export function buyHat(b, id, member = 'main') {
  const h = hat(id);
  if (!h) return { b, ok: false, reason: 'unknown' };
  if (b.own.includes(id)) return { b, ok: false, reason: 'owned' };
  if (b.coins < h.cost) return { b, ok: false, reason: 'coins' };
  return { ok: true, b: setPet({ ...b, coins: b.coins - h.cost, own: [...b.own, id] }, member, { hat: id }) };
}

export function wear(b, id, member = 'main') {
  if (id !== null && !b.own.includes(id)) return b;
  return setPet(b, member, { hat: petOf(b, member).hat === id ? null : id });
}

export const outfit = (id) => find(OUTFITS, id);
export function buyOutfit(b, id, member = 'main') {
  const o = outfit(id);
  if (!o) return { b, ok: false, reason: 'unknown' };
  const key = 'outfit:' + id;
  if (b.own.includes(key)) return { b, ok: false, reason: 'owned' };
  if (b.coins < o.cost) return { b, ok: false, reason: 'coins' };
  return { ok: true, b: setPet({ ...b, coins: b.coins - o.cost, own: [...b.own, key] }, member, { outfit: id }) };
}
export function wearOutfit(b, id, member = 'main') {
  if (id !== null && !b.own.includes('outfit:' + id)) return b;
  return setPet(b, member, { outfit: petOf(b, member).outfit === id ? null : id });
}

export const badge = (id) => find(BADGES, id);
export function buyBadge(b, id) {
  const x = badge(id);
  if (!x) return { b, ok: false, reason: 'unknown' };
  const key = 'badge:' + id;
  if (b.own.includes(key)) return { b, ok: false, reason: 'owned' };
  if (b.coins < x.cost) return { b, ok: false, reason: 'coins' };
  return { ok: true, b: { ...b, coins: b.coins - x.cost, own: [...b.own, key], badge: id } };
}
export function pickBadge(b, id) {
  if (id !== null && !b.own.includes('badge:' + id)) return b;
  return { ...b, badge: b.badge === id ? null : id };
}

export function buyRoom(b, id) {
  const r = find(ROOMS, id);
  if (!r) return { b, ok: false, reason: 'unknown' };
  const key = 'room:' + id;
  if (r.cost === 0 || b.own.includes(key)) return { ok: true, b: { ...b, room: id } };
  if (b.coins < r.cost) return { b, ok: false, reason: 'coins' };
  return { ok: true, b: { ...b, coins: b.coins - r.cost, own: [...b.own, key], room: id } };
}
export const ownsRoom = (b, id) => room(id).cost === 0 || b.own.includes('room:' + id);

// Growing up needs the XP for the next stage and the coins for it.
export function growInfo(b, xp, member = 'main') {
  const next = STAGES[petOf(b, member).stage + 1];
  if (!next) return { max: true };
  return { next, xpOk: xp >= next.xp, coinOk: b.coins >= next.cost, ready: xp >= next.xp && b.coins >= next.cost };
}
export function grow(b, xp, member = 'main') {
  const g = growInfo(b, xp, member);
  if (g.max || !g.ready) return { b, ok: false, reason: g.max ? 'max' : g.xpOk ? 'coins' : 'xp' };
  return { ok: true, b: setPet({ ...b, coins: b.coins - g.next.cost }, member, { stage: g.next.id }) };
}
// Any pet in the room that could grow right now.
export const canGrowAny = (b, xp, members) => members.some((m) => growInfo(b, xp, m).ready);

// ---- the claw machine

// One try costs coins, apart from a free try that every buddy starts with. A plush that comes down the chute
// pays its value back and joins the collection. Toys are named "species:colourway" and "gold:species" for the rare one.
export const CLAW_COST = 6;
export const TOY_VALUE = 8;
export const GOLD_VALUE = 40;
export const GOLD_CHANCE = 0.1;
// Tries per day. The machine is restocked each morning, and a plush that has been won stays out until then.
export const CLAW_DAILY = Infinity;   // no daily limit on tries
export const SPECIES_IDS = ['panda', 'fox', 'tiger', 'rabbit', 'octopus', 'unicorn'];
export const toyKey = (species, variant, golden) => (golden ? `gold:${species}` : `${species}:${variant}`);

// Today's date as the player sees it, e.g. "2026-12-18".
export const dayKey = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
// Tries used and toys won today. A new day starts again from nothing.
export function clawToday(b, today = dayKey()) {
  if (b.clawDay !== today) return { day: today, used: 0, taken: [] };
  return { day: today, used: b.clawUsed || 0, taken: [...(b.clawTaken || [])] };
}
export const clawTriesLeft = (b, today = dayKey()) => Math.max(0, CLAW_DAILY - clawToday(b, today).used);

export function clawTry(b, today = dayKey()) {
  const d = clawToday(b, today);
  if (d.used >= CLAW_DAILY) return { ok: false, reason: 'limit', b };
  const day = { clawDay: d.day, clawUsed: d.used + 1, clawTaken: d.taken, clawPlays: (b.clawPlays || 0) + 1 };
  if (b.clawFree > 0) return { ok: true, free: true, b: { ...b, ...day, clawFree: b.clawFree - 1 } };
  if (b.coins < CLAW_COST) return { ok: false, reason: 'coins', b };
  return { ok: true, free: false, b: { ...b, ...day, coins: b.coins - CLAW_COST } };
}
// stockId is the toy's place in today's stock, so the machine can leave it out when it is reloaded.
export function clawWin(b, species, variant, golden, stockId, today = dayKey()) {
  const value = toyValue(species, golden);
  const key = toyKey(species, variant, golden);
  const d = clawToday(b, today);
  const taken = Number.isInteger(stockId) && !d.taken.includes(stockId) ? [...d.taken, stockId] : d.taken;
  return { b: { ...b, coins: b.coins + value, toys: [...b.toys, key], clawDay: d.day, clawUsed: d.used, clawTaken: taken }, value, isNew: !b.toys.includes(key) };
}
// ---- the spin-and-grab machine. Same toys and same rarity, its own tries each day.
export const PEG_COST = 6;
export const PEG_DAILY = Infinity;    // no daily limit on tries
export function pegToday(b, today = dayKey()) {
  if (b.pegDay !== today) return { day: today, used: 0 };
  return { day: today, used: b.pegUsed || 0 };
}
export const pegTriesLeft = (b, today = dayKey()) => Math.max(0, PEG_DAILY - pegToday(b, today).used);
export function pegTry(b, today = dayKey()) {
  const d = pegToday(b, today);
  if (d.used >= PEG_DAILY) return { ok: false, reason: 'limit', b };
  const day = { pegDay: d.day, pegUsed: d.used + 1, pegPlays: (b.pegPlays || 0) + 1 };
  if (b.pegFree > 0) return { ok: true, free: true, b: { ...b, ...day, pegFree: b.pegFree - 1 } };
  if (b.coins < PEG_COST) return { ok: false, reason: 'coins', b };
  return { ok: true, free: false, b: { ...b, ...day, coins: b.coins - PEG_COST } };
}
export function pegWin(b, species, variant, golden) {
  const value = toyValue(species, golden);
  const key = toyKey(species, variant, golden);
  return { b: { ...b, coins: b.coins + value, toys: [...b.toys, key] }, value, isNew: !b.toys.includes(key) };
}
// ---- the rainbow toss. A round is one token, with its own rounds each day.
export const RAINBOW_COST = 1; // one throw a go
export const RAINBOW_DAILY = Infinity; // no daily limit on rounds
export function rainbowToday(b, today = dayKey()) {
  if (b.rbDay !== today) return { day: today, used: 0 };
  return { day: today, used: b.rbUsed || 0 };
}
export const rainbowRoundsLeft = (b, today = dayKey()) => Math.max(0, RAINBOW_DAILY - rainbowToday(b, today).used);
export function rainbowTry(b, today = dayKey()) {
  const d = rainbowToday(b, today);
  if (d.used >= RAINBOW_DAILY) return { ok: false, reason: 'limit', b };
  const day = { rbDay: d.day, rbUsed: d.used + 1, rbRounds: (b.rbRounds || 0) + 1 };
  if (b.rbFree > 0) return { ok: true, free: true, b: { ...b, ...day, rbFree: b.rbFree - 1 } };
  if (b.coins < RAINBOW_COST) return { ok: false, reason: 'coins', b };
  return { ok: true, free: false, b: { ...b, ...day, coins: b.coins - RAINBOW_COST } };
}
export const rainbowCoins = (b, coins) => ({ ...b, coins: b.coins + coins });
export const rainbowPlush = pegWin;
export const toyCount = (b, key) => b.toys.filter((k) => k === key).length;
export const collectionSize = (b) => new Set(b.toys).size;
export const COLLECTION_TOTAL = SPECIES_IDS.length * 3 + SPECIES_IDS.length;
