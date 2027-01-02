// Skills added after checking the first version against the EDB primary
// Mathematics learning units (Supplement to the Mathematics Education KLA
// Curriculum Guide, 2017). Each one carries the unit code it comes from.

import { bi, NAMES, makeChoices, numChoices, fmtNum, gcd, lcm } from '../util.js';
import { SHAPE, SIDES, SOLID } from './maths_k.js';

const nm = (r) => r.pick(NAMES);
const fmtBig = (n) => n.toLocaleString('en-US');

// ---------------------------------------------------------------- Primary 1

// 1S1 3-D shapes (I) and 1S2 2-D shapes
const SOLID_CLUE = {
  sphere: bi('它可以向任何方向滾動。', 'It can roll in any direction.'),
  cylinder: bi('它有兩個平坦的圓形面和一個彎曲的面。', 'It has two flat round faces and one curved face.'),
  cone: bi('它有一個尖尖的頂和一個平坦的圓形面。', 'It has a pointed top and one flat round face.'),
  cube: bi('它有六個面，每個面都是正方形。', 'It has six faces and every face is a square.'),
  cuboid: bi('它有六個長方形的面，不是每個面都是正方形。', 'It has six rectangular faces and they are not all squares.'),
  pyramid: bi('它有一個尖尖的頂，旁邊的面都是三角形。', 'It has a pointed top and triangular faces on its sides.'),
};
const p1Shape = {
  id: 'p1-shape', grade: 1, strand: 'shape',
  name: bi('平面圖形與立體圖形', 'Flat and solid shapes'),
  gen(r, l) {
    if (l === 1) {
      const pool = ['triangle', 'square', 'rectangle', 'pentagon', 'hexagon', 'circle'];
      const s = r.pick(pool);
      return {
        kind: 'choice', text: bi('這是甚麼圖形？', 'What shape is this?'),
        visual: { type: 'shape', shape: s, color: r.int(0, 4) },
        choices: makeChoices(r, { label: SHAPE[s] }, r.shuffle(pool.filter((x) => x !== s)).map((x) => ({ label: SHAPE[x], tag: 'shape-names' }))),
        hint: bi('數一數有多少條邊：三角形 3、五邊形 5、六邊形 6。', 'Count the sides. A triangle has 3, a pentagon 5 and a hexagon 6.'),
        explain: bi(`這是${SHAPE[s].zh}。`, `This is a ${SHAPE[s].en.toLowerCase()}.`),
      };
    }
    if (l === 2) {
      const s = r.pick(['triangle', 'square', 'rectangle', 'pentagon', 'hexagon']), n = SIDES[s];
      return {
        kind: 'number', text: bi('這個圖形有多少條邊？', 'How many sides does this shape have?'),
        visual: { type: 'shape', shape: s, color: r.int(0, 4) }, answer: n,
        tags: { [n - 1]: 'off-by-one', [n + 1]: 'off-by-one' },
        hint: bi('沿着邊走一圈，逐條邊數。', 'Trace around the edge and count each side.'),
        explain: bi(`${SHAPE[s].zh}有 ${n} 條邊。`, `A ${SHAPE[s].en.toLowerCase()} has ${n} sides.`),
      };
    }
    const keys = Object.keys(SOLID_CLUE), s = r.pick(keys);
    const wrongs = r.shuffle(keys.filter((x) => x !== s)).map((x) => ({ label: SOLID[x], tag: 'shape-names' }));
    return {
      kind: 'choice', text: bi(`${SOLID_CLUE[s].zh}這是甚麼立體圖形？`, `${SOLID_CLUE[s].en} What solid is it?`),
      choices: makeChoices(r, { label: SOLID[s] }, wrongs),
      hint: bi('想一想球、罐頭和盒子的樣子。', 'Think of a ball, a tin and a box.'),
      explain: bi(`答案是${SOLID[s].zh}。`, `The answer is the ${SOLID[s].en.toLowerCase()}.`),
    };
  },
};

// 1N3 Numbers to 100
const p1Place = {
  id: 'p1-place', grade: 1, strand: 'number',
  name: bi('100以內的數（十位與個位）', 'Numbers to 100 (tens and ones)'),
  gen(r, l) {
    if (l === 1) {
      const t = r.int(1, 9), u = r.int(1, 9), n = t * 10 + u;
      return {
        kind: 'number', text: bi(`${t} 個十和 ${u} 個一，是哪一個數？`, `${t} tens and ${u} ones make which number?`), answer: n,
        tags: { [u * 10 + t]: 'place-swap' },
        hint: bi(`${t} 個十是 ${t * 10}，再加 ${u}。`, `${t} tens is ${t * 10}. Then add ${u}.`),
        explain: bi(`${t * 10} + ${u} = ${n}`, `${t * 10} + ${u} = ${n}`),
      };
    }
    if (l === 2) {
      const step = r.pick([2, 5, 10]), a = step * r.int(1, 4);
      const seq = Array.from({ length: 5 }, (_, i) => a + i * step), hide = r.int(2, 4);
      return {
        kind: 'number', text: bi(`每次加 ${step}：${seq.map((x, i) => (i === hide ? '□' : x)).join('、')}。□ 是多少？`, `Count on in ${step}s: ${seq.map((x, i) => (i === hide ? '□' : x)).join(', ')}. What is □?`), answer: seq[hide],
        tags: { [seq[hide - 1] + 1]: 'skip-step-miss' },
        hint: bi(`每個數比前一個多 ${step}。`, `Each number is ${step} more than the one before.`),
        explain: bi(`${seq[hide - 1]} + ${step} = ${seq[hide]}`, `${seq[hide - 1]} + ${step} = ${seq[hide]}`),
      };
    }
    const t = r.int(3, 9), u = r.int(0, 9), n = t * 10 + u;
    return {
      kind: 'number', text: bi(`${n} = ${t - 1} 個十和 □ 個一。□ 是多少？`, `${n} = ${t - 1} tens and □ ones. What is □?`), answer: u + 10,
      tags: { [u]: 'regroup-missed' },
      hint: bi(`拿走 1 個十，就多了 10 個一。`, `Take one ten away and you get ten more ones.`),
      explain: bi(`${n} = ${(t - 1) * 10} + ${u + 10}`, `${n} = ${(t - 1) * 10} + ${u + 10}`),
    };
  },
};

// 1M3 Length and distance (II): centimetres
const p1Length = {
  id: 'p1-length', grade: 1, strand: 'measures',
  name: bi('用厘米量長度', 'Measuring in centimetres'),
  gen(r, l) {
    const thing = r.pick([['✏️', '鉛筆', 'pencil'], ['🖍️', '蠟筆', 'crayon'], ['🔑', '鎖匙', 'key'], ['🥕', '甘筍', 'carrot'], ['🪁', '小風箏', 'kite']]);
    const max = l === 1 ? 10 : 15;
    let from = 0, len;
    if (l === 3) { from = r.int(1, 5); len = from + r.int(3, 9); }
    else len = r.int(3, max);
    const ans = len - from;
    return {
      kind: 'number', text: bi(`${thing[1]}有多長？`, `How long is the ${thing[2]}?`),
      visual: { type: 'ruler', max, len, from, emoji: thing[0], color: r.int(0, 4) }, answer: ans, unit: bi('厘米', 'cm'),
      tags: from ? { [len]: 'ruler-end-reading' } : { [len + 1]: 'off-by-one', [len - 1]: 'off-by-one' },
      hint: from ? bi('物件不是由 0 開始。用右端的數字減去左端的數字。', 'The object does not start at 0. Take the left end away from the right end.') : bi('看看物件的右端對着尺上哪一個數。', 'Read the number on the ruler at the right end of the object.'),
      explain: from ? bi(`${len} − ${from} = ${ans}`, `${len} − ${from} = ${ans}`) : bi(`長度是 ${ans} 厘米。`, `It is ${ans} cm long.`),
    };
  },
};

// 1M2 Money (I)
const CENT = { 10: bi('10 仙', '10-cent'), 20: bi('20 仙', '20-cent'), 50: bi('50 仙', '50-cent'), 100: bi('$1', '$1') };
const p1Money = {
  id: 'p1-money', grade: 1, strand: 'measures',
  name: bi('港幣（$10 以內）', 'Hong Kong coins (up to $10)'),
  gen(r, l) {
    if (l === 1) {
      let coins, total, count;
      for (;;) {
        coins = r.shuffle([1, 2, 5]).slice(0, r.int(2, 3)).map((v) => ({ v, n: r.int(1, 3) })).sort((x, y) => y.v - x.v);
        total = coins.reduce((s, c) => s + c.v * c.n, 0); count = coins.reduce((s, c) => s + c.n, 0);
        if (total <= 10 && total !== count) break;
      }
      return {
        kind: 'number', text: bi('這些硬幣一共是多少元？', 'How much money is this altogether?'),
        visual: { type: 'coins', coins }, answer: total, unit: bi('元', 'dollars'),
        tags: { [count]: 'coin-value-count' },
        hint: bi('把每種硬幣的面值乘個數加起來。', 'Add up the values, not the number of coins.'),
        explain: bi(coins.map((c) => `${c.v}×${c.n}`).join(' + ') + ` = ${total}`, coins.map((c) => `${c.v}×${c.n}`).join(' + ') + ` = ${total}`),
      };
    }
    if (l === 2) {
      const [big, small] = r.pick([[100, 10], [100, 20], [100, 50], [50, 10], [20, 10]]);
      const n = big / small, who = nm(r);
      const ck = (c) => (c === 100 ? 1 : `${c}c`);
      return {
        kind: 'number', visual: { type: 'coinswap', big: ck(big), small: ck(small) }, text: bi(`${who.zh}有一個 ${CENT[big].zh} 硬幣，可以換多少個 ${CENT[small].zh} 硬幣？`, `${who.en} has one ${CENT[big].en} coin. How many ${CENT[small].en} coins can it be swapped for?`), answer: n,
        tags: { [big / 10]: 'coin-value-count' },
        hint: bi(`$1 = 100 仙。看看要幾個 ${CENT[small].zh} 才夠 ${big} 仙。`, `$1 is 100 cents. How many ${CENT[small].en} coins make ${big} cents?`),
        explain: bi(`${big} ÷ ${small} = ${n}`, `${big} ÷ ${small} = ${n}`),
      };
    }
    const target = r.int(6, 9), n = nm(r);
    const fewest = { 6: 2, 7: 2, 8: 3, 9: 3 }[target];
    return {
      kind: 'number', visual: { type: 'coins', coins: [{ v: 5, n: 1 }, { v: 2, n: 1 }, { v: 1, n: 1 }] }, text: bi(`${n.zh}想用 $1、$2 和 $5 的硬幣（每款可用多個）剛好付 $${target}。最少要用多少個硬幣？`, `${n.en} wants to pay exactly $${target} using $1, $2 and $5 coins. They have several of each coin. What is the fewest number of coins?`), answer: fewest,
      tags: { [target]: 'count-by-ones' },
      hint: bi('先用面值最大的硬幣，再補上不夠的。', 'Use the biggest coin you can first, then fill in the rest.'),
      explain: bi(`$${target} 最少要 ${fewest} 個硬幣。`, `The fewest coins for $${target} is ${fewest}.`),
    };
  },
};

// ---------------------------------------------------------------- Primary 2

// 2N1 3-digit numbers and 2N4 4-digit numbers
const p2Place = {
  id: 'p2-place', grade: 2, strand: 'number',
  name: bi('三位數與四位數的位值', 'Place value in 3 and 4-digit numbers'),
  gen(r, l) {
    if (l === 2) {
      const h = r.int(1, 9), o = r.int(1, 9);
      return {
        kind: 'number', text: bi(`${h} 個百、0 個十和 ${o} 個一，是哪一個數？`, `${h} hundreds, 0 tens and ${o} ones make which number?`), answer: h * 100 + o,
        tags: { [h * 10 + o]: 'zero-placeholder' },
        hint: bi('十位是 0，也要寫出來占位置。', 'The tens place is 0. It still needs a 0 to hold the place.'),
        explain: bi(`${h * 100} + ${o} = ${h * 100 + o}`, `${h * 100} + ${o} = ${h * 100 + o}`),
      };
    }
    const digits = r.shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, l === 1 ? 3 : 4);
    const n = Number(digits.join(''));
    const names = l === 1 ? [[2, bi('百位', 'hundreds')], [1, bi('十位', 'tens')], [0, bi('個位', 'ones')]] : [[3, bi('千位', 'thousands')], [2, bi('百位', 'hundreds')], [1, bi('十位', 'tens')]];
    const [pw] = r.pick(names), d = digits[digits.length - 1 - pw], val = d * 10 ** pw;
    return {
      kind: 'number', text: bi(`在 ${n} 中，數字 ${d} 代表多少？`, `In ${n}, what is the value of the digit ${d}?`), answer: val,
      tags: { [d]: 'digit-face-value' },
      hint: bi('看看數字站在哪一個位，再想想它代表多少個千、百、十或一。', 'Check which place the digit is in, then say how many thousands, hundreds, tens or ones it stands for.'),
      explain: bi(`${d} 在 ${['個', '十', '百', '千'][pw]}位，代表 ${val}。`, `The ${d} is in the ${['ones', 'tens', 'hundreds', 'thousands'][pw]} place, so it is worth ${val}.`),
    };
  },
};

// 2N2 Addition and subtraction (II)
const p2Add3 = {
  id: 'p2-add3', grade: 2, strand: 'number',
  name: bi('加法（三位數）', 'Addition with 3-digit numbers'),
  gen(r, l) {
    if (l === 3) {
      let a, b, c;
      do { a = r.int(100, 450); b = r.int(100, 450); c = r.int(20, 99); } while (a + b + c > 999 || (a % 10) + (b % 10) + (c % 10) < 10);
      return {
        kind: 'number', text: bi(`${a} + ${b} + ${c} = ?`, `${a} + ${b} + ${c} = ?`), answer: a + b + c,
        tags: { [a + b + c - 10]: 'forgot-carry', [a + b + c - 100]: 'forgot-carry' },
        hint: bi('先加頭兩個數，再加第三個。個位滿 10 要進位。', 'Add the first two, then the third. Carry when a place reaches 10.'),
        explain: bi(`${a} + ${b} = ${a + b}，再加 ${c} 得 ${a + b + c}`, `${a} + ${b} = ${a + b}, then add ${c} to get ${a + b + c}`),
      };
    }
    let a, b;
    for (;;) {
      a = r.int(101, 899); b = l === 1 ? r.int(11, 89) : r.int(101, 899);
      if (a + b > 999 || (a % 10) + (b % 10) < 10) continue;
      break;
    }
    const s = a + b;
    return {
      kind: 'number', text: bi(`${a} + ${b} = ?`, `${a} + ${b} = ?`), answer: s,
      tags: { [s - 10]: 'forgot-carry', [s - 100]: 'forgot-carry' },
      hint: bi(`個位 ${a % 10} + ${b % 10} 滿 10，要進位 1 到十位。`, `The ones ${a % 10} + ${b % 10} reach 10 or more, so carry 1 into the tens.`),
      explain: bi(`${a} + ${b} = ${s}`, `${a} + ${b} = ${s}`),
    };
  },
};

// 2N5 Addition and subtraction (III)
const noBorrow = (a, b) => {
  let out = 0, p = 1;
  while (a > 0 || b > 0) { out += Math.abs((a % 10) - (b % 10)) * p; a = Math.floor(a / 10); b = Math.floor(b / 10); p *= 10; }
  return out;
};
const p2Sub3 = {
  id: 'p2-sub3', grade: 2, strand: 'number',
  name: bi('減法（三位數）', 'Subtraction with 3-digit numbers'),
  gen(r, l) {
    let a, b;
    for (;;) {
      if (l === 3) { a = r.int(2, 9) * 100 + r.int(1, 9); b = r.int(101, a - 12); }
      else { a = r.int(201, 999); b = l === 1 ? r.int(11, 89) : r.int(101, a - 10); }
      if (a <= b || (a % 10) >= (b % 10)) continue;
      break;
    }
    const ans = a - b;
    const tags = { [noBorrow(a, b)]: 'smaller-minus-bigger' };
    if (l === 3) tags[ans + 100] = 'borrow-across-zero';
    return {
      kind: 'number', text: bi(`${a} − ${b} = ?`, `${a} − ${b} = ?`), answer: ans, tags,
      hint: l === 3 ? bi('十位是 0，要先由百位退 1，再由十位退 1。百位別忘了要減 1。', 'The tens digit is 0. Borrow from the hundreds first, then from the tens. Remember the hundreds went down by 1.') : bi('個位不夠減，向十位借 1 作 10。十位要記得減 1。', 'The ones are too small. Borrow 1 ten. Remember the tens went down by 1.'),
      explain: bi(`${a} − ${b} = ${ans}`, `${a} − ${b} = ${ans}`),
    };
  },
};

// 2N6 Basic division
const p2Div = {
  id: 'p2-div', grade: 2, strand: 'number',
  name: bi('基本除法', 'Basic division'),
  gen(r, l) {
    if (l === 1) {
      const k = r.pick([2, 3, 4, 5]), q = r.int(2, 6), n = k * q, who = nm(r), e = r.pick(['🍪', '🍬', '🍓', '🎈']);
      return {
        kind: 'number', text: bi(`${n} 個${e}平均分給 ${k} 個人，每人分到多少個？`, `${n} ${e} are shared equally among ${k} people. How many does each person get?`), answer: q,
        tags: { [n * k]: 'multiplied-instead' },
        visual: { type: 'emoji', emoji: e, n, group: k },
        hint: bi(`想一想：${k} 乘多少等於 ${n}？`, `Think: ${k} times what makes ${n}?`),
        explain: bi(`${n} ÷ ${k} = ${q}`, `${n} ÷ ${k} = ${q}`),
      };
    }
    if (l === 2) {
      const b = r.int(2, 10), q = r.int(2, 10), a = b * q;
      return {
        kind: 'number', text: bi(`${a} ÷ ${b} = ?`, `${a} ÷ ${b} = ?`), answer: q,
        tags: { [a * b]: 'multiplied-instead' },
        hint: bi(`用乘法口訣：${b} × ? = ${a}。`, `Use the times table. ${b} × ? = ${a}.`),
        explain: bi(`${a} ÷ ${b} = ${q}`, `${a} ÷ ${b} = ${q}`),
      };
    }
    const k = r.int(3, 9), q = r.int(2, 8), rem = r.int(1, k - 1), n = k * q + rem, e = r.pick(['🍪', '🍬', '🍓']);
    return {
      kind: 'number', text: bi(`有 ${n} 粒糖，每 ${k} 粒放進一個袋裏。最後剩下多少粒？`, `There are ${n} sweets. They are put in bags of ${k}. How many sweets are left over?`), answer: rem,
      tags: { [q]: 'quotient-as-remainder' },
      hint: bi(`${k} 個一組，可以分成 ${q} 組，用 ${k * q} 粒。`, `${q} bags of ${k} use ${k * q} sweets.`),
      explain: bi(`${n} ÷ ${k} = ${q} 餘 ${rem}`, `${n} ÷ ${k} = ${q} remainder ${rem}`),
    };
  },
};

// 2D1 Pictograms
const KIDS = '🧒';
const FRUIT = [bi('蘋果', 'Apple'), bi('香蕉', 'Banana'), bi('橙', 'Orange'), bi('提子', 'Grapes'), bi('西瓜', 'Melon')];
const p2Picto = {
  id: 'p2-picto', grade: 2, strand: 'data',
  name: bi('象形圖', 'Pictograms'),
  gen(r, l) {
    const names = r.shuffle(FRUIT).slice(0, 4);
    let vals;
    for (;;) { vals = names.map(() => r.int(1, 8)); if (new Set(vals).size === 4) break; }
    const rows = names.map((label, i) => ({ label, n: vals[i] }));
    const visual = { type: 'pictogram', emoji: KIDS, rows, key: bi('1 位同學', '1 child') };
    const hintBase = bi('每一個小人代表一位同學。', 'Each little person stands for one child.');
    if (l === 1) {
      const i = r.int(0, 3);
      return {
        kind: 'number', text: bi(`有多少位同學喜歡${names[i].zh}？`, `How many children like ${names[i].en.toLowerCase()}?`), visual, answer: vals[i],
        tags: { [vals[i] + 1]: 'off-by-one', [vals[i] - 1]: 'off-by-one' },
        hint: hintBase, explain: bi(`${names[i].zh}有 ${vals[i]} 個小人。`, `${names[i].en} has ${vals[i]} little people.`),
      };
    }
    if (l === 2) {
      const [i, j] = r.shuffle([0, 1, 2, 3]).slice(0, 2).sort((x, y) => vals[y] - vals[x]);
      return {
        kind: 'number', text: bi(`喜歡${names[i].zh}的同學比喜歡${names[j].zh}的多多少位？`, `How many more children like ${names[i].en.toLowerCase()} than ${names[j].en.toLowerCase()}?`), visual, answer: vals[i] - vals[j],
        tags: { [vals[i] + vals[j]]: 'plus-minus-mixup' },
        hint: bi('先分別數出兩行，再相減。', 'Count each row, then take one away from the other.'),
        explain: bi(`${vals[i]} − ${vals[j]} = ${vals[i] - vals[j]}`, `${vals[i]} − ${vals[j]} = ${vals[i] - vals[j]}`),
      };
    }
    const tot = vals.reduce((a, b) => a + b, 0);
    return {
      kind: 'number', text: bi('一共有多少位同學？', 'How many children are there altogether?'), visual, answer: tot,
      hint: bi('把四行的小人數目加起來。', 'Add up the little people in all four rows.'),
      explain: bi(`${vals.join(' + ')} = ${tot}`, `${vals.join(' + ')} = ${tot}`),
    };
  },
};

// 2S2 Angles
const ANG = { right: bi('直角', 'Right angle'), acute: bi('銳角', 'Acute angle'), obtuse: bi('鈍角', 'Obtuse angle') };
const p2Angle = {
  id: 'p2-angle', grade: 2, strand: 'shape',
  name: bi('直角、銳角和鈍角', 'Right, acute and obtuse angles'),
  gen(r, l) {
    if (l === 3) {
      const hour = r.pick([3, 9]);
      const wrongs = r.shuffle([[1, 'angle-names'], [2, 'angle-names'], [4, 'angle-names'], [5, 'angle-names'], [6, 'angle-names'], [12, 'angle-names']]).slice(0, 3);
      return {
        kind: 'choice', text: bi('哪一個時間，短針和長針成直角？', 'At which time do the hour hand and minute hand make a right angle?'),
        choices: makeChoices(r, { label: `${hour}:00` }, wrongs.map(([h, tag]) => ({ label: `${h}:00`, tag }))),
        hint: bi('直角像書本的角。3 時正和 9 時正，兩根針就是這樣。', 'A right angle is like the corner of a book. The hands make one at 3 o\'clock and 9 o\'clock.'),
        explain: bi(`${hour}:00 時，兩根針成直角。`, `At ${hour}:00 the two hands make a right angle.`),
      };
    }
    const kind = r.pick(['right', 'acute', 'obtuse']);
    const deg = kind === 'right' ? 90 : kind === 'acute' ? r.int(2, 8) * 10 : r.int(11, 16) * 10;
    if (l === 1) {
      const lab = { right: bi('直角', 'A right angle'), acute: bi('比直角小', 'Smaller than a right angle'), obtuse: bi('比直角大', 'Bigger than a right angle') };
      return {
        kind: 'choice', text: bi('這個角和直角比較，怎樣？', 'How does this angle compare with a right angle?'), visual: { type: 'angle', deg },
        choices: makeChoices(r, { label: lab[kind] }, ['right', 'acute', 'obtuse'].filter((x) => x !== kind).map((x) => ({ label: lab[x], tag: 'angle-names' })), 3),
        hint: bi('直角像書本的角，正方形的角都是直角。', 'A right angle is the corner of a book or a square.'),
        explain: bi(`這是${ANG[kind].zh}。`, `This is ${kind === 'right' ? 'a right' : kind === 'acute' ? 'an acute' : 'an obtuse'} angle.`),
      };
    }
    return {
      kind: 'choice', text: bi('這是甚麼角？', 'What kind of angle is this?'), visual: { type: 'angle', deg },
      choices: makeChoices(r, { label: ANG[kind] }, ['right', 'acute', 'obtuse'].filter((x) => x !== kind).map((x) => ({ label: ANG[x], tag: 'angle-names' })), 3),
      hint: bi('銳角比直角小，鈍角比直角大。', 'An acute angle is smaller than a right angle. An obtuse angle is bigger.'),
      explain: bi(`這是${ANG[kind].zh}。`, `This is ${kind === 'right' ? 'a right' : kind === 'acute' ? 'an acute' : 'an obtuse'} angle.`),
    };
  },
};

// 2M1 Length and distance (III): metres
const THINGS = [
  [bi('一枝鉛筆的長度', 'The length of a pencil'), 'cm'], [bi('一塊擦膠的長度', 'The length of an eraser'), 'cm'], [bi('一部手機的闊度', 'The width of a phone'), 'cm'],
  [bi('一道門的高度', 'The height of a door'), 'm'], [bi('課室的長度', 'The length of a classroom'), 'm'], [bi('一個籃球場的長度', 'The length of a basketball court'), 'm'],
];
const p2Length = {
  id: 'p2-length', grade: 2, strand: 'measures',
  name: bi('米和厘米', 'Metres and centimetres'),
  gen(r, l) {
    if (l === 1) {
      const [txt, u] = r.pick(THINGS);
      const lab = { cm: bi('厘米', 'centimetres'), m: bi('米', 'metres'), km: bi('公里', 'kilometres') };
      return {
        kind: 'choice', text: bi(`量度${txt.zh}，用哪個單位最合適？`, `${txt.en} is best measured in which unit?`),
        choices: makeChoices(r, { label: lab[u] }, ['cm', 'm', 'km'].filter((x) => x !== u).map((x) => ({ label: lab[x] })), 3),
        hint: bi('1 米大約是一個小孩子的一步那麼長。厘米用來量小東西。', 'One metre is about a big step. Centimetres are for small things.'),
        explain: bi(`用${lab[u].zh}最合適。`, `${lab[u].en} fits best.`),
      };
    }
    if (l === 2) {
      const a = r.int(1, 9), b = r.pick([5, 10, 20, 25, 30, 40, 50, 60, 75, 80, 90]);
      return {
        kind: 'number', text: bi(`${a} 米 ${b} 厘米 = □ 厘米`, `${a} m ${b} cm = □ cm`), answer: a * 100 + b, unit: bi('厘米', 'cm'),
        tags: { [a * 10 + b]: 'metre-cm-mixup' },
        hint: bi('1 米 = 100 厘米。', '1 m = 100 cm.'), explain: bi(`${a} × 100 + ${b} = ${a * 100 + b}`, `${a} × 100 + ${b} = ${a * 100 + b}`),
      };
    }
    const a = r.int(1, 9), b = r.pick([5, 10, 20, 25, 35, 40, 45, 60, 75, 85]), n = a * 100 + b;
    return {
      kind: 'number', text: bi(`${n} 厘米 = ${a} 米 □ 厘米`, `${n} cm = ${a} m □ cm`), answer: b, unit: bi('厘米', 'cm'),
      tags: { [n - a * 10]: 'metre-cm-mixup' },
      hint: bi(`${a} 米是 ${a * 100} 厘米，其餘的是厘米。`, `${a} m is ${a * 100} cm. The rest is centimetres.`),
      explain: bi(`${n} − ${a * 100} = ${b}`, `${n} − ${a * 100} = ${b}`),
    };
  },
};

// ---------------------------------------------------------------- Primary 3

// 3N4 Four arithmetic operations (I)
const p3Brackets = {
  id: 'p3-brackets', grade: 3, strand: 'number',
  name: bi('四則運算（括號與先乘後加）', 'Mixed operations and brackets'),
  gen(r, l) {
    if (l === 1) {
      const b = r.int(5, 25), c = r.int(5, 25), a = r.int(b + c + 5, 99);
      return {
        kind: 'number', text: bi(`${a} − ${b} + ${c} = ?`, `${a} − ${b} + ${c} = ?`), answer: a - b + c,
        tags: { [a - (b + c)]: 'order-left-right' },
        hint: bi('沒有括號時，由左至右逐步計算。', 'With no brackets, work from left to right.'),
        explain: bi(`${a} − ${b} = ${a - b}，再加 ${c} 得 ${a - b + c}`, `${a} − ${b} = ${a - b}, then add ${c} to get ${a - b + c}`),
      };
    }
    if (l === 2) {
      const form = r.pick(['a-(b+c)', 'a+(b-c)', 'a-(b-c)']);
      let a, b, c, ans, wrong;
      if (form === 'a-(b+c)') { b = r.int(5, 20); c = r.int(5, 20); a = r.int(b + c + 5, 90); ans = a - (b + c); wrong = a - b + c; }
      else if (form === 'a+(b-c)') { c = r.int(5, 20); b = r.int(c + 5, 40); a = r.int(10, 50); ans = a + (b - c); wrong = a + b + c; }
      else { c = r.int(5, 20); b = r.int(c + 5, 40); a = r.int(b + 5, 90); ans = a - (b - c); wrong = a - b - c; }
      const txt = form === 'a-(b+c)' ? `${a} − (${b} + ${c})` : form === 'a+(b-c)' ? `${a} + (${b} − ${c})` : `${a} − (${b} − ${c})`;
      return {
        kind: 'number', text: bi(`${txt} = ?`, `${txt} = ?`), answer: ans,
        tags: { [wrong]: 'bracket-ignored' },
        hint: bi('先算括號裏面的。', 'Work out what is inside the brackets first.'),
        explain: bi(`先算括號，再計算，得 ${ans}。`, `Brackets first, then the rest. The answer is ${ans}.`),
      };
    }
    const form = r.pick(['a+b×c', 'a−b×c', 'a×b+c']);
    let a, b, c, ans, wrong, txt;
    if (form === 'a+b×c') { a = r.int(3, 30); b = r.int(2, 9); c = r.int(2, 9); ans = a + b * c; wrong = (a + b) * c; txt = `${a} + ${b} × ${c}`; }
    else if (form === 'a−b×c') { b = r.int(2, 9); c = r.int(2, 9); a = r.int(b * c + 3, 99); ans = a - b * c; wrong = (a - b) * c; txt = `${a} − ${b} × ${c}`; }
    else { a = r.int(2, 9); b = r.int(2, 9); c = r.int(3, 30); ans = a * b + c; wrong = a * (b + c); txt = `${a} × ${b} + ${c}`; }
    return {
      kind: 'number', text: bi(`${txt} = ?`, `${txt} = ?`), answer: ans,
      tags: form === 'a×b+c' ? { [wrong]: 'precedence-ignored' } : { [wrong]: 'precedence-ignored' },
      hint: bi('先算乘法，再算加法或減法。', 'Do the multiplication first, then the adding or taking away.'),
      explain: bi(`先乘後${form === 'a−b×c' ? '減' : '加'}，得 ${ans}。`, `Multiply first, then ${form === 'a−b×c' ? 'subtract' : 'add'}. The answer is ${ans}.`),
    };
  },
};

// 3M3 Capacity and 3M5 Weight
const CAP = [
  [bi('一個茶杯可以盛', 'A teacup can hold'), 'mL'], [bi('一瓶汽水可以盛', 'A bottle of soft drink can hold'), 'mL'],
  [bi('一個魚缸可以盛', 'A fish tank can hold'), 'L'], [bi('一個浴缸可以盛', 'A bathtub can hold'), 'L'],
  [bi('一個蘋果重', 'An apple weighs'), 'g'], [bi('一隻雞蛋重', 'An egg weighs'), 'g'],
  [bi('一個西瓜重', 'A watermelon weighs'), 'kg'], [bi('一袋米重', 'A bag of rice weighs'), 'kg'],
];
const p3Measure = {
  id: 'p3-measure', grade: 3, strand: 'measures',
  name: bi('容量與重量', 'Capacity and weight'),
  gen(r, l) {
    if (l === 1) {
      const [txt, u] = r.pick(CAP);
      return {
        kind: 'choice', text: bi(`${txt.zh}多少？選合適的單位。`, `${txt.en} about how much? Pick the best unit.`),
        choices: makeChoices(r, { label: u }, ['mL', 'L', 'g', 'kg'].filter((x) => x !== u).map((x) => ({ label: x })), 4),
        hint: bi('毫升（mL）和克（g）用來量小的份量，升（L）和公斤（kg）用來量大的。', 'mL and g are for small amounts. L and kg are for big ones.'),
        explain: bi(`最合適的單位是 ${u}。`, `The best unit is ${u}.`),
      };
    }
    const cap = r.chance(0.5), big = cap ? 'L' : 'kg', small = cap ? 'mL' : 'g';
    if (l === 2) {
      const a = r.int(1, 5), b = r.pick([30, 50, 120, 200, 250, 400, 500, 750]);
      return {
        kind: 'number', text: bi(`${a} ${big} ${b} ${small} = □ ${small}`, `${a} ${big} ${b} ${small} = □ ${small}`), answer: a * 1000 + b, unit: bi(small, small),
        tags: { [a * 100 + b]: 'l-ml-mixup' },
        hint: bi(`1 ${big} = 1000 ${small}。`, `1 ${big} = 1000 ${small}.`), explain: bi(`${a * 1000} + ${b} = ${a * 1000 + b}`, `${a * 1000} + ${b} = ${a * 1000 + b}`),
      };
    }
    const a = r.int(1, 4), b = r.pick([100, 200, 300, 400, 500]), c = r.pick([500, 600, 700, 800, 900]);
    const total = a * 1000 + b + c;
    const what = cap ? bi('水', 'water') : bi('米', 'rice');
    return {
      kind: 'number', text: bi(`一個容器有 ${a} ${big} ${b} ${small}的${what.zh}，另一個有 ${c} ${small}。一共有多少 ${small}？`, `One container has ${a} ${big} ${b} ${small} of ${what.en} and another has ${c} ${small}. How many ${small} altogether?`), answer: total, unit: bi(small, small),
      tags: { [a * 100 + b + c]: 'l-ml-mixup' },
      hint: bi(`先把 ${a} ${big} 化成 ${a * 1000} ${small}，再把三個數加起來。`, `Change ${a} ${big} into ${a * 1000} ${small} first, then add.`),
      explain: bi(`${a * 1000} + ${b} + ${c} = ${total}`, `${a * 1000} + ${b} + ${c} = ${total}`),
    };
  },
};

// 3D1 Bar charts (I)
const PETS = [bi('貓', 'Cat'), bi('狗', 'Dog'), bi('魚', 'Fish'), bi('鳥', 'Bird'), bi('兔', 'Rabbit')];
const p3Bar = {
  id: 'p3-bar', grade: 3, strand: 'data',
  name: bi('棒形圖', 'Bar charts'),
  gen(r, l) {
    const step = l === 1 ? 1 : l === 2 ? 2 : 5, max = step * 8;
    const names = r.shuffle(PETS).slice(0, 4);
    let vals;
    for (;;) { vals = names.map(() => step * r.int(1, 8)); if (new Set(vals).size === 4) break; }
    const visual = { type: 'barchart', max, step, bars: names.map((label, i) => ({ label, value: vals[i] })) };
    const sub = bi('這是同學最喜愛的寵物。', 'This shows the pets children like best.');
    if (l < 3) {
      const i = r.int(0, 3);
      return {
        kind: 'number', text: bi(`有多少位同學最喜歡${names[i].zh}？`, `How many children like ${names[i].en.toLowerCase()} best?`), visual, answer: vals[i],
        tags: { [vals[i] / step]: 'scale-misread' },
        hint: bi(`看看橫線旁邊的數字，每格相差 ${step}。`, `Look at the numbers on the side. Each line is ${step} more.`),
        explain: bi(`${names[i].zh}的棒高到 ${vals[i]}。`, `The ${names[i].en.toLowerCase()} bar reaches ${vals[i]}.`),
      };
    }
    const [i, j] = r.shuffle([0, 1, 2, 3]).slice(0, 2).sort((x, y) => vals[y] - vals[x]);
    return {
      kind: 'number', text: bi(`喜歡${names[i].zh}的同學比喜歡${names[j].zh}的多多少位？`, `How many more children like ${names[i].en.toLowerCase()} than ${names[j].en.toLowerCase()}?`), visual, answer: vals[i] - vals[j],
      tags: { [(vals[i] - vals[j]) / step]: 'scale-misread', [vals[i] + vals[j]]: 'plus-minus-mixup' },
      hint: bi(`先讀出兩根棒的數值（每格是 ${step}），再相減。`, `Read both bars first (each line is ${step}), then subtract.`),
      explain: bi(`${vals[i]} − ${vals[j]} = ${vals[i] - vals[j]}`, `${vals[i]} − ${vals[j]} = ${vals[i] - vals[j]}`),
    };
  },
};

// 3S2 Triangles
const TRI = { equilateral: bi('等邊三角形', 'Equilateral triangle'), isosceles: bi('等腰三角形', 'Isosceles triangle'), scalene: bi('不等邊三角形', 'Scalene triangle') };
const p3Triangle = {
  id: 'p3-triangle', grade: 3, strand: 'shape',
  name: bi('三角形的邊', 'Triangles and their sides'),
  gen(r, l) {
    if (l === 1) {
      const kind = r.pick(['equilateral', 'isosceles', 'scalene']);
      let s;
      if (kind === 'equilateral') { const a = r.int(3, 12); s = [a, a, a]; }
      else if (kind === 'isosceles') { const a = r.int(4, 12); let b; do { b = r.int(2, 2 * a - 1); } while (b === a); s = r.shuffle([a, a, b]); }
      else {
        for (;;) {
          s = [r.int(3, 12), r.int(3, 12), r.int(3, 12)];
          const [x, y, z] = [...s].sort((p, q) => p - q);
          if (new Set(s).size === 3 && x + y > z && x * x + y * y !== z * z) break;
        }
      }
      return {
        kind: 'choice', text: bi(`一個三角形的三條邊是 ${s[0]} 厘米、${s[1]} 厘米和 ${s[2]} 厘米。它是甚麼三角形？`, `A triangle has sides of ${s[0]} cm, ${s[1]} cm and ${s[2]} cm. What kind of triangle is it?`),
        choices: makeChoices(r, { label: TRI[kind] }, Object.keys(TRI).filter((x) => x !== kind).map((x) => ({ label: TRI[x], tag: 'triangle-names' })), 3),
        hint: bi('三條邊都一樣長是等邊，只有兩條一樣長是等腰，都不一樣長是不等邊。', 'All three sides equal is equilateral. Exactly two equal is isosceles. None equal is scalene.'),
        explain: bi(`答案是${TRI[kind].zh}。`, `The answer is an ${TRI[kind].en.toLowerCase()}.`),
      };
    }
    if (l === 2) {
      let a = r.int(3, 10), b = r.int(3, 10), good = [a, b, r.int(Math.abs(a - b) + 1, a + b - 1)];
      const bad = [[a, b, a + b + r.int(1, 4)], [a, b, a + b], [Math.min(a, b), Math.min(a, b) + r.int(1, 2), Math.min(a, b) * 3 + r.int(1, 3)]];
      const show = (t) => t.slice().sort((p, q) => p - q).join(', ') + ' cm';
      return {
        kind: 'choice', text: bi('哪三條棒可以砌成一個三角形？', 'Which three sticks can make a triangle?'),
        choices: makeChoices(r, { label: show(good) }, bad.map((t) => ({ label: show(t), tag: 'triangle-inequality' }))),
        hint: bi('任何兩條邊加起來，都要比第三條邊長。', 'Any two sides added together must be longer than the third side.'),
        explain: bi(`${show(good)} 中，較短的兩條加起來比最長的還長。`, `In ${show(good)} the two shorter sticks together are longer than the longest.`),
      };
    }
    const a = r.int(5, 12), b = r.int(3, a - 1), lo = a - b, hi = a + b;
    const ans = r.int(lo + 1, hi - 1);
    const wrongs = [lo, hi, hi + r.int(1, 3), Math.max(1, lo - 1)].filter((x) => x !== ans && (x <= lo || x >= hi));
    return {
      kind: 'choice', text: bi(`一個三角形有兩條邊是 ${a} 厘米和 ${b} 厘米。第三條邊可以是多少厘米？`, `A triangle has two sides of ${a} cm and ${b} cm. How long could the third side be?`),
      choices: makeChoices(r, { label: String(ans) }, wrongs.map((x) => ({ label: String(x), tag: 'triangle-inequality' })), 4),
      hint: bi('第三條邊要比另外兩條的差大，又要比它們的和小。', 'The third side must be longer than the difference of the other two and shorter than their sum.'),
      explain: bi(`要大於 ${lo}，小於 ${hi}。`, `It must be more than ${lo} and less than ${hi}.`),
    };
  },
};

// ---------------------------------------------------------------- Primary 4


// 4D1 Bar charts (II): larger counts, scales of 10, 50 and 100
const DAYS = [bi('星期一', 'Monday'), bi('星期二', 'Tuesday'), bi('星期三', 'Wednesday'), bi('星期四', 'Thursday'), bi('星期五', 'Friday'), bi('星期六', 'Saturday')];
const p4Bar = {
  id: 'p4-bar', grade: 4, strand: 'data',
  name: bi('棒形圖（較大的數據）', 'Bar charts with bigger numbers'),
  gen(r, l) {
    const step = l === 1 ? 10 : l === 2 ? 50 : 100, max = step * 8;
    const names = r.shuffle(DAYS).slice(0, 4);
    let vals;
    for (;;) { vals = names.map(() => step * r.int(1, 8)); if (new Set(vals).size === 4) break; }
    const visual = { type: 'barchart', max, step, bars: names.map((label, i) => ({ label, value: vals[i] })) };
    if (l < 3) {
      const i = r.int(0, 3);
      return {
        kind: 'number', text: bi(`${names[i].zh}有多少人入場？`, `How many people visited on ${names[i].en}?`), visual, answer: vals[i],
        tags: { [vals[i] / step]: 'scale-misread' },
        hint: bi(`每條橫線相差 ${step}。看看棒頂在哪兩條線之間。`, `Each line is ${step} more than the last. See where the top of the bar lands.`),
        explain: bi(`${names[i].zh}的棒高到 ${vals[i]}。`, `The ${names[i].en} bar reaches ${vals[i]}.`),
      };
    }
    const tot = vals.reduce((a, b) => a + b, 0);
    return {
      kind: 'number', text: bi('這四天一共有多少人入場？', 'How many people visited over these four days?'), visual, answer: tot,
      tags: { [tot / step]: 'scale-misread' },
      hint: bi('先讀出四根棒的數值，再加起來。', 'Read all four bars first, then add them up.'),
      explain: bi(`${vals.join(' + ')} = ${tot}`, `${vals.join(' + ')} = ${tot}`),
    };
  },
};

// 4N3 Multiples and factors, 4N4 Common multiples and common factors
const PRIMES = [11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47, 53, 59, 61, 67, 71, 73, 79, 83, 89, 97];
const TRICKY = [21, 27, 33, 39, 49, 51, 57, 63, 69, 77, 81, 87, 91, 93, 99];
const p4Factors = {
  id: 'p4-factors', grade: 4, strand: 'number',
  name: bi('因數、倍數、公因數與公倍數', 'Factors, multiples, H.C.F. and L.C.M.'),
  gen(r, l) {
    if (l === 1) {
      const n = r.pick([12, 18, 20, 24, 28, 30, 36]);
      const facs = [...Array(n).keys()].map((x) => x + 1).filter((x) => n % x === 0 && x > 1 && x < n);
      const non = [...Array(n - 2).keys()].map((x) => x + 2).filter((x) => n % x !== 0);
      const f = r.pick(facs);
      return {
        kind: 'choice', text: bi(`以下哪一個是 ${n} 的因數？`, `Which of these is a factor of ${n}?`),
        choices: makeChoices(r, { label: String(f) }, [{ label: String(n * 2), tag: 'factor-multiple-mixup' }, ...r.shuffle(non).slice(0, 2).map((x) => ({ label: String(x) }))]),
        hint: bi(`因數可以整除 ${n}。試試用 ${n} 除以每個數。`, `A factor divides ${n} exactly. Try dividing ${n} by each one.`),
        explain: bi(`${n} ÷ ${f} = ${n / f}，沒有餘數。`, `${n} ÷ ${f} = ${n / f} with no remainder.`),
      };
    }
    if (l === 2) {
      const [a, b] = r.pick([[4, 6], [6, 9], [8, 12], [12, 18], [10, 15], [6, 8], [9, 12], [8, 20], [12, 16], [15, 20], [18, 24], [14, 21]]);
      const h = gcd(a, b), m = lcm(a, b), askH = r.chance(0.5);
      return {
        kind: 'number', text: askH ? bi(`${a} 和 ${b} 的最大公因數（H.C.F.）是多少？`, `What is the H.C.F. of ${a} and ${b}?`) : bi(`${a} 和 ${b} 的最小公倍數（L.C.M.）是多少？`, `What is the L.C.M. of ${a} and ${b}?`),
        answer: askH ? h : m, tags: { [askH ? m : h]: 'hcf-lcm-mixup' },
        hint: askH ? bi('列出兩個數所有的因數，找出最大的共同因數。', 'List the factors of both. Find the biggest one they share.') : bi('列出兩個數的倍數，找出最小的共同倍數。', 'List the multiples of both. Find the smallest one they share.'),
        explain: askH ? bi(`最大公因數是 ${h}。`, `The H.C.F. is ${h}.`) : bi(`最小公倍數是 ${m}。`, `The L.C.M. is ${m}.`),
      };
    }
    const p = r.pick(PRIMES);
    return {
      kind: 'choice', text: bi('以下哪一個是質數？', 'Which of these is a prime number?'),
      choices: makeChoices(r, { label: String(p) }, r.shuffle(TRICKY).slice(0, 3).map((x) => ({ label: String(x), tag: 'prime-odd' }))),
      hint: bi('質數只有 1 和它自己兩個因數。試試用 3、7 等數去除。', 'A prime has only two factors, 1 and itself. Try dividing by 3, 7 and so on.'),
      explain: bi(`${p} 只有 1 和 ${p} 兩個因數。`, `${p} has only 1 and ${p} as factors.`),
    };
  },
};

// ---------------------------------------------------------------- Primary 5

// 5N1 Multi-digit numbers: rounding
const PLACE = {
  1000: bi('千位', 'thousand'), 10000: bi('萬位', 'ten thousand'), 100000: bi('十萬位', 'hundred thousand'),
  1000000: bi('百萬位', 'million'), 10000000: bi('千萬位', 'ten million'), 100000000: bi('億位', 'hundred million'),
};
const p5Round = {
  id: 'p5-round', grade: 5, strand: 'number',
  name: bi('大數與四捨五入', 'Large numbers and rounding'),
  gen(r, l) {
    const places = l === 1 ? [1000] : l === 2 ? [1000, 10000, 100000] : [1000000, 10000000, 100000000];
    const unit = r.pick(places);
    const digits = Math.min(9, Math.max(l === 1 ? 5 : l === 2 ? r.int(6, 7) : r.int(7, 9), String(unit).length));
    const n = r.int(10 ** (digits - 1), 10 ** digits - 1);
    const rounded = Math.round(n / unit) * unit, floor = Math.floor(n / unit) * unit;
    const smaller = unit / 10, bigger = unit * 10;
    const wrongs = [
      { label: fmtBig(floor), tag: floor !== rounded ? 'round-down-always' : undefined },
      { label: fmtBig(Math.round(n / smaller) * smaller), tag: 'wrong-place-round' },
      { label: fmtBig(Math.round(n / bigger) * bigger), tag: 'wrong-place-round' },
      { label: fmtBig(rounded + unit) }, { label: fmtBig(rounded - unit) },
    ];
    return {
      kind: 'choice', text: bi(`把 ${fmtBig(n)} 四捨五入至最接近的${PLACE[unit].zh}。`, `Round ${fmtBig(n)} to the nearest ${PLACE[unit].en}.`),
      choices: makeChoices(r, { label: fmtBig(rounded) }, wrongs),
      hint: bi(`看${PLACE[unit].zh}的下一位：4 或以下捨去，5 或以上進一。`, `Look at the digit just to the right. 4 or less, round down. 5 or more, round up.`),
      explain: bi(`${fmtBig(n)} 約是 ${fmtBig(rounded)}。`, `${fmtBig(n)} is about ${fmtBig(rounded)}.`),
    };
  },
};

// 5N5 Fractions (V): the unitary method
const p5Unitary = {
  id: 'p5-unitary', grade: 5, strand: 'number',
  name: bi('歸一法', 'The unitary method'),
  gen(r, l) {
    const word = r.pick([bi('支筆', 'pens'), bi('本簿', 'notebooks'), bi('個麪包', 'rolls')]);
    let n, unit, m;
    if (l === 1) { n = r.int(3, 8); unit = r.int(3, 12); m = 1; }
    else if (l === 2) { n = r.int(3, 8); unit = r.int(3, 12); do { m = r.int(2, 12); } while (m === n); }
    else { n = r.pick([2, 4, 5, 8]); unit = r.pick([1.5, 2.5, 3.5, 4.5, 7.5]); do { m = r.int(3, 12); } while (m === n); }
    const total = Math.round(n * unit * 100) / 100, ans = Math.round(m * unit * 100) / 100;
    if (l === 1) {
      return {
        kind: 'number', visual: { type: 'prices', items: [{ e: '🧾', v: total }] }, text: bi(`${n} ${word.zh}共 $${total}。一${word.zh}要多少元？`, `${n} ${word.en} cost $${total}. How much does 1 cost?`), answer: unit, unit: bi('元', 'dollars'),
        tags: { [total * n]: 'unit-price-skipped' },
        hint: bi(`${total} ÷ ${n} 就是一份的價錢。`, `${total} ÷ ${n} is the price of one.`), explain: bi(`${total} ÷ ${n} = ${fmtNum(unit)}`, `${total} ÷ ${n} = ${fmtNum(unit)}`),
      };
    }
    return {
      kind: 'number', visual: { type: 'prices', items: [{ e: '🧾', v: total }] }, text: bi(`${n} ${word.zh}共 $${fmtNum(total)}。${m} ${word.zh}要多少元？`, `${n} ${word.en} cost $${fmtNum(total)}. How much do ${m} cost?`), answer: ans, unit: bi('元', 'dollars'),
      tags: { [fmtNum(total * m)]: 'unit-price-skipped', [fmtNum(total + (m - n))]: 'additive-thinking' },
      hint: bi(`先求一份的價錢：${fmtNum(total)} ÷ ${n} = ${fmtNum(unit)}，再乘 ${m}。`, `Find the price of one first. ${fmtNum(total)} ÷ ${n} = ${fmtNum(unit)}. Then multiply by ${m}.`),
      explain: bi(`${fmtNum(unit)} × ${m} = ${fmtNum(ans)}`, `${fmtNum(unit)} × ${m} = ${fmtNum(ans)}`),
    };
  },
};

// ---------------------------------------------------------------- Primary 6

// 6A1 Simple equations (II)
const p6Equation = {
  id: 'p6-equation', grade: 6, strand: 'number',
  name: bi('方程（含括號、兩項 x 和百分數）', 'Equations with brackets, two x terms and percentages'),
  gen(r, l) {
    const x = r.int(2, 12);
    if (l === 1) {
      const a = r.int(2, 6), b = r.int(1, 9), c = a * (x + b);
      return {
        kind: 'number', text: bi(`解方程 ${a}(x + ${b}) = ${c}。x = ?`, `Solve ${a}(x + ${b}) = ${c}. x = ?`), answer: x,
        tags: { [fmtNum(c / a + b)]: 'inverse-wrong', [fmtNum((c - b) / a)]: 'bracket-first-miss' },
        hint: bi(`先兩邊除以 ${a}，得 x + ${b} = ${c / a}。`, `Divide both sides by ${a} first to get x + ${b} = ${c / a}.`),
        explain: bi(`x + ${b} = ${c / a}，x = ${c / a} − ${b} = ${x}`, `x + ${b} = ${c / a}, so x = ${c / a} − ${b} = ${x}`),
      };
    }
    if (l === 2) {
      const plus = r.chance(0.5), e = r.int(2, 5), d = plus ? r.int(2, 6) : r.int(e + 1, e + 5), c = plus ? (d + e) * x : (d - e) * x;
      return {
        kind: 'number', text: bi(`解方程 ${d}x ${plus ? '+' : '−'} ${e}x = ${c}。x = ?`, `Solve ${d}x ${plus ? '+' : '−'} ${e}x = ${c}. x = ?`), answer: x,
        tags: { [fmtNum(c / d)]: 'ignores-second-term' },
        hint: bi(`先把 x 的項合併：${d}x ${plus ? '+' : '−'} ${e}x = ${plus ? d + e : d - e}x。`, `Combine the x terms first. ${d}x ${plus ? '+' : '−'} ${e}x = ${plus ? d + e : d - e}x.`),
        explain: !plus && d - e === 1 ? bi(`x = ${x}`, `x = ${x}`) : bi(`${plus ? d + e : d - e}x = ${c}，x = ${x}`, `${plus ? d + e : d - e}x = ${c}, so x = ${x}`),
      };
    }
    const p = r.pick([20, 25, 40, 50, 60]), tot = r.pick([20, 40, 60, 80, 100, 120, 200]), part = (tot * p) / 100;
    const who = r.pick([bi('合唱團', 'The choir'), bi('足球隊', 'The football team'), bi('書法班', 'The calligraphy class')]);
    return {
      kind: 'number', text: bi(`${who.zh}有 ${part} 人，佔全校學生的 ${p}%。全校有多少名學生？`, `${who.en} has ${part} members, which is ${p}% of the school. How many students are in the school?`), answer: tot,
      tags: { [fmtNum((part * p) / 100)]: 'percent-of-wrong-base' },
      hint: bi(`設全校有 x 人，則 ${p}% × x = ${part}。`, `Let the school have x students. Then ${p}% × x = ${part}.`),
      explain: bi(`x = ${part} ÷ ${p}% = ${tot}`, `x = ${part} ÷ ${p}% = ${tot}`),
    };
  },
};

export const MORE_SKILLS = [
  p1Shape, p1Place, p1Length, p1Money,
  p2Place, p2Add3, p2Sub3, p2Div, p2Picto, p2Angle, p2Length,
  p3Brackets, p3Measure, p3Bar, p3Triangle,
  p4Factors, p4Bar,
  p5Round, p5Unitary,
  p6Equation,
];
