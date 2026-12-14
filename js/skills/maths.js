// Maths skills for Primary 1 to Primary 6.
//
// Every skill has a generator gen(rng, level) that returns a fresh question.
// level 1 = foundation, 2 = at grade level, 3 = stretch.
//
// Question shape
//   kind     'number' | 'choice'
//   text     { zh, en }
//   visual   optional picture shown with the question (see visuals.js)
//   answer   number (kind number) or undefined (kind choice, see choices)
//   unit     optional { zh, en } shown after a number answer
//   choices  [{ id, label, tag?, correct }]  label is a string or { zh, en }
//   tags     number answers only. Map of "wrong number" to a slip tag
//   hint     { zh, en }       shown after a wrong first try
//   hintVisual optional picture shown with the hint
//   explain  { zh, en }       worked answer shown after a second miss
//
// Slip tags are named in js/tags.js. They let the report say what kind of
// mistake keeps happening, not just that one happened.

import {
  bi, NAMES, fmtTime, clockLabel, frac, mixed, gcd, lcm, fmtNum, makeChoices,
} from '../util.js';

const nm = (r) => r.pick(NAMES);
const toMin = (h, m) => h * 60 + m;
const fromMin = (t) => {
  const x = ((t % 1440) + 1440) % 1440;
  return { h: Math.floor(x / 60), m: x % 60 };
};
const tl = (t) => {
  const { h, m } = fromMin(t);
  return fmtTime(h, m);
};
const dur = (min) => {
  const h = Math.floor(min / 60);
  const m = min % 60;
  const zh = (h ? `${h}小時` : '') + (m ? `${m}分鐘` : '');
  const en = (h ? `${h} hour${h > 1 ? 's' : ''}` : '') + (h && m ? ' ' : '') + (m ? `${m} minutes` : '');
  return bi(zh, en);
};
const timeChoices = (r, correctT, wrongs) =>
  makeChoices(
    r,
    { label: tl(correctT) },
    wrongs.map(([t, tag]) => ({ label: tl(t), tag }))
  );

// ---------------------------------------------------------------- Primary 1

const p1Count = {
  id: 'p1-count', grade: 1, strand: 'number',
  name: bi('數數（20以內）', 'Counting to 20'),
  gen(r, l) {
    const emoji = r.pick(['🍎', '⭐', '🐟', '🚌', '🍪', '🐥', '🎈']);
    const n = r.int(l === 1 ? 3 : 6, l === 1 ? 9 : l === 2 ? 15 : 20);
    return {
      kind: 'number',
      text: bi('數一數，這裏有多少個？', 'Count the objects. How many are there?'),
      visual: { type: 'emoji', emoji, n, group: l === 3 ? 5 : 0 },
      answer: n,
      hint: bi('逐個點著數，不要重複數同一個。', 'Touch each one as you count so none is counted twice.'),
      explain: bi(`一共有 ${n} 個。`, `There are ${n} altogether.`),
    };
  },
};

const p1Add = {
  id: 'p1-add20', grade: 1, strand: 'number',
  name: bi('加法（20以內）', 'Addition within 20'),
  gen(r, l) {
    if (l === 1) {
      const a = r.int(1, 6), b = r.int(1, 10 - a);
      return {
        kind: 'number', text: bi(`${a} + ${b} = ?`, `${a} + ${b} = ?`), answer: a + b,
        hint: bi(`由 ${Math.max(a, b)} 開始，再向上數 ${Math.min(a, b)} 個。`, `Start at ${Math.max(a, b)} and count on ${Math.min(a, b)} more.`),
        explain: bi(`${a} + ${b} = ${a + b}`, `${a} + ${b} = ${a + b}`),
      };
    }
    if (l === 2) {
      const a = r.int(2, 9), b = r.int(11 - a, Math.min(9, 20 - a));
      const rest = b - (10 - a);
      return {
        kind: 'number', text: bi(`${a} + ${b} = ?`, `${a} + ${b} = ?`), answer: a + b,
        hint: bi(`湊十法。${a} + ${10 - a} = 10，再加餘下的 ${rest}。`, `Make ten first. ${a} + ${10 - a} = 10, then add the other ${rest}.`),
        explain: bi(`${a} + ${10 - a} = 10，10 + ${rest} = ${a + b}`, `${a} + ${10 - a} = 10, and 10 + ${rest} = ${a + b}`),
      };
    }
    const c = r.int(11, 20), a = r.int(2, c - 2);
    return {
      kind: 'number', text: bi(`□ + ${a} = ${c}，□ 是多少？`, `□ + ${a} = ${c}. What is □?`), answer: c - a,
      hint: bi(`想一想，${a} 要加多少才變成 ${c}？可以用 ${c} − ${a}。`, `How many more than ${a} makes ${c}? Try ${c} − ${a}.`),
      explain: bi(`${c} − ${a} = ${c - a}`, `${c} − ${a} = ${c - a}`),
    };
  },
};

const p1Sub = {
  id: 'p1-sub20', grade: 1, strand: 'number',
  name: bi('減法（20以內）', 'Subtraction within 20'),
  gen(r, l) {
    if (l === 1) {
      const a = r.int(3, 10), b = r.int(1, a - 1);
      return {
        kind: 'number', text: bi(`${a} − ${b} = ?`, `${a} − ${b} = ?`), answer: a - b,
        hint: bi(`由 ${a} 開始，向後數 ${b} 個。`, `Start at ${a} and count back ${b}.`),
        explain: bi(`${a} − ${b} = ${a - b}`, `${a} − ${b} = ${a - b}`),
      };
    }
    if (l === 2) {
      const a = r.int(11, 18), b = r.int(a - 10 + 1, 9);
      return {
        kind: 'number', text: bi(`${a} − ${b} = ?`, `${a} − ${b} = ?`), answer: a - b,
        hint: bi(`拆十法。先由 ${a} 減去 ${a - 10} 得 10，再減 ${b - (a - 10)}。`, `Break it at ten. ${a} − ${a - 10} = 10, then take away ${b - (a - 10)} more.`),
        explain: bi(`${a} − ${a - 10} = 10，10 − ${b - (a - 10)} = ${a - b}`, `${a} − ${a - 10} = 10, and 10 − ${b - (a - 10)} = ${a - b}`),
      };
    }
    const a = r.int(12, 20), c = r.int(3, 9);
    return {
      kind: 'number', text: bi(`${a} − □ = ${c}，□ 是多少？`, `${a} − □ = ${c}. What is □?`), answer: a - c,
      hint: bi(`由 ${a} 拿走多少會剩下 ${c}？用 ${a} − ${c}。`, `How much is taken from ${a} to leave ${c}? Try ${a} − ${c}.`),
      explain: bi(`${a} − ${c} = ${a - c}`, `${a} − ${c} = ${a - c}`),
    };
  },
};

const p1Compare = {
  id: 'p1-compare', grade: 1, strand: 'number',
  name: bi('比較數的大小', 'Comparing numbers'),
  gen(r, l) {
    let nums;
    if (l === 1) {
      nums = r.shuffle([...Array(20).keys()].map((x) => x + 1)).slice(0, 3);
    } else if (l === 2) {
      const tens = r.shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 3);
      nums = tens.map((t) => t * 10 + r.int(0, 9));
    } else {
      // Two numbers share a tens digit, the third has fewer tens but a big ones digit.
      const t = r.int(2, 8);
      const us = r.shuffle([0, 1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 2);
      nums = [t * 10 + us[0], t * 10 + us[1], (t - 1) * 10 + 9];
    }
    const big = r.chance(0.5);
    const target = big ? Math.max(...nums) : Math.min(...nums);
    const tagFor = (n) => {
      if (l < 2 || n === target) return undefined;
      const tu = target % 10, nu = n % 10;
      return (big ? nu > tu : nu < tu) ? 'compare-units' : undefined;
    };
    return {
      kind: 'choice',
      text: big ? bi('哪一個數最大？', 'Which number is the biggest?') : bi('哪一個數最小？', 'Which number is the smallest?'),
      choices: makeChoices(r, { label: String(target) }, nums.filter((n) => n !== target).map((n) => ({ label: String(n), tag: tagFor(n) })), 3),
      hint: bi('先比較十位，十位相同才比較個位。', 'Compare the tens digits first. Only look at the ones if the tens are the same.'),
      explain: bi(`${big ? '最大' : '最小'}的數是 ${target}。`, `The ${big ? 'biggest' : 'smallest'} number is ${target}.`),
    };
  },
};

const p1Clock = {
  id: 'p1-clock', grade: 1, strand: 'measures',
  name: bi('認識鐘面（整點、半點）', 'Reading the clock (o\'clock and half past)'),
  gen(r, l) {
    const h = r.int(1, 12);
    const half = l === 1 ? false : l === 2 ? true : r.chance(0.5);
    const m = half ? 30 : 0;
    const wrongs = [];
    if (half) {
      wrongs.push([clockLabel(h, 0), 'half-as-oclock']);
      wrongs.push([clockLabel(h === 12 ? 1 : h + 1, 30), 'half-next-hour']);
      wrongs.push([h === 6 ? '12:00' : '6:00', 'clock-hands']);
    } else {
      wrongs.push([clockLabel(h === 12 ? 1 : h + 1, 0)]);
      wrongs.push([clockLabel(h === 1 ? 12 : h - 1, 0)]);
      wrongs.push([clockLabel(h, 30), 'oclock-as-half']);
    }
    return {
      kind: 'choice',
      text: bi('現在是甚麼時間？', 'What time is it?'),
      visual: { type: 'clock', h, m },
      choices: makeChoices(r, { label: clockLabel(h, m) }, wrongs.map(([label, tag]) => ({ label, tag }))),
      hint: bi('短針指小時，長針指分鐘。長針指著 12 是整點，指著 6 是半點。', 'The short hand shows the hour and the long hand the minutes. Long hand on 12 is o\'clock, on 6 is half past.'),
      explain: bi(`時間是 ${clockLabel(h, m)}。`, `The time is ${clockLabel(h, m)}.`),
    };
  },
};

// ---------------------------------------------------------------- Primary 2

const p2Add = {
  id: 'p2-add100', grade: 2, strand: 'number',
  name: bi('加法（100以內）', 'Addition within 100'),
  gen(r, l) {
    if (l === 3) {
      let a, b, c;
      do { a = r.int(10, 40); b = r.int(10, 40); c = r.int(10, 40); } while (a + b + c > 99 || (a % 10) + (b % 10) + (c % 10) < 10);
      return {
        kind: 'number', text: bi(`${a} + ${b} + ${c} = ?`, `${a} + ${b} + ${c} = ?`), answer: a + b + c,
        hint: bi(`先加頭兩個數，再加第三個。個位滿 10 要進位。`, `Add the first two, then the third. Carry when the ones reach 10.`),
        explain: bi(`${a} + ${b} = ${a + b}，${a + b} + ${c} = ${a + b + c}`, `${a} + ${b} = ${a + b}, then ${a + b} + ${c} = ${a + b + c}`),
      };
    }
    let a, b;
    for (;;) {
      a = r.int(11, 89); b = r.int(11, 89);
      const carry = (a % 10) + (b % 10) >= 10;
      if (a + b > 99) continue;
      if (l === 1 && carry) continue;
      if (l === 2 && !carry) continue;
      break;
    }
    const tags = l === 2 ? { [fmtNum(a + b - 10)]: 'forgot-carry' } : undefined;
    return {
      kind: 'number', text: bi(`${a} + ${b} = ?`, `${a} + ${b} = ?`), answer: a + b, tags,
      hint: l === 2
        ? bi(`個位 ${a % 10} + ${b % 10} = ${(a % 10) + (b % 10)}，要進位 1 到十位。`, `Ones: ${a % 10} + ${b % 10} = ${(a % 10) + (b % 10)}. Carry 1 into the tens.`)
        : bi('個位加個位，十位加十位。', 'Add the ones, then add the tens.'),
      explain: bi(`${a} + ${b} = ${a + b}`, `${a} + ${b} = ${a + b}`),
    };
  },
};

const p2Sub = {
  id: 'p2-sub100', grade: 2, strand: 'number',
  name: bi('減法（100以內）', 'Subtraction within 100'),
  gen(r, l) {
    if (l === 3) {
      const b = r.int(11, 89);
      const a = 100;
      return {
        kind: 'number', text: bi(`${a} − ${b} = ?`, `${a} − ${b} = ?`), answer: a - b,
        hint: bi(`先由 100 減去 ${Math.floor(b / 10) * 10}，再減 ${b % 10}。`, `Take away ${Math.floor(b / 10) * 10} from 100 first, then ${b % 10} more.`),
        explain: bi(`100 − ${b} = ${a - b}`, `100 − ${b} = ${a - b}`),
      };
    }
    let a, b;
    for (;;) {
      a = r.int(21, 99); b = r.int(11, a - 5);
      const borrow = (a % 10) < (b % 10);
      if (l === 1 && borrow) continue;
      if (l === 2 && !borrow) continue;
      break;
    }
    const tags = l === 2 ? { [fmtNum((Math.floor(a / 10) - Math.floor(b / 10)) * 10 + ((b % 10) - (a % 10)))]: 'smaller-minus-bigger' } : undefined;
    return {
      kind: 'number', text: bi(`${a} − ${b} = ?`, `${a} − ${b} = ?`), answer: a - b, tags,
      hint: l === 2
        ? bi(`個位不夠減，要由十位退 1 作 10。`, `The ones are too small. Borrow 1 ten and make it 10 ones.`)
        : bi('個位減個位，十位減十位。', 'Subtract the ones, then subtract the tens.'),
      explain: bi(`${a} − ${b} = ${a - b}`, `${a} − ${b} = ${a - b}`),
    };
  },
};

const p2Times = {
  id: 'p2-times', grade: 2, strand: 'number',
  name: bi('乘法口訣（2、3、4、5、10）', 'Times tables (2, 3, 4, 5, 10)'),
  gen(r, l) {
    const bases = l === 1 ? [2, 5, 10] : l === 2 ? [3, 4] : [2, 3, 4, 5];
    const a = r.pick(bases), b = r.int(2, 10);
    if (l === 3) {
      const p = a * b;
      return {
        kind: 'number', text: bi(`□ × ${a} = ${p}，□ 是多少？`, `□ × ${a} = ${p}. What is □?`), answer: b,
        hint: bi(`想一想 ${a} 的口訣，哪一個數乘 ${a} 等於 ${p}？`, `Think of the ${a} times table. What times ${a} gives ${p}?`),
        explain: bi(`${p} ÷ ${a} = ${b}`, `${p} ÷ ${a} = ${b}`),
      };
    }
    return {
      kind: 'number', text: bi(`${a} × ${b} = ?`, `${a} × ${b} = ?`), answer: a * b,
      hint: bi(`${b} 個 ${a} 相加。${Array(Math.min(b, 4)).fill(a).join(' + ')}${b > 4 ? ' + …' : ''}`, `That is ${b} groups of ${a}. ${Array(Math.min(b, 4)).fill(a).join(' + ')}${b > 4 ? ' + …' : ''}`),
      explain: bi(`${a} × ${b} = ${a * b}`, `${a} × ${b} = ${a * b}`),
    };
  },
};

const p2Money = {
  id: 'p2-money', grade: 2, strand: 'measures',
  name: bi('認識港幣', 'Hong Kong money'),
  gen(r, l) {
    if (l === 3) {
      const price = r.int(11, 49), pay = r.pick([50, 100]);
      return {
        kind: 'number',
        text: bi(`${nm(r).zh}付 $${pay} 買了一件 $${price} 的物品，應找回多少元？`, `${nm(r).en} pays $${pay} for something that costs $${price}. How much change?`),
        answer: pay - price, unit: bi('元', 'dollars'),
        hint: bi(`找回的錢 = 付出的錢 − 價錢，即 ${pay} − ${price}。`, `Change = money paid − price, so ${pay} − ${price}.`),
        explain: bi(`${pay} − ${price} = ${pay - price}`, `${pay} − ${price} = ${pay - price}`),
      };
    }
    const types = l === 1 ? [1, 2, 5] : [1, 2, 5, 10];
    const coins = r.shuffle(types).slice(0, l === 1 ? 2 : 3).map((v) => ({ v, n: r.int(1, 3) })).sort((x, y) => y.v - x.v);
    const total = coins.reduce((s, c) => s + c.v * c.n, 0);
    return {
      kind: 'number', text: bi('這些硬幣一共是多少元？', 'How much money is this altogether?'),
      visual: { type: 'coins', coins }, answer: total, unit: bi('元', 'dollars'),
      hint: bi('先數面值大的硬幣，再逐類加起來。', 'Count the biggest coins first, then add each kind.'),
      explain: bi(coins.map((c) => `${c.v}×${c.n}`).join(' + ') + ` = ${total}`, coins.map((c) => `${c.v}×${c.n}`).join(' + ') + ` = ${total}`),
    };
  },
};

// ---------------------------------------------------------------- Primary 3

const p3Mul = {
  id: 'p3-mul', grade: 3, strand: 'number',
  name: bi('乘法（多位數乘一位數）', 'Multiplying by one digit'),
  gen(r, l) {
    if (l === 3) {
      const a = r.int(110, 399), b = r.int(2, 4);
      return {
        kind: 'number', text: bi(`${a} × ${b} = ?`, `${a} × ${b} = ?`), answer: a * b,
        hint: bi('由個位開始，逐位乘，需要時進位。', 'Multiply the ones, then tens, then hundreds. Carry when needed.'),
        explain: bi(`${a} × ${b} = ${a * b}`, `${a} × ${b} = ${a * b}`),
      };
    }
    let a, b, carry;
    for (;;) {
      a = r.int(12, 49); b = r.int(2, 5);
      carry = Math.floor(((a % 10) * b) / 10);
      const needsCarry = (a % 10) * b >= 10;
      if (l === 1 && (needsCarry || Math.floor(a / 10) * b >= 10)) continue;
      if (l === 2 && !needsCarry) continue;
      break;
    }
    const tags = l === 2 ? { [fmtNum(a * b - carry * 10)]: 'forgot-carry' } : undefined;
    return {
      kind: 'number', text: bi(`${a} × ${b} = ?`, `${a} × ${b} = ?`), answer: a * b, tags,
      hint: l === 2
        ? bi(`個位 ${a % 10} × ${b} = ${(a % 10) * b}，記得進位到十位。`, `Ones: ${a % 10} × ${b} = ${(a % 10) * b}. Remember to carry into the tens.`)
        : bi('先乘個位，再乘十位。', 'Multiply the ones, then the tens.'),
      explain: bi(`${a} × ${b} = ${a * b}`, `${a} × ${b} = ${a * b}`),
    };
  },
};

const p3Div = {
  id: 'p3-div', grade: 3, strand: 'number',
  name: bi('除法', 'Division'),
  gen(r, l) {
    if (l === 1) {
      const b = r.int(2, 9), q = r.int(2, 9);
      return {
        kind: 'number', text: bi(`${b * q} ÷ ${b} = ?`, `${b * q} ÷ ${b} = ?`), answer: q,
        hint: bi(`想一想 ${b} 乘多少等於 ${b * q}。`, `What times ${b} makes ${b * q}?`),
        explain: bi(`${b} × ${q} = ${b * q}，所以 ${b * q} ÷ ${b} = ${q}`, `${b} × ${q} = ${b * q}, so ${b * q} ÷ ${b} = ${q}`),
      };
    }
    if (l === 2) {
      const b = r.int(2, 5), q = r.int(11, 19);
      return {
        kind: 'number', text: bi(`${b * q} ÷ ${b} = ?`, `${b * q} ÷ ${b} = ?`), answer: q,
        hint: bi(`用直式：先除十位，再除個位。`, `Use long division. Divide the tens first, then the ones.`),
        explain: bi(`${b * q} ÷ ${b} = ${q}`, `${b * q} ÷ ${b} = ${q}`),
      };
    }
    const b = r.int(3, 9), q = r.int(3, 12), rem = r.int(1, b - 1);
    return {
      kind: 'number', text: bi(`${b * q + rem} ÷ ${b}，餘數是多少？`, `What is the remainder when ${b * q + rem} is divided by ${b}?`), answer: rem,
      tags: { [fmtNum(q)]: 'quotient-as-remainder' },
      hint: bi(`${b} × ${q} = ${b * q}，再看 ${b * q + rem} 比 ${b * q} 多多少。`, `${b} × ${q} = ${b * q}. How much more is ${b * q + rem} than that?`),
      explain: bi(`${b * q + rem} − ${b * q} = ${rem}`, `${b * q + rem} − ${b * q} = ${rem}`),
    };
  },
};

const p3Fraction = {
  id: 'p3-fraction', grade: 3, strand: 'number',
  name: bi('分數入門', 'Introducing fractions'),
  gen(r, l) {
    if (l === 1) {
      const d = r.int(3, 8), n = r.int(1, d - 1);
      const wr = [{ label: frac(d - n, d), tag: 'fraction-unshaded' }];
      if (d - n > n) wr.push({ label: frac(n, d - n), tag: 'part-to-part' });
      wr.push({ label: frac(Math.min(d - 1, n + 1), d) }, { label: frac(n, d + 1) }, { label: frac(Math.max(1, n - 1), d) });
      return {
        kind: 'choice', text: bi('塗了顏色的部分是整體的幾分之幾？', 'What fraction of the whole is shaded?'),
        visual: { type: 'fracbar', n, d },
        choices: makeChoices(r, { label: frac(n, d) }, wr),
        hint: bi('分母是全部相等的部分，分子是塗了色的部分。', 'The bottom number is all the equal parts. The top number is the shaded parts.'),
        explain: bi(`全部有 ${d} 份，塗了 ${n} 份，即 ${frac(n, d)}。`, `There are ${d} equal parts and ${n} are shaded, so ${frac(n, d)}.`),
      };
    }
    if (l === 2) {
      const d = r.int(5, 10);
      const ns = r.shuffle([...Array(d - 1).keys()].map((x) => x + 1)).slice(0, 4);
      const target = Math.max(...ns);
      return {
        kind: 'choice', text: bi('哪一個分數最大？', 'Which fraction is the biggest?'),
        choices: makeChoices(r, { label: frac(target, d) }, ns.filter((x) => x !== target).map((x) => ({ label: frac(x, d) }))),
        hint: bi('分母相同，分子愈大，分數愈大。', 'With the same denominator, the bigger the numerator, the bigger the fraction.'),
        explain: bi(`${frac(target, d)} 的分子最大。`, `${frac(target, d)} has the biggest numerator.`),
      };
    }
    const d = r.pick([2, 3, 4, 5]), n = r.int(1, d - 1), k = r.int(2, 8);
    const total = d * k;
    return {
      kind: 'number', text: bi(`${total} 的 ${frac(n, d)} 是多少？`, `What is ${frac(n, d)} of ${total}?`), answer: n * k,
      tags: { [fmtNum(k)]: 'one-part-only' },
      hint: bi(`先把 ${total} 平均分成 ${d} 份，每份是 ${k}。再取 ${n} 份。`, `Share ${total} into ${d} equal parts. Each part is ${k}. Then take ${n} of them.`),
      explain: bi(`${total} ÷ ${d} = ${k}，${k} × ${n} = ${n * k}`, `${total} ÷ ${d} = ${k}, and ${k} × ${n} = ${n * k}`),
    };
  },
};

const p3Time = {
  id: 'p3-time', grade: 3, strand: 'measures',
  name: bi('時間（經過的時間）', 'Time (how long later)'),
  gen(r, l) {
    let h, m, d;
    if (l === 1) {
      h = r.int(8, 15); m = r.pick([0, 30]); d = m === 0 ? r.pick([15, 20, 30, 45]) : r.pick([10, 15, 20, 25]);
    } else if (l === 2) {
      h = r.int(8, 15); m = r.int(31, 55); d = r.int(61 - m, 59);
    } else {
      h = 11; m = r.int(40, 55); d = r.int(60 - m + 5, 59);
    }
    const t0 = toMin(h, m), t1 = t0 + d;
    const cross = Math.floor(t1 / 60) > Math.floor(t0 / 60);
    const wr = [[t1 + 10, 'minutes-slip'], [t1 - 10, 'minutes-slip'], [t1 + 60, 'hour-slip']];
    if (cross) wr.unshift([toMin(h, (m + d) % 60), 'no-hour-carry']);
    const nextHour = Math.floor(t0 / 60) * 60 + 60;
    const n = nm(r);
    return {
      kind: 'choice',
      text: bi(`${n.zh}在 ${tl(t0).zh} 開始，活動歷時 ${d} 分鐘。活動何時結束？`, `${n.en}'s activity starts at ${tl(t0).en} and lasts ${d} minutes. When does it finish?`),
      choices: timeChoices(r, t1, wr),
      hint: cross
        ? bi(`先加到下一個整點 ${tl(nextHour).zh}（${nextHour - t0} 分鐘），再加餘下的 ${t1 - nextHour} 分鐘。`, `Go up to the next hour, ${tl(nextHour).en}, which is ${nextHour - t0} minutes. Then add the other ${t1 - nextHour} minutes.`)
        : bi('把分鐘數加到開始時間上。', 'Add the minutes to the start time.'),
      hintVisual: cross ? { type: 'timeline', stops: [t0, nextHour, t1], steps: [nextHour - t0, t1 - nextHour], back: false } : undefined,
      explain: bi(`結束時間是 ${tl(t1).zh}。`, `It finishes at ${tl(t1).en}.`),
    };
  },
};

// ---------------------------------------------------------------- Primary 4

const p4TimeBack = {
  id: 'p4-timeback', grade: 4, strand: 'measures',
  name: bi('時間（倒推開始時間）', 'Time (working backwards)'),
  gen(r, l) {
    const n = nm(r);
    if (l === 1) {
      const h = r.int(3, 9) + 6, m = r.int(30, 55), d = r.pick([10, 15, 20, 25]);
      const t1 = toMin(h, m), t0 = t1 - d;
      return {
        kind: 'choice',
        text: bi(`${n.zh}的興趣班在 ${tl(t1).zh} 結束，歷時 ${d} 分鐘。興趣班何時開始？`, `${n.en}'s club finishes at ${tl(t1).en} and lasts ${d} minutes. When did it start?`),
        choices: timeChoices(r, t0, [[t1 + d, 'wrong-direction'], [t0 + 10, 'minutes-slip'], [t0 - 10, 'minutes-slip'], [t0 - 60, 'hour-slip']]),
        hint: bi(`要找開始時間，就要由結束時間往回減 ${d} 分鐘。`, `To find the start, count back ${d} minutes from the finish.`),
        explain: bi(`${tl(t1).zh} − ${d} 分鐘 = ${tl(t0).zh}`, `${tl(t1).en} − ${d} minutes = ${tl(t0).en}`),
      };
    }
    if (l === 2) {
      const h = r.int(3, 9) + 6, m = r.int(5, 25), d = r.int(m + 10, 55);
      const t1 = toMin(h, m), t0 = t1 - d;
      const hourMark = toMin(h, 0);
      return {
        kind: 'choice',
        text: bi(`${n.zh}的興趣班在 ${tl(t1).zh} 結束，歷時 ${d} 分鐘。興趣班何時開始？`, `${n.en}'s club finishes at ${tl(t1).en} and lasts ${d} minutes. When did it start?`),
        choices: timeChoices(r, t0, [[toMin(h, Math.abs(m - d)), 'no-borrow'], [toMin(h - 1, d - m), 'swap-subtract'], [t1 + d, 'wrong-direction'], [t0 + 10, 'minutes-slip']]),
        hint: bi(`先倒數到整點 ${tl(hourMark).zh}（${m} 分鐘），再倒數餘下的 ${d - m} 分鐘。`, `Count back to the hour, ${tl(hourMark).en}, which is ${m} minutes. Then count back the other ${d - m} minutes.`),
        hintVisual: { type: 'timeline', stops: [t0, hourMark, t1], steps: [d - m, m], back: true },
        explain: bi(`${tl(t1).zh} − ${m} 分鐘 = ${tl(hourMark).zh}，再 − ${d - m} 分鐘 = ${tl(t0).zh}`, `${tl(t1).en} − ${m} min = ${tl(hourMark).en}, then − ${d - m} min = ${tl(t0).en}`),
      };
    }
    const H = r.int(1, 2), Dm = r.int(20, 50), m = r.int(5, Dm - 5), h = r.int(13, 16);
    const D = H * 60 + Dm, t1 = toMin(h, m), t0 = t1 - D, mid = t1 - H * 60;
    return {
      kind: 'choice',
      text: bi(`電影在 ${tl(t1).zh} 完結，片長 ${dur(D).zh}。電影何時開始？`, `A film finishes at ${tl(t1).en} and is ${dur(D).en} long. When did it start?`),
      choices: timeChoices(r, t0, [[toMin(h - H, Math.abs(m - Dm)), 'no-borrow'], [t1 - Dm, 'dropped-hours'], [t1 + D, 'wrong-direction'], [t0 - 10, 'minutes-slip']]),
      hint: bi(`先減去 ${H} 小時到 ${tl(mid).zh}，再減去 ${Dm} 分鐘。`, `Take off the ${H} hour${H > 1 ? 's' : ''} first to reach ${tl(mid).en}, then take off ${Dm} minutes.`),
      hintVisual: { type: 'timeline', stops: [t0, mid, t1], steps: [Dm, H * 60], back: true },
      explain: bi(`${tl(t1).zh} − ${H} 小時 = ${tl(mid).zh}，再 − ${Dm} 分鐘 = ${tl(t0).zh}`, `${tl(t1).en} − ${H} h = ${tl(mid).en}, then − ${Dm} min = ${tl(t0).en}`),
    };
  },
};

const p4Fraction = {
  id: 'p4-fraction', grade: 4, strand: 'number',
  name: bi('等值分數與同分母分數加法', 'Equivalent fractions and adding'),
  gen(r, l) {
    if (l === 1) {
      const d = r.pick([2, 3, 4, 5]), n = r.int(1, d - 1), k = r.int(2, 5);
      return {
        kind: 'number', text: bi(`${frac(n, d)} = ${frac('□', d * k)}，□ 是多少？`, `${frac(n, d)} = ${frac('□', d * k)}. What is □?`), answer: n * k,
        tags: { [fmtNum(n + k)]: 'add-instead-of-multiply' },
        hint: bi(`分母由 ${d} 變成 ${d * k}，乘了 ${k}。分子也要乘 ${k}。`, `The denominator went from ${d} to ${d * k}, times ${k}. Multiply the numerator by ${k} too.`),
        explain: bi(`${n} × ${k} = ${n * k}`, `${n} × ${k} = ${n * k}`),
      };
    }
    if (l === 2) {
      const d = r.int(5, 12), a = r.int(1, Math.floor((d - 2) / 2)), b = r.int(1, d - 1 - a);
      const s = a + b;
      return {
        kind: 'choice', text: bi(`${frac(a, d)} + ${frac(b, d)} = ?`, `${frac(a, d)} + ${frac(b, d)} = ?`),
        choices: makeChoices(r, { label: frac(s, d) }, [{ label: frac(s, d * 2), tag: 'add-denominators' }, { label: frac(s + 1, d) }, { label: frac(s - 1 || s + 2, d) }, { label: frac(a * b, d) }]),
        hint: bi('分母相同，只需把分子相加，分母不變。', 'The denominators are the same. Add the numerators and keep the denominator.'),
        explain: bi(`${a} + ${b} = ${s}，所以答案是 ${frac(s, d)}。`, `${a} + ${b} = ${s}, so the answer is ${frac(s, d)}.`),
      };
    }
    const d = r.int(5, 9), a = r.int(Math.ceil(d / 2) + 1, d - 1), b = r.int(d - a + 1, d - 1);
    const s = a + b, w = Math.floor(s / d), rem = s - w * d;
    return {
      kind: 'choice', text: bi(`${frac(a, d)} + ${frac(b, d)} = ?`, `${frac(a, d)} + ${frac(b, d)} = ?`),
      choices: makeChoices(r, { label: `${w} ${frac(rem, d)}` }, [{ label: frac(s, d * 2), tag: 'add-denominators' }, { label: frac(rem, d), tag: 'dropped-whole' }, { label: `${w} ${frac(Math.min(d - 1, rem + 1), d)}` }, { label: `${w} ${frac(Math.max(1, rem - 1), d)}` }]),
      hint: bi(`先把分子相加得 ${s}，因為大於 ${d}，要換成帶分數。`, `Add the numerators to get ${s}. That is more than ${d}, so write it as a mixed number.`),
      explain: bi(`${frac(s, d)} = ${w} ${frac(rem, d)}`, `${frac(s, d)} = ${w} ${frac(rem, d)}`),
    };
  },
};

const p4Decimal = {
  id: 'p4-decimal', grade: 4, strand: 'number',
  name: bi('小數加減', 'Adding and subtracting decimals'),
  gen(r, l) {
    if (l === 1) {
      const A = r.int(11, 79), B = r.int(11, 99 - A);
      return {
        kind: 'number', text: bi(`${A / 10} + ${B / 10} = ?`, `${A / 10} + ${B / 10} = ?`), answer: (A + B) / 10,
        hint: bi('把小數點對齊，才可以逐位相加。', 'Line up the decimal points, then add column by column.'),
        explain: bi(`${A / 10} + ${B / 10} = ${(A + B) / 10}`, `${A / 10} + ${B / 10} = ${(A + B) / 10}`),
      };
    }
    if (l === 2) {
      let A, B;
      do { A = r.int(21, 99); B = r.int(11, A - 1); } while (A % 10 >= B % 10);
      return {
        kind: 'number', text: bi(`${A / 10} − ${B / 10} = ?`, `${A / 10} − ${B / 10} = ?`), answer: (A - B) / 10,
        hint: bi('小數點對齊。位值不夠減時，要向前一位借 1。', 'Line up the decimal points. If a place is too small, borrow from the next place.'),
        explain: bi(`${A / 10} − ${B / 10} = ${(A - B) / 10}`, `${A / 10} − ${B / 10} = ${(A - B) / 10}`),
      };
    }
    const A = r.int(101, 599), B = r.int(101, 599);
    const n = nm(r);
    return {
      kind: 'number',
      text: bi(`${n.zh}買了 $${A / 100} 的麵包和 $${B / 100} 的飲品，一共用了多少元？`, `${n.en} buys bread for $${A / 100} and a drink for $${B / 100}. How much is that altogether?`),
      answer: (A + B) / 100, unit: bi('元', 'dollars'),
      hint: bi('把兩個價錢的小數點對齊再相加。', 'Line up the decimal points of both prices, then add.'),
      explain: bi(`${A / 100} + ${B / 100} = ${(A + B) / 100}`, `${A / 100} + ${B / 100} = ${(A + B) / 100}`),
    };
  },
};

const p4Area = {
  id: 'p4-area', grade: 4, strand: 'shape',
  name: bi('長方形的周界與面積', 'Perimeter and area of rectangles'),
  gen(r, l) {
    const w = r.int(3, 9), h = r.int(w + 1, 14);
    if (l === 1) {
      return {
        kind: 'number', text: bi('長方形的周界是多少？', 'What is the perimeter of the rectangle?'),
        visual: { type: 'rect', w: h, h: w, unit: 'cm' }, answer: 2 * (w + h), unit: bi('厘米', 'cm'),
        tags: { [fmtNum(w + h)]: 'perimeter-two-sides', [fmtNum(w * h)]: 'area-perimeter-mixup' },
        hint: bi('周界是繞圖形一周的長度，四條邊都要加。', 'Perimeter is the distance all the way round. Add all four sides.'),
        explain: bi(`${h} + ${w} + ${h} + ${w} = ${2 * (w + h)}`, `${h} + ${w} + ${h} + ${w} = ${2 * (w + h)}`),
      };
    }
    if (l === 2) {
      return {
        kind: 'number', text: bi('長方形的面積是多少？', 'What is the area of the rectangle?'),
        visual: { type: 'rect', w: h, h: w, unit: 'cm' }, answer: w * h, unit: bi('平方厘米', 'cm²'),
        tags: { [fmtNum(2 * (w + h))]: 'area-perimeter-mixup', [fmtNum(w + h)]: 'area-perimeter-mixup' },
        hint: bi('面積 = 長 × 闊。', 'Area = length × width.'),
        explain: bi(`${h} × ${w} = ${w * h}`, `${h} × ${w} = ${w * h}`),
      };
    }
    return {
      kind: 'number', text: bi(`長方形的面積是 ${w * h} 平方厘米，闊是 ${w} 厘米。長是多少？`, `A rectangle has area ${w * h} cm² and width ${w} cm. What is its length?`),
      visual: { type: 'rect', w: h, h: w, unit: 'cm', unknown: 'w' }, answer: h, unit: bi('厘米', 'cm'),
      tags: { [fmtNum(w * h * w)]: 'wrong-operation' },
      hint: bi(`面積 = 長 × 闊，所以長 = 面積 ÷ 闊 = ${w * h} ÷ ${w}。`, `Area = length × width, so length = area ÷ width = ${w * h} ÷ ${w}.`),
      explain: bi(`${w * h} ÷ ${w} = ${h}`, `${w * h} ÷ ${w} = ${h}`),
    };
  },
};

const p4Mul2 = {
  id: 'p4-mul2', grade: 4, strand: 'number',
  name: bi('乘法（二位數乘法）', 'Multiplying by two digits'),
  gen(r, l) {
    if (l === 1) {
      const a = r.int(12, 49), t = r.int(2, 9);
      return {
        kind: 'number', text: bi(`${a} × ${t * 10} = ?`, `${a} × ${t * 10} = ?`), answer: a * t * 10,
        hint: bi(`先算 ${a} × ${t}，再在後面加 0。`, `Work out ${a} × ${t}, then put a 0 on the end.`),
        explain: bi(`${a} × ${t} = ${a * t}，所以答案是 ${a * t * 10}。`, `${a} × ${t} = ${a * t}, so the answer is ${a * t * 10}.`),
      };
    }
    const a = l === 2 ? r.int(12, 49) : r.int(120, 399);
    const t = r.int(2, 5), u = r.int(2, 9);
    const b = t * 10 + u;
    return {
      kind: 'number', text: bi(`${a} × ${b} = ?`, `${a} × ${b} = ?`), answer: a * b,
      tags: { [fmtNum(a * u + a * t)]: 'placeholder-zero' },
      hint: bi(`分兩步。${a} × ${u} 和 ${a} × ${t * 10}，再相加。`, `Do it in two steps. ${a} × ${u} and ${a} × ${t * 10}, then add them.`),
      explain: bi(`${a} × ${u} = ${a * u}，${a} × ${t * 10} = ${a * t * 10}，相加得 ${a * b}`, `${a} × ${u} = ${a * u}, ${a} × ${t * 10} = ${a * t * 10}, total ${a * b}`),
    };
  },
};

// ---------------------------------------------------------------- Primary 5

const p5DecMul = {
  id: 'p5-decmul', grade: 5, strand: 'number',
  name: bi('小數乘法', 'Multiplying decimals'),
  gen(r, l) {
    if (l === 1) {
      const A = r.int(12, 59), b = r.int(2, 6);
      return {
        kind: 'number', text: bi(`${A / 10} × ${b} = ?`, `${A / 10} × ${b} = ?`), answer: (A * b) / 10,
        hint: bi(`先當作 ${A} × ${b}，答案再放回一個小數位。`, `Work out ${A} × ${b}, then put back one decimal place.`),
        explain: bi(`${A} × ${b} = ${A * b}，所以答案是 ${(A * b) / 10}。`, `${A} × ${b} = ${A * b}, so the answer is ${(A * b) / 10}.`),
      };
    }
    if (l === 2) {
      const A = r.int(3, 19), B = r.int(3, 9);
      return {
        kind: 'number', text: bi(`${A / 10} × ${B / 10} = ?`, `${A / 10} × ${B / 10} = ?`), answer: (A * B) / 100,
        tags: { [fmtNum((A * B) / 10)]: 'decimal-place', [fmtNum(A * B)]: 'decimal-place' },
        hint: bi(`先當作 ${A} × ${B} = ${A * B}。兩個因數共有 2 個小數位，答案也要有 2 個小數位。`, `Work out ${A} × ${B} = ${A * B}. The two factors have 2 decimal places between them, so the answer needs 2.`),
        explain: bi(`${A} × ${B} = ${A * B}，放回 2 個小數位得 ${(A * B) / 100}。`, `${A} × ${B} = ${A * B}. Put back 2 decimal places to get ${(A * B) / 100}.`),
      };
    }
    const price = r.int(12, 48) / 10, q = r.int(2, 9) * 5 / 10 + r.int(1, 3);
    const total = Math.round(price * q * 100) / 100;
    return {
      kind: 'number', text: bi(`絲帶每米 $${price}。買 ${q} 米，一共多少元？`, `Ribbon costs $${price} per metre. How much for ${q} metres?`), answer: total, unit: bi('元', 'dollars'),
      hint: bi(`總價 = 每米價錢 × 米數，即 ${price} × ${q}。`, `Total = price per metre × metres, so ${price} × ${q}.`),
      explain: bi(`${price} × ${q} = ${total}`, `${price} × ${q} = ${total}`),
    };
  },
};

const p5FracAdd = {
  id: 'p5-fracadd', grade: 5, strand: 'number',
  name: bi('異分母分數加減', 'Adding fractions with different denominators'),
  gen(r, l) {
    let d1, d2, n1, n2, a, b, L;
    const sub = l === 3 && r.chance(0.5);
    for (;;) {
      if (l === 1) { d1 = r.pick([2, 3, 4, 5]); d2 = d1 * r.pick([2, 3]); }
      else if (l === 2) { [d1, d2] = r.shuffle([2, 3, 4, 5]).slice(0, 2); }
      else { [d1, d2] = r.shuffle([3, 4, 5, 6]).slice(0, 2); }
      L = lcm(d1, d2);
      n1 = r.int(1, d1 - 1); n2 = r.int(1, d2 - 1);
      if (gcd(n1, d1) !== 1 || gcd(n2, d2) !== 1) continue;
      a = n1 * (L / d1); b = n2 * (L / d2);
      if (sub && a <= b) continue;
      break;
    }
    const res = sub ? a - b : a + b;
    const correct = mixed(res, L);
    const op = sub ? '−' : '+';
    const wr = [{ label: frac(n1 + n2, d1 + d2), tag: 'add-straight' }];
    const other = sub ? a + b : Math.abs(a - b);
    if (other > 0) wr.push({ label: mixed(other, L), tag: 'wrong-operation' });
    wr.push({ label: mixed(res + 1, L) });
    if (res > 1) wr.push({ label: mixed(res - 1, L) });
    wr.push({ label: mixed(res + L, L) });
    return {
      kind: 'choice', text: bi(`${frac(n1, d1)} ${op} ${frac(n2, d2)} = ?`, `${frac(n1, d1)} ${op} ${frac(n2, d2)} = ?`),
      choices: makeChoices(r, { label: correct }, wr),
      hint: bi(`先把分母通分成 ${L}：${frac(n1, d1)} = ${frac(a, L)}，${frac(n2, d2)} = ${frac(b, L)}。再把分子${sub ? '相減' : '相加'}。`, `Make the denominators the same, ${L}. ${frac(n1, d1)} = ${frac(a, L)} and ${frac(n2, d2)} = ${frac(b, L)}. Then ${sub ? 'subtract' : 'add'} the numerators.`),
      explain: bi(`${frac(a, L)} ${op} ${frac(b, L)} = ${frac(res, L)} = ${correct}`, `${frac(a, L)} ${op} ${frac(b, L)} = ${frac(res, L)} = ${correct}`),
    };
  },
};

const p5Percent = {
  id: 'p5-percent', grade: 5, strand: 'number',
  name: bi('百分數', 'Percentages'),
  gen(r, l) {
    if (l === 1) {
      const p = r.pick([10, 20, 25, 50, 75]), N = r.pick([40, 60, 80, 120, 200]);
      return {
        kind: 'number', text: bi(`${N} 的 ${p}% 是多少？`, `What is ${p}% of ${N}?`), answer: (N * p) / 100,
        hint: bi(`${p}% 即 ${p}/100。先算 ${N} ÷ 100 = ${N / 100}，再乘 ${p}。`, `${p}% means ${p}/100. ${N} ÷ 100 = ${N / 100}, then times ${p}.`),
        explain: bi(`${N} × ${p} ÷ 100 = ${(N * p) / 100}`, `${N} × ${p} ÷ 100 = ${(N * p) / 100}`),
      };
    }
    if (l === 2) {
      const b = r.pick([20, 25, 40, 50]), a = r.int(1, b - 1);
      const pc = (a * 100) / b;
      if (!Number.isInteger(pc)) return this.gen(r, l);
      return {
        kind: 'number', text: bi(`全班有 ${b} 人，其中 ${a} 人戴眼鏡。戴眼鏡的學生佔百分之幾？`, `A class has ${b} students and ${a} wear glasses. What percentage wear glasses?`),
        answer: pc, unit: bi('%', '%'),
        hint: bi(`先寫成分數 ${frac(a, b)}，再化成分母是 100 的分數。`, `Write it as ${frac(a, b)}, then change it to a fraction out of 100.`),
        explain: bi(`${a} ÷ ${b} × 100 = ${pc}`, `${a} ÷ ${b} × 100 = ${pc}`),
      };
    }
    const price = r.pick([80, 120, 150, 200, 250]), p = r.pick([10, 20, 25, 30]);
    const off = (price * p) / 100;
    if (!Number.isInteger(off)) return this.gen(r, l);
    return {
      kind: 'number', text: bi(`一件外套原價 $${price}，現在打 ${100 - p} 折（減價 ${p}%）。現價是多少元？`, `A jacket costs $${price}. It is on sale for ${p}% off. What is the sale price?`),
      answer: price - off, unit: bi('元', 'dollars'),
      tags: { [fmtNum(off)]: 'discount-vs-price' },
      hint: bi(`先算減了多少錢（${p}% of ${price} = ${off}），再從原價減去。`, `First find the discount (${p}% of ${price} = ${off}), then take it off the original price.`),
      explain: bi(`${price} − ${off} = ${price - off}`, `${price} − ${off} = ${price - off}`),
    };
  },
};

const p5Volume = {
  id: 'p5-volume', grade: 5, strand: 'shape',
  name: bi('長方體的體積', 'Volume of cuboids'),
  gen(r, l) {
    const L = r.int(3, 10), W = r.int(2, 8), H = r.int(2, 7);
    if (l === 3) {
      return {
        kind: 'number', text: bi(`長方體的體積是 ${L * W * H} 立方厘米，長 ${L} 厘米，闊 ${W} 厘米。高是多少？`, `A cuboid has volume ${L * W * H} cm³, length ${L} cm and width ${W} cm. What is its height?`),
        visual: { type: 'cuboid', l: L, w: W, h: H, unknown: 'h' }, answer: H, unit: bi('厘米', 'cm'),
        hint: bi(`體積 = 長 × 闊 × 高，所以高 = ${L * W * H} ÷ (${L} × ${W})。`, `Volume = length × width × height, so height = ${L * W * H} ÷ (${L} × ${W}).`),
        explain: bi(`${L} × ${W} = ${L * W}，${L * W * H} ÷ ${L * W} = ${H}`, `${L} × ${W} = ${L * W}, and ${L * W * H} ÷ ${L * W} = ${H}`),
      };
    }
    const Lg = l === 1 ? L : L + 5;
    return {
      kind: 'number', text: bi('長方體的體積是多少？', 'What is the volume of the cuboid?'),
      visual: { type: 'cuboid', l: Lg, w: W, h: H }, answer: Lg * W * H, unit: bi('立方厘米', 'cm³'),
      tags: { [fmtNum(Lg + W + H)]: 'add-instead-of-multiply', [fmtNum(2 * (Lg * W + Lg * H + W * H))]: 'volume-surface-mixup' },
      hint: bi('體積 = 長 × 闊 × 高。', 'Volume = length × width × height.'),
      explain: bi(`${Lg} × ${W} × ${H} = ${Lg * W * H}`, `${Lg} × ${W} × ${H} = ${Lg * W * H}`),
    };
  },
};

const p5Average = {
  id: 'p5-average', grade: 5, strand: 'data',
  name: bi('平均數', 'Averages'),
  gen(r, l) {
    if (l === 3) {
      const cnt = 4, avg = r.int(10, 20);
      const known = [avg + r.int(-4, 4), avg + r.int(-4, 4), avg + r.int(-4, 4)];
      const missing = avg * cnt - known.reduce((s, x) => s + x, 0);
      if (missing < 1) return this.gen(r, l);
      return {
        kind: 'number', text: bi(`4 個數的平均數是 ${avg}。其中三個數是 ${known.join('、')}。第四個數是多少？`, `The average of 4 numbers is ${avg}. Three of them are ${known.join(', ')}. What is the fourth?`), answer: missing,
        tags: { [fmtNum(avg)]: 'forgot-total' },
        hint: bi(`總和 = 平均數 × 個數 = ${avg} × 4 = ${avg * 4}。再減去已知的三個數。`, `Total = average × count = ${avg} × 4 = ${avg * 4}. Then subtract the three known numbers.`),
        explain: bi(`${avg * 4} − (${known.join(' + ')}) = ${missing}`, `${avg * 4} − (${known.join(' + ')}) = ${missing}`),
      };
    }
    const cnt = l === 1 ? 3 : 5, avg = r.int(8, 30);
    const nums = [];
    for (let i = 0; i < cnt - 1; i++) nums.push(avg + r.int(-5, 5));
    nums.push(avg * cnt - nums.reduce((s, x) => s + x, 0));
    if (nums.some((x) => x < 1)) return this.gen(r, l);
    const total = avg * cnt;
    return {
      kind: 'number', text: bi(`求 ${nums.join('、')} 的平均數。`, `Find the average of ${nums.join(', ')}.`), answer: avg,
      tags: { [fmtNum(total)]: 'forgot-divide' },
      hint: bi(`平均數 = 總和 ÷ 個數。先把所有數加起來。`, `Average = total ÷ how many. Add all the numbers first.`),
      explain: bi(`${nums.join(' + ')} = ${total}，${total} ÷ ${cnt} = ${avg}`, `${nums.join(' + ')} = ${total}, and ${total} ÷ ${cnt} = ${avg}`),
    };
  },
};

// ---------------------------------------------------------------- Primary 6

const p6Ratio = {
  id: 'p6-ratio', grade: 6, strand: 'number',
  name: bi('比', 'Ratio'),
  gen(r, l) {
    if (l === 1) {
      const [a, b] = r.shuffle([[2, 3], [3, 4], [1, 4], [2, 5], [3, 5], [4, 5], [1, 3]])[0];
      const k = r.int(2, 6);
      return {
        kind: 'choice', text: bi(`把 ${a * k} : ${b * k} 化成最簡單的整數比。`, `Write ${a * k} : ${b * k} in its simplest form.`),
        choices: makeChoices(r, { label: `${a} : ${b}` }, [{ label: `${a * 2} : ${b * 2}`, tag: 'not-simplest' }, { label: `${b} : ${a}`, tag: 'ratio-reversed' }, { label: `${a + 1} : ${b + 1}` }, { label: `${a} : ${b + 1}` }]),
        hint: bi(`兩個數同時除以它們的最大公因數 ${k}。`, `Divide both numbers by their highest common factor, ${k}.`),
        explain: bi(`${a * k} ÷ ${k} = ${a}，${b * k} ÷ ${k} = ${b}`, `${a * k} ÷ ${k} = ${a}, ${b * k} ÷ ${k} = ${b}`),
      };
    }
    if (l === 2) {
      const a = r.int(1, 4), b = r.int(a + 1, 6), k = r.int(2, 9);
      const total = (a + b) * k;
      const n = nm(r);
      return {
        kind: 'number', text: bi(`${n.zh}把 $${total} 按 ${a} : ${b} 分給弟弟和妹妹，妹妹得到多少元？`, `${n.en} shares $${total} between a brother and sister in the ratio ${a} : ${b}. How much does the sister get?`), answer: b * k, unit: bi('元', 'dollars'),
        tags: { [fmtNum(a * k)]: 'ratio-reversed', [fmtNum(total / b)]: 'ratio-part-vs-whole' },
        hint: bi(`一共有 ${a} + ${b} = ${a + b} 份。每份是 ${total} ÷ ${a + b} = ${k} 元。`, `There are ${a} + ${b} = ${a + b} parts. Each part is ${total} ÷ ${a + b} = $${k}.`),
        explain: bi(`${b} × ${k} = ${b * k}`, `${b} × ${k} = ${b * k}`),
      };
    }
    const a = r.int(2, 5), b = r.int(a + 1, 8), k = r.int(2, 6);
    return {
      kind: 'number', text: bi(`班上男生與女生的人數比是 ${a} : ${b}。如果有 ${a * k} 名男生，有多少名女生？`, `The ratio of boys to girls is ${a} : ${b}. If there are ${a * k} boys, how many girls are there?`), answer: b * k,
      tags: { [fmtNum(a * k + (b - a))]: 'additive-thinking' },
      hint: bi(`${a} 份是 ${a * k} 人，所以每份是 ${a * k} ÷ ${a} = ${k} 人。`, `${a} parts is ${a * k} boys, so each part is ${a * k} ÷ ${a} = ${k}.`),
      explain: bi(`${b} × ${k} = ${b * k}`, `${b} × ${k} = ${b * k}`),
    };
  },
};

const p6Speed = {
  id: 'p6-speed', grade: 6, strand: 'measures',
  name: bi('速率', 'Speed, distance and time'),
  gen(r, l) {
    const v = r.pick([12, 15, 20, 24, 30, 40, 45, 60, 80]), t = r.int(2, 6);
    const d = v * t;
    const n = nm(r);
    if (l === 1) {
      return {
        kind: 'number', text: bi(`${n.zh}乘巴士，${t} 小時走了 ${d} 公里。巴士的平均速率是多少？`, `${n.en}'s bus travels ${d} km in ${t} hours. What is the average speed?`), answer: v, unit: bi('公里／小時', 'km/h'),
        tags: { [fmtNum(d * t)]: 'wrong-operation' },
        hint: bi('速率 = 距離 ÷ 時間。', 'Speed = distance ÷ time.'),
        explain: bi(`${d} ÷ ${t} = ${v}`, `${d} ÷ ${t} = ${v}`),
      };
    }
    if (l === 2) {
      return {
        kind: 'number', text: bi(`一輛電車以每小時 ${v} 公里行駛 ${t} 小時，走了多遠？`, `A tram travels at ${v} km/h for ${t} hours. How far does it go?`), answer: d, unit: bi('公里', 'km'),
        tags: { [fmtNum(v / t)]: 'wrong-operation' },
        hint: bi('距離 = 速率 × 時間。', 'Distance = speed × time.'),
        explain: bi(`${v} × ${t} = ${d}`, `${v} × ${t} = ${d}`),
      };
    }
    return {
      kind: 'number', text: bi(`渡輪以每小時 ${v} 公里航行，要走 ${d} 公里。需要多少小時？`, `A ferry sails at ${v} km/h and must cover ${d} km. How many hours does it take?`), answer: t, unit: bi('小時', 'hours'),
      tags: { [fmtNum(d * v)]: 'wrong-operation' },
      hint: bi('時間 = 距離 ÷ 速率。', 'Time = distance ÷ speed.'),
      explain: bi(`${d} ÷ ${v} = ${t}`, `${d} ÷ ${v} = ${t}`),
    };
  },
};

const p6FracDiv = {
  id: 'p6-fracdiv', grade: 6, strand: 'number',
  name: bi('分數乘法與除法', 'Multiplying and dividing fractions'),
  gen(r, l) {
    const pairs = [[1, 2], [1, 3], [2, 3], [1, 4], [3, 4], [2, 5], [3, 5], [1, 5], [5, 6]];
    const [n1, d1] = r.pick(pairs);
    let [n2, d2] = r.pick(pairs);
    if (l === 1) {
      const res = mixed(n1 * n2, d1 * d2);
      return {
        kind: 'choice', text: bi(`${frac(n1, d1)} × ${frac(n2, d2)} = ?`, `${frac(n1, d1)} × ${frac(n2, d2)} = ?`),
        choices: makeChoices(r, { label: res }, [{ label: mixed(n1 * d2, d1 * n2), tag: 'wrong-operation' }, { label: mixed(n1 + n2, d1 + d2), tag: 'add-straight' }, { label: mixed(n1 * n2 + 1, d1 * d2) }, { label: mixed(n1 * n2, d1 * d2 + 1) }]),
        hint: bi('分子乘分子，分母乘分母，最後約分。', 'Multiply the numerators, multiply the denominators, then simplify.'),
        explain: bi(`${frac(n1 * n2, d1 * d2)} = ${res}`, `${frac(n1 * n2, d1 * d2)} = ${res}`),
      };
    }
    if (l === 2) {
      const w = r.int(2, 6);
      const res = mixed(n1, d1 * w);
      return {
        kind: 'choice', text: bi(`${frac(n1, d1)} ÷ ${w} = ?`, `${frac(n1, d1)} ÷ ${w} = ?`),
        choices: makeChoices(r, { label: res }, [{ label: mixed(n1 * w, d1), tag: 'multiplied-instead' }, { label: mixed(n1 + 1, d1 * w) }, { label: mixed(n1, d1 * w + 1) }, { label: mixed(n1 * 2, d1 * w) }]),
        hint: bi(`除以 ${w} 等於乘 ${frac(1, w)}。`, `Dividing by ${w} is the same as multiplying by ${frac(1, w)}.`),
        explain: bi(`${frac(n1, d1)} × ${frac(1, w)} = ${res}`, `${frac(n1, d1)} × ${frac(1, w)} = ${res}`),
      };
    }
    const res = mixed(n1 * d2, d1 * n2);
    return {
      kind: 'choice', text: bi(`${frac(n1, d1)} ÷ ${frac(n2, d2)} = ?`, `${frac(n1, d1)} ÷ ${frac(n2, d2)} = ?`),
      choices: makeChoices(r, { label: res }, [{ label: mixed(n1 * n2, d1 * d2), tag: 'no-reciprocal' }, { label: mixed(d1 * n2, n1 * d2), tag: 'flipped-wrong-fraction' }, { label: mixed(n1 * d2 + 1, d1 * n2) }, { label: mixed(n1 * d2, d1 * n2 + 1) }]),
      hint: bi(`除以一個分數，等於乘它的倒數。${frac(n2, d2)} 的倒數是 ${frac(d2, n2)}。`, `Dividing by a fraction is multiplying by its reciprocal. The reciprocal of ${frac(n2, d2)} is ${frac(d2, n2)}.`),
      explain: bi(`${frac(n1, d1)} × ${frac(d2, n2)} = ${res}`, `${frac(n1, d1)} × ${frac(d2, n2)} = ${res}`),
    };
  },
};

const p6Change = {
  id: 'p6-change', grade: 6, strand: 'number',
  name: bi('百分數的增減', 'Percentage change'),
  gen(r, l) {
    if (l === 1) {
      const price = r.pick([50, 80, 120, 200, 250]), p = r.pick([10, 20, 25, 50]);
      const up = (price * p) / 100;
      return {
        kind: 'number', text: bi(`一杯奶茶原價 $${price}，加價 ${p}%。新價錢是多少元？`, `A drink costs $${price} and the price goes up by ${p}%. What is the new price?`), answer: price + up, unit: bi('元', 'dollars'),
        tags: { [fmtNum(up)]: 'discount-vs-price' },
        hint: bi(`先算加了多少（${p}% of ${price} = ${up}），再加到原價上。`, `Find the increase first (${p}% of ${price} = ${up}), then add it to the original price.`),
        explain: bi(`${price} + ${up} = ${price + up}`, `${price} + ${up} = ${price + up}`),
      };
    }
    if (l === 2) {
      const base = r.pick([40, 50, 80, 100, 200]), p = r.pick([10, 20, 25, 30, 50]);
      const nw = base + (base * p) / 100;
      return {
        kind: 'number', text: bi(`書本由 $${base} 加到 $${nw}。價錢增加了百分之幾？`, `A book goes from $${base} to $${nw}. By what percentage did the price increase?`), answer: p, unit: bi('%', '%'),
        tags: { [fmtNum((nw - base) / nw * 100)]: 'percent-of-wrong-base' },
        hint: bi(`增加的百分數 = 增加了多少 ÷ 原來的數 × 100%。增加了 ${nw - base}。`, `Percentage increase = increase ÷ original × 100%. The increase is ${nw - base}.`),
        explain: bi(`${nw - base} ÷ ${base} × 100 = ${p}`, `${nw - base} ÷ ${base} × 100 = ${p}`),
      };
    }
    const orig = r.pick([50, 75, 90, 120, 150, 200, 250]), p = r.pick([20, 25, 40]);
    const sale = orig - (orig * p) / 100;
    if (!Number.isInteger(sale)) return this.gen(r, l);
    return {
      kind: 'number', text: bi(`一件運動衫減價 ${p}% 後賣 $${sale}。原價是多少元？`, `A sports shirt is sold for $${sale} after a ${p}% discount. What was the original price?`), answer: orig, unit: bi('元', 'dollars'),
      tags: { [fmtNum(Math.round(sale * (1 + p / 100) * 100) / 100)]: 'reverse-percent' },
      hint: bi(`現價是原價的 ${100 - p}%。所以原價 = ${sale} ÷ ${100 - p} × 100。`, `The sale price is ${100 - p}% of the original, so original = ${sale} ÷ ${100 - p} × 100.`),
      explain: bi(`${sale} ÷ ${100 - p} × 100 = ${orig}`, `${sale} ÷ ${100 - p} × 100 = ${orig}`),
    };
  },
};

const p6Algebra = {
  id: 'p6-algebra', grade: 6, strand: 'number',
  name: bi('簡易方程', 'Simple equations'),
  gen(r, l) {
    const x = r.int(2, 12);
    if (l === 1) {
      const a = r.int(2, 15);
      return {
        kind: 'number', text: bi(`解方程 x + ${a} = ${x + a}。x = ?`, `Solve x + ${a} = ${x + a}. x = ?`), answer: x,
        tags: { [fmtNum(x + 2 * a)]: 'inverse-wrong' },
        hint: bi(`兩邊同時減 ${a}。`, `Subtract ${a} from both sides.`),
        explain: bi(`x = ${x + a} − ${a} = ${x}`, `x = ${x + a} − ${a} = ${x}`),
      };
    }
    if (l === 2) {
      const a = r.int(2, 9);
      return {
        kind: 'number', text: bi(`解方程 ${a}x = ${a * x}。x = ?`, `Solve ${a}x = ${a * x}. x = ?`), answer: x,
        tags: { [fmtNum(a * x * a)]: 'inverse-wrong' },
        hint: bi(`${a}x 是 ${a} × x。兩邊同時除以 ${a}。`, `${a}x means ${a} × x. Divide both sides by ${a}.`),
        explain: bi(`x = ${a * x} ÷ ${a} = ${x}`, `x = ${a * x} ÷ ${a} = ${x}`),
      };
    }
    const a = r.int(2, 6), b = r.int(1, 12);
    return {
      kind: 'number', text: bi(`解方程 ${a}x + ${b} = ${a * x + b}。x = ?`, `Solve ${a}x + ${b} = ${a * x + b}. x = ?`), answer: x,
      tags: { [fmtNum((a * x + b) / a - b)]: 'order-of-steps' },
      hint: bi(`先兩邊減 ${b}，再兩邊除以 ${a}。`, `Subtract ${b} from both sides first, then divide both sides by ${a}.`),
      explain: bi(`${a * x + b} − ${b} = ${a * x}，${a * x} ÷ ${a} = ${x}`, `${a * x + b} − ${b} = ${a * x}, and ${a * x} ÷ ${a} = ${x}`),
    };
  },
};

const p6Circle = {
  id: 'p6-circle', grade: 6, strand: 'shape',
  name: bi('圓的周界與面積', 'Circles'),
  gen(r, l) {
    const PI = 3.14;
    if (l === 1) {
      const d = r.int(3, 30);
      const c = Math.round(PI * d * 100) / 100;
      return {
        kind: 'number', text: bi(`圓的直徑是 ${d} 厘米，圓周是多少？（π = 3.14）`, `A circle has diameter ${d} cm. What is its circumference? (π = 3.14)`), answer: c, unit: bi('厘米', 'cm'),
        visual: { type: 'circle', label: `d = ${d} cm` },
        hint: bi('圓周 = π × 直徑。', 'Circumference = π × diameter.'),
        explain: bi(`3.14 × ${d} = ${c}`, `3.14 × ${d} = ${c}`),
      };
    }
    if (l === 2) {
      const rad = r.int(2, 15);
      const c = Math.round(2 * PI * rad * 100) / 100;
      return {
        kind: 'number', text: bi(`圓的半徑是 ${rad} 厘米，圓周是多少？（π = 3.14）`, `A circle has radius ${rad} cm. What is its circumference? (π = 3.14)`), answer: c, unit: bi('厘米', 'cm'),
        visual: { type: 'circle', label: `r = ${rad} cm` },
        tags: { [fmtNum(Math.round(PI * rad * 100) / 100)]: 'radius-diameter' },
        hint: bi(`直徑是半徑的 2 倍，即 ${2 * rad} 厘米。圓周 = π × 直徑。`, `The diameter is twice the radius, ${2 * rad} cm. Circumference = π × diameter.`),
        explain: bi(`3.14 × ${2 * rad} = ${c}`, `3.14 × ${2 * rad} = ${c}`),
      };
    }
    const rad = r.int(2, 12);
    const a = Math.round(PI * rad * rad * 100) / 100;
    return {
      kind: 'number', text: bi(`圓的半徑是 ${rad} 厘米，面積是多少？（π = 3.14）`, `A circle has radius ${rad} cm. What is its area? (π = 3.14)`), answer: a, unit: bi('平方厘米', 'cm²'),
      visual: { type: 'circle', label: `r = ${rad} cm` },
      tags: { [fmtNum(Math.round(2 * PI * rad * 100) / 100)]: 'area-circumference-mixup', [fmtNum(Math.round(PI * rad * 2 * rad * 2 * 100) / 100)]: 'radius-diameter' },
      hint: bi('圓面積 = π × 半徑 × 半徑。', 'Area of a circle = π × radius × radius.'),
      explain: bi(`3.14 × ${rad} × ${rad} = ${a}`, `3.14 × ${rad} × ${rad} = ${a}`),
    };
  },
};

export const MATHS_SKILLS = [
  p1Count, p1Add, p1Sub, p1Compare, p1Clock,
  p2Add, p2Sub, p2Times, p2Money,
  p3Mul, p3Div, p3Fraction, p3Time,
  p4TimeBack, p4Fraction, p4Decimal, p4Area, p4Mul2,
  p5DecMul, p5FracAdd, p5Percent, p5Volume, p5Average,
  p6Ratio, p6Speed, p6FracDiv, p6Change, p6Algebra, p6Circle,
];
