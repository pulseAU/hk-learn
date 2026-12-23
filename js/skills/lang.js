// Helpers for the Chinese and English skills. Language questions come from banks of
// hand written items, not from arithmetic, so each skill is a list of items plus a
// few rules for turning one item into a multiple choice question.
//
// An item is Q(text, answer, wrongs, tier, more)
//   text    the question. A plain string is used as it is in both languages. A bilingual
//           object { zh, en } is used when the instruction itself differs.
//   answer  the right option
//   wrongs  other options, as an array or 'a|b|c'. A wrong option can carry a slip tag with
//           a tilde, e.g. 'went~tense-mix'. Tags the item leaves out fall back to the skill's tag.
//   tier    1, 2 or 3. Level 1 draws on tier 1 and 2, level 2 on all tiers, level 3 on tier 2 and 3.
//   more    { v: visual, p: passage, h: hint, e: explanation, x: [other right answers to keep out] }

import { bi, makeChoices } from '../util.js';

export const same = (s) => bi(s, s);
const toBi = (x) => (x && typeof x === 'object' ? x : same(String(x)));

export const Q = (t, a, w, d = 2, more = {}) => ({ t, a, w: Array.isArray(w) ? w : w ? w.split('|') : [], d, ...more });

// Level 1 uses tiers 1 and 2, level 2 uses everything, level 3 uses tiers 2 and 3.
// A skill needs at least eight items in each of those, which the tests check.
export function tierPool(items, level) {
  if (level === 2) return items;
  const want = level === 1 ? [1, 2] : [2, 3];
  const own = items.filter((i) => want.includes(i.d));
  return own.length >= 8 ? own : items;
}

const parseWrong = (w, dflt) => {
  if (Array.isArray(w)) return { label: w[0], tag: w[1] || dflt };
  const i = String(w).lastIndexOf('~');
  return i > 0 ? { label: w.slice(0, i), tag: w.slice(i + 1) } : { label: w, tag: dflt };
};

// One skill from a bank of items.
//   ask    default question text when an item has none
//   hint   default hint
//   tag    default slip tag for wrong options
//   auto   top up wrong options with answers from other items in the same group (item.g)
export function itemSkill({ id, grade, strand, name, ask, hint, tag, items, secs, auto = false, explain }) {
  return {
    id, grade, strand, name, ...(secs ? { secs } : {}),
    gen(r, level) {
      const it = r.pick(tierPool(items, level));
      const dflt = it.tag || tag;
      let wrongs = r.shuffle(it.w.map((w) => parseWrong(w, dflt)));
      if (auto && wrongs.length < 3) {
        const banned = new Set([it.a, ...(it.x || []), ...wrongs.map((w) => w.label)]);
        const extra = r.shuffle(items.filter((o) => o !== it && o.g === it.g).map((o) => o.a)).filter((a) => !banned.has(a));
        wrongs = wrongs.concat(extra.slice(0, 3 - wrongs.length).map((label) => ({ label, tag: dflt })));
      }
      const choices = makeChoices(r, { label: it.a }, wrongs.slice(0, 3), 4);
      const q = {
        kind: 'choice',
        text: toBi(it.t != null ? it.t : ask),
        choices,
        hint: toBi(it.h || hint),
        explain: toBi(it.e || (explain ? explain(it) : bi(`正確答案是「${it.a}」。`, `The answer is "${it.a}".`))),
      };
      if (it.v) q.visual = it.v;
      if (it.p) q.passage = toBi(it.p);
      if (it.listen) q.readAloud = it.listen;
      if (it.lo) q.listenOnly = true;
      return q;
    },
  };
}

// A skill from pairs such as opposites or words that mean nearly the same.
//   pairs   [x, y, tier, alsoRight] where alsoRight lists other words that would also be right
//   fwd     (x) => question text asking for y
//   rev     (y) => question text asking for x. Leave it out for one way only
export function pairSkill({ id, grade, strand, name, pairs, fwd, rev, hint, tag, secs, explain }) {
  const items = [];
  for (const [x, y, d = 2, also = []] of pairs) {
    items.push(Q(fwd(x), y, [], d, { g: 'f', x: also, e: explain ? explain(x, y) : undefined }));
    if (rev) items.push(Q(rev(y), x, [], d, { g: 'r', x: [], e: explain ? explain(x, y) : undefined }));
  }
  return itemSkill({ id, grade, strand, name, hint, tag, secs, items, auto: true });
}

// Wrong options for a pair skill come from the other pairs, so a word that is also a fair answer
// must be listed as `alsoRight` in its pair, and no other pair should hold it as a second word.
export const ZH = (s) => s;

// Reading comprehension. Each passage has a few questions. A question is [text, answer, wrongs, tier, explanation].
// Reading takes longer than other questions, so a skill can set its own target seconds.
export function readSkill({ id, grade, strand, name, hint, tag, passages, secs = 60 }) {
  const items = passages.flatMap(({ title, text, visual, qs }) =>
    qs.map(([t, a, w, d, e]) => Q(t, a, w, d, { p: title ? `${title}\n${text}` : text, v: visual, e })));
  return itemSkill({ id, grade, strand, name, hint, tag, secs, items });
}
