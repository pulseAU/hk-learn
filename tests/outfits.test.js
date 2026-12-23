import assert from 'node:assert/strict';
import * as B from '../js/buddy.js';

const rich = { ...B.newBuddy(), coins: 500, companions: ['fox'] };

// Buying an outfit puts it on the pet that was picked, and it's owned for good.
let r = B.buyOutfit(rich, 'bowtie', 'main');
assert.ok(r.ok);
assert.equal(r.b.coins, 500 - B.outfit('bowtie').cost);
assert.equal(B.petOf(r.b, 'main').outfit, 'bowtie');
assert.equal(B.petOf(r.b, 'fox').outfit, null, 'the other pet is not dressed');
assert.equal(B.buyOutfit(r.b, 'bowtie', 'fox').reason, 'owned');

// Another pet can wear it too without paying again, and taking it off works.
let b = B.wearOutfit(r.b, 'bowtie', 'fox');
assert.equal(B.petOf(b, 'fox').outfit, 'bowtie');
assert.equal(b.coins, r.b.coins);
b = B.wearOutfit(b, 'bowtie', 'fox');
assert.equal(B.petOf(b, 'fox').outfit, null);

// Can't wear what isn't owned, or buy without the coins.
assert.equal(B.wearOutfit(rich, 'wings', 'main'), rich);
assert.equal(B.buyOutfit({ ...rich, coins: 1 }, 'wings').reason, 'coins');
assert.equal(B.buyOutfit(rich, 'nope').reason, 'unknown');

// Hats and outfits are separate slots.
const both = B.buyHat(B.buyOutfit(rich, 'bell').b, 'crown').b;
assert.equal(B.petOf(both, 'main').hat, 'crown');
assert.equal(B.petOf(both, 'main').outfit, 'bell');

// Badges are for the child, one at a time.
let k = B.buyBadge(rich, 'rocket');
assert.ok(k.ok);
assert.equal(k.b.badge, 'rocket');
k = B.buyBadge(k.b, 'star');
assert.equal(k.b.badge, 'star');
assert.equal(B.pickBadge(k.b, 'rocket').badge, 'rocket');
assert.equal(B.pickBadge(k.b, 'star').badge, null);
assert.equal(B.pickBadge(rich, 'trophy'), rich, 'cannot pick a badge that is not owned');

// Saved records with unknown values are cleaned up, and older records get the new fields.
const n = B.normalise({ outfit: 'gone', badge: 'gone', companions: ['fox'], pets: { fox: { outfit: 'gone' } } });
assert.equal(n.outfit, null);
assert.equal(n.badge, null);
assert.equal(n.pets.fox.outfit, null);
assert.equal(B.normalise({}).badge, null);
console.log('Outfit and badge checks passed.');
