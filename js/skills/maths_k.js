// Maths skills for kindergarten (K1, K2, K3). Grade numbers are -2, -1 and 0.
//
// The EDB Kindergarten Education Curriculum Guide (2017) asks for play and
// concrete things, one idea at a time, and says repetitive drilling puts
// children off. It does not set targets class by class. So these skills follow
// the guide's early maths objectives (compare, sort, count, shapes, position,
// time) and the order local kindergartens use to get children ready for the
// EDB Primary 1 units (numbers to 10, then 20, then adding within 18).
//
// Children answer by tapping a picture or a number. Nothing here needs writing.

import { bi, makeChoices, clockLabel, numChoices } from '../util.js';

const LOCAL_COUNT = [
  ['🥟', bi('茶樓裏有多少個點心？', 'How many dumplings are there at yum cha?')],
  ['⛴️', bi('海港裏有多少艘渡輪？', 'How many ferries are in the harbour?')],
  ['🚌', bi('巴士總站有多少輛巴士？', 'How many buses are at the bus terminus?')],
  ['🏮', bi('中秋燈會有多少盞燈籠？', 'How many lanterns are at the Mid-Autumn display?')],
  ['🍊', bi('街市攤檔有多少個橙？', 'How many oranges are at the market stall?')],
];

const EMOJI = ['🍎', '⭐', '🐟', '🚌', '🍪', '🐥', '🎈', '🐶', '🌸', '🚗', '🍓', '🦆'];

export const SHAPE = {
  circle: bi('圓形', 'Circle'),
  square: bi('正方形', 'Square'),
  triangle: bi('三角形', 'Triangle'),
  rectangle: bi('長方形', 'Rectangle'),
  pentagon: bi('五邊形', 'Pentagon'),
  hexagon: bi('六邊形', 'Hexagon'),
};
export const SIDES = { circle: 0, triangle: 3, square: 4, rectangle: 4, pentagon: 5, hexagon: 6 };
export const SOLID = {
  sphere: bi('球體', 'Sphere'),
  cylinder: bi('圓柱體', 'Cylinder'),
  cone: bi('圓錐體', 'Cone'),
  cube: bi('正方體', 'Cube'),
  cuboid: bi('長方體', 'Cuboid'),
  pyramid: bi('角錐體', 'Pyramid'),
};

// ---------------------------------------------------------------- K1

const k1Count = {
  id: 'k1-count', grade: -2, strand: 'number',
  name: bi('數數', 'Counting'),
  gen(r, l) {
    const n = l === 1 ? r.int(1, 3) : l === 2 ? r.int(2, 5) : r.int(5, 10);
    const [emoji, text] = r.pick(LOCAL_COUNT);
    return {
      kind: 'choice',
      text,
      visual: { type: 'emoji', emoji, n, group: l === 3 && n > 5 ? 5 : 0 },
      choices: numChoices(r, n, [[n - 1, 'off-by-one'], [n + 1, 'off-by-one'], [n + 2]], 1),
      hint: bi('用手指逐個點，一邊點一邊數。', 'Point to each one with your finger as you count.'),
      explain: bi(`一共有 ${n} 個。`, `There are ${n}.`),
    };
  },
};

const SIDE = { left: bi('左邊', 'The left side'), right: bi('右邊', 'The right side'), same: bi('一樣多', 'The same') };

const k1More = {
  id: 'k1-more', grade: -2, strand: 'number',
  name: bi('多與少', 'More and fewer'),
  gen(r, l) {
    const max = l === 1 ? 5 : l === 2 ? 7 : 9;
    let a, b;
    for (;;) {
      a = r.int(1, max); b = r.int(1, max);
      if (l === 1 && Math.abs(a - b) < 2) continue;
      if (l === 2 && a === b) continue;
      if (l === 3 && a === b && !r.chance(0.35)) continue;
      break;
    }
    const e1 = r.pick(EMOJI);
    const e2 = l === 3 ? r.pick(EMOJI) : e1;
    const more = l === 1 ? true : r.chance(0.5);
    const right = a === b ? 'same' : (more ? (a > b ? 'left' : 'right') : (a < b ? 'left' : 'right'));
    const other = right === 'left' ? 'right' : 'left';
    const wrongs = [];
    if (right !== 'same') wrongs.push({ label: SIDE[other], tag: 'more-for-fewer' }, { label: SIDE.same });
    else wrongs.push({ label: SIDE.left }, { label: SIDE.right });
    return {
      kind: 'choice',
      text: more ? bi('哪一邊的比較多？', 'Which side has more?') : bi('哪一邊的比較少？', 'Which side has fewer?'),
      visual: { type: 'groups', groups: [{ emoji: e1, n: a }, { emoji: e2, n: b }] },
      choices: makeChoices(r, { label: SIDE[right] }, wrongs, 3),
      hint: bi('一個配一個。哪一邊有剩下，哪一邊就比較多。', 'Match them one to one. The side with some left over has more.'),
      explain: a === b ? bi(`兩邊都是 ${a} 個，一樣多。`, `Both sides have ${a}, so they are the same.`) : bi(`左邊 ${a} 個，右邊 ${b} 個。`, `The left has ${a} and the right has ${b}.`),
    };
  },
};

const k1Size = {
  id: 'k1-size', grade: -2, strand: 'measures',
  name: bi('長短與高矮', 'Long, short, tall'),
  gen(r, l) {
    const vert = l > 1 && r.chance(0.5);
    const top = vert ? 10 : 12;
    const big = l === 1 ? true : r.chance(0.5);
    let lens;
    if (l === 3) lens = r.shuffle(Array.from({ length: top - 2 }, (_, i) => i + 3)).slice(0, 3);
    else {
      const a = r.int(3, top);
      let b;
      for (;;) {
        b = r.int(3, top);
        if (l === 1 && Math.abs(a - b) < 4) continue;
        if (l === 2 && a === b && !r.chance(0.15)) continue;
        break;
      }
      lens = [a, b];
    }
    const labels = ['A', 'B', 'C'];
    const items = lens.map((len, i) => ({ len, label: labels[i] }));
    const target = big ? Math.max(...lens) : Math.min(...lens);
    const tied = lens.length === 2 && lens[0] === lens[1];
    const SAME = vert ? bi('一樣高', 'The same') : bi('一樣長', 'The same');
    let correct, wrongs;
    if (tied) {
      correct = SAME; wrongs = [{ label: 'A' }, { label: 'B' }];
    } else {
      const opp = big ? Math.min(...lens) : Math.max(...lens);
      const idx = (x) => lens.indexOf(x);
      correct = labels[idx(target)];
      wrongs = lens.map((len, i) => ({ label: labels[i], tag: len === opp ? 'size-mixup' : undefined })).filter((w) => w.label !== correct);
      if (lens.length === 2) wrongs.push({ label: SAME });
    }
    const word = vert ? (big ? bi('高', 'taller') : bi('矮', 'shorter')) : (big ? bi('長', 'longer') : bi('短', 'shorter'));
    const sup = lens.length === 3;
    const wordSup = vert ? (big ? bi('最高', 'tallest') : bi('最矮', 'shortest')) : (big ? bi('最長', 'longest') : bi('最短', 'shortest'));
    const w = sup ? wordSup : word;
    return {
      kind: 'choice',
      text: sup ? bi(`哪一條${w.zh}？`, `Which bar is the ${w.en}?`) : bi(`哪一條比較${w.zh}？`, `Which bar is ${w.en}?`),
      visual: { type: 'bars', items, dir: vert ? 'v' : 'h' },
      choices: makeChoices(r, { label: correct }, wrongs, 3),
      hint: vert ? bi('看看哪一條升得比較高。', 'Look at which one reaches higher.') : bi('看看哪一條伸得比較遠。', 'Look at which one stretches further.'),
      explain: tied ? bi(`兩條${SAME.zh}。`, `The two bars are the same ${vert ? 'height' : 'length'}.`) : bi(`答案是 ${typeof correct === 'string' ? correct : ''}。`, `The answer is ${typeof correct === 'string' ? correct : ''}.`),
    };
  },
};

const k1Shape = {
  id: 'k1-shape', grade: -2, strand: 'shape',
  name: bi('認識圖形', 'Flat shapes'),
  gen(r, l) {
    const pool = l === 1 ? ['circle', 'square', 'triangle'] : ['circle', 'square', 'triangle', 'rectangle'];
    const s = l === 3 ? r.pick(['triangle', 'square', 'rectangle']) : r.pick(pool);
    const color = r.int(0, 4);
    if (l === 3) {
      const n = SIDES[s];
      return {
        kind: 'choice',
        text: bi('這個圖形有多少條邊？', 'How many sides does this shape have?'),
        visual: { type: 'shape', shape: s, color },
        choices: numChoices(r, n, [[n - 1, 'off-by-one'], [n + 1, 'off-by-one'], [0]], 0),
        hint: bi('用手指沿着邊走一圈，每走過一條直直的邊就數一個。', 'Trace around the edge with your finger. Count each straight side.'),
        explain: bi(`${SHAPE[s].zh}有 ${n} 條邊。`, `A ${SHAPE[s].en.toLowerCase()} has ${n} sides.`),
      };
    }
    const wrongs = pool.filter((x) => x !== s).map((x) => ({ label: SHAPE[x], tag: 'shape-names' }));
    return {
      kind: 'choice',
      text: bi('這是甚麼圖形？', 'What shape is this?'),
      visual: { type: 'shape', shape: s, color },
      choices: makeChoices(r, { label: SHAPE[s] }, r.shuffle(wrongs), l === 1 ? 3 : 4),
      hint: bi('圓形圓圓的，沒有角。三角形有三條邊，正方形有四條一樣長的邊。', 'A circle is round with no corners. A triangle has three sides. A square has four sides that are all the same.'),
      explain: bi(`這是${SHAPE[s].zh}。`, `This is a ${SHAPE[s].en.toLowerCase()}.`),
    };
  },
};

const k1Pattern = {
  id: 'k1-pattern', grade: -2, strand: 'number',
  name: bi('圖案的規律', 'Patterns'),
  gen(r, l) {
    const [A, B, C] = r.shuffle(['🔴', '🔵', '🟡', '🟢', '🟣', '🟠', '⭐', '🍎', '🐶', '🐱']).slice(0, 3);
    let unit, shown;
    if (l === 1) { unit = [A, B]; shown = 5; }
    else if (l === 2) { unit = r.pick([[A, A, B], [A, B, C]]); shown = unit.length * 2 - 1; }
    else { unit = r.pick([[A, B, B], [A, A, B, B], [A, B, C, B]]); shown = unit.length * 2 - 1; }
    const seq = Array.from({ length: shown + 1 }, (_, i) => unit[i % unit.length]);
    const answer = seq[shown];
    const items = [...seq.slice(0, shown), '❓'];
    const wrongs = [A, B, C].filter((x) => x !== answer).map((x) => ({ label: x, tag: 'pattern-repeat' }));
    return {
      kind: 'choice',
      text: bi('接下來是哪一個？', 'What comes next?'),
      visual: { type: 'row', items },
      choices: makeChoices(r, { label: answer }, wrongs, 3),
      hint: bi('找出重複出現的一組，一邊指一邊讀出來。', 'Find the group that repeats. Say it out loud as you point.'),
      explain: bi(`圖案一直重複，下一個是 ${answer}。`, `The pattern keeps repeating, so ${answer} comes next.`),
    };
  },
};

// ---------------------------------------------------------------- K2

const k2Count = {
  id: 'k2-count', grade: -1, strand: 'number',
  name: bi('數數（二）', 'Counting further'),
  gen(r, l) {
    const n = l === 1 ? r.int(4, 8) : l === 2 ? r.int(6, 10) : r.int(9, 15);
    const [emoji, text] = r.pick(LOCAL_COUNT);
    return {
      kind: 'choice',
      text,
      visual: { type: 'emoji', emoji, n, group: l >= 2 && n > 5 ? 5 : 0 },
      choices: numChoices(r, n, [[n - 1, 'off-by-one'], [n + 1, 'off-by-one'], [n + 2]], 1),
      hint: bi('五個五個一組來數，會更容易。', 'Count in groups of five. It is easier that way.'),
      explain: bi(`一共有 ${n} 個。`, `There are ${n}.`),
    };
  },
};

const k2Order = {
  id: 'k2-order', grade: -1, strand: 'number',
  name: bi('數的次序', 'Number order'),
  gen(r, l) {
    if (l === 1) {
      const after = r.chance(0.5), n = r.int(2, 9);
      const ans = after ? n + 1 : n - 1;
      return {
        kind: 'choice',
        text: after ? bi(`${n} 後面是哪一個數？`, `Which number comes right after ${n}?`) : bi(`${n} 前面是哪一個數？`, `Which number comes right before ${n}?`),
        choices: numChoices(r, ans, [[after ? n - 1 : n + 1, 'before-after-mixup'], [after ? n + 2 : n - 2]], 1),
        hint: bi('由 1 開始數：1、2、3⋯⋯，看看哪個數緊接着。', 'Count from 1. See which number comes right next.'),
        explain: bi(`答案是 ${ans}。`, `The answer is ${ans}.`),
      };
    }
    if (l === 2) {
      const nums = r.shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]).slice(0, 3);
      const big = r.chance(0.5), target = big ? Math.max(...nums) : Math.min(...nums);
      return {
        kind: 'choice',
        text: big ? bi('哪一個數最大？', 'Which number is the biggest?') : bi('哪一個數最小？', 'Which number is the smallest?'),
        choices: makeChoices(r, { label: String(target) }, nums.filter((n) => n !== target).map((n) => ({ label: String(n) })), 3),
        hint: bi('數數看，越後面說到的數越大。', 'When you count, the numbers you say later are bigger.'),
        explain: bi(`${big ? '最大' : '最小'}的數是 ${target}。`, `The ${big ? 'biggest' : 'smallest'} number is ${target}.`),
      };
    }
    const down = r.chance(0.4), start = down ? r.int(7, 20) : r.int(1, 14);
    const len = 5, hide = r.int(1, 3);
    const seq = Array.from({ length: len }, (_, i) => (down ? start - i : start + i));
    const ans = seq[hide];
    const items = seq.map((x, i) => (i === hide ? '❓' : String(x)));
    return {
      kind: 'choice',
      text: bi('缺了哪一個數？', 'Which number is missing?'),
      visual: { type: 'row', items },
      choices: numChoices(r, ans, [[ans + 1, 'off-by-one'], [ans - 1, 'off-by-one']], 0),
      hint: down ? bi('這些數愈來愈小，一個一個倒數。', 'The numbers get smaller. Count back one at a time.') : bi('這些數愈來愈大，一個一個數上去。', 'The numbers get bigger. Count on one at a time.'),
      explain: bi(`缺的數是 ${ans}。`, `The missing number is ${ans}.`),
    };
  },
};

const k2Add = {
  id: 'k2-add', grade: -1, strand: 'number',
  name: bi('加一加（10以內）', 'Putting together'),
  gen(r, l) {
    const max = l === 1 ? 5 : 10;
    let a, b;
    for (;;) { a = r.int(1, max - 1); b = r.int(1, max - 1); if (a + b <= max) break; }
    const s = a + b;
    const wrongs = [[s - 1, 'off-by-one'], [s + 1, 'off-by-one'], [a, 'count-first-group-only'], [Math.abs(a - b), 'plus-minus-mixup']];
    if (l === 3) {
      return {
        kind: 'choice',
        text: bi(`${a} + ${b} = ?`, `${a} + ${b} = ?`),
        choices: numChoices(r, s, wrongs, 0),
        hint: bi(`由 ${a} 開始，再向前數 ${b} 個。`, `Start at ${a} and count on ${b} more.`),
        explain: bi(`${a} + ${b} = ${s}`, `${a} + ${b} = ${s}`),
      };
    }
    const e1 = r.pick(EMOJI);
    let e2 = r.pick(EMOJI);
    if (e2 === e1) e2 = EMOJI[(EMOJI.indexOf(e1) + 1) % EMOJI.length];
    return {
      kind: 'choice',
      text: bi('兩邊加起來，一共有多少個？', 'Put both sides together. How many altogether?'),
      visual: { type: 'groups', groups: [{ emoji: e1, n: a }, { emoji: e2, n: b }] },
      choices: numChoices(r, s, wrongs, 1),
      hint: bi('先數左邊，再接着數右邊。', 'Count the left side, then keep counting on the right side.'),
      explain: bi(`${a} 個和 ${b} 個，一共 ${s} 個。`, `${a} and ${b} make ${s}.`),
    };
  },
};

const k2Take = {
  id: 'k2-take', grade: -1, strand: 'number',
  name: bi('拿走了，剩下多少', 'Taking away'),
  gen(r, l) {
    const max = l === 1 ? 5 : 10;
    const n = r.int(3, max), k = r.int(1, n - 1), left = n - k;
    const wrongs = [[n, 'counts-crossed'], [left + 1, 'off-by-one'], [left - 1, 'off-by-one'], [n + k, 'plus-minus-mixup']];
    if (l === 3) {
      const name = r.pick([bi('小明', 'Ming'), bi('阿欣', 'Yan'), bi('小美', 'Mei')]);
      const e = r.pick(['🍪', '🍓', '🍎', '🎈']);
      return {
        kind: 'choice',
        text: bi(`${name.zh}有 ${n} 個${e}，給了朋友 ${k} 個。還剩下多少個？`, `${name.en} has ${n} ${e} and gives ${k} to a friend. How many are left?`),
        visual: { type: 'emoji', emoji: e, n },
        choices: numChoices(r, left, wrongs, 0),
        hint: bi(`在圖中劃走 ${k} 個，再數剩下的。`, `Cover ${k} of them in the picture, then count what is left.`),
        explain: bi(`${n} 拿走 ${k}，剩下 ${left}。`, `${n} take away ${k} leaves ${left}.`),
      };
    }
    const e = r.pick(EMOJI);
    return {
      kind: 'choice',
      text: bi('有些被劃走了。還剩下多少個？', 'Some have been crossed out. How many are left?'),
      visual: { type: 'emoji', emoji: e, n, cross: k },
      choices: numChoices(r, left, wrongs, 1),
      hint: bi('只數沒有被劃走的。', 'Only count the ones that are not crossed out.'),
      explain: bi(`${n} 個劃走 ${k} 個，剩下 ${left} 個。`, `${n} with ${k} crossed out leaves ${left}.`),
    };
  },
};

const k2Solid = {
  id: 'k2-solid', grade: -1, strand: 'shape',
  name: bi('認識立體圖形', 'Solid shapes'),
  gen(r, l) {
    const pool = l === 1 ? ['sphere', 'cube', 'cylinder'] : l === 2 ? ['sphere', 'cube', 'cylinder', 'cone'] : ['cube', 'cuboid', 'cylinder', 'cone', 'pyramid'];
    const s = r.pick(pool);
    const wrongs = r.shuffle(pool.filter((x) => x !== s)).map((x) => ({ label: SOLID[x], tag: 'shape-names' }));
    return {
      kind: 'choice',
      text: bi('這個立體圖形叫甚麼名字？', 'What is this solid called?'),
      visual: { type: 'solid', solid: s },
      choices: makeChoices(r, { label: SOLID[s] }, wrongs, l === 1 ? 3 : 4),
      hint: bi('想一想：球會滾，盒子有平的面，罐頭是圓柱體。', 'Think of a ball, a box and a tin can. A ball rolls, a box has flat faces and a tin is a cylinder.'),
      explain: bi(`這是${SOLID[s].zh}。`, `This is a ${SOLID[s].en.toLowerCase()}.`),
    };
  },
};

const k2Sides = {
  id: 'k2-sides', grade: -1, strand: 'shape',
  name: bi('邊與角', 'Sides and corners'),
  gen(r, l) {
    if (l === 3) {
      const pick = r.pick([['triangle', 3], ['pentagon', 5], ['hexagon', 6], ['circle', 0]]);
      const [s, n] = pick;
      const pool = ['triangle', 'square', 'circle', 'pentagon', 'hexagon'];
      const text = n === 0 ? bi('哪一個圖形沒有角？', 'Which shape has no corners?') : bi(`哪一個圖形有 ${n} 條邊？`, `Which shape has ${n} sides?`);
      return {
        kind: 'choice', text,
        choices: makeChoices(r, { label: SHAPE[s] }, r.shuffle(pool.filter((x) => x !== s)).map((x) => ({ label: SHAPE[x], tag: 'shape-names' })), 4),
        hint: bi('數一數每個圖形有多少條直直的邊。圓形是圓圓的。', 'Count the straight sides of each shape. A circle is round.'),
        explain: bi(`答案是${SHAPE[s].zh}。`, `The answer is the ${SHAPE[s].en.toLowerCase()}.`),
      };
    }
    const pool = l === 1 ? ['triangle', 'square', 'rectangle'] : ['triangle', 'square', 'rectangle', 'pentagon'];
    const s = r.pick(pool), n = SIDES[s];
    const corners = l === 1;
    return {
      kind: 'choice',
      text: corners ? bi('這個圖形有多少個角？', 'How many corners does this shape have?') : bi('這個圖形有多少條邊？', 'How many sides does this shape have?'),
      visual: { type: 'shape', shape: s, color: r.int(0, 4) },
      choices: numChoices(r, n, [[n - 1, 'off-by-one'], [n + 1, 'off-by-one']], 0),
      hint: corners ? bi('角是兩條邊相遇的尖尖位置。逐個點着數。', 'A corner is where two sides meet. Touch each one as you count.') : bi('沿着邊走一圈，逐條邊數。', 'Trace around the edge and count each side.'),
      explain: bi(`${SHAPE[s].zh}有 ${n} 條邊和 ${n} 個角。`, `A ${SHAPE[s].en.toLowerCase()} has ${n} sides and ${n} corners.`),
    };
  },
};

// ---------------------------------------------------------------- K3

const k3Tenframe = {
  id: 'k3-tenframe', grade: 0, strand: 'number',
  name: bi('數到 20（十格圖）', 'Counting to 20 with ten-frames'),
  gen(r, l) {
    if (l === 1) {
      const n = r.int(3, 10);
      return {
        kind: 'choice', text: bi('十格圖裏有多少個圓點？', 'How many dots are in the ten-frame?'),
        visual: { type: 'tenframe', n, frames: 1 },
        choices: numChoices(r, n, [[n - 1, 'off-by-one'], [n + 1, 'off-by-one'], [10]], 1),
        hint: bi('一行有 5 格。一整行滿了就是 5。', 'Each row has 5 boxes. A full row is 5.'),
        explain: bi(`有 ${n} 個點。`, `There are ${n} dots.`),
      };
    }
    const n = r.int(11, 20);
    if (l === 2) {
      return {
        kind: 'choice', text: bi('一共有多少個圓點？', 'How many dots are there altogether?'),
        visual: { type: 'tenframe', n, frames: 2 },
        choices: numChoices(r, n, [[n - 1, 'off-by-one'], [n + 1, 'off-by-one'], [10]], 1),
        hint: bi('左邊滿了是 10，再數右邊多出來的。', 'A full frame is 10. Then count the extra ones on the right.'),
        explain: bi(`10 再加 ${n - 10}，是 ${n}。`, `10 and ${n - 10} more makes ${n}.`),
      };
    }
    return {
      kind: 'choice', text: bi('除了滿了的一格（10 個），還有多少個？', 'Apart from the full frame of 10, how many more dots are there?'),
      visual: { type: 'tenframe', n, frames: 2 },
      choices: numChoices(r, n - 10, [[n, 'counts-all'], [n - 9, 'off-by-one'], [n - 11, 'off-by-one']], 0),
      hint: bi('左邊 10 個已經滿了，只數右邊的。', 'The left frame is full with 10. Only count the right one.'),
      explain: bi(`${n} = 10 + ${n - 10}`, `${n} = 10 + ${n - 10}`),
    };
  },
};

const k3Bond = {
  id: 'k3-bond', grade: 0, strand: 'number',
  name: bi('湊十', 'Making ten'),
  gen(r, l) {
    if (l === 3) {
      const n = r.int(11, 19), need = 20 - n;
      return {
        kind: 'choice', text: bi('還要加多少個，才夠 20 個？', 'How many more dots to make 20?'),
        visual: { type: 'tenframe', n, frames: 2 },
        choices: numChoices(r, need, [[n, 'counts-filled'], [need + 1, 'off-by-one'], [need - 1, 'off-by-one']], 1),
        hint: bi('數數看，空格有多少個。', 'Count the empty boxes.'),
        explain: bi(`${n} + ${need} = 20`, `${n} + ${need} = 20`),
      };
    }
    const n = l === 1 ? r.int(3, 9) : r.int(1, 9), need = 10 - n;
    const empty = l === 1 && r.chance(0.5);
    return {
      kind: 'choice', text: empty ? bi('十格圖裏有多少個空格？', 'How many empty boxes are in the ten-frame?') : bi('還要加多少個，才夠 10 個？', 'How many more dots to make 10?'),
      visual: { type: 'tenframe', n, frames: 1 },
      choices: numChoices(r, need, [[n, 'counts-filled'], [need + 1, 'off-by-one'], [need - 1, 'off-by-one']], 1),
      hint: bi('數數看，空格有多少個。', 'Count the empty boxes.'),
      explain: bi(`${n} + ${need} = 10`, `${n} + ${need} = 10`),
    };
  },
};

const k3Add = {
  id: 'k3-add', grade: 0, strand: 'number',
  name: bi('加法', 'Adding'),
  gen(r, l) {
    let a, b;
    if (l === 3) { a = r.int(6, 9); b = r.int(11 - a, 9); }
    else for (;;) { a = r.int(1, 9); b = r.int(1, 9); if (a + b <= 10) break; }
    const s = a + b;
    const name = r.pick([bi('小明', 'Ming'), bi('阿欣', 'Yan'), bi('小美', 'Mei')]);
    const e = r.pick(['🍪', '🍓', '🍎', '🎈', '⭐']);
    const story = l === 1 && r.chance(0.5);
    const need = 10 - a;
    return {
      kind: 'choice',
      text: story ? bi(`${name.zh}有 ${a} 個${e}，再拿到 ${b} 個。一共有多少個？`, `${name.en} has ${a} ${e} and gets ${b} more. How many altogether?`) : bi(`${a} + ${b} = ?`, `${a} + ${b} = ?`),
      choices: numChoices(r, s, [[s - 1, 'off-by-one'], [s + 1, 'off-by-one'], [Math.abs(a - b), 'plus-minus-mixup'], [a]], 0),
      hint: l === 3 ? bi(`先湊成 10。${a} + ${need} = 10，再加 ${b - need}。`, `Make a ten first. ${a} + ${need} = 10, then add ${b - need} more.`) : bi(`由 ${a} 開始，再向前數 ${b} 個。`, `Start at ${a} and count on ${b} more.`),
      explain: bi(`${a} + ${b} = ${s}`, `${a} + ${b} = ${s}`),
    };
  },
};

const k3Sub = {
  id: 'k3-sub', grade: 0, strand: 'number',
  name: bi('減法', 'Subtracting'),
  gen(r, l) {
    const top = l === 3 ? r.int(11, 18) : r.int(4, 10);
    const k = l === 3 ? r.int(3, 9) : r.int(1, top - 1);
    const left = top - k;
    const wrongs = [[left + 1, 'off-by-one'], [left - 1, 'off-by-one'], [top + k, 'plus-minus-mixup'], [k]];
    if (l === 1) {
      const e = r.pick(EMOJI);
      return {
        kind: 'choice', text: bi(`有 ${top} 個，拿走 ${k} 個，還剩下多少個？`, `There are ${top}. Take away ${k}. How many are left?`),
        visual: { type: 'emoji', emoji: e, n: top, cross: k, group: top > 5 ? 5 : 0 },
        choices: numChoices(r, left, wrongs, 0),
        hint: bi('只數沒有被劃走的。', 'Only count the ones that are not crossed out.'),
        explain: bi(`${top} − ${k} = ${left}`, `${top} − ${k} = ${left}`),
      };
    }
    return {
      kind: 'choice', text: bi(`${top} − ${k} = ?`, `${top} − ${k} = ?`),
      choices: numChoices(r, left, wrongs, 0),
      hint: bi(`由 ${top} 開始，向後倒數 ${k} 個。`, `Start at ${top} and count back ${k}.`),
      explain: bi(`${top} − ${k} = ${left}`, `${top} − ${k} = ${left}`),
    };
  },
};

const k3Numline = {
  id: 'k3-numline', grade: 0, strand: 'number',
  name: bi('20以內的數', 'Numbers to 20'),
  gen(r, l) {
    if (l === 1) {
      const n = r.int(2, 18);
      return {
        kind: 'choice', text: bi(`哪一個數在 ${n - 1} 和 ${n + 1} 的中間？`, `Which number is between ${n - 1} and ${n + 1}?`),
        choices: numChoices(r, n, [[n - 2, 'before-after-mixup'], [n + 2, 'before-after-mixup']], 0),
        hint: bi(`數一數：${n - 1}、？、${n + 1}。`, `Count on. ${n - 1}, ?, ${n + 1}.`),
        explain: bi(`中間的數是 ${n}。`, `The number in the middle is ${n}.`),
      };
    }
    if (l === 2) {
      const start = r.int(6, 20);
      const seq = [start, start - 1, start - 2, start - 3];
      const hide = r.int(1, 2);
      const ans = seq[hide];
      return {
        kind: 'choice', text: bi('倒數。缺了哪一個數？', 'Count back. Which number is missing?'),
        visual: { type: 'row', items: seq.map((x, i) => (i === hide ? '❓' : String(x))) },
        choices: numChoices(r, ans, [[ans + 1, 'off-by-one'], [ans - 1, 'off-by-one']], 0),
        hint: bi('倒數時，每次少一個。', 'When you count back, each number is one less.'),
        explain: bi(`缺的數是 ${ans}。`, `The missing number is ${ans}.`),
      };
    }
    const more = r.chance(0.5), d = r.int(1, 3), m = more ? r.int(5, 17) : r.int(5, 18);
    const m2 = more ? Math.min(m, 20 - d) : m;
    const ans = more ? m2 + d : m2 - d;
    return {
      kind: 'choice',
      text: more ? bi(`比 ${m2} 多 ${d} 的數是多少？`, `What is ${d} more than ${m2}?`) : bi(`比 ${m2} 少 ${d} 的數是多少？`, `What is ${d} less than ${m2}?`),
      choices: numChoices(r, ans, [[more ? m2 - d : m2 + d, 'plus-minus-mixup'], [ans + 1, 'off-by-one'], [ans - 1, 'off-by-one']], 0),
      hint: more ? bi(`由 ${m2} 開始，向前數 ${d} 個。`, `Start at ${m2} and count on ${d}.`) : bi(`由 ${m2} 開始，向後倒數 ${d} 個。`, `Start at ${m2} and count back ${d}.`),
      explain: bi(`答案是 ${ans}。`, `The answer is ${ans}.`),
    };
  },
};

const k3Position = {
  id: 'k3-position', grade: 0, strand: 'shape',
  name: bi('位置與次序', 'Left, right and order'),
  gen(r, l) {
    const items = r.shuffle(['🐶', '🐱', '🐰', '🐻', '🐼', '🦊', '🐸', '🐷']).slice(0, l === 3 ? 6 : 5);
    if (l === 1) {
      const i = r.int(1, items.length - 2), left = r.chance(0.5);
      const ans = items[left ? i - 1 : i + 1], other = items[left ? i + 1 : i - 1];
      return {
        kind: 'choice',
        text: left ? bi(`${items[i]} 的左邊是誰？`, `Who is on the left of ${items[i]}?`) : bi(`${items[i]} 的右邊是誰？`, `Who is on the right of ${items[i]}?`),
        visual: { type: 'row', items, mark: i },
        choices: makeChoices(r, { label: ans }, [{ label: other, tag: 'left-right-mixup' }, ...items.filter((x) => x !== ans && x !== other && x !== items[i]).slice(0, 2).map((x) => ({ label: x }))], 4),
        hint: bi('想一想：用寫字的那隻手是右手。', 'Think of your writing hand. That is usually your right hand.'),
        explain: bi('照着圖由左向右看。', 'Look along the picture from left to right.'),
      };
    }
    if (l === 2) {
      const i = r.int(1, items.length - 2);
      return {
        kind: 'choice',
        text: bi(`誰在 ${items[i - 1]} 和 ${items[i + 1]} 的中間？`, `Who is between ${items[i - 1]} and ${items[i + 1]}?`),
        visual: { type: 'row', items },
        choices: makeChoices(r, { label: items[i] }, items.filter((x, j) => j !== i).slice(0, 3).map((x) => ({ label: x })), 4),
        hint: bi('找到那兩個，看看它們中間站着誰。', 'Find the two animals. Who is standing between them?'),
        explain: bi(`在中間的是 ${items[i]}。`, `${items[i]} is in the middle.`),
      };
    }
    const i = r.int(0, items.length - 1), pos = i + 1;
    return {
      kind: 'choice',
      text: bi(`由左邊數起，${items[i]} 排第幾？`, `Counting from the left, which place is ${items[i]}?`),
      visual: { type: 'row', items },
      choices: numChoices(r, pos, [[items.length, 'ordinal-as-count'], [pos + 1, 'off-by-one'], [pos - 1, 'off-by-one']], 1),
      hint: bi('由最左邊的開始數：第 1、第 2⋯⋯', 'Start from the far left. First, second, third and so on.'),
      explain: bi(`${items[i]} 排第 ${pos}。`, `${items[i]} is number ${pos} from the left.`),
    };
  },
};

const k3Coin = {
  id: 'k3-coin', grade: 0, strand: 'measures',
  name: bi('認識硬幣', 'Coins'),
  gen(r, l) {
    if (l === 1) {
      const v = r.pick([1, 1, 2]), n = v === 1 ? r.int(2, 9) : r.int(2, 5), total = n * v;
      return {
        kind: 'choice', text: bi(`每個硬幣是 $${v}。這些硬幣一共是多少元？`, `Each coin is $${v}. How much money is this altogether?`),
        visual: { type: 'coins', coins: [{ v, n }] },
        choices: numChoices(r, total, [[n, 'coin-value-count'], [total - 1, 'off-by-one'], [total + 1, 'off-by-one']], 1),
        hint: bi(`每個硬幣是 ${v} 元，逐個加起來。`, `Each coin is worth $${v}. Add them up one at a time.`),
        explain: bi(`${n} 個 $${v}，一共 ${total} 元。`, `${n} coins of $${v} make $${total}.`),
      };
    }
    if (l === 2) {
      let coins, total, count;
      for (;;) {
        coins = r.shuffle([1, 2, 5]).slice(0, r.int(2, 3)).map((v) => ({ v, n: r.int(1, 2) })).sort((x, y) => y.v - x.v);
        total = coins.reduce((s, c) => s + c.v * c.n, 0);
        count = coins.reduce((s, c) => s + c.n, 0);
        if (total <= 10 && total !== count) break;
      }
      return {
        kind: 'choice', text: bi('這些硬幣一共是多少元？', 'How much money is this altogether?'),
        visual: { type: 'coins', coins },
        choices: numChoices(r, total, [[count, 'coin-value-count'], [total - 1, 'off-by-one'], [total + 1, 'off-by-one']], 1),
        hint: bi('每個硬幣上寫着它的價錢，把價錢加起來，不是數硬幣的個數。', 'Each coin shows its value. Add up the values. Do not just count the coins.'),
        explain: bi(coins.map((c) => `${c.v}×${c.n}`).join(' + ') + ` = ${total}`, coins.map((c) => `${c.v}×${c.n}`).join(' + ') + ` = ${total}`),
      };
    }
    const [big, small, n] = r.pick([[5, 1, 5], [2, 1, 2], [10, 5, 2], [10, 2, 5], [10, 1, 10]]);
    const who = r.pick([bi('小明', 'Ming'), bi('阿欣', 'Yan'), bi('小美', 'Mei'), bi('家樂', 'Ka Lok')]);
    return {
      kind: 'choice',
      text: bi(`${who.zh}有一個 $${big} 硬幣，可以換多少個 $${small} 硬幣？`, `${who.en} has one $${big} coin. How many $${small} coins can it be swapped for?`),
      visual: { type: 'coinswap', big, small },
      choices: numChoices(r, n, [[big, 'coin-value-count'], [n + 1, 'off-by-one'], [n - 1, 'off-by-one']], 1),
      hint: bi(`${small} 元、${small} 元⋯⋯加到 ${big} 元，要用幾個？`, `Keep adding $${small} until you reach $${big}. How many coins is that?`),
      explain: bi(`${big} ÷ ${small} = ${n}`, `${big} ÷ ${small} = ${n}`),
    };
  },
};

const k3Clock = {
  id: 'k3-clock', grade: 0, strand: 'measures',
  name: bi('認識鐘面（整點）', 'Reading the clock (o\'clock)'),
  gen(r, l) {
    const h = r.int(1, 12), half = l === 3;
    const nxt = h === 12 ? 1 : h + 1, prv = h === 1 ? 12 : h - 1;
    const wrongs = half
      ? [{ label: clockLabel(h, 0), tag: 'half-as-oclock' }, { label: clockLabel(nxt, 30), tag: 'half-next-hour' }, { label: clockLabel(prv, 30) }]
      : l === 1
        ? [{ label: clockLabel(nxt, 0) }, { label: clockLabel(prv, 0) }]
        : [{ label: clockLabel(nxt, 0), tag: 'clock-hands' }, { label: clockLabel(prv, 0) }, { label: clockLabel(h, 30), tag: 'oclock-as-half' }];
    return {
      kind: 'choice', text: bi('現在是甚麼時間？', 'What time is it?'),
      visual: { type: 'clock', h, m: half ? 30 : 0 },
      choices: makeChoices(r, { label: clockLabel(h, half ? 30 : 0) }, wrongs, l === 1 ? 3 : 4),
      hint: bi('短針指着幾，就是幾點。長針指着 12 就是整點。', 'The short hand shows the hour. When the long hand points to 12 it is exactly o\'clock.'),
      explain: bi(`現在是 ${clockLabel(h, half ? 30 : 0)}。`, `The time is ${clockLabel(h, half ? 30 : 0)}.`),
    };
  },
};

export const K_SKILLS = [
  k1Count, k1More, k1Size, k1Shape, k1Pattern,
  k2Count, k2Order, k2Add, k2Take, k2Solid, k2Sides,
  k3Tenframe, k3Bond, k3Add, k3Sub, k3Numline, k3Position, k3Coin, k3Clock,
];
