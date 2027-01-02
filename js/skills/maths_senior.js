// Senior secondary (S4 to S6) skills, following the Compulsory Part of the Mathematics
// curriculum (EDB, Secondary 4 to 6, 2017). The Extended Modules M1 and M2 are not included.

import { bi, makeChoices, fmtNum, gcd } from '../util.js';
import { M, sgn, par, addn, coef, pw, polyStr, polyMul, polyEval, rnd, nz, fr, piStr } from './alg.js';

const deg = bi('度', 'degrees');
const opts = (list) => list.map(([label, tag]) => ({ label, tag }));
const sub = '₀₁₂₃₄₅₆₇₈₉';
const lg = (b) => (b === 10 ? 'log' : `log${String(b).split('').map((d) => sub[d]).join('')}`);
const surd = (k, n) => (n === 1 ? String(k) : k === 1 ? `√${n}` : `${k}√${n}`);

// ================================================================ S4 (class 10)

// Quadratic equations in one unknown
const s4Quad = {
  id: 's4-quadeq', grade: 10, strand: 'number',
  name: bi('一元二次方程', 'Quadratic equations'),
  gen(r, l) {
    if (l === 1 || l === 2) {
      let r1, r2; do { r1 = nz(r, -8, 8); r2 = nz(r, -8, 8); } while (r1 === r2);
      const lead = l === 1 ? 1 : r.int(2, 4), lo = Math.min(r1, r2), hi = Math.max(r1, r2);
      const eq = `${polyStr([lead, -lead * (r1 + r2), lead * r1 * r2])} = 0`, askBig = r.chance(0.5);
      return {
        kind: 'number', text: bi(`解 ${eq}。求${askBig ? '較大' : '較小'}的根。`, `Solve ${eq}. Find the ${askBig ? 'larger' : 'smaller'} root.`), answer: askBig ? hi : lo,
        tags: { [askBig ? lo : hi]: 'wrong-root', [askBig ? -hi : -lo]: 'factor-root-sign' }, quad: { c: [lead, -lead * (r1 + r2), lead * r1 * r2], ask: askBig ? 'larger' : 'smaller' },
        hint: bi(`${lead > 1 ? `先除以 ${lead}。` : ''}分解因式，每個因式等於 0。注意 (x − a) = 0 的根是 x = a。`, `${lead > 1 ? `Divide by ${lead} first. ` : ''}Factorise and set each factor to 0. Note that (x − a) = 0 gives x = a.`),
        explain: bi(`根是 ${sgn(r1)} 和 ${sgn(r2)}。`, `The roots are ${sgn(r1)} and ${sgn(r2)}.`),
      };
    }
    const t = r.int(0, 2);
    if (t === 0) {
      const a = r.int(1, 4), b = r.int(-9, 9), c = r.int(-6, 6), d = b * b - 4 * a * c;
      return {
        kind: 'number', text: bi(`求 ${polyStr([a, b, c])} = 0 的判別式。`, `Find the discriminant of ${polyStr([a, b, c])} = 0.`), answer: d, tags: { [b * b + 4 * a * c]: 'discriminant-sign', [Math.abs(b) - 4 * a * c]: 'discriminant-forgot-square' },
        hint: bi('判別式 Δ = b² − 4ac。', 'The discriminant is Δ = b² − 4ac.'), explain: bi(`Δ = ${par(b)}² − 4 × ${a} × ${par(c)} = ${sgn(d)}`, `Δ = ${par(b)}² − 4 × ${a} × ${par(c)} = ${sgn(d)}`),
      };
    }
    if (t === 1) {
      const s = r.int(1, 6), c = s * s, k = 2 * s;
      return {
        kind: 'number', text: bi(`方程 x² + kx + ${c} = 0 有兩個相等的實根。求 k 的正數值。`, `The equation x² + kx + ${c} = 0 has two equal real roots. Find the positive value of k.`), answer: k, tags: { [c]: 'discriminant-forgot-square', [k * k]: 'discriminant-forgot-square', [2 * c]: 'discriminant-forgot-square' },
        hint: bi('兩個相等的實根，即判別式 Δ = 0。', 'Two equal real roots means the discriminant Δ = 0.'), explain: bi(`k² − 4 × ${c} = 0，k² = ${4 * c}，k = ${k}。`, `k² − 4 × ${c} = 0, so k² = ${4 * c} and k = ${k}.`),
      };
    }
    const r1 = nz(r, -6, 6), r2 = nz(r, -6, 6), a = r.int(1, 3), sum = r1 + r2, prod = r1 * r2, askSum = r.chance(0.5);
    const eq = `${polyStr([a, -a * sum, a * prod])} = 0`;
    return {
      kind: 'number', text: bi(`方程 ${eq} 的兩根是 α 和 β。求 ${askSum ? 'α + β' : 'αβ'}。`, `The roots of ${eq} are α and β. Find ${askSum ? 'α + β' : 'αβ'}.`), answer: askSum ? sum : prod,
      tags: { [askSum ? -sum : -prod]: 'roots-sign', [askSum ? prod : sum]: 'sum-product-swap' },
      hint: bi('α + β = −b/a，αβ = c/a。', 'α + β = −b/a and αβ = c/a.'), explain: bi(`${askSum ? 'α + β' : 'αβ'} = ${sgn(askSum ? sum : prod)}`, `${askSum ? 'α + β' : 'αβ'} = ${sgn(askSum ? sum : prod)}`),
    };
  },
};

// Functions and graphs of quadratic functions
const s4QuadFn = {
  id: 's4-quadfn', grade: 10, strand: 'number',
  name: bi('二次函數的圖像', 'Quadratic functions and their graphs'),
  gen(r, l) {
    if (l === 1) {
      const h = r.int(-3, 3), k = r.int(-4, 4);
      const form = h === 0 ? `y = x^{2}${addn(k)}` : `y = (x ${h < 0 ? '+' : M} ${Math.abs(h)})^{2}${addn(k)}`;
      return {
        kind: 'number', text: bi(`函數 ${form} 的最小值是多少？`, `What is the minimum value of ${form}?`), hintVisual: { type: 'coord', xr: [-7, 7], yr: [-6, 10], curve: [1, -2 * h, h * h + k], points: [{ x: h, y: k, label: 'V' }] }, answer: k,
        tags: { [h]: 'vertex-coordinate-mixup', [-h]: 'vertex-coordinate-mixup' }, quadfn: { a: 1, h, k },
        hint: bi('平方項不會是負數，所以最小值在平方項等於 0 的時候出現。', 'A square is never negative, so the minimum occurs when the squared part is 0.'), explain: bi(`當 x = ${sgn(h)} 時，y = ${sgn(k)}。`, `At x = ${sgn(h)}, y = ${sgn(k)}.`),
      };
    }
    if (l === 2) {
      const h = nz(r, -5, 5), k = nz(r, -8, 8), b = -2 * h, c = h * h + k;
      const askX = r.chance(0.5);
      return {
        kind: 'number', text: bi(`函數 y = ${polyStr([1, b, c])} 的頂點的${askX ? ' x 坐標' : ' y 坐標'}是多少？`, `What is the ${askX ? 'x' : 'y'} coordinate of the vertex of y = ${polyStr([1, b, c])}?`), answer: askX ? h : k,
        tags: { [askX ? b : c]: 'vertex-coordinate-mixup', [askX ? -h : k + 2 * h * h]: 'vertex-sign' }, quadfn: { a: 1, h, k },
        hint: bi('配方：x² + bx + c = (x + b/2)² + c − b²/4。', 'Complete the square. x² + bx + c = (x + b/2)² + c − b²/4.'), explain: bi(`y = (x ${h < 0 ? '+' : M} ${Math.abs(h)})² ${k < 0 ? M : '+'} ${Math.abs(k)}，頂點是 (${sgn(h)}, ${sgn(k)})。`, `y = (x ${h < 0 ? '+' : M} ${Math.abs(h)})² ${k < 0 ? M : '+'} ${Math.abs(k)}, so the vertex is (${sgn(h)}, ${sgn(k)}).`),
      };
    }
    const a = r.int(1, 3), h = nz(r, -3, 4), k = r.int(1, 9), b = 2 * a * h, c = -a * h * h + k;
    // y = -a x^2 + b x + c has max value k at x = h
    return {
      kind: 'number', text: bi(`函數 y = ${polyStr([-a, b, c])} 的最大值是多少？`, `What is the maximum value of y = ${polyStr([-a, b, c])}?`), answer: k,
      tags: { [h]: 'vertex-coordinate-mixup', [c]: 'vertex-coordinate-mixup', [-k]: 'vertex-sign' }, quadfn: { a: -a, h, k },
      hint: bi('先配方，把 x² 的係數提出。', 'Complete the square, taking the coefficient of x² out first.'), explain: bi(`y = ${sgn(-a)}(x ${h < 0 ? '+' : M} ${Math.abs(h)})² + ${k}，最大值是 ${k}。`, `y = ${sgn(-a)}(x ${h < 0 ? '+' : M} ${Math.abs(h)})² + ${k}, so the maximum is ${k}.`),
    };
  },
};

// Exponential and logarithmic functions
const s4ExpLog = {
  id: 's4-explog', grade: 10, strand: 'number',
  name: bi('指數與對數', 'Indices and logarithms'),
  gen(r, l) {
    if (l === 1) {
      const [base, p, q] = r.pick([[8, 2, 3], [27, 2, 3], [16, 3, 4], [4, 3, 2], [9, 3, 2], [32, 2, 5], [125, 2, 3], [81, 3, 4], [64, 2, 3]]);
      const root = Math.round(base ** (1 / q)), ans = root ** p;
      return {
        kind: 'number', text: bi(`求 ${base}^{{${p}/${q}}} 的值。`, `Evaluate ${base}^{{${p}/${q}}}.`), answer: ans, tags: { [base ** p]: 'fractional-index-misread', [root]: 'fractional-index-misread', [rnd((base * p) / q, 3)]: 'fractional-index-misread' },
        hint: bi(`先開 ${q} 次方根，再取 ${p} 次方。`, `Take the ${q}${q === 2 ? 'nd' : q === 3 ? 'rd' : 'th'} root of ${base} first, then raise the result to the power ${p}.`), explain: bi(`${root}^${p} = ${ans}`, `${root}^${p} = ${ans}`),
      };
    }
    if (l === 2) {
      const t = r.int(0, 2);
      if (t === 0) {
        const b = r.pick([2, 3, 4, 5, 10]), n = r.int(2, 5), neg = r.chance(0.3);
        const v = b ** n, ans = neg ? -n : n;
        return {
          kind: 'number', text: bi(`求 ${lg(b)} ${neg ? `{1/${v}}` : v} 的值。`, `Evaluate ${lg(b)} ${neg ? `{1/${v}}` : v}.`), answer: ans, tags: { [-ans]: 'log-sign', [v]: 'log-value-as-answer', [rnd(v / b, 3)]: 'log-division' },
          hint: bi(`問自己 ${b} 的多少次方等於 ${neg ? `1/${v}` : v}。`, `Ask yourself what power of ${b} gives ${neg ? `1/${v}` : v}.`), explain: bi(`${b}^${ans < 0 ? M + n : n} = ${neg ? `1/${v}` : v}，所以答案是 ${sgn(ans)}。`, `${b}^${ans < 0 ? M + n : n} = ${neg ? `1/${v}` : v}, so the answer is ${sgn(ans)}.`),
        };
      }
      const pairs = [[2, 5], [4, 25], [20, 5], [50, 2], [25, 4], [5, 20]], [p, q] = r.pick(pairs);
      return {
        kind: 'number', text: bi(`求 log ${p} + log ${q} 的值。`, `Evaluate log ${p} + log ${q}.`), answer: Math.log10(p * q), tags: { [p + q]: 'log-add-args', [Math.log10(p * q) + 1]: 'log-add-args' },
        hint: bi('log a + log b = log (ab)。', 'log a + log b = log (ab).'), explain: bi(`log ${p * q} = ${Math.log10(p * q)}`, `log ${p * q} = ${Math.log10(p * q)}`),
      };
    }
    const t = r.int(0, 2);
    if (t === 0) {
      const b = r.pick([2, 3, 5]), n = r.int(2, 4), c = r.int(1, 4), x = n - c;
      return {
        kind: 'number', text: bi(`解 ${b}^{x + ${c}} = ${b ** n}。`, `Solve ${b}^{x + ${c}} = ${b ** n}.`), answer: x, tags: { [n + c]: 'exponent-sign', [b ** n - c]: 'exponent-equate-wrong' },
        hint: bi('把兩邊寫成同底的冪，然後比較指數。', 'Write both sides as powers of the same base and compare the indices.'), explain: bi(`x + ${c} = ${n}，x = ${sgn(x)}`, `x + ${c} = ${n}, so x = ${sgn(x)}`),
      };
    }
    if (t === 1) {
      const b = r.pick([2, 3, 5]), n = r.int(2, 3), c = r.int(1, 6), x = b ** n - c;
      return {
        kind: 'number', text: bi(`解 ${lg(b)}(x + ${c}) = ${n}。`, `Solve ${lg(b)}(x + ${c}) = ${n}.`), answer: x, tags: { [b * n - c]: 'log-times-instead-of-power', [b ** n]: 'log-equation-forgot-shift' },
        hint: bi(`寫成指數式：x + ${c} = ${b}^${n}。`, `Write it in index form. x + ${c} = ${b}^${n}.`), explain: bi(`x + ${c} = ${b ** n}，x = ${sgn(x)}`, `x + ${c} = ${b ** n}, so x = ${sgn(x)}`),
      };
    }
    // log x + log (x - a) = log b has a rejected root
    let p, q;
    do { p = r.int(2, 6); q = r.int(1, 5); } while (p <= q); // the log of a negative number is undefined
    return {
      kind: 'number', text: bi(`解 log x + log (x − ${q}) = log ${p * (p - q)}。（x > ${q}）`, `Solve log x + log (x − ${q}) = log ${p * (p - q)}, where x > ${q}.`), answer: p, tags: { [q - p]: 'extraneous-root', [p - q]: 'extraneous-root' },
      hint: bi('先合併成 log [x(x − 常數)]，得到二次方程，最後要捨去不合的根。', 'Combine into one log to get a quadratic. Then reject any root that does not satisfy the condition.'), explain: bi(`x(x − ${q}) = ${p * (p - q)}，取符合條件的根 x = ${p}。`, `x(x − ${q}) = ${p * (p - q)}, and the root that satisfies the condition is x = ${p}.`),
    };
  },
};

// More about polynomials
const fx = (cs) => polyStr(cs);
const lin = (a) => `(x ${a < 0 ? '+' : M} ${Math.abs(a)})`;
const s4Polys = {
  id: 's4-polynomials', grade: 10, strand: 'number',
  name: bi('餘式定理與因式定理', 'Remainder and factor theorems'),
  gen(r, l) {
    if (l === 1) {
      const a = nz(r, -3, 3), cs = [1, nz(r, -4, 4), nz(r, -5, 5), nz(r, -8, 8)], rem = polyEval(cs, a);
      return {
        kind: 'number', text: bi(`把 ${fx(cs)} 除以 ${lin(a)}，餘數是多少？`, `What is the remainder when ${fx(cs)} is divided by ${lin(a)}?`), answer: rem,
        tags: { [polyEval(cs, -a)]: 'remainder-sign' }, rem: { cs, a },
        hint: bi(`餘式定理：除以 (x − a) 的餘數是 f(a)。這裏 a = ${sgn(a)}。`, `Remainder theorem. Dividing by (x − a) leaves f(a). Here a = ${sgn(a)}.`), explain: bi(`f(${sgn(a)}) = ${sgn(rem)}`, `f(${sgn(a)}) = ${sgn(rem)}`),
      };
    }
    if (l === 2) {
      const a = nz(r, -3, 3), p = nz(r, -4, 4), k = nz(r, -6, 6), c = -(a ** 3 + p * a * a + k * a);
      return {
        kind: 'number', text: bi(`${lin(a)} 是 x³ ${p < 0 ? M : '+'} ${Math.abs(p) === 1 ? '' : Math.abs(p)}x² + kx${addn(c)} 的因式。求 k。`, `${lin(a)} is a factor of x³ ${p < 0 ? M : '+'} ${Math.abs(p) === 1 ? '' : Math.abs(p)}x² + kx${addn(c)}. Find k.`), answer: k,
        tags: { [-k]: 'factor-theorem-sign', [k + 1]: 'factor-theorem-sign' }, fact: { p, c, a },
        hint: bi('因式定理：(x − a) 是因式，即 f(a) = 0。', 'Factor theorem. If (x − a) is a factor then f(a) = 0.'), explain: bi(`f(${sgn(a)}) = 0，所以 k = ${sgn(k)}。`, `f(${sgn(a)}) = 0, so k = ${sgn(k)}.`),
      };
    }
    const p = nz(r, -4, 4), q = nz(r, -4, 4), c = nz(r, -8, 8);
    const f1 = 1 + p + q + c, f2 = 8 + 4 * p + 2 * q + c;
    // f(x) = x^3 + p x^2 + q x + c, remainder f1 when divided by (x - 1), f2 when divided by (x - 2): find p given q? Give both remainders and ask for p with q and c unknown is underdetermined, so give c.
    return {
      kind: 'number', text: bi(`f(x) = x³ + px² + qx ${c < 0 ? M : '+'} ${Math.abs(c)}。f(x) 除以 (x − 1) 的餘數是 ${sgn(f1)}，除以 (x − 2) 的餘數是 ${sgn(f2)}。求 p。`, `f(x) = x³ + px² + qx ${c < 0 ? M : '+'} ${Math.abs(c)}. The remainder is ${sgn(f1)} when f(x) is divided by (x − 1) and ${sgn(f2)} when it is divided by (x − 2). Find p.`), answer: p,
      tags: { [q]: 'solved-other-unknown', [-p]: 'sign-error' }, rem2: { p, q, c, f1, f2 },
      hint: bi('用餘式定理得到 f(1) 和 f(2) 兩條方程，然後解聯立方程。', 'The remainder theorem gives f(1) and f(2), which are two equations in p and q. Solve them together.'), explain: bi(`p + q = ${sgn(f1 - 1 - c)}，4p + 2q = ${sgn(f2 - 8 - c)}，所以 p = ${sgn(p)}。`, `p + q = ${sgn(f1 - 1 - c)} and 4p + 2q = ${sgn(f2 - 8 - c)}, so p = ${sgn(p)}.`),
    };
  },
};

// Equations of straight lines
const lineEq = (m, c) => `y = ${m === 1 ? '' : m === -1 ? M : sgn(m)}x${c === 0 ? '' : addn(c)}`;
const s4Line = {
  id: 's4-line', grade: 10, strand: 'shape',
  name: bi('直線方程', 'Equations of straight lines'),
  gen(r, l) {
    if (l === 1) {
      const m = nz(r, -4, 4), x0 = r.int(-4, 4), y0 = r.int(-6, 6), c = y0 - m * x0;
      return {
        kind: 'number', text: bi(`一條直線的斜率是 ${sgn(m)}，通過點 (${sgn(x0)}, ${sgn(y0)})。它的 y 截距是多少？`, `A line has slope ${sgn(m)} and passes through (${sgn(x0)}, ${sgn(y0)}). What is its y-intercept?`), answer: c,
        tags: { [y0 + m * x0]: 'intercept-sign', [y0]: 'intercept-is-y0' },
        hint: bi('代入 y = mx + c，解出 c。', 'Put the point into y = mx + c and solve for c.'), explain: bi(`${sgn(y0)} = ${sgn(m)} × ${par(x0)} + c，c = ${sgn(c)}`, `${sgn(y0)} = ${sgn(m)} × ${par(x0)} + c, so c = ${sgn(c)}`),
      };
    }
    if (l === 2) {
      const m = nz(r, -3, 3), c = nz(r, -6, 6), x1 = r.int(-3, 2), x2 = x1 + r.int(1, 3), p = [x1, m * x1 + c], q = [x2, m * x2 + c];
      return {
        kind: 'choice', text: bi(`求通過 (${sgn(p[0])}, ${sgn(p[1])}) 和 (${sgn(q[0])}, ${sgn(q[1])}) 的直線方程。`, `Find the equation of the line through (${sgn(p[0])}, ${sgn(p[1])}) and (${sgn(q[0])}, ${sgn(q[1])}).`), line: { m, c },
        choices: makeChoices(r, { label: lineEq(m, c) }, opts([[lineEq(-m, c), 'slope-sign'], [lineEq(m, -c), 'intercept-sign'], [lineEq(m, p[1]), 'intercept-is-y0'], [lineEq(m + 1, c)]])),
        hint: bi('先求斜率，再代入其中一點求 c。', 'Find the slope first, then use one of the points to find c.'), explain: bi(`斜率 ${sgn(m)}，所以方程是 ${lineEq(m, c)}。`, `The slope is ${sgn(m)}, so the equation is ${lineEq(m, c)}.`),
      };
    }
    const k = r.int(2, 4), n = r.int(1, 6) * k, x0 = r.int(-3, 3), y0 = r.int(-4, 4), c = y0 - k * x0;
    return {
      kind: 'choice', text: bi(`求通過 (${sgn(x0)}, ${sgn(y0)})，並且與直線 x + ${k}y = ${n} 垂直的直線方程。`, `Find the equation of the line through (${sgn(x0)}, ${sgn(y0)}) that is perpendicular to the line x + ${k}y = ${n}.`), line: { m: k, c },
      choices: makeChoices(r, { label: lineEq(k, c) }, opts([[lineEq(-k, y0 + k * x0), 'perpendicular-sign-only'], [`y = {1/${k}}x${addn(y0)}`.replace(/x\+ 0$/, 'x'), 'perpendicular-flip-only'], [`y = ${M}{1/${k}}x${addn(y0)}`, 'perpendicular-parallel']])),
      hint: bi(`x + ${k}y = ${n} 的斜率是 −1/${k}，垂直線的斜率是它的負倒數。`, `The line x + ${k}y = ${n} has slope −1/${k}. A perpendicular line has the negative reciprocal slope.`), explain: bi(`斜率 ${k}，代入得 c = ${sgn(c)}，方程是 ${lineEq(k, c)}。`, `The slope is ${k}. Using the point gives c = ${sgn(c)}, so the equation is ${lineEq(k, c)}.`),
    };
  },
};

// More about equations
const s4MoreEq = {
  id: 's4-moreeq', grade: 10, strand: 'number',
  name: bi('更多方程：聯立、換元與根式方程', 'More equations: simultaneous, substitution and surd equations'),
  gen(r, l) {
    if (l === 1) {
      let r1, r2; do { r1 = nz(r, -5, 5); r2 = nz(r, -5, 5); } while (r1 === r2);
      const m = nz(r, -3, 3), c = nz(r, -5, 5), d = c + r1 * r2;
      // y = m x + c and y = x^2 + B x + d  =>  x^2 + (B - m) x + (d - c) = 0 with roots r1, r2
      const B = m - (r1 + r2);
      return {
        kind: 'number', text: bi(`解 y = ${coef(m, 'x')}${addn(c)} 和 y = ${polyStr([1, B, d])}。求較大的 x 值。`, `Solve y = ${coef(m, 'x')}${addn(c)} and y = ${polyStr([1, B, d])}. Find the larger value of x.`), answer: Math.max(r1, r2),
        tags: { [Math.min(r1, r2)]: 'wrong-root', [Math.max(r1, r2) * m + c]: 'gave-y-instead-of-x' }, linquad: { m, c, B, d },
        hint: bi('兩個 y 相等，得到一條二次方程。', 'Make the two expressions for y equal. That gives a quadratic in x.'), explain: bi(`x 的值是 ${sgn(r1)} 和 ${sgn(r2)}。`, `The values of x are ${sgn(r1)} and ${sgn(r2)}.`),
      };
    }
    if (l === 2) {
      let p = r.int(1, 5), q = r.int(1, 5); while (p === q) q = r.int(1, 5);
      return {
        kind: 'number', text: bi(`解 ${polyStr([1, 0, -(p * p + q * q), 0, p * p * q * q])} = 0。求最大的實根。`, `Solve ${polyStr([1, 0, -(p * p + q * q), 0, p * p * q * q])} = 0. Find the largest real root.`), answer: Math.max(p, q),
        tags: { [p * p + q * q]: 'forgot-square-root', [Math.max(p, q) ** 2]: 'forgot-square-root', [-Math.max(p, q)]: 'root-sign' },
        hint: bi('令 u = x²，先解 u 的二次方程。', 'Let u = x² and solve the quadratic in u first.'), explain: bi(`u = ${p * p} 或 ${q * q}，所以 x = ±${p} 或 ±${q}。`, `u = ${p * p} or ${q * q}, so x = ±${p} or ±${q}.`),
      };
    }
    const b = r.int(1, 4), t = r.int(2, 4), v = t + b, a = t * t - v;
    return {
      kind: 'number', text: bi(`解 √(x${addn(a)}) = x ${M} ${b}。`, `Solve √(x${addn(a)}) = x ${M} ${b}.`), answer: v,
      tags: { [2 * b + 1 - v]: 'extraneous-root' }, surdeq: { a, b },
      hint: bi('兩邊平方得二次方程，之後要把根代回原方程檢驗。', 'Square both sides to get a quadratic, then check each root in the original equation.'), explain: bi(`平方後解得兩個根，只有 x = ${v} 符合原方程。`, `Squaring gives two roots, and only x = ${v} satisfies the original equation.`),
    };
  },
};

// ================================================================ S5 (class 11)

const s5Variation = {
  id: 's5-variation', grade: 11, strand: 'number',
  name: bi('變分', 'Variations'),
  gen(r, l) {
    if (l === 1) {
      const k = r.int(2, 9), x1 = r.int(2, 6), x2 = r.int(7, 12), y1 = k * x1;
      return {
        kind: 'number', text: bi(`y 隨 x 正變。當 x = ${x1} 時，y = ${y1}。當 x = ${x2} 時，y 是多少？`, `y varies directly as x. When x = ${x1}, y = ${y1}. Find y when x = ${x2}.`), answer: k * x2, tags: { [rnd(y1 * x1 / x2, 3)]: 'inverse-as-direct', [y1 + (x2 - x1)]: 'additive-thinking' },
        hint: bi('先求常數 k，y = kx。', 'Find the constant k first. y = kx.'), explain: bi(`k = ${y1} ÷ ${x1} = ${k}，y = ${k} × ${x2} = ${k * x2}。`, `k = ${y1} ÷ ${x1} = ${k}, so y = ${k} × ${x2} = ${k * x2}.`),
      };
    }
    if (l === 2) {
      const t = r.int(0, 2);
      if (t === 0) {
        const x1 = r.pick([2, 3, 4, 6]), k = r.int(2, 6) * 12, y1 = k / x1, x2 = r.pick([1, 2, 3, 4, 6, 12].filter((x) => x !== x1 && k % x === 0));
        return {
          kind: 'number', text: bi(`y 隨 x 反變。當 x = ${x1} 時，y = ${y1}。當 x = ${x2} 時，y 是多少？`, `y varies inversely as x. When x = ${x1}, y = ${y1}. Find y when x = ${x2}.`), answer: k / x2, tags: { [(y1 * x2) / x1]: 'direct-as-inverse' },
          hint: bi('xy = k 是常數。', 'The product xy is constant.'), explain: bi(`k = ${x1} × ${y1} = ${k}，y = ${k} ÷ ${x2} = ${k / x2}。`, `k = ${x1} × ${y1} = ${k}, so y = ${k} ÷ ${x2} = ${k / x2}.`),
        };
      }
      const k = r.int(2, 5), x1 = r.int(2, 4), x2 = x1 * r.int(2, 3), y1 = k * x1 * x1;
      return {
        kind: 'number', text: bi(`y 隨 x² 正變。當 x = ${x1} 時，y = ${y1}。當 x = ${x2} 時，y 是多少？`, `y varies directly as x². When x = ${x1}, y = ${y1}. Find y when x = ${x2}.`), answer: k * x2 * x2, tags: { [(y1 * x2) / x1]: 'variation-not-squared' },
        hint: bi('y = kx²。', 'y = kx².'), explain: bi(`k = ${y1} ÷ ${x1}² = ${k}，y = ${k} × ${x2}² = ${k * x2 * x2}。`, `k = ${y1} ÷ ${x1}² = ${k}, so y = ${k} × ${x2}² = ${k * x2 * x2}.`),
      };
    }
    if (r.chance(0.5)) {
      const k = r.int(2, 4), x1 = r.int(2, 4), y1 = r.int(2, 4), z1 = k * x1 * y1, x2 = r.int(5, 8), y2 = r.int(2, 5);
      return {
        kind: 'number', text: bi(`z 隨 x 和 y 聯合變。當 x = ${x1}，y = ${y1} 時，z = ${z1}。當 x = ${x2}，y = ${y2} 時，z 是多少？`, `z varies jointly as x and y. When x = ${x1} and y = ${y1}, z = ${z1}. Find z when x = ${x2} and y = ${y2}.`), answer: k * x2 * y2, tags: { [z1 + x2 * y2 - x1 * y1]: 'additive-thinking' },
        hint: bi('z = kxy。', 'z = kxy.'), explain: bi(`k = ${z1} ÷ (${x1} × ${y1}) = ${k}，z = ${k} × ${x2} × ${y2} = ${k * x2 * y2}。`, `k = ${z1} ÷ (${x1} × ${y1}) = ${k}, so z = ${k} × ${x2} × ${y2} = ${k * x2 * y2}.`),
      };
    }
    const c = r.int(2, 9), k = r.int(2, 5);
    return {
      kind: 'number', text: bi(`y 的一部分是常數，另一部分隨 x² 正變。當 x = 1 時，y = ${c + k}；當 x = 2 時，y = ${c + 4 * k}。當 x = 3 時，y 是多少？`, `y is partly constant and partly varies directly as x². When x = 1, y = ${c + k}. When x = 2, y = ${c + 4 * k}. Find y when x = 3.`), answer: c + 9 * k,
      tags: { [(c + 4 * k) * 9 / 4]: 'partial-as-whole', [c + 4 * k + (k * 5)]: 'additive-thinking' },
      hint: bi('寫成 y = c + kx²，用兩個已知的情況求 c 和 k。', 'Write y = c + kx². Use the two known cases to find c and k.'), explain: bi(`3k = ${3 * k}，k = ${k}，c = ${c}，所以 y = ${c} + ${k} × 9 = ${c + 9 * k}。`, `3k = ${3 * k}, so k = ${k} and c = ${c}. Then y = ${c} + ${k} × 9 = ${c + 9 * k}.`),
    };
  },
};

const s5Seq = {
  id: 's5-sequence', grade: 11, strand: 'number',
  name: bi('等差數列與等比數列', 'Arithmetic and geometric sequences'),
  gen(r, l) {
    if (l === 1) {
      const a = r.int(-10, 15), d = nz(r, -6, 7), n = r.int(12, 40), seq = [0, 1, 2].map((i) => a + i * d);
      const ask = r.chance(0.5);
      return ask ? {
        kind: 'number', text: bi(`等差數列 ${seq.map(sgn).join('，')}，……的第 ${n} 項是多少？`, `Find the ${n}th term of the arithmetic sequence ${seq.map(sgn).join(', ')}, ...`), answer: a + (n - 1) * d, tags: { [a + n * d]: 'term-off-by-one' },
        hint: bi('第 n 項 = a + (n − 1)d。', 'The nth term is a + (n − 1)d.'), explain: bi(`${sgn(a)} + ${n - 1} × ${par(d)} = ${sgn(a + (n - 1) * d)}`, `${sgn(a)} + ${n - 1} × ${par(d)} = ${sgn(a + (n - 1) * d)}`),
      } : {
        kind: 'number', text: bi(`等差數列的首項是 ${sgn(a)}，公差是 ${sgn(d)}。首 ${n} 項之和是多少？`, `An arithmetic sequence has first term ${sgn(a)} and common difference ${sgn(d)}. Find the sum of the first ${n} terms.`), answer: (n * (2 * a + (n - 1) * d)) / 2, tags: { [n * (a + (n - 1) * d)]: 'sum-forgot-half' },
        hint: bi('S_n = n/2 × [2a + (n − 1)d]。', 'S_n = n/2 × [2a + (n − 1)d].'), explain: bi(`${n} ÷ 2 × (2 × ${par(a)} + ${n - 1} × ${par(d)}) = ${sgn((n * (2 * a + (n - 1) * d)) / 2)}`, `${n} ÷ 2 × (2 × ${par(a)} + ${n - 1} × ${par(d)}) = ${sgn((n * (2 * a + (n - 1) * d)) / 2)}`),
      };
    }
    if (l === 2) {
      const a = r.int(1, 5), q = r.pick([2, 3, -2]), n = r.int(4, 7);
      if (r.chance(0.5)) return {
        kind: 'number', text: bi(`等比數列 ${a}，${a * q}，${a * q * q}，……的第 ${n} 項是多少？`, `Find the ${n}th term of the geometric sequence ${a}, ${sgn(a * q)}, ${a * q * q}, ...`), answer: a * q ** (n - 1), tags: { [a * q ** n]: 'term-off-by-one', [a + (n - 1) * a * (q - 1)]: 'geometric-as-arithmetic' },
        hint: bi('第 n 項 = a × r^(n − 1)。', 'The nth term is a × r^(n − 1).'), explain: bi(`${a} × ${par(q)}^${n - 1} = ${sgn(a * q ** (n - 1))}`, `${a} × ${par(q)}^${n - 1} = ${sgn(a * q ** (n - 1))}`),
      };
      const s = (a * (q ** n - 1)) / (q - 1);
      return {
        kind: 'number', text: bi(`等比數列的首項是 ${a}，公比是 ${sgn(q)}。首 ${n} 項之和是多少？`, `A geometric sequence has first term ${a} and common ratio ${sgn(q)}. Find the sum of the first ${n} terms.`), answer: s, tags: { [a * q ** (n - 1)]: 'sum-is-last-term', [rnd((a * (q ** n + 1)) / (q - 1), 3)]: 'sum-formula-sign' },
        hint: bi('S_n = a(r^n − 1) ÷ (r − 1)。', 'S_n = a(r^n − 1) ÷ (r − 1).'), explain: bi(`${a} × (${par(q)}^${n} − 1) ÷ (${sgn(q)} − 1) = ${sgn(s)}`, `${a} × (${par(q)}^${n} − 1) ÷ (${sgn(q)} − 1) = ${sgn(s)}`),
      };
    }
    const [num, den] = r.pick([[1, 2], [1, 3], [2, 3], [1, 4], [3, 4]]), a = (den - num) * r.int(1, 8); // gives a whole number sum
    const sum = (a * den) / (den - num);
    return {
      kind: 'number', text: bi(`等比數列的首項是 ${a}，公比是 {${num}/${den}}。無窮項之和是多少？`, `A geometric sequence has first term ${a} and common ratio {${num}/${den}}. Find the sum to infinity.`), answer: rnd(sum, 4), tags: { [rnd(a / (den - num), 3)]: 'sum-infinity-ratio-slip', [rnd(a * (1 + num / den), 3)]: 'sum-infinity-ratio-slip' },
      hint: bi('無窮項之和 = a ÷ (1 − r)，前提是 |r| < 1。', 'The sum to infinity is a ÷ (1 − r), provided |r| < 1.'), explain: bi(`${a} ÷ (1 − ${num}/${den}) = ${fmtNum(rnd(sum, 4))}`, `${a} ÷ (1 − ${num}/${den}) = ${fmtNum(rnd(sum, 4))}`),
    };
  },
};

// Inequalities and linear programming
const s5Ineq = {
  id: 's5-ineq', grade: 11, strand: 'number',
  name: bi('二次不等式與線性規劃', 'Quadratic inequalities and linear programming'),
  gen(r, l) {
    if (l === 1 || l === 2) {
      let p, q; do { p = nz(r, -7, 7); q = nz(r, -7, 7); } while (p === q);
      const lo = Math.min(p, q), hi = Math.max(p, q), less = r.chance(0.5);
      const ineq = `${polyStr([1, -(p + q), p * q])} ${less ? '<' : '>'} 0`;
      const right = less ? `${sgn(lo)} < x < ${sgn(hi)}` : `x < ${sgn(lo)} 或 x > ${sgn(hi)}`, rightEn = less ? right : `x < ${sgn(lo)} or x > ${sgn(hi)}`;
      const wrongs = less ? [`x < ${sgn(lo)} 或 x > ${sgn(hi)}`, `${sgn(-hi)} < x < ${sgn(-lo)}`, `x > ${sgn(lo)}`] : [`${sgn(lo)} < x < ${sgn(hi)}`, `x < ${sgn(-hi)} 或 x > ${sgn(-lo)}`, `x > ${sgn(hi)}`];
      const toEn = (z) => z.replace(' 或 ', ' or ');
      const tags = ['inequality-region-swap', 'factor-root-sign', 'inequality-one-side'];
      return {
        kind: 'choice', text: bi(`解 ${ineq}。`, `Solve ${ineq}.`), ineq2: { lo, hi, less },
        choices: makeChoices(r, { label: bi(right, rightEn) }, wrongs.map((w, i) => ({ label: bi(w, toEn(w)), tag: tags[i] }))),
        hint: bi('先解對應的方程得兩個臨界值，然後想想拋物線在哪一段在 x 軸之下（或之上）。', 'Solve the matching equation for the two boundary values. Then think about where the parabola is below (or above) the x-axis.'), explain: bi(`臨界值是 ${sgn(lo)} 和 ${sgn(hi)}。答案是 ${right}。`, `The boundary values are ${sgn(lo)} and ${sgn(hi)}. The answer is ${rightEn}.`),
      };
    }
    const x0 = r.int(1, 4) * 2, y0 = r.int(1, 4), s = x0 + y0, t = x0 + 2 * y0;
    const a = r.int(1, 5), b = r.int(1, 5), best = Math.max(0, ...[[0, 0], [s, 0], [x0, y0], [0, t / 2]].map(([x, y]) => a * x + b * y));
    return {
      kind: 'number', text: bi(`x ≥ 0，y ≥ 0，x + y ≤ ${s}，x + 2y ≤ ${t}。求 P = ${coef(a, 'x')} + ${coef(b, 'y')} 的最大值。`, `Given x ≥ 0, y ≥ 0, x + y ≤ ${s} and x + 2y ≤ ${t}, find the maximum value of P = ${coef(a, 'x')} + ${coef(b, 'y')}.`), answer: best,
      tags: { [a * s + b * y0]: 'lp-ignored-constraint', [a * x0 + b * y0 + 1]: 'lp-vertex-slip' }, lp: { s, t, a, b },
      hint: bi('畫出可行區域，求出各頂點的坐標，再把每個頂點代入 P。', 'Draw the feasible region, find the coordinates of each corner, and put each one into P.'), explain: bi(`頂點是 (0, 0)、(${s}, 0)、(${x0}, ${y0}) 和 (0, ${t / 2})，最大值是 ${best}。`, `The corners are (0, 0), (${s}, 0), (${x0}, ${y0}) and (0, ${t / 2}). The maximum is ${best}.`),
    };
  },
};

// Basic properties of circles
const s5Circle = {
  id: 's5-circle', grade: 11, strand: 'shape',
  name: bi('圓的基本性質', 'Basic properties of circles'),
  gen(r, l) {
    if (l === 1) {
      const c = r.int(20, 80), askO = r.chance(0.5);
      return {
        kind: 'number', text: bi('O 是圓心。求 x。', 'O is the centre. Find x.'), visual: { type: 'circ', kind: 'centre', labels: askO ? { o: 'x°', c: `${c}°` } : { o: `${2 * c}°`, c: 'x°' } }, answer: askO ? 2 * c : c, unit: deg,
        tags: { [askO ? c : 2 * c]: 'centre-angle-mixup', [180 - (askO ? 2 * c : c)]: 'centre-angle-mixup' },
        hint: bi('圓心角是同弧上圓周角的兩倍。', 'The angle at the centre is twice the angle at the circumference on the same arc.'), explain: bi(`${askO ? `2 × ${c}° = ${2 * c}°` : `${2 * c}° ÷ 2 = ${c}°`}`, `${askO ? `2 × ${c}° = ${2 * c}°` : `${2 * c}° ÷ 2 = ${c}°`}`),
      };
    }
    if (l === 2) {
      if (r.chance(0.5)) {
        const b = r.int(25, 65);
        return {
          kind: 'number', text: bi('AB 是直徑。求 x。', 'AB is a diameter. Find x.'), visual: { type: 'circ', kind: 'semi', labels: { a: 'x°', b: `${b}°`, c: '' } }, answer: 90 - b, unit: deg, tags: { [180 - b]: 'semicircle-angle', [b]: 'semicircle-angle' },
          hint: bi('半圓上的圓周角是 90°。', 'The angle in a semicircle is 90°.'), explain: bi(`x = 180° − 90° − ${b}° = ${90 - b}°`, `x = 180° − 90° − ${b}° = ${90 - b}°`),
        };
      }
      const a = r.int(60, 120), askA = r.chance(0.5), cc = 180 - a;
      return {
        kind: 'number', text: bi('ABCD 是圓內接四邊形。求 x。', 'ABCD is a cyclic quadrilateral. Find x.'), visual: { type: 'circ', kind: 'cyclic', labels: { a: `${a}°`, b: '', c: 'x°', d: '' } }, answer: cc, unit: deg, tags: { [a]: 'cyclic-opposite-equal', [360 - a]: 'cyclic-opposite-equal' },
        hint: bi('圓內接四邊形的對角互補。', 'Opposite angles of a cyclic quadrilateral add up to 180°.'), explain: bi(`180° − ${a}° = ${cc}°`, `180° − ${a}° = ${cc}°`),
      };
    }
    const p = r.int(20, 60);
    return {
      kind: 'number', text: bi('PT 是圓的切線，O 是圓心。求 ∠TOP。', 'PT is a tangent to the circle and O is the centre. Find ∠TOP.'), visual: { type: 'circ', kind: 'tangent', labels: { o: 'x°', p: `${p}°` } }, answer: 90 - p, unit: deg, tags: { [180 - p]: 'tangent-radius-angle', [p]: 'tangent-radius-angle' },
      hint: bi('切線垂直於過切點的半徑，所以 ∠OTP = 90°。', 'A tangent is perpendicular to the radius at the point of contact, so ∠OTP = 90°.'), explain: bi(`180° − 90° − ${p}° = ${90 - p}°`, `180° − 90° − ${p}° = ${90 - p}°`),
    };
  },
};

// Equations of circles
const s5CircleEq = {
  id: 's5-circle-eq', grade: 11, strand: 'shape',
  name: bi('圓的方程', 'Equations of circles'),
  gen(r, l) {
    const a = r.int(-5, 5), b = r.int(-5, 5), rad = r.int(2, 9);
        const std = `${a === 0 ? 'x^{2}' : `(x ${a < 0 ? '+' : M} ${Math.abs(a)})^{2}`} + ${b === 0 ? 'y^{2}' : `(y ${b < 0 ? '+' : M} ${Math.abs(b)})^{2}`} = ${rad * rad}`;
    if (l === 1) {
      return {
        kind: 'number', text: bi(`圓 ${std} 的半徑是多少？`, `What is the radius of the circle ${std}?`), answer: rad, tags: { [rad * rad]: 'circle-radius-squared', [rnd(rad / 2, 3)]: 'circle-radius-squared' },
        hint: bi('標準式 (x − a)² + (y − b)² = r²。', 'The standard form is (x − a)² + (y − b)² = r².'), explain: bi(`r² = ${rad * rad}，r = ${rad}。`, `r² = ${rad * rad}, so r = ${rad}.`),
      };
    }
    if (l === 2) {
      const D = -2 * a, E = -2 * b, F = a * a + b * b - rad * rad;
      const gen = `x^{2} + y^{2}${D ? addn(D) + 'x' : ''}${E ? addn(E) + 'y' : ''}${F ? addn(F) : ''} = 0`;
      const cen = `(${sgn(a)}, ${sgn(b)})`;
      return {
        kind: 'choice', text: bi(`求圓 ${gen} 的圓心。`, `Find the centre of the circle ${gen}.`), circ: { a, b, rad, D, E, F },
        choices: makeChoices(r, { label: cen }, opts([[`(${sgn(-a)}, ${sgn(-b)})`, 'circle-centre-sign'], [`(${sgn(D)}, ${sgn(E)})`, 'circle-centre-not-halved'], [`(${sgn(b)}, ${sgn(a)})`, 'swap-coordinates'], [`(${sgn(a + 1)}, ${sgn(b)})`], [`(${sgn(a)}, ${sgn(b + 1)})`], [`(${sgn(a + 2)}, ${sgn(b - 1)})`]])),
        hint: bi('圓心是 (−D/2, −E/2)。', 'The centre is (−D/2, −E/2).'), explain: bi(`圓心是 ${cen}。`, `The centre is ${cen}.`),
      };
    }
    const [dx, dy, d] = r.pick([[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 6, 10], [4, 3, 5]]);
    const x1 = a + dx * (r.chance(0.5) ? 1 : -1), y1 = b + dy * (r.chance(0.5) ? 1 : -1);
    return {
      kind: 'number', text: bi(`圓心是 (${sgn(a)}, ${sgn(b)})，圓通過點 (${sgn(x1)}, ${sgn(y1)})。圓的半徑是多少？`, `A circle has centre (${sgn(a)}, ${sgn(b)}) and passes through (${sgn(x1)}, ${sgn(y1)}). What is its radius?`), answer: d, tags: { [dx + dy]: 'distance-add', [d * d]: 'circle-radius-squared' }, dist: { a: [a, b], b: [x1, y1] },
      hint: bi('半徑是圓心與圓上一點的距離。', 'The radius is the distance from the centre to a point on the circle.'), explain: bi(`√(${dx}² + ${dy}²) = ${d}`, `√(${dx}² + ${dy}²) = ${d}`),
    };
  },
};

// More about trigonometry
const s5Trig = {
  id: 's5-trig', grade: 11, strand: 'shape',
  name: bi('正弦定理、餘弦定理與三角形面積', 'Sine rule, cosine rule and area of a triangle'),
  gen(r, l) {
    if (l === 1) {
      const a = r.int(2, 12) * 2, b = r.int(2, 12) * 2, C = r.pick([30, 150]), area = (a * b) / 4;
      return {
        kind: 'number', text: bi(`△ABC 中，AB = ${a} 厘米，AC = ${b} 厘米，∠A = ${C}°。面積是多少平方厘米？`, `In △ABC, AB = ${a} cm, AC = ${b} cm and ∠A = ${C}°. What is its area in cm²?`), answer: area, tags: { [a * b / 2]: 'forgot-sin', [rnd((a * b * 3 ** 0.5) / 4, 3)]: 'sin-value-wrong' },
        hint: bi('面積 = ½ab sin C，sin 30° = sin 150° = ½。', 'Area = ½ab sin C, and sin 30° = sin 150° = ½.'), explain: bi(`½ × ${a} × ${b} × ½ = ${area}`, `½ × ${a} × ${b} × ½ = ${area}`),
      };
    }
    const T60 = [[3, 8, 7], [5, 8, 7], [8, 15, 13], [7, 15, 13], [6, 16, 14], [10, 16, 14]];
    const T120 = [[3, 5, 7], [7, 8, 13], [5, 16, 19], [6, 10, 14], [9, 15, 21], [12, 20, 28]];
    if (l === 2) {
      const [a, b, c] = r.pick(T60), C = 60;
      if (r.chance(0.5)) return {
        kind: 'number', text: bi(`△ABC 中，AB = ${a} 厘米，AC = ${b} 厘米，∠A = 60°。求 BC。`, `In △ABC, AB = ${a} cm, AC = ${b} cm and ∠A = 60°. Find BC.`), answer: c, unit: bi('厘米', 'cm'), tags: { [a + b]: 'cosine-rule-add', [rnd(Math.sqrt(a * a + b * b), 3)]: 'cosine-rule-forgot' },
        hint: bi('餘弦定理：a² = b² + c² − 2bc cos A，cos 60° = ½。', 'Cosine rule. a² = b² + c² − 2bc cos A, and cos 60° = ½.'), explain: bi(`BC² = ${a}² + ${b}² − ${a} × ${b} = ${c * c}，BC = ${c}。`, `BC² = ${a}² + ${b}² − ${a} × ${b} = ${c * c}, so BC = ${c}.`), cosr: { a, b, C, c },
      };
      const [x, y, z] = r.pick(T120);
      return {
        kind: 'number', text: bi(`△ABC 中，AB = ${x} 厘米，AC = ${y} 厘米，∠A = 120°。求 BC。`, `In △ABC, AB = ${x} cm, AC = ${y} cm and ∠A = 120°. Find BC.`), answer: z, unit: bi('厘米', 'cm'), tags: { [rnd(Math.sqrt(x * x + y * y - x * y), 3)]: 'cosine-rule-sign', [x + y]: 'cosine-rule-add' },
        hint: bi('cos 120° = −½，所以 BC² = b² + c² + bc。', 'cos 120° = −½, so BC² = b² + c² + bc.'), explain: bi(`BC² = ${x}² + ${y}² + ${x} × ${y} = ${z * z}，BC = ${z}。`, `BC² = ${x}² + ${y}² + ${x} × ${y} = ${z * z}, so BC = ${z}.`), cosr: { a: x, b: y, C: 120, c: z },
      };
    }
    if (r.chance(0.5)) {
      const [x, y, z, A] = r.pick([[3, 5, 7, 120], [7, 8, 13, 120], [5, 16, 19, 120], [9, 15, 21, 120], [3, 8, 7, 60], [5, 8, 7, 60], [7, 15, 13, 60], [8, 15, 13, 60]]);
      return {
        kind: 'number', text: bi(`△ABC 的三邊是 AB = ${x} 厘米，AC = ${y} 厘米，BC = ${z} 厘米。求 ∠A。`, `In △ABC, AB = ${x} cm, AC = ${y} cm and BC = ${z} cm. Find ∠A.`), answer: A, unit: deg, tags: { [180 - A]: 'cosine-rule-sign', [90]: 'cosine-rule-forgot' }, cosr: { a: x, b: y, C: A, c: z },
        hint: bi('cos A = (b² + c² − a²) ÷ 2bc。', 'cos A = (b² + c² − a²) ÷ 2bc.'), explain: bi(`cos A = (${x}² + ${y}² − ${z}²) ÷ (2 × ${x} × ${y}) = ${sgn(rnd((x * x + y * y - z * z) / (2 * x * y), 3))}，所以 ∠A = ${A}°。`, `cos A = (${x}² + ${y}² − ${z}²) ÷ (2 × ${x} × ${y}) = ${sgn(rnd((x * x + y * y - z * z) / (2 * x * y), 3))}, so ∠A = ${A}°.`),
      };
    }
    const [x, y, z, d] = r.pick([[1, 2, 2, 3], [2, 3, 6, 7], [4, 4, 7, 9], [2, 10, 11, 15], [1, 4, 8, 9], [6, 6, 7, 11]]);
    return {
      kind: 'number', text: bi(`長方體的長、闊、高分別是 ${x} 厘米、${y} 厘米和 ${z} 厘米。它的體對角線有多長？`, `A cuboid measures ${x} cm by ${y} cm by ${z} cm. How long is its space diagonal in cm?`), answer: d, unit: bi('厘米', 'cm'), tags: { [x + y + z]: 'diagonal-add', [rnd(Math.sqrt(x * x + y * y), 3)]: 'diagonal-face' }, diag3: { x, y, z, d },
      hint: bi('體對角線² = 長² + 闊² + 高²。', 'The space diagonal squared is length² + width² + height².'), explain: bi(`√(${x}² + ${y}² + ${z}²) = √${d * d} = ${d}`, `√(${x}² + ${y}² + ${z}²) = √${d * d} = ${d}`),
    };
  },
};

// Permutations and combinations
const fact = (n) => (n <= 1 ? 1 : n * fact(n - 1));
const nPr = (n, k) => fact(n) / fact(n - k);
const nCr = (n, k) => fact(n) / (fact(k) * fact(n - k));
const s5Perm = {
  id: 's5-permcomb', grade: 11, strand: 'data',
  name: bi('排列與組合', 'Permutations and combinations'),
  gen(r, l) {
    if (l === 1) {
      const n = r.int(4, 7), k = r.int(2, 3), arr = r.chance(0.5);
      return arr ? {
        kind: 'number', text: bi(`${n} 個人排成一行，有多少種不同的排法？`, `In how many ways can ${n} people stand in a row?`), answer: fact(n), tags: { [n * n]: 'perm-power', [n * 2]: 'perm-multiply-n' },
        hint: bi('n 個不同的人有 n! 種排法。', 'n different people can be arranged in n! ways.'), explain: bi(`${n}! = ${fact(n)}`, `${n}! = ${fact(n)}`),
      } : {
        kind: 'number', text: bi(`從 ${n} 個人中選出 ${k} 個人排成一行，有多少種排法？`, `In how many ways can ${k} people chosen from ${n} stand in a row?`), answer: nPr(n, k), tags: { [nCr(n, k)]: 'perm-comb-mixup', [fact(n)]: 'perm-all' },
        hint: bi(`${k} 個位置，依次有 ${Array.from({ length: k }, (_, i) => n - i).join('、')} 個選擇。`, `There are ${Array.from({ length: k }, (_, i) => n - i).join(', ')} choices for the ${k} places in turn.`), explain: bi(`${Array.from({ length: k }, (_, i) => n - i).join(' × ')} = ${nPr(n, k)}`, `${Array.from({ length: k }, (_, i) => n - i).join(' × ')} = ${nPr(n, k)}`),
      };
    }
    if (l === 2) {
      const n = r.int(6, 12), k = r.int(2, 4);
      const comb = r.chance(0.6);
      return {
        kind: 'number', text: comb ? bi(`從 ${n} 名學生中選出 ${k} 名組成委員會（不分職位），有多少種選法？`, `In how many ways can a committee of ${k} be chosen from ${n} students?`) : bi(`從 ${n} 名學生中選出 ${k} 名，依次擔任班長、副班長${k > 2 ? '和其他職位' : ''}，有多少種選法？`.replace('和其他職位', k === 3 ? '和風紀' : '、風紀和康樂'), `In how many ways can ${k} of ${n} students be chosen for ${k} different posts?`),
        answer: comb ? nCr(n, k) : nPr(n, k), tags: { [comb ? nPr(n, k) : nCr(n, k)]: 'perm-comb-mixup' },
        hint: comb ? bi('選出就算，與次序無關，用組合 C(n, k)。', 'Order does not matter, so use the combination C(n, k).') : bi('職位不同，次序重要，用排列 P(n, k)。', 'The posts are different, so order matters. Use the permutation P(n, k).'), explain: bi(`答案是 ${comb ? nCr(n, k) : nPr(n, k)}。`, `The answer is ${comb ? nCr(n, k) : nPr(n, k)}.`),
      };
    }
    const t = r.int(0, 1);
    if (t === 0) {
      const n = r.int(5, 7);
      return {
        kind: 'number', text: bi(`${n} 個人排成一行，其中甲和乙必須相鄰。有多少種排法？`, `${n} people stand in a row. Two of them, A and B, must stand next to each other. How many arrangements are there?`), answer: 2 * fact(n - 1), tags: { [fact(n - 1)]: 'forgot-internal-order', [fact(n)]: 'ignored-restriction' },
        hint: bi('把甲乙看成一個整體，之後別忘了他們之間可以交換位置。', 'Treat A and B as one block. Then remember they can swap places inside the block.'), explain: bi(`2 × ${n - 1}! = ${2 * fact(n - 1)}`, `2 × ${n - 1}! = ${2 * fact(n - 1)}`),
      };
    }
    const a = r.int(4, 7), b = r.int(4, 6), x = r.int(2, 3), y = r.int(2, 3);
    return {
      kind: 'number', text: bi(`委員會由 ${x} 名男生和 ${y} 名女生組成。從 ${a} 名男生和 ${b} 名女生中選出，有多少種選法？`, `A committee has ${x} boys and ${y} girls. In how many ways can it be chosen from ${a} boys and ${b} girls?`), answer: nCr(a, x) * nCr(b, y), tags: { [nCr(a, x) + nCr(b, y)]: 'add-instead-of-multiply', [nCr(a + b, x + y)]: 'ignored-restriction' },
      hint: bi('男生和女生分開選，然後把選法數目相乘。', 'Choose the boys and the girls separately, then multiply the numbers of ways.'), explain: bi(`C(${a}, ${x}) × C(${b}, ${y}) = ${nCr(a, x)} × ${nCr(b, y)} = ${nCr(a, x) * nCr(b, y)}`, `C(${a}, ${x}) × C(${b}, ${y}) = ${nCr(a, x)} × ${nCr(b, y)} = ${nCr(a, x) * nCr(b, y)}`),
    };
  },
};

// ================================================================ S6 (class 12)

const s6Prob = {
  id: 's6-prob', grade: 12, strand: 'data',
  name: bi('概率的加法定律與條件概率', 'Addition law and conditional probability'),
  gen(r, l) {
    if (l === 1) {
      const pa = r.pick([0.3, 0.4, 0.5, 0.6]), pb = r.pick([0.2, 0.3, 0.4, 0.5]), pab = r.pick([0.1, 0.15, 0.2].filter((x) => x <= Math.min(pa, pb) - 0.05));
      const u = rnd(pa + pb - pab, 3);
      return {
        kind: 'number', text: bi(`P(A) = ${pa}，P(B) = ${pb}，P(A ∩ B) = ${pab}。求 P(A ∪ B)。`, `P(A) = ${pa}, P(B) = ${pb} and P(A ∩ B) = ${pab}. Find P(A ∪ B).`), answer: u, tags: { [rnd(pa + pb, 3)]: 'addition-law-overlap', [rnd(pa + pb + pab, 3)]: 'addition-law-sign' },
        hint: bi('P(A ∪ B) = P(A) + P(B) − P(A ∩ B)。', 'P(A ∪ B) = P(A) + P(B) − P(A ∩ B).'), explain: bi(`${pa} + ${pb} − ${pab} = ${fmtNum(u)}`, `${pa} + ${pb} − ${pab} = ${fmtNum(u)}`),
      };
    }
    if (l === 2) {
      const N = r.pick([20, 40, 50, 60]), nb = r.int(8, N / 2), nab = r.int(2, nb - 2);
      return {
        kind: 'choice', text: bi(`${N} 名學生中，有 ${nb} 人參加游泳隊（B），其中 ${nab} 人也參加田徑隊（A）。已知一名學生參加游泳隊，他也參加田徑隊的概率是多少？`, `Of ${N} students, ${nb} are in the swimming team (B) and ${nab} of those are also in the athletics team (A). Given that a student is in the swimming team, what is the probability that he or she is also in the athletics team?`), frac: [nab, nb],
        choices: makeChoices(r, { label: fr(nab, nb) }, opts([[fr(nab, N), 'conditional-wrong-base'], [fr(nb, N), 'conditional-wrong-base'], [fr(nb - nab, nb), 'conditional-complement'], [fr(nab, nb + 1)]])),
        hint: bi('P(A | B) = P(A ∩ B) ÷ P(B)，樣本空間縮小至 B。', 'P(A | B) = P(A ∩ B) ÷ P(B). The sample space shrinks to B.'), explain: bi(`${nab} ÷ ${nb}`, `${nab} ÷ ${nb}`),
      };
    }
    const pa = r.pick([0.2, 0.4, 0.5]), pb = r.pick([0.25, 0.5, 0.6]), u = rnd(pa + pb - pa * pb, 4);
    return {
      kind: 'number', text: bi(`A 和 B 是獨立事件。P(A) = ${pa}，P(A ∪ B) = ${fmtNum(u)}。求 P(B)。`, `A and B are independent events. P(A) = ${pa} and P(A ∪ B) = ${fmtNum(u)}. Find P(B).`), answer: pb, tags: { [rnd(u - pa, 4)]: 'independent-ignored', [rnd(u / pa, 3)]: 'independent-ignored' },
      hint: bi('獨立事件 P(A ∩ B) = P(A)P(B)，代入加法定律。', 'For independent events P(A ∩ B) = P(A)P(B). Put that into the addition law.'), explain: bi(`${fmtNum(u)} = ${pa} + p − ${pa}p，p = ${pb}。`, `${fmtNum(u)} = ${pa} + p − ${pa}p, so p = ${pb}.`),
    };
  },
};

const s6Disp = {
  id: 's6-dispersion', grade: 12, strand: 'data',
  name: bi('標準差、標準分與四分位數間距', 'Standard deviation, standard scores and interquartile range'),
  gen(r, l) {
    if (l === 1) {
      const [devs, sd] = r.pick([[[-1, -1, 1, 1], 1], [[-2, -2, 2, 2], 2], [[-3, 3], 3], [[-3, -1, -1, -1, 0, 0, 2, 4], 2], [[-6, -2, -2, -2, 0, 0, 4, 8], 4]]);
      const m = r.int(8, 40), data = r.shuffle(devs.map((d) => m + d));
      return {
        kind: 'number', text: bi(`學生記下幾次在紅磡等巴士的時間（分鐘）：${data.join('，')}。求母體標準差。`, `Find the population standard deviation of the following bus waiting times, recorded in Hung Hom in minutes: ${data.join(', ')}.`), answer: sd, tags: { [sd * sd]: 'variance-not-rooted', [m]: 'sd-mean-mixup' }, sd: { data },
        hint: bi('先求平均數，再求各數據與平均數之差的平方的平均數，最後開方。', 'Find the mean, then the mean of the squared differences from it, and take the square root.'), explain: bi(`平均數 ${m}，方差 ${sd * sd}，標準差 ${sd}。`, `The mean is ${m}, the variance is ${sd * sd} and the SD is ${sd}.`),
      };
    }
    if (l === 2) {
      const sd = r.int(2, 8), mean = r.int(20, 60), k = r.int(2, 4), c = r.int(1, 9), askSd = r.chance(0.5);
      return {
        kind: 'number', text: bi(`一組數據的平均數是 ${mean}，標準差是 ${sd}。把每個數據乘以 ${k}，再加 ${c}。新數據的${askSd ? '標準差' : '平均數'}是多少？`, `A data set has mean ${mean} and standard deviation ${sd}. Every value is multiplied by ${k} and then ${c} is added. What is the new ${askSd ? 'standard deviation' : 'mean'}?`), answer: askSd ? k * sd : k * mean + c,
        tags: askSd ? { [k * sd + c]: 'sd-shift', [sd]: 'sd-unchanged', [k * k * sd]: 'sd-squared-scale' } : { [k * mean]: 'mean-shift-ignored', [mean + c]: 'mean-scale-ignored' },
        hint: askSd ? bi('加一個常數不改變標準差，乘以 k 則標準差乘以 |k|。', 'Adding a constant does not change the SD. Multiplying by k multiplies the SD by |k|.') : bi('平均數也跟着乘和加。', 'The mean is multiplied and shifted in the same way.'), explain: bi(`答案是 ${askSd ? k * sd : k * mean + c}。`, `The answer is ${askSd ? k * sd : k * mean + c}.`),
      };
    }
    if (r.chance(0.5)) {
      const mu = r.int(40, 80), sd = r.int(4, 10), z = r.pick([-2, -1, 1, 2, 3]), x = mu + z * sd;
      return {
        kind: 'number', text: bi(`某科考試的平均分是 ${mu}，標準差是 ${sd}。小明得 ${x} 分，他的標準分是多少？`, `The mean mark in a test is ${mu} and the SD is ${sd}. Ming scores ${x}. What is his standard score?`), answer: z, tags: { [-z]: 'z-score-sign', [x - mu]: 'z-score-no-divide' },
        hint: bi('標準分 z = (x − 平均數) ÷ 標準差。', 'Standard score z = (x − mean) ÷ SD.'), explain: bi(`(${x} − ${mu}) ÷ ${sd} = ${sgn(z)}`, `(${x} − ${mu}) ÷ ${sd} = ${sgn(z)}`),
      };
    }
    const xs = Array.from({ length: 10 }, () => r.int(2, 40)).sort((a, b) => a - b);
    const q1 = xs[2], q3 = xs[7], shown = r.shuffle(xs);
    return {
      kind: 'number', text: bi(`求這組數據的四分位數間距：${shown.join('，')}。`, `Find the interquartile range of this data set: ${shown.join(', ')}.`),
      answer: q3 - q1, quart: { xs }, tags: { [xs[9] - xs[0]]: 'iqr-range-mixup', [q3]: 'iqr-q3-only' },
      hint: bi('先求上四分位數和下四分位數，再相減。', 'Find the upper and lower quartiles, then subtract.'),
      explain: bi(`Q₃ − Q₁ = ${q3} − ${q1} = ${q3 - q1}。`, `Q₃ − Q₁ = ${q3} − ${q1} = ${q3 - q1}.`),
    };
  },
};

const s6Loci = {
  id: 's6-loci', grade: 12, strand: 'shape',
  name: bi('軌跡', 'Loci'),
  gen(r, l) {
    if (l === 1) {
      const t = r.int(0, 2), d = r.int(2, 9);
      const opts3 = [[bi('以該點為圓心、半徑 ' + d + ' 的圓', `A circle with that point as centre and radius ${d}`), 0], [bi('一條通過該點的直線', 'A straight line through that point'), 1], [bi('兩條平行於該直線的直線', 'Two lines parallel to the line'), 2], [bi('該線段的垂直平分線', 'The perpendicular bisector of the segment'), 3]];
      const q = [
        [bi(`平面上與定點 P 的距離是 ${d} 的點的軌跡是甚麼？`, `What is the locus of points in a plane that are ${d} units from a fixed point P?`), 0],
        [bi(`平面上與一條直線距離是 ${d} 的點的軌跡是甚麼？`, `What is the locus of points in a plane that are ${d} units from a given straight line?`), 2],
        [bi('平面上與兩個定點 A、B 距離相等的點的軌跡是甚麼？', 'What is the locus of points in a plane equidistant from two fixed points A and B?'), 3],
      ][t];
      const ans = opts3[q[1]];
      return {
        kind: 'choice', text: q[0], choices: makeChoices(r, { label: ans[0] }, opts3.filter((o) => o[1] !== q[1]).map((o) => ({ label: o[0], tag: 'locus-mixup' }))),
        hint: bi('想像點移動時，一直保持題目的條件。', 'Picture a point moving while it keeps the condition in the question.'), explain: bi(ans[0].zh, ans[0].en),
      };
    }
    if (l === 2) {
      const ax = r.int(-4, 0), ay = r.int(-3, 3), bx = ax + 2 * r.int(1, 3), by = ay + 2 * r.int(-2, 2);
      if (ax === bx && ay === by) return s6Loci.gen(r, l);
      // locus of P with PA = PB: 2(bx-ax)x + 2(by-ay)y = bx^2 + by^2 - ax^2 - ay^2
      const A = 2 * (bx - ax), B = 2 * (by - ay), C = bx * bx + by * by - ax * ax - ay * ay, g = gcd(gcd(Math.abs(A), Math.abs(B)), Math.abs(C)) || 1;
      const lab = (a, b, c) => {
        if (b === 0) return a < 0 ? `${coef(-a, 'x')} = ${sgn(-c)}` : `${coef(a, 'x')} = ${sgn(c)}`;
        if (a === 0) return b < 0 ? `${coef(-b, 'y')} = ${sgn(-c)}` : `${coef(b, 'y')} = ${sgn(c)}`;
        return `${coef(a, 'x')} ${b < 0 ? M : '+'} ${Math.abs(b) === 1 ? '' : Math.abs(b)}y = ${sgn(c)}`;
      };
      return {
        kind: 'choice', text: bi(`點 P 與 A(${sgn(ax)}, ${sgn(ay)}) 和 B(${sgn(bx)}, ${sgn(by)}) 的距離相等。求 P 的軌跡方程。`, `P is equidistant from A(${sgn(ax)}, ${sgn(ay)}) and B(${sgn(bx)}, ${sgn(by)}). Find the equation of the locus of P.`), locus: { ax, ay, bx, by },
        choices: makeChoices(r, { label: lab(A / g, B / g, C / g) }, opts([[lab(A / g, B / g, -C / g), 'locus-sign'], [lab(-A / g, B / g, C / g), 'locus-sign'], [lab(B / g, A / g, C / g), 'swap-coordinates'], [lab(A / g + 1, B / g, C / g)]])),
        hint: bi('令 PA² = PB²，展開後 x² 和 y² 會互相抵消。', 'Set PA² = PB². After expanding, the x² and y² terms cancel.'), explain: bi(`軌跡是 ${lab(A / g, B / g, C / g)}。`, `The locus is ${lab(A / g, B / g, C / g)}.`),
      };
    }
    const a = r.int(1, 5), rad = r.int(2, 8), c = 2 * rad * rad + 2 * a * a;
    return {
      kind: 'number', text: bi(`A(${M}${a}, 0) 和 B(${a}, 0) 是兩個定點。動點 P 滿足 PA² + PB² = ${c}。P 的軌跡是一個圓，圓心在原點。求半徑。`, `A(${M}${a}, 0) and B(${a}, 0) are fixed points. A point P moves so that PA² + PB² = ${c}. The locus of P is a circle centred at the origin. Find its radius.`), answer: rad,
      tags: { [rad * rad]: 'forgot-square-root', [c / 2]: 'forgot-square-root' }, locus2: { a, c },
      hint: bi('設 P(x, y)，寫出 PA² 和 PB²，相加後整理成 x² + y² = r²。', 'Let P be (x, y). Write PA² and PB², add them and rearrange to x² + y² = r².'), explain: bi(`2x² + 2y² + 2 × ${a * a} = ${c}，x² + y² = ${rad * rad}，r = ${rad}。`, `2x² + 2y² + 2 × ${a * a} = ${c}, so x² + y² = ${rad * rad} and r = ${rad}.`),
    };
  },
};

const s6Trigeq = {
  id: 's6-trigeq', grade: 12, strand: 'shape',
  name: bi('三角方程', 'Trigonometric equations'),
  gen(r, l) {
    const SOL = { 'sin θ = {1/2}': [30, 150], 'cos θ = {1/2}': [60, 300], 'tan θ = 1': [45, 225], 'sin θ = −{1/2}': [210, 330], 'cos θ = −{1/2}': [120, 240], 'tan θ = −1': [135, 315], 'sin θ = 1': [90], 'cos θ = 0': [90, 270] };
    if (l === 1) {
      const key = r.pick(Object.keys(SOL).filter((k) => SOL[k].length === 2)), sols = SOL[key], big = r.chance(0.5);
      return {
        kind: 'number', text: bi(`解 ${key}，0° ≤ θ ≤ 360°。求${big ? '較大' : '較小'}的解。`, `Solve ${key} for 0° ≤ θ ≤ 360°. Find the ${big ? 'larger' : 'smaller'} solution.`), answer: big ? sols[1] : sols[0], unit: deg,
        tags: { [big ? sols[0] : sols[1]]: 'trig-other-solution', [big ? 360 - sols[0] : 360 - sols[1]]: 'trig-quadrant-slip', [180 - sols[0]]: 'trig-quadrant-slip' }, trig: { key, sols },
        hint: bi('先找出第一象限的參考角，再根據 sin、cos、tan 的正負決定在哪些象限。', 'Find the reference angle first, then use the signs of sin, cos and tan to decide which quadrants.'), explain: bi(`解是 ${sols[0]}° 和 ${sols[1]}°。`, `The solutions are ${sols[0]}° and ${sols[1]}°.`),
      };
    }
    if (l === 2) {
      const T = [['2sin θ − 1 = 0', 'sin θ = {1/2}'], ['2cos θ + 1 = 0', 'cos θ = −{1/2}'], ['tan θ + 1 = 0', 'tan θ = −1'], ['2sin θ + 1 = 0', 'sin θ = −{1/2}'], ['2cos θ − 1 = 0', 'cos θ = {1/2}']];
      const [eq, key] = r.pick(T), sols = SOL[key], big = r.chance(0.5);
      return {
        kind: 'number', text: bi(`解 ${eq}，0° ≤ θ ≤ 360°。求${big ? '較大' : '較小'}的解。`, `Solve ${eq} for 0° ≤ θ ≤ 360°. Find the ${big ? 'larger' : 'smaller'} solution.`), answer: big ? sols[1] : sols[0], unit: deg,
        tags: { [big ? sols[0] : sols[1]]: 'trig-other-solution', [360 - (big ? sols[1] : sols[0])]: 'trig-quadrant-slip' }, trig: { key, sols },
        hint: bi('先整理成 sin θ = ……（或 cos、tan）。', 'Rearrange into sin θ = … (or cos or tan) first.'), explain: bi(`${key}，解是 ${sols[0]}° 和 ${sols[1]}°。`, `${key}, so the solutions are ${sols[0]}° and ${sols[1]}°.`),
      };
    }
    const fn = r.pick(['sin', 'cos']);
    const F = { '1/2': [[2, -1], 2], '-1/2': [[2, 1], 2], '1': [[1, -1], fn === 'cos' ? 2 : 1], '-1': [[1, 1], 1] };
    const keys = Object.keys(F), k1 = r.pick(keys); let k2; do { k2 = r.pick(keys); } while (k2 === k1);
    const quad = polyMul(F[k1][0], F[k2][0]);
    const text = `${quad[0] === 1 ? '' : quad[0]}${fn}²θ${quad[1] === 0 ? '' : ` ${quad[1] < 0 ? M : '+'} ${Math.abs(quad[1]) === 1 ? '' : Math.abs(quad[1])}${fn} θ`} ${quad[2] < 0 ? M : '+'} ${Math.abs(quad[2])} = 0`;
    const count = F[k1][1] + F[k2][1];
    return {
      kind: 'number', text: bi(`方程 ${text} 在 0° ≤ θ ≤ 360° 內有多少個解？`, `How many solutions does ${text} have for 0° ≤ θ ≤ 360°?`), answer: count, tags: Object.fromEntries([1, 2, 3, 4].filter((x) => x !== count).map((x) => [x, 'trig-count-slip'])), trigq: { fn, quad, count },
      hint: bi(`先分解因式，得到 ${fn} θ 的兩個值，再數每個值在 0° 至 360° 內有多少個解。`, `Factorise to get two values of ${fn} θ, then count the solutions each gives in 0° to 360°.`), explain: bi(`共有 ${count} 個解。`, `There are ${count} solutions.`),
    };
  },
};

const s6Growth = {
  id: 's6-growth', grade: 12, strand: 'number',
  name: bi('增長與衰減', 'Growth and decay'),
  gen(r, l) {
    if (l === 1) {
      let P, pct, n, up, f, val;
      do { // people and dollars come out as whole numbers
        P = r.pick([1000, 2000, 5000, 8000, 10000]); pct = r.pick([5, 10, 20]); n = r.int(2, 3); up = r.chance(0.6);
        f = up ? 1 + pct / 100 : 1 - pct / 100; val = rnd(P * f ** n, 2);
      } while (!Number.isInteger(val));
      return {
        kind: 'number', text: up ? bi(`某城市的人口現時是 ${P}，每年增加 ${pct}%。${n} 年後的人口是多少？`, `A town has ${P} people and grows ${pct}% a year. What is the population after ${n} years?`) : bi(`一部機器現值 $${P}，每年貶值 ${pct}%。${n} 年後的價值是多少元？`, `A machine is worth $${P} and loses ${pct}% of its value each year. What is it worth after ${n} years?`), answer: val,
        tags: { [rnd(P * (1 + ((up ? 1 : -1) * pct * n) / 100), 2)]: 'simple-for-compound' },
        hint: bi(`每年乘 ${fmtNum(rnd(f, 3))}。`, `Multiply by ${fmtNum(rnd(f, 3))} each year.`), explain: bi(`${P} × ${fmtNum(rnd(f, 3))}^${n} = ${fmtNum(val)}`, `${P} × ${fmtNum(rnd(f, 3))}^${n} = ${fmtNum(val)}`), growth: { P, f, n, val },
      };
    }
    if (l === 2) {
      const base = r.pick([2, 3]), t = r.int(2, 5), P = r.int(2, 9) * 10;
      return {
        kind: 'number', text: bi(`細菌的數目每小時變為原來的 ${base} 倍。起初有 ${P} 隻，${t} 小時後有多少隻？`, `A bacteria colony becomes ${base} times as large every hour. It starts with ${P}. How many are there after ${t} hours?`), answer: P * base ** t, tags: { [P * base * t]: 'exponential-as-linear', [(P * base) ** t]: 'exponential-base-slip' },
        hint: bi(`每小時乘 ${base}。`, `Multiply by ${base} each hour.`), explain: bi(`${P} × ${base}^${t} = ${P * base ** t}`, `${P} × ${base}^${t} = ${P * base ** t}`),
      };
    }
    const P = r.pick([1000, 2000, 5000]), pct = r.pick([5, 8, 10]), target = r.pick([1.5, 2]) * P;
    let n = 0, v = P;
    while (v <= target) { v *= 1 + pct / 100; n++; }
    return {
      kind: 'number', text: bi(`$${P} 存入銀行，年利率 ${pct}%，每年計算複利息。最少要存多少年，本利和才會超過 $${target}？`, `$${P} is deposited at ${pct}% a year compound interest. What is the least whole number of years for the amount to exceed $${target}?`), answer: n,
      tags: { [n - 1]: 'growth-rounded-down', [Math.round((target - P) / ((P * pct) / 100))]: 'simple-for-compound' },
      hint: bi(`解 ${P} × ${fmtNum(1 + pct / 100)}^n > ${target}，可以取對數，或者逐年試算。`, `Solve ${P} × ${fmtNum(1 + pct / 100)}^n > ${target}. Use logarithms, or try each year in turn.`), explain: bi(`n = ${n} 時本利和首次超過 $${target}。`, `The amount first exceeds $${target} when n = ${n}.`), growth3: { P, pct, target, n },
    };
  },
};

export const SENIOR_SKILLS = [s4Quad, s4QuadFn, s4ExpLog, s4Polys, s4Line, s4MoreEq, s5Variation, s5Seq, s5Ineq, s5Circle, s5CircleEq, s5Trig, s5Perm, s6Prob, s6Disp, s6Loci, s6Trigeq, s6Growth];
