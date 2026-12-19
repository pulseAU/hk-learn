// Checks the buddy rules: earning, feeding, buying, wearing, rooms and growing up.
import * as B from '../js/buddy.js';

let fails = 0;
const check = (c, m) => { if (!c) { fails++; console.error('FAIL', m); } };
const H = 3600 * 1000;

// earning
check(B.coinsForAnswer({ firstTry: true }) === 2, 'plain first try is 2 coins');
check(B.coinsForAnswer({ firstTry: true, speed: 3 }) === 3, 'quick adds 1');
check(B.coinsForAnswer({ firstTry: true, speed: 3, combo: 2, fix: true }) === 5, 'quick, combo and fix it add up to 5');
check(B.coinsForAnswer({ firstTry: false }) === 1, 'right after a hint is 1');

check(B.milestoneCoins(5) === 3 && B.milestoneCoins(10) === 5 && B.milestoneCoins(4) === 0 && B.milestoneCoins(20) === 12, 'streak milestones pay 3, 5, 8 and 12');

// feeding
let b = { ...B.newBuddy(), coins: 10 };
let r = B.feed(b, 'apple', 1000);
check(r.ok && r.b.coins === 7 && r.b.power === 2, 'apple costs 3 and adds 2 power');
check(r.b.full === 80 && r.b.fedAt === 1000, 'apple fills 20 on top of 60');
check(!B.feed({ ...b, coins: 1 }, 'cake', 1000).ok, 'cannot afford a cupcake with 1 coin');
check(b.coins === 10, 'feeding does not change the original');
check(B.feed({ ...r.b, coins: 20 }, 'icecream', 2000).b.full === 100, 'fullness caps at 100');

// Food updates the fullness of the selected animal only, including after loading an old profile.
{
  const room = B.normalise({ coins: 20, full: 35, companions: ['fox', 'panda'] });
  const result = B.feed(room, 'apple', 1234, 'fox');
  check(result.ok && result.b.coins === 17, 'feeding a companion charges for one food');
  check(B.memberFullness(result.b, 'main', 1234) === 35 && B.memberFullness(result.b, 'panda', 1234) === 60,
    'another animal’s hunger stays the same');
  check(B.memberFullness(result.b, 'fox', 1234) === 80 && B.memberFullness(result.b, 'fox', 1234 + 10 * H) === 65,
    'the fed companion gets its own fullness and decay');
  const reload = B.normalise(JSON.parse(JSON.stringify(result.b)));
  check(B.memberFullness(reload, 'fox', 1234) === 80, 'companion fullness survives reload');
  check(!B.feed(reload, 'apple', 1234, 'rabbit').ok, 'a buddy outside the room cannot be fed');
  const full = B.feed(reload, 'apple', 1234, 'fox').b;
  check(B.feed(full, 'apple', 1234, 'fox').reason === 'full', 'a full buddy does not charge for more food');
}

// the tummy bar falls slowly and never below 20
const fed = { ...B.newBuddy(), full: 100, fedAt: 1 };
check(B.fullness(fed, 1 + 10 * H) === 85, '10 hours later it is 85');
check(B.fullness(fed, 1 + 1000 * H) === 20, 'it never drops under 20');
check(B.fullness({ ...B.newBuddy(), fedAt: 0 }, 5) === 60, 'a new buddy starts at 60');

// mood
check(B.mood({ ...B.newBuddy(), full: 100, fedAt: 0 }, '2026-12-14', Date.parse('2026-12-14T12:00:00')) === 'happy', 'fed and practising is happy');
check(B.mood(B.newBuddy(), '2026-12-10', Date.parse('2026-12-14T12:00:00')) === 'sleepy', 'four days away is sleepy');
check(B.mood({ ...B.newBuddy(), full: 25, fedAt: 0 }, '2026-12-14', Date.parse('2026-12-14T12:00:00')) === 'hungry', 'low tummy is hungry');

// hats
b = { ...B.newBuddy(), coins: 40 };
r = B.buyHat(b, 'tophat');
check(r.ok && r.b.coins === 15 && r.b.hat === 'tophat' && r.b.own.includes('tophat'), 'buying a hat wears it');
check(!B.buyHat(r.b, 'tophat').ok, 'cannot buy twice');
check(B.wear(r.b, 'tophat').hat === null, 'tapping a worn hat takes it off');
check(B.wear(b, 'crown').hat === null, 'cannot wear what is not owned');
check(!B.buyHat({ ...b, coins: 5 }, 'crown').ok, 'cannot afford a crown with 5');

// rooms
b = { ...B.newBuddy(), coins: 100 };
check(B.buyRoom(b, 'meadow').ok && B.buyRoom(b, 'meadow').b.coins === 100, 'the meadow is free');
r = B.buyRoom(b, 'space');
check(r.ok && r.b.coins === 50 && r.b.room === 'space' && B.ownsRoom(r.b, 'space'), 'space costs 50');
check(B.buyRoom(r.b, 'meadow').b.room === 'meadow', 'switch back for free');
check(B.buyRoom(B.buyRoom(r.b, 'meadow').b, 'space').b.coins === 50, 'a room bought once is free to return to');
check(!B.buyRoom({ ...b, coins: 10 }, 'city').ok, 'cannot afford the city');

// growing
b = { ...B.newBuddy(), coins: 50 };
check(B.growInfo(b, 100).xpOk === false, 'not enough XP at 100');
check(B.grow(b, 100).reason === 'xp', 'grow says it needs XP');
check(B.grow({ ...b, coins: 10 }, 200).reason === 'coins', 'grow says it needs coins');
r = B.grow(b, 200);
check(r.ok && r.b.stage === 1 && r.b.coins === 10, 'growing to Rookie costs 40');
check(B.grow({ ...b, stage: 3 }, 9999).reason === 'max', 'Legend is the last stage');
check(B.stageIndexFor(0) === 0 && B.stageIndexFor(150) === 1 && B.stageIndexFor(1199) === 2 && B.stageIndexFor(5000) === 3, 'stage thresholds');
check(B.power({ ...B.newBuddy(), power: 6 }, 95) === 15, 'power is XP over 10 plus feeding');

// every item is well formed
for (const list of [B.FOODS, B.HATS, B.ROOMS]) {
  const ids = new Set();
  for (const it of list) {
    check(!ids.has(it.id), `duplicate id ${it.id}`); ids.add(it.id);
    check(it.name.zh && it.name.en, `${it.id} needs both names`);
    check(Number.isInteger(it.cost) && it.cost >= 0, `${it.id} cost`);
  }
}
check(B.normalise(undefined).stage === 0 && B.normalise({ coins: 5 }).coins === 5, 'normalise fills gaps');

// Older profiles keep their room, outfit and progress when adding new buddies.
{
  const old = B.normalise({ coins: 2 * B.COMPANION_COST, room: 'beach', hat: 'cap', stage: 1 });
  check(old.companions.length === 0, 'older profiles start without companions');
  const first = B.buyCompanion(old, 'fox', 'panda');
  const second = B.buyCompanion(first.b, 'frog', 'panda');
  check(first.ok && second.ok && second.b.companions.join(',') === 'fox,frog', 'the room can collect multiple different companions');
  check(second.b.coins === 0 && second.b.room === 'beach' && second.b.hat === 'cap' && second.b.stage === 1,
    'buying companions charges coins and preserves the main buddy and room');
  check(old.companions.length === 0 && old.coins === 2 * B.COMPANION_COST, 'buying does not mutate the previous state');
  check(B.buyCompanion(first.b, 'fox', 'panda').reason === 'owned', 'a purchase cannot charge twice for the same animal');
  check(B.buyCompanion(first.b, 'panda', 'panda').reason === 'owned', 'the main buddy is already owned');
  check(B.buyCompanion(second.b, 'dog', 'panda').reason === 'coins', 'buying requires sufficient coins');
  check(B.buyCompanion(first.b, 'unknown', 'panda').reason === 'unknown', 'invalid species cannot be bought');
  check(B.normalise({ companions: ['fox', 'fox', 'unknown'] }).companions.join(',') === 'fox',
    'saved companions are validated without duplicating them');
}

// claw machine: a free try first, then 6 coins; a win pays the toy's value and joins the collection
{
  const c = B.newBuddy();
  check(c.clawFree === 1 && c.toys.length === 0, 'a new buddy has one free claw try and no toys');
  let t = B.clawTry(c);
  check(t.ok && t.free && t.b.clawFree === 0 && t.b.coins === 0, 'the first try is free');
  check(!B.clawTry(t.b).ok, 'with no coins and no free try, the claw says no');
  t = B.clawTry({ ...t.b, coins: 10 });
  check(t.ok && !t.free && t.b.coins === 10 - B.CLAW_COST, 'a try costs ' + B.CLAW_COST);
  const w = B.clawWin(t.b, 'panda', 1, false);
  check(w.value === B.TOY_VALUE && w.b.coins === t.b.coins + B.TOY_VALUE && w.isNew && B.toyCount(w.b, 'panda:1') === 1, 'a win pays the toy value and adds the toy');
  const w2 = B.clawWin(w.b, 'panda', 1, false);
  check(!w2.isNew && B.toyCount(w2.b, 'panda:1') === 2 && B.collectionSize(w2.b) === 1, 'a repeat is not new, and the collection counts kinds');
  check(B.clawWin(c, 'fox', 0, true).value === B.GOLD_VALUE, 'a golden toy pays more');
  check(B.normalise({ coins: 3 }).toys.length === 0 && B.normalise({ coins: 3 }).clawFree === 1, 'older buddies get the claw fields');
}

// the claw has a daily limit, and a rarity pyramid pays more at the top
{
  let b = { ...B.newBuddy(), coins: 500, clawFree: 0 };
  let tries = 0;
  b = { ...b, coins: 500 };
  for (let i = 0; i < 30; i++) { const r = B.clawTry(b, '2026-12-18'); if (!r.ok) { check(false, `no daily limit, but stopped because ${r.reason}`); break; } b = r.b; tries++; }
  check(tries === 30, `there is no daily limit on tries, got ${tries}`);
  check(B.clawTriesLeft(b, '2026-12-18') === Infinity, 'the machine never runs out of tries');
  const w = B.clawWin(b, 'unicorn', 0, false, 12, '2026-12-18');
  check(B.clawToday(w.b, '2026-12-18').taken.includes(12) && B.clawToday(w.b, '2026-12-19').taken.length === 0, 'a won toy stays out today only');
  const v = (sp, g) => B.clawWin(b, sp, 0, g, 1, '2026-12-18').value;
  check(v('panda', false) < v('tiger', false) && v('tiger', false) < v('unicorn', false) && v('unicorn', false) < v('fox', true), 'rarer toys pay more');
}

// ---- every pet has its own stage, hat and power
{
  let b = B.normalise({ coins: 600, own: ['crown', 'cap'], companions: ['fox', 'frog'] });
  check(B.petOf(b, 'fox').stage === 0 && B.petOf(b, 'fox').hat === null && B.petOf(b, 'fox').power === 0, 'a room pet starts as a baby with no hat');
  b = B.wear(b, 'crown', 'fox');
  check(B.petOf(b, 'fox').hat === 'crown' && b.hat === null && B.petOf(b, 'frog').hat === null, 'a hat goes on the chosen pet only');
  b = B.wear(b, 'cap');
  check(b.hat === 'cap' && B.petOf(b, 'fox').hat === 'crown', 'the main pet wears its own hat');
  check(B.wear(b, 'crown', 'fox').pets.fox.hat === null, 'wearing the same hat again takes it off that pet');
  check(B.wear(b, 'tophat', 'fox') === b, 'a hat that is not owned cannot be worn');
  const bought = B.buyHat(B.normalise({ coins: 100, companions: ['panda'] }), 'bow', 'panda');
  check(bought.ok && bought.b.coins === 85 && bought.b.pets.panda.hat === 'bow' && bought.b.hat === null, 'a new hat is bought and put on the chosen pet');
  const g = B.grow(b, 2000, 'fox');
  check(g.ok && B.petOf(g.b, 'fox').stage === 1 && g.b.stage === b.stage && g.b.coins === b.coins - 40, 'growing up charges coins and moves only the chosen pet');
  check(B.growInfo(g.b, 2000, 'frog').next.id === 1 && B.growInfo(g.b, 2000, 'fox').next.id === 2, 'each pet has its own next stage');
  check(!B.grow(B.normalise({ coins: 600, companions: ['fox'] }), 100, 'fox').ok, 'a room pet still needs the XP for its stage');
  const fed = B.feed(b, 'cake', 5, 'frog');
  check(fed.ok && fed.b.pets.frog.power === 9 && fed.b.power === b.power && B.power(fed.b, 100, 'frog') === 9 && B.power(fed.b, 100) === 10 + b.power, 'food adds power to the pet that ate it');
  check(B.canGrowAny(b, 2000, ['main', 'fox']) && !B.canGrowAny(b, 0, ['main', 'fox']), 'canGrowAny looks at every pet');
  const bad = B.normalise({ companions: ['fox'], pets: { fox: { stage: 9, hat: 'nothing', power: -4 }, panda: { stage: 2 } } });
  check(bad.pets.fox.stage === 3 && bad.pets.fox.hat === null && bad.pets.fox.power === 0 && !bad.pets.panda, 'saved pet records are cleaned up and only kept for owned pets');
  check(Object.keys(B.normalise({}).pets).length === 0, 'older profiles start with no room pet records');
}

console.log(fails ? `${fails} buddy check(s) failed` : 'Buddy checks passed.');
process.exit(fails ? 1 : 0);
