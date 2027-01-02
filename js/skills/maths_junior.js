// Junior secondary (S1 to S3) skills, following the EDB Supplement to the Mathematics
// Education KLA Curriculum Guide: Learning Content of Junior Secondary Mathematics (2017).
// Schools order the units differently, so the class given to each skill is a typical order.

import { bi, NAMES, makeChoices, fmtNum, gcd, lcm, frac } from '../util.js';
import { M, sgn, par, addn, coef, pw, polyStr, polyMul, polyAdd, polyNeg, polyEval, lf } from './alg.js';

const nm = (r) => r.pick(NAMES);
const dollars = bi('元', 'dollars');
const deg = bi('度', 'degrees');
const rnd = (x, d = 6) => Math.round(x * 10 ** d) / 10 ** d;
const nz = (r, a, b) => { let v; do { v = r.int(a, b); } while (v === 0); return v; };
// Number options for a multiple choice, drops duplicates, always at least three.
const numOpts = (r, ans, wrongs, fill = [1, -1, 2, -2, 10, -10]) => {
  const list = wrongs.filter(([v]) => v !== ans).map(([v, tag]) => ({ label: fmtNum(v), tag }));
  for (const d of fill) list.push({ label: fmtNum(ans + d) });
  return makeChoices(r, { label: fmtNum(ans) }, list);
};

// ================================================================ S1 (class 7)

// Basic computation: divisibility, H.C.F. and L.C.M.
const s1Gcd = {
  id: 's1-gcdlcm', grade: 7, strand: 'number',
  name: bi('最大公因數與最小公倍數', 'H.C.F. and L.C.M.'),
  gen(r, l) {
    if (l === 1) {
      const d = r.pick([4, 6, 8, 9]);
      const k = r.int(Math.ceil(120 / d), Math.floor(990 / d)), n = d * k;
      const wr = [];
      for (const off of r.shuffle([1, 2, 3, -1, -2, -3, d + 1, 2])) if ((n + off) % d !== 0 && n + off > 100) wr.push({ label: String(n + off), tag: 'divisibility-rule' });
      const rule = {
        4: bi('看最後兩位數是不是 4 的倍數。', 'Check whether the last two digits make a multiple of 4.'),
        6: bi('要同時是 2 和 3 的倍數。', 'It must be divisible by both 2 and 3.'),
        8: bi('看最後三位數是不是 8 的倍數。', 'Check whether the last three digits make a multiple of 8.'),
        9: bi('各位數字之和要是 9 的倍數。', 'The digits must add up to a multiple of 9.'),
      }[d];
      return {
        kind: 'choice', text: bi(`以下哪個數可以被 ${d} 整除？`, `Which of these numbers is divisible by ${d}?`),
        choices: makeChoices(r, { label: String(n) }, wr), hint: rule,
        explain: bi(`${n} ÷ ${d} = ${k}，沒有餘數。`, `${n} ÷ ${d} = ${k} with no remainder.`),
      };
    }
    if (l === 2) {
      const g = r.int(4, 18);
      let p, q; do { p = r.int(2, 9); q = r.int(2, 9); } while (p === q || gcd(p, q) !== 1);
      const a = g * p, b = g * q;
      return {
        kind: 'number', text: bi(`求 ${a} 和 ${b} 的最大公因數。`, `Find the H.C.F. of ${a} and ${b}.`), answer: g,
        tags: { [lcm(a, b)]: 'hcf-lcm-mixup', [a * b]: 'product-not-lcm' },
        hint: bi('把兩個數分別分解成質因數，取共有的部分相乘。', 'Break both numbers into prime factors and multiply the ones they share.'),
        explain: bi(`${a} = ${g} × ${p}，${b} = ${g} × ${q}，所以最大公因數是 ${g}。`, `${a} = ${g} × ${p} and ${b} = ${g} × ${q}, so the H.C.F. is ${g}.`),
      };
    }
    let a, b, L;
    do { a = r.int(6, 24); b = r.int(6, 24); L = lcm(a, b); } while (a === b || gcd(a, b) === 1 || L > 240);
    return {
      kind: 'number',
      text: bi(`兩輛巴士同時由總站開出。一輛每 ${a} 分鐘開出一班，另一輛每 ${b} 分鐘開出一班。多少分鐘後它們會再次同時開出？`, `Two buses leave the terminal together. One leaves every ${a} minutes and the other every ${b} minutes. After how many minutes will they leave together again?`),
      answer: L, unit: bi('分鐘', 'minutes'), tags: { [a * b]: 'product-not-lcm', [gcd(a, b)]: 'hcf-lcm-mixup' },
      hint: bi('要找兩個數的最小公倍數。', 'You want the least common multiple of the two numbers.'),
      explain: bi(`${a} 和 ${b} 的最小公倍數是 ${L}。`, `The L.C.M. of ${a} and ${b} is ${L}.`),
    };
  },
};

// Directed numbers
const s1Directed = {
  id: 's1-directed', grade: 7, strand: 'number',
  name: bi('有向數', 'Directed numbers'),
  gen(r, l) {
    let expr, ans, tags = {}, hint, explain;
    if (l === 1) {
      const a = r.int(1, 15), b = r.int(1, 15), t = r.int(0, 3);
      const x = t < 2 ? a : -a, y = r.chance(0.5) ? b : -b, op = t % 2 ? '−' : '+';
      expr = `${par(x)} ${op} ${par(y)}`;
      ans = op === '+' ? x + y : x - y;
      if (op === '−' && y < 0) tags[x - Math.abs(y)] = 'minus-minus';
      tags[-ans] = 'sign-error';
      hint = bi('減去一個負數，等於加上它的正數。', 'Taking away a negative is the same as adding the positive.');
      explain = bi(`${expr} 的結果是 ${sgn(ans)}。`, `The result is ${sgn(ans)}.`);
    } else if (l === 2) {
      const a = r.int(2, 12), b = r.int(2, 12), t = r.int(0, 3);
      if (t === 0) { expr = `${par(-a)} × ${b}`; ans = -a * b; tags[a * b] = 'sign-error'; }
      else if (t === 1) { expr = `${par(-a)} × ${par(-b)}`; ans = a * b; tags[-a * b] = 'neg-times-neg'; }
      else if (t === 2) { expr = `${par(-a * b)} ÷ ${b}`; ans = -a; tags[a] = 'sign-error'; }
      else { expr = `${par(-a * b)} ÷ ${par(-b)}`; ans = a; tags[-a] = 'neg-times-neg'; }
      hint = bi('同號相乘（除）得正，異號得負。', 'Same signs give a positive. Different signs give a negative.');
      explain = bi(`${expr.replace(/[()]/g, '')} = ${sgn(ans)}`, `${expr.replace(/[()]/g, '')} = ${sgn(ans)}`);
    } else {
      const a = nz(r, -6, 6), b = nz(r, -9, 9), c = r.int(2, 9), d = r.int(2, 7), e = nz(r, -7, 7);
      const sum = b + c;
      expr = `${sgn(a)} × (${sgn(b)} + ${c}) − ${d} × ${par(e)}`;
      ans = a * sum - d * e;
      tags[a * b + c - d * e] = 'bracket-ignored';
      tags[a * sum + d * e] = 'minus-minus';
      hint = bi('先算括號，再算乘法，最後才加減。', 'Do the brackets first, then the multiplication, and add or subtract last.');
      explain = bi(`括號內 ${sgn(b)} + ${c} = ${sgn(sum)}，所以結果是 ${sgn(ans)}。`, `The bracket is ${sgn(b)} + ${c} = ${sgn(sum)}, so the result is ${sgn(ans)}.`);
    }
    return { kind: 'number', text: bi(`${expr} = ?`, `${expr} = ?`), answer: ans, tags, hint, explain };
  },
};

// Approximate values and estimation
const s1Approx = {
  id: 's1-approx', grade: 7, strand: 'number',
  name: bi('近似值與估算', 'Rounding and estimation'),
  gen(r, l) {
    if (l === 1) {
      const dp = r.int(0, 2), n3 = r.int(10000, 99999), n = n3 / 1000;
      // work in thousandths so that a tie such as 85.235 always rounds up
      const unit = 10 ** (3 - dp), ans = Math.floor((n3 + unit / 2) / unit) / 10 ** dp;
      const place = [bi('個位（整數）', 'the nearest whole number'), bi('小數點後 1 位', '1 decimal place'), bi('小數點後 2 位', '2 decimal places')][dp];
      return {
        kind: 'number', text: bi(`把 ${n} 四捨五入至${place.zh}。`, `Round ${n} to ${place.en}.`), answer: ans,
        tags: { [Math.floor(n3 / unit) / 10 ** dp]: 'round-down-always' },
        hint: bi('看下一位數字，4 或以下捨去，5 或以上進位。', 'Look at the next digit. 4 or less rounds down, 5 or more rounds up.'),
        explain: bi(`答案是 ${fmtNum(ans)}。`, `The answer is ${fmtNum(ans)}.`),
      };
    }
    if (l === 2) {
      const sf = r.int(2, 3);
      const big = r.chance(0.5);
      const n = big ? r.int(10000, 99999) : r.int(1000, 9999) / 1000000;
      const ans = Number(n.toPrecision(sf));
      const dpSlip = Number(n.toFixed(sf));
      return {
        kind: 'number', text: bi(`把 ${fmtNum(n)} 寫成 ${sf} 位有效數字。`, `Write ${fmtNum(n)} correct to ${sf} significant figures.`), answer: ans, tags: { [rnd(dpSlip)]: 'wrong-place-round' },
        hint: bi('由第一個不是 0 的數字開始數有效數字。', 'Start counting significant figures from the first digit that is not zero.'),
        explain: bi(`答案是 ${fmtNum(ans)}。`, `The answer is ${fmtNum(ans)}.`),
      };
    }
    const a = r.int(11, 99) / 10, b = r.int(12, 98);
    const ra = Number(a.toPrecision(1)), rb = Number(b.toPrecision(1));
    return {
      kind: 'number', text: bi(`把每個數捨入至 1 位有效數字，估算 ${a} × ${b} 的值。`, `Round each number to 1 significant figure to estimate ${a} × ${b}.`), answer: rnd(ra * rb),
      tags: { [rnd(a * b)]: 'wrong-place-round' },
      hint: bi('先把兩個數都只留下 1 位有效數字，再相乘。', 'Round both numbers to 1 significant figure first, then multiply.'),
      explain: bi(`${ra} × ${rb} = ${fmtNum(rnd(ra * rb))}`, `${ra} × ${rb} = ${fmtNum(rnd(ra * rb))}`),
    };
  },
};

// Algebraic expressions
const s1Algebra = {
  id: 's1-algebra', grade: 7, strand: 'number',
  name: bi('代數式與數列', 'Algebraic expressions and sequences'),
  gen(r, l) {
    if (l === 1) {
      const a = nz(r, -5, 5), b = nz(r, -6, 6), p = r.int(2, 5), q = r.int(2, 5);
      const ans = p * a + q * b;
      return {
        kind: 'number', text: bi(`當 a = ${sgn(a)}，b = ${sgn(b)}，求 ${p}a + ${q}b 的值。`, `When a = ${sgn(a)} and b = ${sgn(b)}, find the value of ${p}a + ${q}b.`), answer: ans,
        tags: { [p * Math.abs(a) + q * Math.abs(b)]: 'sign-error', [-ans]: 'sign-error' },
        hint: bi('把數字代入，負數要用括號。', 'Put the numbers in, and use brackets for negatives.'),
        explain: bi(`${p} × ${par(a)} + ${q} × ${par(b)} = ${sgn(ans)}`, `${p} × ${par(a)} + ${q} × ${par(b)} = ${sgn(ans)}`),
      };
    }
    if (l === 2) {
      const a = r.int(2, 6); let b; do { b = r.int(2, 6); } while (b === a);
      const things = r.pick([[bi('支筆', 'pens'), bi('本簿', 'notebooks')], [bi('個蘋果', 'apples'), bi('個橙', 'oranges')]]);
      const right = `${a}x + ${b}y`;
      const wr = [`${a + b}xy`, `${b}x + ${a}y`, `${a + b}(x + y)`, `${a}x × ${b}y`].map((label) => ({ label, tag: 'collect-unlike' }));
      wr[1].tag = 'swap-coefficients';
      return {
        kind: 'choice', text: bi(`一${things[0].zh}售 $x，一${things[1].zh}售 $y。買 ${a} ${things[0].zh}和 ${b} ${things[1].zh}，總價是多少？`, `One of the ${things[0].en} costs $x and one of the ${things[1].en} costs $y. What do ${a} ${things[0].en} and ${b} ${things[1].en} cost altogether?`),
        choices: makeChoices(r, { label: right }, wr),
        hint: bi('每種物品的數量乘單價，再相加。不同的字母項不能合併。', 'Multiply each number by its own price, then add. Terms with different letters cannot be combined.'),
        explain: bi(`總價是 ${right} 元。`, `The total is $(${right}).`),
      };
    }
    const first = r.int(-4, 8), d = nz(r, -5, 7), n = r.int(10, 20);
    const seq = [0, 1, 2, 3].map((i) => first + i * d);
    const ans = first + (n - 1) * d;
    return {
      kind: 'number', text: bi(`數列 ${seq.map(sgn).join('，')}，…… 照規律排下去，第 ${n} 項是多少？`, `The sequence ${seq.map(sgn).join(', ')}, ... carries on in the same pattern. What is term number ${n}?`), answer: ans,
      tags: { [first + n * d]: 'term-off-by-one', [n * d]: 'term-off-by-one' },
      hint: bi(`找出每項相差多少（${sgn(d)}），第 n 項是首項加 (n − 1) 個差。`, `Find the common difference (${sgn(d)}). Term n is the first term plus (n − 1) differences.`),
      explain: bi(`${sgn(first)} + ${n - 1} × ${par(d)} = ${sgn(ans)}`, `${sgn(first)} + ${n - 1} × ${par(d)} = ${sgn(ans)}`),
    };
  },
};

// Linear equations in one unknown
const s1Lineq = {
  id: 's1-lineq', grade: 7, strand: 'number',
  name: bi('一元一次方程', 'Linear equations in one unknown'),
  gen(r, l) {
    if (l === 1) {
      const a = r.int(2, 9), x = r.int(1, 12), b = r.int(1, 15), c = a * x + b;
      return {
        kind: 'number', text: bi(`解 ${a}x + ${b} = ${c}。`, `Solve ${a}x + ${b} = ${c}.`), answer: x,
        tags: { [rnd((c + b) / a)]: 'move-term-sign', [c - b]: 'forgot-divide' },
        hint: bi(`先兩邊減 ${b}，再兩邊除以 ${a}。`, `Take ${b} from both sides, then divide both sides by ${a}.`),
        explain: bi(`${a}x = ${c - b}，x = ${x}。`, `${a}x = ${c - b}, so x = ${x}.`),
      };
    }
    if (l === 2) {
      const a = r.int(2, 7), x = nz(r, -8, 10), b = nz(r, -6, 6), c = a * (x + b);
      return {
        kind: 'number', text: bi(`解 ${a}(x${addn(b)}) = ${sgn(c)}。`, `Solve ${a}(x${addn(b)}) = ${sgn(c)}.`), answer: x,
        tags: { [rnd((c - b) / a)]: 'bracket-not-expanded', [rnd(c / a + b)]: 'move-term-sign' },
        hint: bi(`可以先兩邊除以 ${a}，或者先展開括號。`, `Either divide both sides by ${a} first, or expand the bracket.`),
        explain: bi(`x${addn(b)} = ${sgn(c / a)}，所以 x = ${sgn(x)}。`, `x${addn(b)} = ${sgn(c / a)}, so x = ${sgn(x)}.`),
      };
    }
    const c = r.int(1, 4), a = c + r.int(1, 5), x = nz(r, -6, 8), b = nz(r, -9, 9), d = (a - c) * x + b;
    return {
      kind: 'number', text: bi(`解 ${a}x${addn(b)} = ${c === 1 ? '' : c}x${addn(d)}。`, `Solve ${a}x${addn(b)} = ${c === 1 ? '' : c}x${addn(d)}.`), answer: x,
      tags: { [-x]: 'move-term-sign', [rnd((d - b) / (a + c))]: 'unlike-terms' },
      hint: bi('把有 x 的項移到一邊，常數項移到另一邊。移項要變號。', 'Collect the x terms on one side and the numbers on the other. A term changes sign when it crosses the equals sign.'),
      explain: a - c === 1 ? bi(`移項後得 x = ${sgn(x)}。`, `Collecting terms gives x = ${sgn(x)}.`) : bi(`${a - c}x = ${sgn(d - b)}，x = ${sgn(x)}。`, `${a - c}x = ${sgn(d - b)}, so x = ${sgn(x)}.`),
    };
  },
};

// Using percentages
const s1Percent = {
  id: 's1-percent', grade: 7, strand: 'number',
  name: bi('百分數的應用', 'Using percentages'),
  gen(r, l) {
    if (l === 1) {
      const p = r.pick([5, 10, 15, 20, 25, 30, 40, 60, 75]), N = r.pick([80, 120, 200, 240, 360, 400, 600]);
      const up = r.chance(0.5), part = (N * p) / 100, ans = up ? N + part : N - part;
      return {
        kind: 'number', visual: { type: 'cash', amount: N }, text: bi(`一件貨品原價 $${N}，${up ? '加價' : '減價'} ${p}%。新價錢是多少？`, `An item costs $${N}. The price ${up ? 'goes up' : 'goes down'} by ${p}%. What is the new price?`), answer: ans, unit: dollars,
        tags: { [part]: 'percent-of-only', [up ? N - part : N + part]: 'percent-direction' },
        hint: bi(`先求 ${p}% 是多少，再${up ? '加上' : '減去'}它。`, `Find ${p}% of $${N} first, then ${up ? 'add' : 'take away'} it.`),
        explain: bi(`${p}% × ${N} = ${part}，所以新價錢是 $${ans}。`, `${p}% of ${N} is ${part}, so the new price is $${ans}.`),
      };
    }
    if (l === 2) {
      const M2 = r.pick([200, 300, 400, 500, 800]), d = r.pick([10, 15, 20, 25, 30]);
      if (r.chance(0.5)) {
        const ans = (M2 * (100 - d)) / 100;
        return {
          kind: 'number', visual: { type: 'cash', amount: M2 }, text: bi(`一件外套的標價是 $${M2}，現在打 ${100 - d} 折。售價是多少？`, `A coat is marked at $${M2} and is sold at ${d}% discount. What is the selling price?`), answer: ans, unit: dollars,
          tags: { [(M2 * d) / 100]: 'percent-of-only', [M2 - d]: 'percent-as-dollars' },
          hint: bi(`折扣是標價的 ${d}%，售價是標價減去折扣。`, `The discount is ${d}% of the marked price. Take it off the marked price.`),
          explain: bi(`${M2} × ${100 - d}% = ${ans}`, `${M2} × ${100 - d}% = ${ans}`),
        };
      }
      const ans = (M2 * (100 + d)) / 100;
      return {
        kind: 'number', visual: { type: 'cash', amount: M2 }, text: bi(`商店以 $${M2} 買入一件貨品，再以賺 ${d}% 的價錢賣出。售價是多少？`, `A shop buys an item for $${M2} and sells it at a profit of ${d}%. What is the selling price?`), answer: ans, unit: dollars,
        tags: { [(M2 * d) / 100]: 'percent-of-only', [(M2 * (100 - d)) / 100]: 'percent-direction' },
        hint: bi(`利潤是成本的 ${d}%。`, `The profit is ${d}% of the cost.`),
        explain: bi(`${M2} × ${100 + d}% = ${ans}`, `${M2} × ${100 + d}% = ${ans}`),
      };
    }
    if (r.chance(0.5)) {
      const p = r.pick([10, 20, 25, 50]), orig = r.pick([100, 120, 150, 200, 240, 400]), now = (orig * (100 + p)) / 100;
      return {
        kind: 'number', visual: { type: 'cash', amount: now }, text: bi(`一件貨品加價 ${p}% 後售 $${now}。原價是多少？`, `After a ${p}% increase an item costs $${now}. What was the original price?`), answer: orig, unit: dollars,
        tags: { [rnd(now - (now * p) / 100)]: 'percent-of-wrong-base' },
        hint: bi(`新價錢是原價的 ${100 + p}%，所以原價 = 新價錢 ÷ ${(100 + p) / 100}。`, `The new price is ${100 + p}% of the original, so original = new price ÷ ${(100 + p) / 100}.`),
        explain: bi(`${now} ÷ ${(100 + p) / 100} = ${orig}`, `${now} ÷ ${(100 + p) / 100} = ${orig}`),
      };
    }
    const [P, rate] = r.pick([[1000, 10], [2000, 5], [5000, 20], [4000, 10], [10000, 5]]);
    const amt = rnd(P * (1 + rate / 100) ** 2), simple = P * (1 + (2 * rate) / 100);
    return {
      kind: 'number', visual: { type: 'cash', amount: P }, text: bi(`把 $${P} 存入銀行，年利率 ${rate}%，按複利息計算。2 年後本利和是多少？`, `$${P} is put in a bank at ${rate}% a year, compound interest. What is the amount after 2 years?`), answer: amt, unit: dollars,
      tags: { [simple]: 'simple-for-compound' },
      hint: bi(`每年的本金都要乘 ${(100 + rate) / 100}。`, `Each year the money is multiplied by ${(100 + rate) / 100}.`),
      explain: bi(`${P} × ${(100 + rate) / 100}² = ${fmtNum(amt)}`, `${P} × ${(100 + rate) / 100}² = ${fmtNum(amt)}`),
    };
  },
};

// Rates, ratios and proportions
const s1Ratio = {
  id: 's1-ratio', grade: 7, strand: 'number',
  name: bi('比、比例和比例尺', 'Ratios, proportion and scales'),
  gen(r, l) {
    if (l === 1) {
      const a = r.int(1, 5); let b; do { b = r.int(2, 7); } while (b === a);
      const k = r.int(3, 12), N = (a + b) * k, big = Math.max(a, b) * k, small = Math.min(a, b) * k;
      return {
        kind: 'number', text: bi(`把 $${N} 按 ${a} : ${b} 分成兩份。較大的一份是多少？`, `Share $${N} in the ratio ${a} : ${b}. How much is the larger share?`), answer: big, unit: dollars, tags: { [small]: 'wrong-share', [k]: 'one-part-only' },
        hint: bi(`一共 ${a + b} 份，先求每一份是多少。`, `There are ${a + b} parts in all. Find the value of one part first.`),
        explain: bi(`每份 ${k}，較大的一份是 ${Math.max(a, b)} × ${k} = ${big}。`, `One part is ${k}, so the larger share is ${Math.max(a, b)} × ${k} = ${big}.`),
      };
    }
    if (l === 2) {
      if (r.chance(0.5)) {
        const w1 = r.pick([4, 6, 8, 10, 12]), d1 = r.pick([6, 10, 12, 15]), total = w1 * d1;
        const opts = [2, 3, 4, 5, 6, 10, 12, 15, 20, 30].filter((x) => x !== w1 && total % x === 0 && x <= 30);
        const w2 = r.pick(opts), d2 = total / w2;
        return {
          kind: 'number', text: bi(`${w1} 個工人用 ${d1} 天完成一項工程。如果有 ${w2} 個工人，需要多少天？`, `${w1} workers take ${d1} days to finish a job. How many days would ${w2} workers take?`), answer: d2, unit: bi('天', 'days'),
          tags: { [rnd((d1 * w2) / w1)]: 'inverse-as-direct' },
          hint: bi('人數越多，所需日子越少，兩者的積不變。', 'More workers means fewer days. The product of workers and days stays the same.'),
          explain: bi(`${w1} × ${d1} = ${total}，${total} ÷ ${w2} = ${d2}。`, `${w1} × ${d1} = ${total}, and ${total} ÷ ${w2} = ${d2}.`),
        };
      }
      const kg = r.int(2, 6), price = r.pick([12, 15, 18, 20, 24]) * kg, kg2 = r.int(7, 15);
      const ans = (price / kg) * kg2;
      return {
        kind: 'number', visual: { type: 'cash', amount: price }, text: bi(`${kg} 公斤米售 $${price}。${kg2} 公斤米售多少錢？`, `${kg} kg of rice cost $${price}. How much do ${kg2} kg cost?`), answer: ans, unit: dollars,
        tags: { [rnd((price * kg) / kg2)]: 'direct-as-inverse' },
        hint: bi('先求 1 公斤的價錢。', 'Find the price of 1 kg first.'),
        explain: bi(`${price} ÷ ${kg} × ${kg2} = ${ans}`, `${price} ÷ ${kg} × ${kg2} = ${ans}`),
      };
    }
    const [scale, per] = r.pick([[50000, 2], [20000, 5], [25000, 4], [100000, 1]]); // cm on the map for 1 km
    const km = r.int(2, 9), cm = per * km;
    if (r.chance(0.5)) {
      return {
        kind: 'number', text: bi(`地圖的比例尺是 1 : ${scale}。地圖上 ${cm} 厘米代表實際多少公里？`, `A map has scale 1 : ${scale}. ${cm} cm on the map stands for how many kilometres?`), answer: km, unit: bi('公里', 'km'),
        tags: { [km * 10]: 'cm-km-mixup', [rnd(km / 10)]: 'cm-km-mixup' },
        hint: bi('先算實際多少厘米，100 000 厘米 = 1 公里。', 'Find the real length in centimetres first. 100 000 cm is 1 km.'),
        explain: bi(`${cm} × ${scale} = ${cm * scale} 厘米 = ${km} 公里。`, `${cm} × ${scale} = ${cm * scale} cm = ${km} km.`),
      };
    }
    return {
      kind: 'number', text: bi(`地圖的比例尺是 1 : ${scale}。兩地相距實際 ${km} 公里，在地圖上是多少厘米？`, `A map has scale 1 : ${scale}. Two towns are ${km} km apart. How far apart are they on the map, in cm?`), answer: cm, unit: bi('厘米', 'cm'),
      tags: { [km * scale]: 'cm-km-mixup', [rnd(cm / 10)]: 'cm-km-mixup' },
      hint: bi('把公里化成厘米，再除以比例尺。', 'Change the kilometres to centimetres, then divide by the scale.'),
      explain: bi(`${km} × 100 000 ÷ ${scale} = ${cm}`, `${km} × 100 000 ÷ ${scale} = ${cm}`),
    };
  },
};

// Angles in triangles and parallel lines
const ANG_REL = {
  corresponding: bi('同位角相等。', 'Corresponding angles are equal.'),
  alternate: bi('內錯角相等。', 'Alternate angles are equal.'),
  cointerior: bi('同旁內角互補（和是 180°）。', 'Co-interior angles add up to 180°.'),
  vertical: bi('對頂角相等。', 'Vertically opposite angles are equal.'),
  linear: bi('直線上的角和是 180°。', 'Angles on a straight line add up to 180°.'),
};
const s1Angles = {
  id: 's1-angles', grade: 7, strand: 'shape',
  name: bi('三角形與平行線的角', 'Angles in triangles and parallel lines'),
  gen(r, l) {
    if (l === 1) {
      const a = r.int(30, 80), b = r.int(30, 80);
      if (r.chance(0.5)) {
        return {
          kind: 'number', text: bi('求 x。', 'Find x.'), visual: { type: 'tri', labels: [`${a}°`, `${b}°`, 'x°'] }, answer: 180 - a - b, unit: deg,
          tags: { [360 - a - b]: 'angle-sum-wrong', [90 - a - b > 0 ? 90 - a - b : 0]: 'angle-sum-wrong' },
          hint: bi('三角形的內角和是 180°。', 'The angles in a triangle add up to 180°.'), explain: bi(`180° − ${a}° − ${b}° = ${180 - a - b}°`, `180° − ${a}° − ${b}° = ${180 - a - b}°`),
        };
      }
      return {
        kind: 'number', text: bi('求外角 x。', 'Find the exterior angle x.'), visual: { type: 'tri', labels: [`${a}°`, '', `${b}°`], ext: 'x°' }, answer: a + b, unit: deg,
        tags: { [180 - a - b]: 'exterior-interior-mixup' },
        hint: bi('外角等於不相鄰的兩個內角之和。', 'An exterior angle equals the sum of the two opposite interior angles.'), explain: bi(`${a}° + ${b}° = ${a + b}°`, `${a}° + ${b}° = ${a + b}°`),
      };
    }
    const theta = r.int(35, 75);
    const val = (pos) => (pos % 4 === 0 || pos % 4 === 2 ? theta : 180 - theta);
    let p, q, rel;
    if (l === 2) {
      const base = r.pick([0, 4]), i = r.int(0, 3);
      const j = r.pick([(i + 2) % 4, (i + 1) % 4, (i + 3) % 4]);
      p = base + i; q = base + j; rel = (i + 2) % 4 === j ? 'vertical' : 'linear';
    } else {
      const kind = r.pick(['corresponding', 'alternate', 'cointerior']);
      const i = r.int(0, 3);
      if (kind === 'corresponding') { p = i; q = 4 + i; }
      else if (kind === 'alternate') { [p, q] = r.pick([[2, 4], [3, 5]]); }
      else { [p, q] = r.pick([[2, 5], [3, 4]]); }
      rel = kind;
      if (r.chance(0.5)) [p, q] = [q, p];
    }
    const equal = rel === 'corresponding' || rel === 'alternate' || rel === 'vertical';
    const ans = val(q), slip = equal ? 180 - ans : theta + (180 - theta) - ans;
    return {
      kind: 'number', text: l === 2 ? bi('求 x。', 'Find x.') : bi('圖中兩條橫線互相平行。求 x。', 'The two horizontal lines are parallel. Find x.'),
      visual: { type: 'para', labels: { [p]: `${val(p)}°`, [q]: 'x°' } }, answer: ans, unit: deg,
      tags: { [equal ? 180 - ans : ans]: 'angle-relation-mixup' },
      hint: ANG_REL[rel], explain: bi(`x = ${equal ? `${val(p)}` : `180 − ${val(p)} = ${ans}`}°。`, `x = ${equal ? `${val(p)}` : `180 − ${val(p)} = ${ans}`}°.`),
    };
  },
};

// Polygons
const s1Polygon = {
  id: 's1-polygon', grade: 7, strand: 'shape',
  name: bi('多邊形的內角和外角', 'Interior and exterior angles of polygons'),
  gen(r, l) {
    if (l === 1) {
      const n = r.pick([5, 6, 7, 8, 9, 10, 11, 12, 14, 15]);
      return {
        kind: 'number', text: bi(`${n} 邊形的內角和是多少度？`, `What is the sum of the interior angles of a polygon with ${n} sides?`), answer: (n - 2) * 180, unit: deg,
        tags: { [n * 180]: 'polygon-angle-n', [(n - 1) * 180]: 'polygon-angle-n' },
        hint: bi('把多邊形分成 (n − 2) 個三角形。', 'Split the polygon into (n − 2) triangles.'),
        explain: bi(`(${n} − 2) × 180° = ${(n - 2) * 180}°`, `(${n} − 2) × 180° = ${(n - 2) * 180}°`),
      };
    }
    const sides = [5, 6, 8, 9, 10, 12, 15, 18, 20, 24, 30, 36];
    if (l === 2) {
      const n = r.pick(sides), ext = 360 / n, int = 180 - ext, askExt = r.chance(0.5);
      return {
        kind: 'number', text: bi(`正 ${n} 邊形的每個${askExt ? '外角' : '內角'}是多少度？`, `What is each ${askExt ? 'exterior' : 'interior'} angle of a regular polygon with ${n} sides?`), answer: askExt ? ext : int, unit: deg,
        tags: { [askExt ? int : ext]: 'exterior-interior-mixup', [(n - 2) * 180]: 'polygon-angle-n' },
        hint: bi('多邊形的外角和永遠是 360°，內角加外角是 180°。', 'Exterior angles always add up to 360°, and an interior plus its exterior is 180°.'),
        explain: bi(`每個外角 = 360° ÷ ${n} = ${ext}°，每個內角 = ${int}°。`, `Each exterior angle is 360° ÷ ${n} = ${ext}°, and each interior angle is ${int}°.`),
      };
    }
    const n = r.pick(sides.filter((x) => x >= 6)), int = 180 - 360 / n;
    return {
      kind: 'number', text: bi(`一個正多邊形的每個內角是 ${int}°。它有多少條邊？`, `Each interior angle of a regular polygon is ${int}°. How many sides does it have?`), answer: n,
      tags: { [rnd(360 / int)]: 'exterior-interior-mixup', [n + 2]: 'polygon-angle-n' },
      hint: bi('先求外角（180° − 內角），再用 360° 除以外角。', 'Find the exterior angle (180° minus the interior angle), then divide 360° by it.'),
      explain: bi(`外角 = ${360 / n}°，360° ÷ ${360 / n}° = ${n}。`, `The exterior angle is ${360 / n}°, and 360° ÷ ${360 / n}° = ${n}.`),
    };
  },
};

// Measures of central tendency
const s1Stat = {
  id: 's1-stat', grade: 7, strand: 'data',
  name: bi('平均數、中位數和眾數', 'Mean, median and mode'),
  gen(r, l) {
    if (l === 1) {
      const n = r.pick([4, 5, 6]), m = r.int(8, 40);
      const xs = Array.from({ length: n - 1 }, () => Math.max(1, m + r.int(-6, 6)));
      xs.push(m * n - xs.reduce((a, b) => a + b, 0));
      if (xs[n - 1] < 1) return s1Stat.gen(r, l);
      return {
        kind: 'number', text: bi(`求這 ${n} 個數的平均數：${xs.join('，')}。`, `Find the mean of these ${n} numbers: ${xs.join(', ')}.`), answer: m,
        tags: { [xs.reduce((a, b) => a + b, 0)]: 'mean-sum-only' },
        hint: bi('平均數 = 總和 ÷ 個數。', 'Mean = total ÷ how many numbers.'), explain: bi(`${xs.reduce((a, b) => a + b, 0)} ÷ ${n} = ${m}`, `${xs.reduce((a, b) => a + b, 0)} ÷ ${n} = ${m}`),
      };
    }
    if (l === 2) {
      const n = r.pick([6, 8]);
      const xs = r.shuffle(Array.from({ length: n }, () => r.int(2, 30)));
      const s = xs.slice().sort((a, b) => a - b), med = (s[n / 2 - 1] + s[n / 2]) / 2;
      const raw = (xs[n / 2 - 1] + xs[n / 2]) / 2;
      return {
        kind: 'number', text: bi(`求這組數據的中位數：${xs.join('，')}。`, `Find the median of this data set: ${xs.join(', ')}.`), answer: med,
        tags: { [raw]: 'median-unsorted', [rnd(xs.reduce((a, b) => a + b, 0) / n)]: 'mean-median-mixup' },
        hint: bi('先把數由小至大排好，再取中間的數。個數是雙數時，取中間兩個數的平均。', 'Sort the numbers from smallest to largest first. With an even count, take the mean of the middle two.'),
        explain: bi(`排好後是 ${s.join('，')}，中位數是 ${fmtNum(med)}。`, `Sorted, the data is ${s.join(', ')} and the median is ${fmtNum(med)}.`),
      };
    }
    const n = r.pick([4, 5, 9]), m = r.int(8, 30), sum = m * n, extra = r.pick([6, 12, 18, 24, 30, 36]);
    const nm2 = (sum + extra) / (n + 1);
    if (!Number.isInteger(nm2)) return s1Stat.gen(r, l);
    return {
      kind: 'number', text: bi(`${n} 個數的平均數是 ${m}。再加入一個數 ${extra} 後，新的平均數是多少？`, `The mean of ${n} numbers is ${m}. A new number ${extra} is added. What is the new mean?`), answer: nm2,
      tags: { [(m + extra) / 2]: 'mean-add-wrong' },
      hint: bi('先用 平均數 × 個數 求出原來的總和。', 'Use mean × count to get the original total first.'),
      explain: bi(`總和 ${sum} + ${extra} = ${sum + extra}，÷ ${n + 1} = ${nm2}。`, `The total is ${sum} + ${extra} = ${sum + extra}, and ${sum + extra} ÷ ${n + 1} = ${nm2}.`),
    };
  },
};

export const S1_SKILLS = [s1Gcd, s1Directed, s1Approx, s1Algebra, s1Lineq, s1Percent, s1Ratio, s1Angles, s1Polygon, s1Stat];

import { S2_SKILLS, S3_SKILLS } from './maths_s23.js';
export const JUNIOR_SKILLS = [...S1_SKILLS, ...S2_SKILLS, ...S3_SKILLS];
