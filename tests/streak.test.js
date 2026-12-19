import assert from 'node:assert/strict';
import { advance, claim, resetClaims, nextMilestone, shown, freshBank, MILESTONES, MAX_FREEZES } from '../js/streak.js';

const d = { today: '2026-12-20', yesterday: '2026-12-19', dayBefore: '2026-12-18' };

// A new child starts a streak of one.
let r = advance({ count: 0, last: '' }, freshBank(), d);
assert.equal(r.days.count, 1);
assert.equal(r.first, true);

// Same day again changes nothing.
r = advance({ count: 4, last: d.today }, freshBank(), d);
assert.equal(r.newDay, false);
assert.equal(r.days.count, 4);

// Yesterday carries on.
r = advance({ count: 4, last: d.yesterday }, freshBank(), d);
assert.equal(r.days.count, 5);
assert.equal(r.froze, false);

// One missed day is covered by a freeze, and the freeze is used up.
r = advance({ count: 6, last: d.dayBefore }, { freezes: 1, claimed: [] }, d);
assert.equal(r.days.count, 7);
assert.equal(r.froze, true);
assert.equal(r.bank.freezes, 0);

// With no freeze the streak restarts.
r = advance({ count: 6, last: d.dayBefore }, { freezes: 0, claimed: [3] }, d);
assert.equal(r.days.count, 1);

// Two missed days break it even with a freeze.
r = advance({ count: 6, last: '2026-12-17' }, { freezes: 2, claimed: [] }, d);
assert.equal(r.days.count, 1);
assert.equal(r.bank.freezes, 2);

// Milestones pay once, and a week earns a freeze, capped.
let c = claim(3, { freezes: 0, claimed: [] });
assert.deepEqual(c.won.map((m) => m.days), [3]);
c = claim(3, c.bank);
assert.equal(c.won.length, 0, 'a milestone pays only once');
c = claim(7, c.bank);
assert.equal(c.bank.freezes, 1);
c = claim(30, { freezes: 2, claimed: [3, 7, 14] });
assert.equal(c.bank.freezes, MAX_FREEZES, 'freezes are capped');
// Skipping ahead pays every milestone passed.
assert.equal(claim(14, { freezes: 0, claimed: [] }).won.length, 3);

// A broken streak lets the milestones be earned again.
assert.deepEqual(resetClaims({ freezes: 1, claimed: [3, 7] }, 1).claimed, []);
assert.deepEqual(resetClaims({ freezes: 1, claimed: [3, 7] }, 8).claimed, [3, 7]);

assert.equal(nextMilestone(0).days, 3);
assert.equal(nextMilestone(7).days, 14);
assert.equal(nextMilestone(100), null);

// What the bar shows.
assert.equal(shown({ count: 5, last: d.today }, freshBank(), d), 5);
assert.equal(shown({ count: 5, last: d.yesterday }, freshBank(), d), 5);
assert.equal(shown({ count: 5, last: d.dayBefore }, { freezes: 1, claimed: [] }, d), 5);
assert.equal(shown({ count: 5, last: d.dayBefore }, { freezes: 0, claimed: [] }, d), 0);
assert.ok(MILESTONES.every((m, i) => i === 0 || m.days > MILESTONES[i - 1].days));
console.log('Streak checks passed.');
