// S2 (class 8) and S3 (class 9) skills. See maths_junior.js for the source notes.

import { bi, NAMES, makeChoices, fmtNum, gcd, lcm } from '../util.js';
import { M, sgn, par, addn, coef, pw, polyStr, polyMul, polyAdd, polyNeg, lf, rnd, nz, polyOpts, fr, piStr } from './alg.js';

const deg = bi('度', 'degrees');
const dollars = bi('元', 'dollars');
const cm = bi('厘米', 'cm');
// Wrong labels are written as plain strings with an optional tag.
const opts = (list) => list.map(([label, tag]) => ({ label, tag }));
const TRIPLES = [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [20, 21, 29], [9, 40, 41]];
const triple = (r, maxHyp = 60) => {
  const [a, b, c] = r.pick(TRIPLES.filter((t) => t[2] <= maxHyp));
  const k = r.pick([1, 1, 2, 3].filter((x) => c * x <= maxHyp));
  return [a * k, b * k, c * k];
};

// ================================================================ S2 (class 8)

// Laws of integral indices
const s2Indices = {
  id: 's2-indices', grade: 8, strand: 'number',
  name: bi('指數定律', 'Laws of indices'),
  gen(r, l) {
    if (l === 1) {
      const t = r.int(0, 2), a = r.int(2, 9), b = r.int(2, 9), base = r.pick(['x', 'a', 'y']);
      const [lhs, ans, tg] = t === 0 ? [`${pw(base, a)} × ${pw(base, b)}`, a + b, a * b]
        : t === 1 ? [`(${pw(base, a)})^{${b}}`, a * b, a + b]
          : [`${pw(base, a + b)} ÷ ${pw(base, b)}`, a, a + 2 * b];
      return {
        kind: 'number', text: bi(`化簡 ${lhs}，結果是 ${base}^{n}。求 n。`, `Simplify ${lhs}. The result is ${base}^{n}. Find n.`), answer: ans, tags: { [tg]: 'index-law-mixup' },
        hint: t === 0 ? bi('同底相乘，指數相加。', 'Same base multiplied, add the indices.') : t === 1 ? bi('冪的乘方，指數相乘。', 'A power of a power, multiply the indices.') : bi('同底相除，指數相減。', 'Same base divided, subtract the indices.'),
        explain: bi(`n = ${ans}`, `n = ${ans}`),
      };
    }
    if (l === 2) {
      const t = r.int(0, 2);
      if (t === 0) {
        const b = r.int(2, 5), n = r.int(2, 3), d = b ** n;
        return {
          kind: 'choice', text: bi(`${b}^{${-n}} 等於多少？`.replace(`${-n}`, `−${n}`), `What is ${b}^{−${n}}?`), choices: makeChoices(r, { label: fr(1, d) }, opts([[String(M + d), 'neg-index-negative'], [fr(1, b * n), 'index-times-base'], [String(d), 'neg-index-ignored']])),
          hint: bi('負指數是倒數。', 'A negative index means the reciprocal.'), explain: bi(`${b}^{−${n}} = 1 ÷ ${d}`, `${b}^{−${n}} = 1 ÷ ${d}`),
        };
      }
      const a = r.int(2, 5), p = r.int(2, 4), q = r.int(2, 4), s = r.int(2, 3);
      const lhs = `(${a}x^{${p}})^{${s}}`, right = `${a ** s}x^{${p * s}}`;
      return {
        kind: 'choice', text: bi(`化簡 ${lhs}。`, `Simplify ${lhs}.`), alg: { given: lhs },
        choices: makeChoices(r, { label: right }, opts([[`${a * s}x^{${p * s}}`, 'coefficient-not-powered'], [`${a ** s}x^{${p + s}}`, 'index-law-mixup'], [`${a}x^{${p * s}}`, 'coefficient-not-powered'], [`${a ** s}x^{${p * s + q}}`]])),
        hint: bi('括號內每個因式都要乘方，包括係數。', 'Every factor inside the bracket gets the power, including the number in front.'), explain: bi(`${lhs} = ${right}`, `${lhs} = ${right}`),
      };
    }
    const a = r.int(2, 4), b = r.int(2, 4), p = r.int(2, 5), q = r.int(1, 4), s = r.int(1, 3);
    const num = `${a * b}x^{${p + q}}y`, den = `${a}x^{${s}}`;
    const right = `${b}x^{${p + q - s}}y`;
    return {
      kind: 'choice', text: bi(`化簡 ${num} ÷ ${den}。`, `Simplify ${num} ÷ ${den}.`), alg: { given: `${num} ÷ (${den})`, vars: ['x', 'y'] },
      choices: makeChoices(r, { label: right }, opts([[`${b}x^{${p + q + s}}y`, 'index-law-mixup'], [`${a * b - a}x^{${p + q - s}}y`, 'coefficient-subtracted'], [`${b}x^{${(p + q) / s | 0}}y`, 'index-law-mixup'], [`${b}x^{${p + q - s - 1}}y`]])),
      hint: bi('系數相除，同底的指數相減。', 'Divide the numbers, and subtract the indices of the same letter.'), explain: bi(`${num} ÷ ${den} = ${right}`, `${num} ÷ ${den} = ${right}`),
    };
  },
};

// Polynomials: expanding and identities
const s2Poly = {
  id: 's2-poly', grade: 8, strand: 'number',
  name: bi('多項式的展開與恆等式', 'Expanding and identities'),
  gen(r, l) {
    if (l === 1) {
      const a = nz(r, -7, 7), b = nz(r, -7, 7);
      const correct = polyMul([1, a], [1, b]);
      const lhs = `(x${addn(a)})(x${addn(b)})`;
      return {
        kind: 'choice', text: bi(`展開 ${lhs}。`, `Expand ${lhs}.`), alg: { given: lhs },
        choices: polyOpts(r, correct, [[[1, a + b, a + b], 'expand-add'], [[1, 0, a * b], 'missing-cross-term'], [[1, a * b, a + b], 'expand-add'], [[1, a + b, -a * b], 'sign-error']]),
        hint: bi('每一項乘每一項，再合併同類項。', 'Multiply every term by every term, then collect like terms.'), explain: bi(`${lhs} = ${polyStr(correct)}`, `${lhs} = ${polyStr(correct)}`),
      };
    }
    if (l === 2) {
      const a = r.int(2, 9), t = r.int(0, 2), s = r.chance(0.5) ? 1 : -1;
      let lhs, correct, wrongs;
      if (t === 0) { lhs = `(x${addn(s * a)})^{2}`; correct = [1, 2 * s * a, a * a]; wrongs = [[[1, 0, a * a], 'square-no-cross'], [[1, s * a, a * a], 'square-no-cross'], [[1, 2 * s * a, 2 * a], 'square-no-cross'], [[1, 2 * s * a, -a * a], 'sign-error']]; }
      else if (t === 1) { lhs = `(x + ${a})(x ${M} ${a})`; correct = [1, 0, -a * a]; wrongs = [[[1, 0, a * a], 'diff-squares-sign'], [[1, -2 * a, -a * a], 'square-no-cross'], [[1, 2 * a, -a * a], 'square-no-cross']]; }
      else { const k = r.int(2, 4); lhs = `(${k}x${addn(s * a)})^{2}`; correct = [k * k, 2 * k * s * a, a * a]; wrongs = [[[k * k, 0, a * a], 'square-no-cross'], [[k, 2 * k * s * a, a * a], 'coefficient-not-powered'], [[k * k, k * s * a, a * a], 'square-no-cross']]; }
      return {
        kind: 'choice', text: bi(`展開 ${lhs}。`, `Expand ${lhs}.`), alg: { given: lhs },
        choices: polyOpts(r, correct, wrongs),
        hint: bi('(a ± b)² = a² ± 2ab + b²，(a + b)(a − b) = a² − b²。', '(a ± b)² = a² ± 2ab + b², and (a + b)(a − b) = a² − b².'), explain: bi(`${lhs} = ${polyStr(correct)}`, `${lhs} = ${polyStr(correct)}`),
      };
    }
    const p = r.int(2, 4), q = r.int(1, 4), a = nz(r, -6, 6), b = nz(r, -6, 6);
    const lhs = `(${p}x${addn(a)})(${q === 1 ? '' : q}x${addn(b)})`;
    const correct = polyMul([p, a], [q, b]);
    return {
      kind: 'choice', text: bi(`展開 ${lhs}。`, `Expand ${lhs}.`), alg: { given: lhs },
      choices: polyOpts(r, correct, [[[p * q, p * b - q * a, a * b], 'sign-error'], [[p * q, p * b + q * a, -a * b], 'sign-error'], [[p + q, a + b, a * b], 'expand-add'], [[p * q, p * b, a * b], 'missing-cross-term']]),
      hint: bi('x 項有兩個來源，別漏了。', 'The x term comes from two products. Do not drop one.'), explain: bi(`${lhs} = ${polyStr(correct)}`, `${lhs} = ${polyStr(correct)}`),
    };
  },
};

// Factorisation
const s2Factor = {
  id: 's2-factor', grade: 8, strand: 'number',
  name: bi('因式分解', 'Factorisation'),
  gen(r, l) {
    if (l === 1) {
      const k = r.int(2, 6); let m, c;
      do { m = r.int(2, 6); c = nz(r, -5, 5); } while (gcd(m, Math.abs(c)) > 1); // nothing more can come out of the bracket
      const expr = `${k * m}x^{2}${addn(k * c)}x`;
      const right = `${k}x(${coef(m, 'x')}${addn(c)})`;
      return {
        kind: 'choice', text: bi(`完全分解因式 ${expr}。`, `Factorise ${expr} completely.`), alg: { given: expr },
        choices: makeChoices(r, { label: right }, opts([[`${k}(${coef(m, 'x')}^{2}${addn(c)}x)`, 'partial-factor'], [`x(${k * m}x${addn(k * c)})`, 'partial-factor'], [`${k}x(${coef(m, 'x')}${addn(-c)})`, 'sign-error'], [`${k}(${coef(m, 'x')}${addn(c)})`]])),
        hint: bi('找出係數的最大公因數，再看看 x 可否提出來。', 'Find the largest number and the largest power of x that divide every term.'), explain: bi(`${expr} = ${right}`, `${expr} = ${right}`),
      };
    }
    if (l === 2) {
      let a, b; do { a = nz(r, -9, 9); b = nz(r, -9, 9); } while (a === b || a + b === 0);
      const expr = polyStr([1, a + b, a * b]);
      const right = `(x${addn(a)})(x${addn(b)})`;
      return {
        kind: 'choice', text: bi(`分解因式 ${expr}。`, `Factorise ${expr}.`), alg: { given: expr },
        choices: makeChoices(r, { label: right }, opts([[`(x${addn(-a)})(x${addn(-b)})`, 'factor-sign'], [`(x${addn(a)})(x${addn(-b)})`, 'factor-sign'], [`(x${addn(-a)})(x${addn(b)})`, 'factor-sign'], [`(x${addn(a + b)})(x${addn(a * b)})`]])),
        hint: bi(`找兩個數，相乘得 ${sgn(a * b)}，相加得 ${sgn(a + b)}。`, `Find two numbers that multiply to ${sgn(a * b)} and add to ${sgn(a + b)}.`), explain: bi(`${par(a)} × ${par(b)} = ${sgn(a * b)}，${par(a)} + ${par(b)} = ${sgn(a + b)}，所以 ${expr} = ${right}。`, `${par(a)} × ${par(b)} = ${sgn(a * b)} and ${par(a)} + ${par(b)} = ${sgn(a + b)}, so ${expr} = ${right}.`),
      };
    }
    if (r.chance(0.5)) {
      const p = r.int(2, 5), q = r.int(1, 6);
      const expr = `${p * p}x^{2} ${M} ${q * q}`;
      const right = `(${coef(p, 'x')} + ${q})(${coef(p, 'x')} ${M} ${q})`;
      return {
        kind: 'choice', text: bi(`分解因式 ${expr}。`, `Factorise ${expr}.`), alg: { given: expr },
        choices: makeChoices(r, { label: right }, opts([[`(${coef(p, 'x')} ${M} ${q})^{2}`, 'diff-squares-sign'], [`(${coef(p * p, 'x')} + ${q})(x ${M} ${q})`, 'diff-squares-sign'], [`(${coef(p, 'x')} + ${q})^{2}`, 'diff-squares-sign'], [`(${coef(p, 'x')} + ${q * q})(${coef(p, 'x')} ${M} 1)`]])),
        hint: bi('a² − b² = (a + b)(a − b)。', 'a² − b² = (a + b)(a − b).'), explain: bi(`${expr} = ${right}`, `${expr} = ${right}`),
      };
    }
    const p = r.int(2, 4), q = r.int(1, 4), a = nz(r, -5, 5), b = nz(r, -5, 5);
    if (p === q) return s2Factor.gen(r, l);
    const c = polyMul([p, a], [q, b]);
    if (gcd(gcd(c[0], Math.abs(c[1])), Math.abs(c[2])) !== 1) return s2Factor.gen(r, l);
    const expr = polyStr(c), right = `(${coef(p, 'x')}${addn(a)})(${coef(q, 'x')}${addn(b)})`;
    return {
      kind: 'choice', text: bi(`分解因式 ${expr}。`, `Factorise ${expr}.`), alg: { given: expr },
      choices: makeChoices(r, { label: right }, opts([[`(${coef(p, 'x')}${addn(b)})(${coef(q, 'x')}${addn(a)})`, 'cross-method-swap'], [`(${coef(p, 'x')}${addn(-a)})(${coef(q, 'x')}${addn(-b)})`, 'factor-sign'], [`(${coef(p, 'x')}${addn(a)})(${coef(q, 'x')}${addn(-b)})`, 'factor-sign'], [`(${coef(p * q, 'x')}${addn(a)})(x${addn(b)})`]])),
      hint: bi('用十字相乘法，試試不同的配對，並檢查中間項。', 'Try the cross method. Test different pairings and check the middle term.'), explain: bi(`${expr} = ${right}`, `${expr} = ${right}`),
    };
  },
};

// Linear equations in two unknowns
const s2Simul = {
  id: 's2-simul', grade: 8, strand: 'number',
  name: bi('二元一次聯立方程', 'Simultaneous linear equations'),
  gen(r, l) {
    const x = nz(r, -6, 8), y = nz(r, -6, 8);
    let a1, b1, a2, b2;
    for (;;) {
      if (l === 1) { a1 = 1; b1 = 1; a2 = 1; b2 = -1; }
      else if (l === 2) { a1 = r.int(1, 3); b1 = 1; a2 = r.int(1, 3); b2 = -1; if (r.chance(0.5)) { b1 = -1; b2 = 1; } }
      else { a1 = nz(r, -4, 4); b1 = nz(r, -4, 4); a2 = nz(r, -4, 4); b2 = nz(r, -4, 4); }
      if (a1 * b2 - a2 * b1 !== 0) break;
    }
    const eq = (a, b, c) => `${coef(a, 'x')} ${b < 0 ? M : '+'} ${Math.abs(b) === 1 ? '' : Math.abs(b)}y = ${sgn(c)}`;
    const c1 = a1 * x + b1 * y, c2 = a2 * x + b2 * y;
    const askX = r.chance(0.5);
    return {
      kind: 'number', text: bi(`解 ${eq(a1, b1, c1)} 和 ${eq(a2, b2, c2)}。求 ${askX ? 'x' : 'y'}。`, `Solve ${eq(a1, b1, c1)} and ${eq(a2, b2, c2)}. Find ${askX ? 'x' : 'y'}.`), answer: askX ? x : y,
      tags: { [askX ? y : x]: 'solved-other-unknown', [askX ? -x : -y]: 'sign-error' },
      hint: bi('把其中一個未知數消去（加減消元法），或把一條方程代入另一條。', 'Remove one unknown by adding or subtracting the equations, or substitute one equation into the other.'),
      explain: bi(`x = ${sgn(x)}，y = ${sgn(y)}。`, `x = ${sgn(x)} and y = ${sgn(y)}.`), simul: { eqs: [[a1, b1, c1], [a2, b2, c2]], ask: askX ? 'x' : 'y' },
    };
  },
};

// Linear inequalities in one unknown
const OPS = { '<': (u, v) => u < v, '>': (u, v) => u > v };
const s2Ineq = {
  id: 's2-ineq', grade: 8, strand: 'number',
  name: bi('一元一次不等式', 'Linear inequalities'),
  gen(r, l) {
    if (l === 3) {
      const a = r.int(2, 6), x0 = r.int(1, 9), b = nz(r, -8, 8), c = a * x0 + b - r.int(1, a - 1);
      // greatest integer x with a x + b < c
      const greatest = Math.ceil((c - b) / a) - 1;
      return {
        kind: 'number', text: bi(`求滿足 ${a}x${addn(b)} < ${sgn(c)} 的最大整數 x。`, `Find the greatest integer x that satisfies ${a}x${addn(b)} < ${sgn(c)}.`), answer: greatest,
        tags: { [greatest + 1]: 'strict-boundary' },
        hint: bi('先解不等式，注意是「<」，臨界值本身不算。', 'Solve the inequality first. It is strict (<), so the boundary value itself does not count.'),
        explain: bi(`x < ${fmtNum(rnd((c - b) / a, 3))}，所以最大整數是 ${sgn(greatest)}。`, `x < ${fmtNum(rnd((c - b) / a, 3))}, so the greatest integer is ${sgn(greatest)}.`), ineq: { a, b, op: '<', c, greatest: true },
      };
    }
    const neg = l === 2, a = neg ? -r.int(2, 5) : r.int(2, 5), x0 = nz(r, -7, 7), b = nz(r, -9, 9), op = r.pick(['<', '>']);
    const c = a * x0 + b;
    const flip = a < 0;
    const rop = flip ? (op === '<' ? '>' : '<') : op;
    const right = `x ${rop} ${sgn(x0)}`;
    const wrongOp = rop === '<' ? '>' : '<';
    return {
      kind: 'choice', text: bi(`解 ${coef(a, 'x')}${addn(b)} ${op} ${sgn(c)}。`, `Solve ${coef(a, 'x')}${addn(b)} ${op} ${sgn(c)}.`), ineq: { a, b, op, c },
      choices: makeChoices(r, { label: right }, opts([[`x ${wrongOp} ${sgn(x0)}`, flip ? 'inequality-not-flipped' : 'inequality-flipped'], [`x ${rop} ${sgn(-x0)}`, 'sign-error'], [`x ${wrongOp} ${sgn(-x0)}`, 'sign-error']])),
      hint: flip ? bi('兩邊除以負數時，不等號要反轉。', 'When you divide both sides by a negative number, the inequality sign flips.') : bi('像方程一樣移項，兩邊除以正數時不等號不變。', 'Solve it like an equation. Dividing by a positive number keeps the sign.'),
      explain: bi(`${right}`, `${right}`),
    };
  },
};

// Formulae: change of subject. eq is the formula written so a program can check it (JS style).
const s2Formula = {
  id: 's2-formula', grade: 8, strand: 'number',
  name: bi('公式與換主項', 'Formulae and changing the subject'),
  gen(r, l) {
    if (l === 1) {
      const a = r.int(2, 9), b = nz(r, -9, 9), v = r.pick([['x', 'y'], ['p', 'q'], ['m', 'n']]);
      const [u, w] = v, eq = `${w} = ${a}${u}${addn(b)}`;
      return {
        kind: 'choice', text: bi(`把 ${u} 作為 ${eq} 的主項。`, `Make ${u} the subject of ${eq}.`), formula: { eq: `${w} = ${a}*${u} + ${b}`, find: u },
        choices: makeChoices(r, { label: `${u} = {${w}${addn(-b)}/${a}}` }, opts([[`${u} = {${w}${addn(b)}/${a}}`, 'move-term-sign'], [`${u} = {${w}/${a}}${addn(-b)}`, 'divide-one-term'], [`${u} = ${a}(${w}${addn(-b)})`, 'inverse-wrong']])),
        hint: bi('先把常數項移到另一邊，再除以係數。', 'Move the number across first, then divide by the coefficient.'), explain: bi(`${u} = (${w}${addn(-b)}) ÷ ${a}`, `${u} = (${w}${addn(-b)}) ÷ ${a}`),
      };
    }
    if (l === 2) {
      const k = r.int(2, 6);
      const T = [
        { eq: `P = ${k}(l + w)`, js: `P = ${k}*(l + w)`, find: 'l', right: `l = {P/${k}} ${M} w`, wrong: [[`l = {P ${M} w/${k}}`, 'divide-one-term'], [`l = ${k}P ${M} w`, 'inverse-wrong'], [`l = {P/${k}} + w`, 'move-term-sign']], hint: bi(`先兩邊除以 ${k}，再減 w。`, `Divide both sides by ${k}, then take away w.`) },
        { eq: 'A = {1/2}bh', js: 'A = (1/2)*b*h', find: 'h', right: 'h = {2A/b}', wrong: [['h = {A/2b}', 'inverse-wrong'], ['h = {Ab/2}', 'inverse-wrong'], ['h = {A/b} − 2', 'inverse-wrong']], hint: bi('兩邊乘 2，再除以 b。', 'Multiply both sides by 2, then divide by b.') },
        { eq: 'v = u + at', js: 'v = u + a*t', find: 't', right: 't = {v − u/a}', wrong: [['t = {v/a} − u', 'divide-one-term'], ['t = {v + u/a}', 'move-term-sign'], ['t = a(v − u)', 'inverse-wrong']], hint: bi('先減 u，再除以 a。', 'Take away u first, then divide by a.') },
        { eq: 'y = mx + c', js: 'y = m*x + c', find: 'x', right: 'x = {y − c/m}', wrong: [['x = {y/m} − c', 'divide-one-term'], ['x = {y + c/m}', 'move-term-sign'], ['x = m(y − c)', 'inverse-wrong']], hint: bi('先減 c，再除以 m。', 'Take away c first, then divide by m.') },
        { eq: 'C = 2πr', js: 'C = 2*π*r', find: 'r', right: 'r = {C/2π}', wrong: [['r = 2πC', 'inverse-wrong'], ['r = {2C/π}', 'inverse-wrong'], ['r = {C/π} − 2', 'inverse-wrong']], hint: bi('兩邊除以 2π。', 'Divide both sides by 2π.') },
      ];
      const t = r.pick(T);
      return {
        kind: 'choice', text: bi(`把 ${t.find} 作為 ${t.eq} 的主項。`, `Make ${t.find} the subject of ${t.eq}.`), formula: { eq: t.js, find: t.find },
        choices: makeChoices(r, { label: t.right }, opts(t.wrong)), hint: t.hint, explain: bi(t.right, t.right),
      };
    }
    const v = r.pick(['a', 'b', 'c', 'k', 'm']);
    const T = [
      { eq: `y = {x + ${v}/x − ${v}}`, js: `y = (x + ${v})/(x - ${v})`, find: 'x', right: `x = {${v}(y + 1)/y − 1}`, wrong: [[`x = {${v}(y − 1)/y + 1}`, 'move-term-sign'], [`x = {${v}(y + 1)/y + 1}`, 'move-term-sign'], [`x = {y + 1/y − 1} ${M} ${v}`, 'inverse-wrong']], hint: bi('兩邊乘分母，把含 x 的項放在一邊，然後提出 x。', 'Multiply both sides by the denominator, collect the x terms on one side, then take x out as a common factor.'), only: 5 },
      { eq: 'V = {1/3}πr²h', js: 'V = (1/3)*π*r^2*h', find: 'r', right: 'r = √{3V/πh}', wrong: [['r = {3V/πh}', 'forgot-root'], ['r = √{V/3πh}', 'inverse-wrong'], ['r = √{3Vh/π}', 'inverse-wrong']], hint: bi('先把 r² 單獨留在一邊，最後才開方。', 'Get r² on its own first, then take the square root at the end.') },
      { eq: 'S = {n/2}(a + l)', js: 'S = (n/2)*(a + l)', find: 'l', right: `l = {2S/n} ${M} a`, wrong: [[`l = {2S ${M} a/n}`, 'divide-one-term'], [`l = {2S/n} + a`, 'move-term-sign'], [`l = 2S ${M} na`, 'inverse-wrong']], hint: bi('先兩邊乘 2 再除以 n，最後減 a。', 'Multiply both sides by 2 and divide by n, then take away a.') },
      { eq: 'A = πr² + πrl', js: 'A = π*r^2 + π*r*l', find: 'l', right: 'l = {A − πr²/πr}', wrong: [['l = {A/πr} − πr²', 'divide-one-term'], ['l = {A + πr²/πr}', 'move-term-sign'], ['l = A − πr² − πr', 'inverse-wrong']], hint: bi('先減 πr²，再除以 πr。', 'Take away πr² first, then divide by πr.') },
    ];
    const t = r.pick(r.chance(0.6) ? [T[0]] : T.slice(1));
    return {
      kind: 'choice', text: bi(`把 ${t.find} 作為 ${t.eq} 的主項。`, `Make ${t.find} the subject of ${t.eq}.`), formula: { eq: t.js, find: t.find },
      choices: makeChoices(r, { label: t.right }, opts(t.wrong)), hint: t.hint, explain: bi(t.right, t.right),
    };
  },
};

// Pythagoras' theorem
const s2Pyth = {
  id: 's2-pyth', grade: 8, strand: 'shape',
  name: bi('畢氏定理', "Pythagoras' theorem"),
  gen(r, l) {
    const [a, b, c] = triple(r, l === 1 ? 30 : 60);
    if (l === 1) {
      return {
        kind: 'number', text: bi('求斜邊 x。', 'Find the hypotenuse x.'), visual: { type: 'rtri', base: `${a}`, height: `${b}`, hyp: 'x' }, answer: c, unit: cm, tags: { [a + b]: 'pyth-add-sides', [rnd(Math.abs(b * b - a * a) ** 0.5)]: 'pyth-subtract' },
        hint: bi('斜邊² = 兩條直角邊²之和。', 'Hypotenuse² = sum of the squares of the other two sides.'), explain: bi(`${a}² + ${b}² = ${a * a + b * b}，√${a * a + b * b} = ${c}`, `${a}² + ${b}² = ${a * a + b * b}, and √${a * a + b * b} = ${c}`),
      };
    }
    if (l === 2) {
      const legBase = r.chance(0.5);
      const known = legBase ? b : a, ask = legBase ? a : b;
      return {
        kind: 'number', text: bi('求 x。', 'Find x.'), visual: { type: 'rtri', base: legBase ? 'x' : `${a}`, height: legBase ? `${b}` : 'x', hyp: `${c}` }, answer: legBase ? a : b, unit: cm,
        tags: { [rnd((c * c + known * known) ** 0.5)]: 'pyth-find-hyp', [c - known]: 'pyth-subtract-sides' },
        hint: bi('已知斜邊，所以要用 斜邊² 減去另一條直角邊²。', 'The hypotenuse is known, so take the square of the other leg away from the hypotenuse squared.'), explain: bi(`${c}² − ${known}² = ${c * c - known * known}，所以 x = ${ask}。`, `${c}² − ${known}² = ${c * c - known * known}, so x = ${ask}.`),
      };
    }
    if (r.chance(0.5)) {
      const right = r.chance(0.5);
      let s = [a, b, c];
      if (!right) s = [a, b, c + r.pick([1, 2])];
      const lab = s.join(' cm、') + ' cm', labEn = s.join(' cm, ') + ' cm';
      return {
        kind: 'choice', text: bi(`三角形的三邊長是 ${lab}。它是直角三角形嗎？`, `A triangle has sides ${labEn}. Is it a right-angled triangle?`),
        choices: makeChoices(r, { label: right ? bi('是', 'Yes') : bi('不是', 'No') }, [{ label: right ? bi('不是', 'No') : bi('是', 'Yes'), tag: 'converse-pyth' }, { label: bi('只有數據不足時才能判斷', 'Cannot tell without the angles'), tag: 'converse-pyth' }]),
        hint: bi('檢查最長邊的平方是否等於另外兩邊平方之和。', 'Check whether the longest side squared equals the sum of the other two squared.'), explain: bi(`${s[0]}² + ${s[1]}² = ${s[0] ** 2 + s[1] ** 2}，${s[2]}² = ${s[2] ** 2}。`, `${s[0]}² + ${s[1]}² = ${s[0] ** 2 + s[1] ** 2} and ${s[2]}² = ${s[2] ** 2}.`), pythCheck: { s, right },
      };
    }
    const area = a * b;
    return {
      kind: 'number', text: bi(`長方形的一條對角線長 ${c} 厘米，一邊長 ${a} 厘米。它的面積是多少平方厘米？`, `A rectangle has a diagonal of ${c} cm and one side of ${a} cm. What is its area in cm²?`), answer: area, unit: bi('平方厘米', 'cm²'),
      tags: { [c * a]: 'diagonal-as-side', [2 * (a + b)]: 'area-perimeter-mixup' },
      hint: bi('先用畢氏定理求出另一邊。', 'Find the other side with Pythagoras first.'), explain: bi(`另一邊 = √(${c}² − ${a}²) = ${b}，面積 = ${a} × ${b} = ${area}。`, `The other side is √(${c}² − ${a}²) = ${b}, so the area is ${a} × ${b} = ${area}.`),
    };
  },
};

// 3-D figures and mensuration
const s23d = {
  id: 's2-3d', grade: 8, strand: 'shape',
  name: bi('立體的體積與表面積', 'Volumes and surface areas of solids'),
  gen(r, l) {
    if (l === 1) {
      const t = r.int(0, 1);
      if (t === 0) {
        const a = r.int(2, 9), b = r.int(2, 9), c = r.int(2, 9);
        return {
          kind: 'number', text: bi(`長方體的長、闊、高分別是 ${a} 厘米、${b} 厘米和 ${c} 厘米。體積是多少立方厘米？`, `A cuboid is ${a} cm long, ${b} cm wide and ${c} cm high. What is its volume in cm³?`), answer: a * b * c, unit: bi('立方厘米', 'cm³'),
          tags: { [2 * (a * b + b * c + a * c)]: 'volume-surface-mixup', [a + b + c]: 'volume-add' },
          hint: bi('體積 = 長 × 闊 × 高。', 'Volume = length × width × height.'), explain: bi(`${a} × ${b} × ${c} = ${a * b * c}`, `${a} × ${b} × ${c} = ${a * b * c}`),
        };
      }
      const b = r.int(3, 12), h = r.int(2, 5) * 2, H = r.int(4, 15);
      return {
        kind: 'number', text: bi(`三角柱的底是直角三角形，兩條直角邊長 ${b} 厘米和 ${h} 厘米，柱高 ${H} 厘米。體積是多少立方厘米？`, `A prism has a right-angled triangle as its base, with legs ${b} cm and ${h} cm. The prism is ${H} cm tall. What is its volume in cm³?`), answer: (b * h * H) / 2, unit: bi('立方厘米', 'cm³'),
        tags: { [b * h * H]: 'forgot-half' },
        hint: bi('體積 = 底面積 × 柱高，三角形面積要乘 ½。', 'Volume = base area × height, and a triangle has area ½ × base × height.'), explain: bi(`½ × ${b} × ${h} × ${H} = ${(b * h * H) / 2}`, `½ × ${b} × ${h} × ${H} = ${(b * h * H) / 2}`),
      };
    }
    if (l === 2) {
      const t = r.int(0, 2), rr = r.int(2, 9), h = r.int(3, 12);
      if (t === 0) return {
        kind: 'choice', text: bi(`圓柱的半徑是 ${rr} 厘米，高是 ${h} 厘米。體積是多少立方厘米？（答案用 π 表示）`, `A cylinder has radius ${rr} cm and height ${h} cm. What is its volume in cm³? (Leave the answer in terms of π.)`),
        choices: makeChoices(r, { label: piStr(rr * rr * h) }, opts([[piStr(2 * rr * h), 'area-circumference-mixup'], [piStr(rr * h), 'forgot-square'], [piStr(rr * rr * h * 2), 'radius-diameter']])),
        hint: bi('體積 = πr²h。', 'Volume = πr²h.'), explain: bi(`π × ${rr}² × ${h} = ${rr * rr * h}π`, `π × ${rr}² × ${h} = ${rr * rr * h}π`),
      };
      if (t === 1) { const rc = 3 * r.int(1, 4), hc = r.int(2, 9); return {
        kind: 'choice', text: bi(`圓錐的底半徑是 ${rc} 厘米，高是 ${hc} 厘米。體積是多少立方厘米？（答案用 π 表示）`, `A cone has base radius ${rc} cm and height ${hc} cm. What is its volume in cm³? (Leave the answer in terms of π.)`),
        choices: makeChoices(r, { label: piStr((rc * rc * hc) / 3) }, opts([[piStr(rc * rc * hc), 'forgot-third'], [piStr((rc * hc) / 3), 'forgot-square'], [piStr((2 * rc * rc * hc) / 3), 'radius-diameter']])),
        hint: bi('錐體積 = ⅓ × 底面積 × 高。', 'The volume of a cone is ⅓ × base area × height.'), explain: bi(`⅓ × π × ${rc}² × ${hc} = ${(rc * rc * hc) / 3}π`, `⅓ × π × ${rc}² × ${hc} = ${(rc * rc * hc) / 3}π`),
      }; }
      const rs = 3 * r.int(1, 3);
      return {
        kind: 'choice', text: bi(`球體的半徑是 ${rs} 厘米。體積是多少立方厘米？（答案用 π 表示）`, `A sphere has radius ${rs} cm. What is its volume in cm³? (Leave the answer in terms of π.)`),
        choices: makeChoices(r, { label: piStr((4 * rs ** 3) / 3) }, opts([[piStr(4 * rs * rs), 'area-volume-mixup'], [piStr(rs ** 3 / 3), 'sphere-constant'], [piStr((4 * rs * rs) / 3), 'forgot-cube']])),
        hint: bi('球體積 = 4/3 × π × r³。', 'The volume of a sphere is 4/3 × π × r³.'), explain: bi(`4/3 × π × ${rs}³ = ${(4 * rs ** 3) / 3}π`, `4/3 × π × ${rs}³ = ${(4 * rs ** 3) / 3}π`),
      };
    }
    const [p, q] = r.pick([[2, 3], [2, 5], [3, 4], [1, 2], [3, 5]]);
    const small = r.int(2, 6) * p ** 3, big = (small / p ** 3) * q ** 3;
    if (r.chance(0.5)) return {
      kind: 'number', text: bi(`兩個相似立體的對應長度之比是 ${p} : ${q}。較小立體的體積是 ${small} 立方厘米，較大立體的體積是多少立方厘米？`, `Two similar solids have corresponding lengths in the ratio ${p} : ${q}. The smaller solid has volume ${small} cm³. What is the volume of the larger solid in cm³?`), answer: big, unit: bi('立方厘米', 'cm³'),
      tags: { [(small * q * q) / (p * p)]: 'ratio-not-cubed', [(small * q) / p]: 'ratio-not-cubed' },
      hint: bi('相似立體的體積比 = 長度比的立方。', 'For similar solids, the ratio of volumes is the ratio of lengths cubed.'), explain: bi(`${small} × (${q}/${p})³ = ${big}`, `${small} × (${q}/${p})³ = ${big}`),
    };
    const sa = r.int(2, 6) * p * p, sb = (sa / (p * p)) * q * q;
    return {
      kind: 'number', text: bi(`兩個相似立體的對應長度之比是 ${p} : ${q}。較小立體的表面積是 ${sa} 平方厘米，較大立體的表面積是多少平方厘米？`, `Two similar solids have corresponding lengths in the ratio ${p} : ${q}. The smaller solid has surface area ${sa} cm². What is the surface area of the larger solid in cm²?`), answer: sb, unit: bi('平方厘米', 'cm²'),
      tags: { [(sa * q) / p]: 'ratio-not-squared', [(sa * q ** 3) / p ** 3]: 'ratio-not-squared' },
      hint: bi('相似立體的面積比 = 長度比的平方。', 'For similar solids, the ratio of areas is the ratio of lengths squared.'), explain: bi(`${sa} × (${q}/${p})² = ${sb}`, `${sa} × (${q}/${p})² = ${sb}`),
    };
  },
};

// Similar triangles
const s2Similar = {
  id: 's2-similar', grade: 8, strand: 'shape',
  name: bi('相似三角形', 'Similar triangles'),
  gen(r, l) {
    const [p, q] = r.pick([[2, 3], [2, 5], [3, 4], [3, 5], [4, 5], [3, 7]]);
    const k = r.int(2, 5), a = p * k, b = q * k;
    if (l === 1) {
      const side = r.int(2, 6) * p, other = (side / p) * q;
      return {
        kind: 'number', text: bi(`兩個三角形相似。較小三角形的一邊長 ${side} 厘米，對應的較大三角形的一邊長 ${other} 厘米。若較小三角形另一邊長 ${p * k} 厘米，較大三角形的對應邊長多少厘米？`, `Two triangles are similar. A side of the smaller is ${side} cm and the matching side of the larger is ${other} cm. Another side of the smaller is ${p * k} cm. How long is its matching side in the larger triangle?`), answer: (p * k * q) / p, unit: cm,
        tags: { [p * k + (other - side)]: 'additive-scale' },
        hint: bi('先求放大的倍數。', 'Find the scale factor first.'), explain: bi(`倍數是 ${other} ÷ ${side} = ${fmtNum(other / side)}，所以答案是 ${(p * k * q) / p}。`, `The scale factor is ${other} ÷ ${side} = ${fmtNum(other / side)}, so the answer is ${(p * k * q) / p}.`),
      };
    }
    if (l === 2) {
      const per = r.int(2, 6) * p;
      return {
        kind: 'number', text: bi(`兩個相似三角形的對應邊長是 ${a} 厘米和 ${b} 厘米。較小三角形的周界是 ${per * k} 厘米，較大三角形的周界是多少厘米？`, `Two similar triangles have matching sides of ${a} cm and ${b} cm. The smaller has perimeter ${per * k} cm. What is the perimeter of the larger?`), answer: (per * k * q) / p, unit: cm,
        tags: { [per * k + (b - a)]: 'additive-scale', [(per * k * q * q) / (p * p)]: 'ratio-squared-wrong' },
        hint: bi('周界之比等於邊長之比，不是平方。', 'Perimeters are in the same ratio as the sides, not squared.'), explain: bi(`${per * k} × ${q}/${p} = ${(per * k * q) / p}`, `${per * k} × ${q}/${p} = ${(per * k * q) / p}`),
      };
    }
    const area = r.int(2, 6) * p * p;
    const big = (area * q * q) / (p * p);
    if (r.chance(0.5)) return {
      kind: 'number', text: bi(`兩個相似三角形的對應邊長之比是 ${p} : ${q}。較小三角形的面積是 ${area} 平方厘米，較大三角形的面積是多少平方厘米？`, `Two similar triangles have sides in the ratio ${p} : ${q}. The smaller has area ${area} cm². What is the area of the larger?`), answer: big, unit: bi('平方厘米', 'cm²'),
      tags: { [(area * q) / p]: 'ratio-not-squared' },
      hint: bi('面積比 = 邊長比的平方。', 'The ratio of areas is the ratio of sides squared.'), explain: bi(`${area} × ${q}²/${p}² = ${big}`, `${area} × ${q}²/${p}² = ${big}`),
    };
    return {
      kind: 'number', text: bi(`兩個相似三角形的面積分別是 ${area} 平方厘米和 ${big} 平方厘米。若較小三角形的一邊長 ${p * k} 厘米，較大三角形的對應邊長多少厘米？`, `Two similar triangles have areas ${area} cm² and ${big} cm². A side of the smaller is ${p * k} cm. How long is the matching side of the larger?`), answer: (p * k * q) / p, unit: cm,
      tags: { [rnd((p * k * big) / area)]: 'ratio-not-squared' },
      hint: bi('先把面積比開方，得到邊長比。', 'Take the square root of the area ratio to get the ratio of sides.'), explain: bi(`面積比 ${area} : ${big} = ${p * p} : ${q * q}，邊長比是 ${p} : ${q}。`, `The areas are in the ratio ${p * p} : ${q * q}, so the sides are in the ratio ${p} : ${q}.`),
    };
  },
};

// Rectangular coordinate system
const pt = (x, y) => `(${sgn(x)}, ${sgn(y)})`;
const s2Coord = {
  id: 's2-coord', grade: 8, strand: 'shape',
  name: bi('坐標：中點、斜率與距離', 'Coordinates: midpoint, slope and distance'),
  gen(r, l) {
    if (l === 1) {
      const x1 = r.int(-6, 4), y1 = r.int(-6, 4), mx = r.int(-3, 3), my = r.int(-3, 3);
      const x2 = 2 * mx - x1, y2 = 2 * my - y1;
      if (Math.abs(x2) > 7 || Math.abs(y2) > 7 || (x1 === x2 && y1 === y2)) return s2Coord.gen(r, l);
      return {
        kind: 'choice', text: bi(`求 A${pt(x1, y1)} 和 B${pt(x2, y2)} 的中點。`, `Find the midpoint of A${pt(x1, y1)} and B${pt(x2, y2)}.`),
        visual: { type: 'coord', xr: [-8, 8], yr: [-8, 8], points: [{ x: x1, y: y1, label: 'A' }, { x: x2, y: y2, label: 'B' }] },
        choices: makeChoices(r, { label: pt(mx, my) }, opts([[pt(x1 + x2, y1 + y2), 'midpoint-not-halved'], [pt(Math.abs(x1 - x2) / 2, Math.abs(y1 - y2) / 2), 'midpoint-difference'], [pt(my, mx), 'swap-coordinates'], [pt(mx + 1, my)]])),
        hint: bi('中點的坐標是兩點坐標的平均數。', 'The midpoint has the mean of the two x values and the mean of the two y values.'), explain: bi(`x = (${sgn(x1)} + ${par(x2)}) ÷ 2 = ${sgn(mx)}，y = ${sgn(my)}。`, `x = (${sgn(x1)} + ${par(x2)}) ÷ 2 = ${sgn(mx)} and y = ${sgn(my)}.`), mid: { a: [x1, y1], b: [x2, y2], m: [mx, my] },
      };
    }
    if (l === 2) {
      const x1 = r.int(-6, 3), y1 = r.int(-5, 5), dx = r.int(1, 4), m = nz(r, -3, 3), x2 = x1 + dx, y2 = y1 + m * dx;
      if (Math.abs(y2) > 7) return s2Coord.gen(r, l);
      return {
        kind: 'number', text: bi(`求通過 A${pt(x1, y1)} 和 B${pt(x2, y2)} 的直線的斜率。`, `Find the slope of the line through A${pt(x1, y1)} and B${pt(x2, y2)}.`),
        visual: { type: 'coord', xr: [-8, 8], yr: [-8, 8], points: [{ x: x1, y: y1, label: 'A' }, { x: x2, y: y2, label: 'B' }], lines: [{ p: [x1, y1], q: [x2, y2] }] }, answer: m,
        tags: { [-m]: 'slope-sign', [rnd(1 / m)]: 'slope-run-over-rise' },
        hint: bi('斜率 = 縱坐標的增加 ÷ 橫坐標的增加。', 'Slope = rise ÷ run, i.e. the change in y over the change in x.'), explain: bi(`(${sgn(y2)} − ${par(y1)}) ÷ (${sgn(x2)} − ${par(x1)}) = ${sgn(m)}`, `(${sgn(y2)} − ${par(y1)}) ÷ (${sgn(x2)} − ${par(x1)}) = ${sgn(m)}`),
      };
    }
    const [dx, dy, d] = r.pick([[3, 4, 5], [4, 3, 5], [6, 8, 10], [5, 12, 13], [8, 6, 10]]);
    const x1 = r.int(-5, 5), y1 = r.int(-5, 5), sx = r.chance(0.5) ? 1 : -1, sy = r.chance(0.5) ? 1 : -1;
    const x2 = x1 + sx * dx, y2 = y1 + sy * dy;
    return {
      kind: 'number', text: bi(`求 A${pt(x1, y1)} 和 B${pt(x2, y2)} 兩點之間的距離。`, `Find the distance between A${pt(x1, y1)} and B${pt(x2, y2)}.`), answer: d,
      tags: { [dx + dy]: 'distance-add', [Math.abs(dx - dy)]: 'distance-subtract' },
      hint: bi('把兩點的橫、縱坐標之差當作直角三角形的兩條直角邊，用畢氏定理。', 'Treat the x and y differences as the legs of a right-angled triangle and use Pythagoras.'), explain: bi(`√(${dx}² + ${dy}²) = ${d}`, `√(${dx}² + ${dy}²) = ${d}`), dist: { a: [x1, y1], b: [x2, y2] },
    };
  },
};

// ================================================================ S3 (class 9)

const S3 = [];

// Rational and irrational numbers: surds
const sq = (n) => { let k = 1, m = n; for (let f = 2; f * f <= m; f++) while (m % (f * f) === 0) { m /= f * f; k *= f; } return [k, m]; };
const surd = (k, n) => (n === 1 ? String(k) : k === 1 ? `√${n}` : `${k}√${n}`);
const s3Surd = {
  id: 's3-surd', grade: 9, strand: 'number',
  name: bi('根式的化簡', 'Simplifying surds'),
  gen(r, l) {
    if (l === 1) {
      const k = r.int(2, 7), n = r.pick([2, 3, 5, 6, 7, 10]), v = k * k * n, [kk, nn] = sq(v);
      return {
        kind: 'choice', text: bi(`化簡 √${v}。`, `Simplify √${v}.`), alg: { given: `√${v}` },
        choices: makeChoices(r, { label: surd(kk, nn) }, opts([[surd(k * k, n), 'surd-not-rooted'], [surd(kk + 1, nn), 'surd-wrong-factor'], [surd(1, v / 2), 'surd-halved'], [surd(kk, nn + 1)]])),
        hint: bi('找出最大的平方數因數。', 'Look for the largest square number that divides it.'), explain: bi(`√${v} = √${k * k} × √${n} = ${surd(kk, nn)}`, `√${v} = √${k * k} × √${n} = ${surd(kk, nn)}`),
      };
    }
    if (l === 2) {
      if (r.chance(0.5)) {
        const n = r.pick([2, 3, 5]), a = r.int(1, 4), b = r.int(2, 4);
        const expr = `${surd(a, n)} + √${b * b * n}`, right = surd(a + b, n);
        return {
          kind: 'choice', text: bi(`化簡 ${expr}。`, `Simplify ${expr}.`), alg: { given: expr },
          choices: makeChoices(r, { label: right }, opts([[`√${a * a * n + b * b * n}`, 'surd-add-under-root'], [surd(a, n * (1 + b * b)), 'surd-add-under-root'], [surd(a * b, n), 'surd-multiply'], [surd(a + b + 1, n)]])),
          hint: bi('先把每個根式化簡，同類根式才可以相加。', 'Simplify each surd first. Only like surds can be added.'), explain: bi(`${expr} = ${right}`, `${expr} = ${right}`),
        };
      }
      const p = r.pick([2, 3, 5]), q = r.pick([2, 3, 5, 7]);
      return {
        kind: 'choice', text: bi(`化簡 √${p} × √${p * q}，答案寫成 a√b 的形式，其中 b 沒有平方數因數。`, `Simplify √${p} × √${p * q}, giving the answer as a√b where b has no square factor.`), alg: { given: `√${p} × √${p * q}` },
        choices: makeChoices(r, { label: surd(p, q) }, opts([[surd(1, p * p * q), 'surd-not-simplified'], [surd(q, p), 'surd-swap'], [String(p * q), 'surd-multiply'], [surd(p, q + 1)]])),
        hint: bi('√a × √b = √(ab)，然後把結果化簡。', '√a × √b = √(ab). Then simplify the result.'), explain: bi(`√${p * p * q} = ${surd(p, q)}`, `√${p * p * q} = ${surd(p, q)}`),
      };
    }
    const n = r.pick([2, 3, 5, 6, 7]), k = r.pick([2, 3, 4, 6, 8, 10, 12]);
    const g = gcd(k, n), num = k / g, den = n / g;
    const right = den === 1 ? surd(num, n) : `{${surd(num, n)}/${den}}`;
    return {
      kind: 'choice', text: bi(`有理化分母 {${k}/√${n}}。`, `Rationalise the denominator of {${k}/√${n}}.`), alg: { given: `${k} ÷ √${n}` },
      choices: makeChoices(r, { label: right }, opts([[`{${k}/${n}}`, 'surd-forgot-root'], [surd(k, n), 'surd-forgot-denominator'], [`{${surd(k, n)}/${n + 1}}`, 'surd-forgot-denominator'], [`{${surd(k + 1, n)}/${n}}`]])),
      hint: bi(`分子分母同乘 √${n}。`, `Multiply the top and bottom by √${n}.`), explain: bi(`{${k}/√${n}} × {√${n}/√${n}} = ${right}`, `{${k}/√${n}} × {√${n}/√${n}} = ${right}`),
    };
  },
};

// Errors in measurement
const s3Error = {
  id: 's3-error', grade: 9, strand: 'number',
  name: bi('量度的誤差', 'Errors in measurement'),
  gen(r, l) {
    const u = r.pick([1, 0.1, 0.01, 10]), unitWord = { 1: bi('1 厘米', '1 cm'), 0.1: bi('0.1 厘米', '0.1 cm'), 0.01: bi('0.01 厘米', '0.01 cm'), 10: bi('10 厘米', '10 cm') }[u];
    if (l === 1) {
      const m = u >= 1 ? r.int(2, 40) * u : r.int(20, 400) * u;
      return {
        kind: 'number', text: bi(`某線段的長度量得 ${fmtNum(m)} 厘米，準確至最接近的 ${unitWord.zh}。最大絕對誤差是多少厘米？`, `A length is measured as ${fmtNum(m)} cm, correct to the nearest ${unitWord.en}. What is the maximum absolute error in cm?`), answer: rnd(u / 2),
        tags: { [u]: 'error-full-unit', [rnd(u / 20)]: 'error-decimal-slip' },
        hint: bi('最大絕對誤差是量度單位的一半。', 'The maximum absolute error is half of the measuring unit.'), explain: bi(`${fmtNum(u)} ÷ 2 = ${fmtNum(rnd(u / 2))}`, `${fmtNum(u)} ÷ 2 = ${fmtNum(rnd(u / 2))}`),
      };
    }
    if (l === 2) {
      const m = u >= 1 ? r.int(3, 40) * u : r.int(20, 400) * u, upper = r.chance(0.5);
      const e = rnd(u / 2);
      return {
        kind: 'number', text: bi(`某線段的長度量得 ${fmtNum(m)} 厘米，準確至最接近的 ${unitWord.zh}。它的實際長度最大可能是多少厘米？`.replace('最大', upper ? '最大' : '最小'), `A length is measured as ${fmtNum(m)} cm, correct to the nearest ${unitWord.en}. What is the ${upper ? 'greatest' : 'least'} it could really be, in cm?`), answer: rnd(upper ? m + e : m - e),
        tags: { [rnd(upper ? m - e : m + e)]: 'error-upper-lower', [rnd(upper ? m + u : m - u)]: 'error-full-unit' },
        hint: bi('實際長度在量度值加減最大絕對誤差之間。', 'The true length lies within the maximum absolute error either side of the measurement.'), explain: bi(`${fmtNum(m)} ${upper ? '+' : '−'} ${fmtNum(e)} = ${fmtNum(rnd(upper ? m + e : m - e))}`, `${fmtNum(m)} ${upper ? '+' : '−'} ${fmtNum(e)} = ${fmtNum(rnd(upper ? m + e : m - e))}`),
      };
    }
    const m = r.pick([20, 40, 50, 100, 200, 250, 400, 500]), uu = r.pick([1, 10].filter((x) => x / 2 / m * 100 <= 10)), pct = rnd((uu / 2 / m) * 100);
    return {
      kind: 'number', text: bi(`某物體的質量量得 ${m} 克，準確至最接近的 ${uu} 克。最大百分誤差是多少？（%）`, `A mass is measured as ${m} g, correct to the nearest ${uu} g. What is the maximum percentage error? (%)`), answer: pct, unit: bi('%', '%'),
      tags: { [rnd(uu / 2)]: 'error-absolute-not-percent', [rnd((uu / m) * 100)]: 'error-full-unit' },
      hint: bi('百分誤差 = 最大絕對誤差 ÷ 量度值 × 100%。', 'Percentage error = maximum absolute error ÷ measured value × 100%.'), explain: bi(`${fmtNum(uu / 2)} ÷ ${m} × 100% = ${fmtNum(pct)}%`, `${fmtNum(uu / 2)} ÷ ${m} × 100% = ${fmtNum(pct)}%`),
    };
  },
};

// Arc lengths and sector areas
const s3Sector = {
  id: 's3-sector', grade: 9, strand: 'shape',
  name: bi('弧長與扇形面積', 'Arc lengths and sector areas'),
  gen(r, l) {
    if (l === 1) {
      const rr = r.pick([7, 14]), th = r.pick([90, 180, 270, 45, 135]), arcLen = rnd((th / 360) * 2 * (22 / 7) * rr), area = rnd((th / 360) * (22 / 7) * rr * rr);
      const arc = r.chance(0.5);
      return {
        kind: 'number', text: bi(`扇形的半徑是 ${rr} 厘米，圓心角是 ${th}°。${arc ? '弧長是多少厘米' : '面積是多少平方厘米'}？（取 π = 22/7）`, `A sector has radius ${rr} cm and angle ${th}°. What is its ${arc ? 'arc length in cm' : 'area in cm²'}? (Take π = 22/7.)`),
        visual: { type: 'sector', deg: th, r: `${rr} cm`, angle: `${th}°` }, answer: arc ? arcLen : area,
        tags: { [arc ? area : arcLen]: 'arc-area-mixup', [rnd(arc ? (2 * (22 / 7) * rr) : (22 / 7) * rr * rr)]: 'forgot-fraction-of-circle' },
        hint: arc ? bi('弧長 = θ/360° × 2πr。', 'Arc length = θ/360° × 2πr.') : bi('扇形面積 = θ/360° × πr²。', 'Sector area = θ/360° × πr².'), explain: bi(`答案是 ${fmtNum(arc ? arcLen : area)}。`, `The answer is ${fmtNum(arc ? arcLen : area)}.`),
      };
    }
    if (l === 2) {
      let rr, th, arc, k;
      do { // keep the answer a whole number or a half, such as 12π or 4.5π
        rr = r.int(3, 12); th = r.pick([60, 90, 120, 150, 180, 240, 270]); arc = r.chance(0.5);
        k = arc ? (th * rr) / 180 : (th * rr * rr) / 360;
      } while (!Number.isInteger(k * 2));
      return {
        kind: 'choice', text: bi(`扇形的半徑是 ${rr} 厘米，圓心角是 ${th}°。${arc ? '弧長' : '面積'}是多少？（答案用 π 表示，單位${arc ? '厘米' : '平方厘米'}）`, `A sector has radius ${rr} cm and angle ${th}°. What is its ${arc ? 'arc length (cm)' : 'area (cm²)'}? (Leave the answer in terms of π.)`),
        visual: { type: 'sector', deg: th, r: `${rr} cm`, angle: `${th}°` },
        choices: makeChoices(r, { label: piStr(rnd(k, 4)) }, opts([[piStr(rnd(arc ? (th * rr * rr) / 360 : (th * rr) / 180, 4)), 'arc-area-mixup'], [piStr(rnd(arc ? (th * rr) / 360 : (th * rr * rr) / 180, 4)), 'forgot-fraction-of-circle'], [piStr(rnd(arc ? 2 * rr : rr * rr, 4)), 'forgot-fraction-of-circle']])),
        hint: arc ? bi('弧長 = θ/360° × 2πr。', 'Arc length = θ/360° × 2πr.') : bi('扇形面積 = θ/360° × πr²。', 'Sector area = θ/360° × πr².'), explain: bi(`答案是 ${piStr(rnd(k, 4))}。`, `The answer is ${piStr(rnd(k, 4))}.`),
      };
    }
    let rr, th;
    do { rr = r.int(3, 12); th = r.pick([40, 60, 72, 90, 120, 150, 180, 200, 240, 270]); } while ((th * rr) % 90 !== 0);
    // Given arc length in terms of π, find the angle
    const k = (th * rr) / 180;
    return {
      kind: 'number', text: bi(`扇形的半徑是 ${rr} 厘米，弧長是 ${piStr(k)} 厘米。圓心角是多少度？`, `A sector has radius ${rr} cm and arc length ${piStr(k)} cm. What is its angle at the centre, in degrees?`), answer: th, unit: deg,
      tags: { [rnd(360 * k / (rr * rr), 3)]: 'arc-area-mixup', [rnd((180 * k) / (2 * rr), 3)]: 'forgot-fraction-of-circle' },
      hint: bi('弧長 = θ/360° × 2πr，反過來求 θ。', 'Arc length = θ/360° × 2πr. Rearrange it to find θ.'), explain: bi(`θ = ${piStr(k)} ÷ (2π × ${rr}) × 360° = ${th}°`, `θ = ${piStr(k)} ÷ (2π × ${rr}) × 360° = ${th}°`),
    };
  },
};

// Trigonometry
const s3Trig = {
  id: 's3-trig', grade: 9, strand: 'shape',
  name: bi('三角比、仰角與方向角', 'Trigonometric ratios, elevation and bearings'),
  gen(r, l) {
    if (l === 1) {
      const t = r.pick([['sin 30°', fr(1, 2)], ['cos 60°', fr(1, 2)], ['tan 45°', '1'], ['cos 30°', '{√3/2}'], ['sin 60°', '{√3/2}'], ['sin 45°', '{√2/2}'], ['tan 60°', '√3'], ['tan 30°', '{√3/3}']]);
      const all = ['{1/2}', '1', '{√3/2}', '{√2/2}', '√3', '{√3/3}'].filter((x) => x !== t[1]);
      return {
        kind: 'choice', text: bi(`${t[0]} 等於多少？`, `What is ${t[0]}?`), choices: makeChoices(r, { label: t[1] }, r.shuffle(all).map((label) => ({ label, tag: 'special-angle-swap' }))),
        hint: bi('記住 30°、45°、60° 的特殊三角形。', 'Recall the special triangles for 30°, 45° and 60°.'), explain: bi(`${t[0]} = ${t[1]}`, `${t[0]} = ${t[1]}`),
      };
    }
    if (l === 2) {
      const [a, b, c] = r.pick([[3, 4, 5], [5, 12, 13], [8, 15, 17]]);
      const [num, den, name] = r.pick([[a, c, 'sin'], [b, c, 'cos'], [a, b, 'tan']]);
      // right triangle with base b, height a, hyp c; angle B at bottom right (opposite height a)
      return {
        kind: 'choice', text: bi(`在圖中，求 ${name} θ。`, `In the triangle, find ${name} θ.`), visual: { type: 'rtri', base: `${b}`, height: `${a}`, hyp: `${c}`, ang: 'θ' },
        choices: makeChoices(r, { label: name === 'sin' ? fr(a, c) : name === 'cos' ? fr(b, c) : fr(a, b) }, opts([[name === 'sin' ? fr(b, c) : name === 'cos' ? fr(a, c) : fr(b, a), 'ratio-swap'], [fr(a, b), 'ratio-swap'], [fr(c, a), 'ratio-swap'], [fr(c, b)]])),
        hint: bi('sin = 對邊 ÷ 斜邊，cos = 鄰邊 ÷ 斜邊，tan = 對邊 ÷ 鄰邊。', 'sin = opposite ÷ hypotenuse, cos = adjacent ÷ hypotenuse, tan = opposite ÷ adjacent.'), explain: bi(`θ 的對邊是 ${a}，鄰邊是 ${b}，斜邊是 ${c}。`, `The side opposite θ is ${a}, the adjacent side is ${b}, and the hypotenuse is ${c}.`),
        trigr: { a, b, c, name },
      };
    }
    const t = r.int(0, 2);
    if (t === 0) {
      const s = r.int(1, 5) * 10, ang = r.pick([30, 45]);
      const h = ang === 30 ? s / 2 : s;
      return {
        kind: 'number', text: ang === 30 ? bi(`一把 ${s} 米長的梯子斜靠在牆上，與地面成 30° 角。梯頂離地多少米？`, `A ${s} m ladder leans against a wall at 30° to the ground. How high up the wall does it reach, in metres?`) : bi(`從距離塔底 ${s} 米的地面望塔頂，仰角是 45°。塔高多少米？`, `From a point ${s} m from the foot of a tower on level ground, the angle of elevation of the top is 45°. How tall is the tower in metres?`), answer: h, unit: bi('米', 'm'),
        tags: ang === 30 ? { [rnd((s * 3 ** 0.5) / 2, 3)]: 'sin-cos-swap', [s * 2]: 'trig-multiply-divide' } : { [s * 2]: 'trig-multiply-divide' },
        hint: ang === 30 ? bi('用 sin 30° = ½，高 = 梯長 × sin 30°。', 'Use sin 30° = ½. Height = ladder × sin 30°.') : bi('tan 45° = 1，所以高度等於水平距離。', 'tan 45° = 1, so the height equals the horizontal distance.'), explain: bi(`高度是 ${h} 米。`, `The height is ${h} m.`),
      };
    }
    if (t === 1) {
      const b1 = r.int(1, 17) * 10, back = (b1 + 180) % 360, fmt3 = (n) => String(n).padStart(3, '0');
      return {
        kind: 'number', text: bi(`B 在 A 的方位角 ${fmt3(b1)}° 方向。A 在 B 的方位角是多少度？`, `B is on a bearing of ${fmt3(b1)}° from A. What is the bearing of A from B, in degrees?`), answer: back, unit: deg,
        tags: { [(b1 + 90) % 360]: 'bearing-no-180', [360 - b1]: 'bearing-no-180', [b1]: 'bearing-same' },
        hint: bi('回頭的方向相差 180°。', 'The return direction differs by 180°.'), explain: bi(`${b1}° ${b1 < 180 ? '+' : '−'} 180° = ${back}°`, `${b1}° ${b1 < 180 ? '+' : '−'} 180° = ${back}°`),
      };
    }
    const d = r.int(2, 6) * 10, ang = r.pick([30, 60]);
    return {
      kind: 'number', text: ang === 30 ? bi(`斜坡與水平面成 30° 角，沿斜坡走了 ${d} 米。垂直上升了多少米？`, `A slope makes an angle of 30° with the horizontal. After walking ${d} m along the slope, how far have you risen vertically, in metres?`) : bi(`斜坡與水平面成 60° 角，沿斜坡走了 ${d} 米。水平移動了多少米？`, `A slope makes an angle of 60° with the horizontal. After walking ${d} m along the slope, how far have you moved horizontally, in metres?`), answer: d / 2, unit: bi('米', 'm'),
      tags: { [d * 2]: 'trig-multiply-divide', [rnd((d * 3 ** 0.5) / 2, 3)]: 'sin-cos-swap' },
      hint: ang === 30 ? bi('垂直高度 = 路程 × sin 30°。', 'Vertical rise = distance × sin 30°.') : bi('水平距離 = 路程 × cos 60°。', 'Horizontal distance = distance × cos 60°.'), explain: bi(`${d} × ½ = ${d / 2}`, `${d} × ½ = ${d / 2}`),
    };
  },
};

// Triangles and quadrilaterals
const s3Geom = {
  id: 's3-geom', grade: 9, strand: 'shape',
  name: bi('等腰三角形、平行四邊形與中點定理', 'Isosceles triangles, parallelograms and the midpoint theorem'),
  gen(r, l) {
    if (l === 1) {
      const base = r.int(25, 80), apex = 180 - 2 * base, fromApex = r.chance(0.5);
      if (apex < 10) return s3Geom.gen(r, l);
      return fromApex ? {
        kind: 'number', text: bi(`等腰三角形的頂角是 ${apex}°。每個底角是多少度？`, `An isosceles triangle has an apex angle of ${apex}°. What is each base angle, in degrees?`), answer: base, unit: deg, tags: { [180 - apex]: 'isosceles-no-half' },
        hint: bi('兩個底角相等，三角形內角和是 180°。', 'The two base angles are equal and the angles add up to 180°.'), explain: bi(`(180° − ${apex}°) ÷ 2 = ${base}°`, `(180° − ${apex}°) ÷ 2 = ${base}°`),
      } : {
        kind: 'number', text: bi(`等腰三角形的一個底角是 ${base}°。頂角是多少度？`, `One base angle of an isosceles triangle is ${base}°. What is the apex angle, in degrees?`), answer: apex, unit: deg, tags: { [180 - base]: 'isosceles-one-base', [base]: 'isosceles-one-base' },
        hint: bi('兩個底角相等，所以頂角 = 180° − 2 × 底角。', 'Both base angles are equal, so apex = 180° − 2 × base angle.'), explain: bi(`180° − 2 × ${base}° = ${apex}°`, `180° − 2 × ${base}° = ${apex}°`),
      };
    }
    if (l === 2) {
      const t = r.int(0, 1), a = r.int(50, 130);
      if (t === 0) return {
        kind: 'number', text: bi(`平行四邊形 ABCD 中，∠A = ${a}°。求 ∠B。`, `In parallelogram ABCD, ∠A = ${a}°. Find ∠B.`), answer: 180 - a, unit: deg, tags: { [a]: 'parallelogram-opposite-adjacent', [360 - a]: 'parallelogram-opposite-adjacent' },
        hint: bi('平行四邊形相鄰的兩個角互補。', 'Adjacent angles of a parallelogram add up to 180°.'), explain: bi(`180° − ${a}° = ${180 - a}°`, `180° − ${a}° = ${180 - a}°`),
      };
      const x = r.int(25, 65);
      return {
        kind: 'number', text: bi(`菱形 ABCD 的對角線相交於 O。若 ∠ABC = ${2 * x}°，求 ∠OBC。`, `The diagonals of rhombus ABCD meet at O. If ∠ABC = ${2 * x}°, find ∠OBC.`), answer: x, unit: deg, tags: { [2 * x]: 'rhombus-diagonal-bisects', [90 - x]: 'rhombus-diagonal-bisects' },
        hint: bi('菱形的對角線平分頂角。', 'The diagonals of a rhombus bisect the angles.'), explain: bi(`${2 * x}° ÷ 2 = ${x}°`, `${2 * x}° ÷ 2 = ${x}°`),
      };
    }
    const bc = r.int(3, 20) * 2;
    const t = r.int(0, 2);
    if (t === 0) return {
      kind: 'number', text: bi(`在 △ABC 中，D、E 分別是 AB、AC 的中點，BC = ${bc} 厘米。求 DE。`, `In △ABC, D and E are the midpoints of AB and AC, and BC = ${bc} cm. Find DE.`), answer: bc / 2, unit: cm, tags: { [bc * 2]: 'midpoint-theorem-double', [bc]: 'midpoint-theorem-double' },
      hint: bi('中點定理：DE ∥ BC，而且 DE = ½BC。', 'Midpoint theorem. DE is parallel to BC and DE = ½BC.'), explain: bi(`${bc} ÷ 2 = ${bc / 2}`, `${bc} ÷ 2 = ${bc / 2}`),
    };
    if (t === 1) return {
      kind: 'number', text: bi(`在 △ABC 中，D、E 分別是 AB、AC 的中點，DE = ${bc / 2} 厘米。求 BC。`, `In △ABC, D and E are the midpoints of AB and AC, and DE = ${bc / 2} cm. Find BC.`), answer: bc, unit: cm, tags: { [bc / 4]: 'midpoint-theorem-double', [bc / 2]: 'midpoint-theorem-double' },
      hint: bi('DE = ½BC，所以 BC = 2DE。', 'DE = ½BC, so BC = 2 × DE.'), explain: bi(`${bc / 2} × 2 = ${bc}`, `${bc / 2} × 2 = ${bc}`),
    };
    const p = r.int(3, 12) * 2, qq = r.int(3, 12) * 2, rr = r.int(3, 12) * 2;
    return {
      kind: 'number', text: bi(`△ABC 的三邊是 AB = ${p} 厘米，BC = ${qq} 厘米，CA = ${rr} 厘米。D、E、F 分別是 AB、BC、CA 的中點。△DEF 的周界是多少厘米？`, `△ABC has sides AB = ${p} cm, BC = ${qq} cm and CA = ${rr} cm. D, E and F are the midpoints of AB, BC and CA. What is the perimeter of △DEF in cm?`), answer: (p + qq + rr) / 2, unit: cm,
      tags: { [p + qq + rr]: 'midpoint-theorem-double' },
      hint: bi('每條邊都是對應邊的一半。', 'Each side of △DEF is half of the side it is parallel to.'), explain: bi(`(${p} + ${qq} + ${rr}) ÷ 2 = ${(p + qq + rr) / 2}`, `(${p} + ${qq} + ${rr}) ÷ 2 = ${(p + qq + rr) / 2}`),
    };
  },
};

// Probability
const COLOURS = [bi('紅', 'red'), bi('藍', 'blue'), bi('綠', 'green')];
const s3Prob = {
  id: 's3-prob', grade: 9, strand: 'data',
  name: bi('概率與樹形圖', 'Probability and tree diagrams'),
  gen(r, l) {
    const red = r.int(2, 6), blue = r.int(2, 6), n = red + blue;
    if (l === 1) {
      const green = r.int(1, 4), N = red + blue + green, c = r.int(0, 2), cnt = [red, blue, green][c];
      return {
        kind: 'choice', text: bi(`袋中有 ${red} 粒紅球、${blue} 粒藍球和 ${green} 粒綠球。隨意取出一粒，它是${COLOURS[c].zh}球的概率是多少？`, `A bag has ${red} red, ${blue} blue and ${green} green balls. One is picked at random. What is the probability that it is ${COLOURS[c].en}?`), frac: [cnt, N],
        choices: makeChoices(r, { label: fr(cnt, N) }, opts([[fr(cnt, N - cnt), 'prob-vs-odds'], [fr(N - cnt, N), 'prob-complement'], [fr(1, 3), 'prob-equally-likely'], [fr(cnt, N + 1)]])),
        hint: bi('概率 = 所求結果的數目 ÷ 全部結果的數目。', 'Probability = number of favourable outcomes ÷ total number of outcomes.'), explain: bi(`${cnt} ÷ ${N}`, `${cnt} ÷ ${N}`),
      };
    }
    if (l === 2) {
      const both = r.chance(0.5);
      const a = red * red, d = n * n, other = both ? a : 2 * red * blue;
      return {
        kind: 'choice', text: bi(`袋中有 ${red} 粒紅球和 ${blue} 粒藍球。隨意取出一粒，記下顏色後放回，再取一粒。${both ? '兩粒都是紅球' : '一粒紅球一粒藍球（不論次序）'}的概率是多少？`, `A bag has ${red} red and ${blue} blue balls. One ball is picked, its colour noted, and it is put back. A second is then picked. What is the probability ${both ? 'that both are red' : 'of one red and one blue, in either order'}?`), frac: [other, d],
        choices: makeChoices(r, { label: fr(other, d) }, opts([[fr(both ? 2 * red : red * blue, both ? 2 * n : d), 'prob-add-not-multiply'], [fr(both ? 2 * red * blue : a, d), 'prob-order-missed'], [fr(red * blue, d), 'prob-order-missed'], [fr(other, d + 1)]])),
        hint: bi('放回後，兩次的概率互不影響，把概率相乘。若次序不計，要考慮兩種次序。', 'With replacement the two picks do not affect each other, so multiply. If order does not matter, count both orders.'), explain: bi(`答案是 ${fr(other, d)}。`, `The answer is ${fr(other, d)}.`),
      };
    }
    if (r.chance(0.5)) {
      const d = n * (n - 1), num = red * (red - 1);
      if (red < 2) return s3Prob.gen(r, l);
      return {
        kind: 'choice', text: bi(`袋中有 ${red} 粒紅球和 ${blue} 粒藍球。隨意取出兩粒（取出後不放回）。兩粒都是紅球的概率是多少？`, `A bag has ${red} red and ${blue} blue balls. Two are taken out one after the other without putting any back. What is the probability that both are red?`), frac: [num, d],
        choices: makeChoices(r, { label: fr(num, d) }, opts([[fr(red * red, n * n), 'prob-without-replacement'], [fr(2 * red, 2 * n - 1), 'prob-add-not-multiply'], [fr(red * (red - 1), n * n), 'prob-without-replacement'], [fr(num, d + 1)]])),
        hint: bi('不放回，第二次取球時總數少了 1，紅球也少了 1。', 'Without replacement, the second pick has one fewer ball in total and one fewer red.'), explain: bi(`${red}/${n} × ${red - 1}/${n - 1} = ${fr(num, d)}`, `${red}/${n} × ${red - 1}/${n - 1} = ${fr(num, d)}`),
      };
    }
    const sides = r.pick([6, 8, 10, 12]), times = r.int(3, 10) * sides, win = r.int(1, sides - 1);
    return {
      kind: 'number', text: bi(`一粒 ${sides} 面的公平骰子，面上寫有 1 至 ${sides}。擲 ${times} 次，預期有多少次擲得小於或等於 ${win} 的數？`, `A fair ${sides}-sided die is numbered 1 to ${sides}. It is rolled ${times} times. How many times would you expect a number of ${win} or less?`), answer: (times * win) / sides,
      tags: { [times / sides]: 'expectation-single-outcome', [(times * (sides - win)) / sides]: 'prob-complement' },
      hint: bi('預期次數 = 次數 × 概率。', 'Expected number = number of trials × probability.'), explain: bi(`${times} × ${win}/${sides} = ${(times * win) / sides}`, `${times} × ${win}/${sides} = ${(times * win) / sides}`),
    };
  },
};

// Coordinates and straight lines: slopes, parallel and perpendicular
const s3Slopes = {
  id: 's3-slopes', grade: 9, strand: 'shape',
  name: bi('斜率、平行線與垂直線', 'Slopes, parallel and perpendicular lines'),
  gen(r, l) {
    if (l === 1) {
      const x1 = r.int(-7, 3), y1 = r.int(-6, 6), dx = r.int(1, 5), m = nz(r, -4, 4), x2 = x1 + dx, y2 = y1 + m * dx;
      if (r.chance(0.5)) {
        return {
          kind: 'number', text: bi(`直線 L 通過 P${pt(x1, y1)} 和 Q${pt(x2, y2)}。與 L 平行的直線的斜率是多少？`, `Line L passes through P${pt(x1, y1)} and Q${pt(x2, y2)}. What is the slope of a line parallel to L?`), answer: m, tags: { [-m]: 'slope-sign' },
          hint: bi('平行線的斜率相等。', 'Parallel lines have equal slopes.'), explain: bi(`斜率 = ${sgn(m)}`, `Slope = ${sgn(m)}`),
        };
      }
      return {
        kind: 'number', text: bi(`求通過 ${pt(x1, y1)} 和 ${pt(x2, y2)} 的直線的斜率。`, `Find the slope of the line through ${pt(x1, y1)} and ${pt(x2, y2)}.`), answer: m, tags: { [-m]: 'slope-sign', [rnd(1 / m)]: 'slope-run-over-rise' },
        hint: bi('斜率 = 縱坐標之差 ÷ 橫坐標之差。', 'Slope = change in y ÷ change in x.'), explain: bi(`${sgn(m)}`, `${sgn(m)}`),
      };
    }
    if (l === 2) {
      const p = r.int(1, 4), q = r.int(1, 5);
      if (gcd(p, q) !== 1) return s3Slopes.gen(r, l);
      const neg = r.chance(0.5), m = fr(neg ? -p : p, q), perp = fr(neg ? q : -q, p);
      return {
        kind: 'choice', text: bi(`直線 L 的斜率是 ${m}。與 L 垂直的直線的斜率是多少？`, `Line L has slope ${m}. What is the slope of a line perpendicular to L?`),
        choices: makeChoices(r, { label: perp }, opts([[fr(neg ? p : -p, q), 'perpendicular-sign-only'], [fr(neg ? -q : q, p), 'perpendicular-flip-only'], [m, 'perpendicular-parallel'], [fr(neg ? -p - 1 : p + 1, q)], [fr(neg ? q + 1 : -q - 1, p)]])),
        hint: bi('互相垂直的兩條直線，斜率的積是 −1。', 'The slopes of perpendicular lines multiply to −1.'), explain: bi(`${m} × ${perp} = −1`, `${m} × ${perp} = −1`),
      };
    }
    const p = r.int(1, 3), q = r.int(1, 4), t = r.int(1, 3);
    const x1 = r.int(-4, 1), y1 = r.int(-3, 3), dx = p * t, dy = -q * t, x2 = x1 + dx, k = y1 + dy;
    if (gcd(p, q) !== 1) return s3Slopes.gen(r, l);
    return {
      kind: 'number', text: bi(`直線 AB 通過 A${pt(x1, y1)} 和 B(${sgn(x2)}, k)。它與斜率為 ${fr(p, q)} 的直線互相垂直。求 k。`, `Line AB passes through A${pt(x1, y1)} and B(${sgn(x2)}, k). It is perpendicular to a line of slope ${fr(p, q)}. Find k.`), answer: k,
      tags: { [y1 - dy]: 'perpendicular-parallel', [y1 + Math.round((q * dx) / p)]: 'perpendicular-parallel' },
      hint: bi(`AB 的斜率是 ${fr(-q, p)}，即 (k − ${par(y1)}) ÷ (${sgn(x2)} − ${par(x1)})。`, `AB has slope ${fr(-q, p)}, so (k − ${par(y1)}) ÷ (${sgn(x2)} − ${par(x1)}) = ${fr(-q, p)}.`), explain: bi(`k = ${sgn(k)}`, `k = ${sgn(k)}`),
    };
  },
};

// Data: frequency tables and quartiles
const s3Data = {
  id: 's3-data', grade: 9, strand: 'data',
  name: bi('統計：頻數表與四分位數', 'Statistics: frequency tables and quartiles'),
  gen(r, l) {
    if (l === 1 || l === 2) {
      const vals = [1, 2, 3, 4, 5].map((v) => l === 2 ? v * 2 + r.int(0, 1) : v);
      const fs = vals.map(() => r.int(1, 8)), N = fs.reduce((a, b) => a + b, 0);
      const total = vals.reduce((s, v, i) => s + v * fs[i], 0);
      const tab = { type: 'table', head: [bi('借書數目', 'Books borrowed'), ...vals.map(String)], rows: [[bi('學生人數', 'Students'), ...fs.map(String)]] };
      if (l === 1) {
        if (total % N !== 0) return s3Data.gen(r, l);
        return {
          kind: 'number', text: bi('一班學生記錄了各人在香港公共圖書館借了多少本書。求每名學生平均借書數目。', 'A class records how many books each student borrows from a Hong Kong public library. Find the mean number of books borrowed per student.'), visual: tab, answer: total / N, tags: { [rnd(total / vals.length, 3)]: 'mean-ignore-frequency', [total]: 'mean-sum-only' },
          hint: bi('平均數 = (數值 × 頻數) 的總和 ÷ 總頻數。', 'Mean = total of (value × frequency) ÷ total frequency.'), explain: bi(`${total} ÷ ${N} = ${total / N}`, `${total} ÷ ${N} = ${total / N}`),
        };
      }
      const flat = vals.flatMap((v, i) => Array(fs[i]).fill(v)), med = N % 2 ? flat[(N - 1) / 2] : (flat[N / 2 - 1] + flat[N / 2]) / 2;
      return {
        kind: 'number', text: bi('一班學生記錄了各人在香港公共圖書館借了多少本書。求借書數目的中位數。', 'A class records how many books each student borrows from a Hong Kong public library. Find the median number of books borrowed.'), visual: tab, answer: med, tags: { [vals[Math.floor(vals.length / 2)]]: 'median-of-values', [rnd(total / N, 3)]: 'mean-median-mixup' },
        hint: bi('把頻數累加，找出排在中間的那個數據。', 'Add up the frequencies to find which value sits in the middle.'), explain: bi(`共 ${N} 個數據，中位數是 ${fmtNum(med)}。`, `There are ${N} values and the median is ${fmtNum(med)}.`),
      };
    }
    const n = r.pick([8, 10, 12]);
    const xs = Array.from({ length: n }, () => r.int(2, 40)).sort((a, b) => a - b);
    const med = (a) => (a.length % 2 ? a[(a.length - 1) / 2] : (a[a.length / 2 - 1] + a[a.length / 2]) / 2);
    const upper = r.chance(0.5);
    const answer = med(upper ? xs.slice(n / 2) : xs.slice(0, n / 2));
    const shown = r.shuffle(xs);
    return {
      kind: 'number', text: bi(`找出這組數據的${upper ? '上' : '下'}四分位數：${shown.join('，')}。`, `Find the ${upper ? 'upper' : 'lower'} quartile of this data set: ${shown.join(', ')}.`), answer,
      hint: bi(`先排序，再找${upper ? '上半組' : '下半組'}數據的中位數。`, `Sort the data and find the median of the ${upper ? 'upper' : 'lower'} half.`),
      explain: bi(`所求的四分位數是 ${fmtNum(answer)}。`, `The requested quartile is ${fmtNum(answer)}.`),
    };
  },
};

export const S2_SKILLS = [s2Indices, s2Poly, s2Factor, s2Simul, s2Ineq, s2Formula, s2Pyth, s23d, s2Similar, s2Coord];
export const S3_SKILLS = [s3Surd, s3Error, s3Sector, s3Trig, s3Geom, s3Prob, s3Slopes, s3Data];
