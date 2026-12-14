// Independent checks for the secondary school generators. Each one reads the question text
// the child sees and works the answer out again a different way.

import { evalText } from './evalmath.js';

const en = (q) => q.text.en;
const correctLabel = (q) => q.choices.find((c) => c.correct).label;
const wrongLabels = (q) => q.choices.filter((c) => !c.correct).map((c) => c.label);
const close = (a, b, tol = 1e-6) => Number.isFinite(a) && Number.isFinite(b) && Math.abs(a - b) <= tol * Math.max(1, Math.abs(a), Math.abs(b));
const POINTS = [{ x: 2, y: 3, a: 5, b: 7, k: 4, m: 6, c: 9, p: 3, q: 8, r: 2, l: 5, w: 3, h: 6, n: 4, t: 3, u: 2, v: 11, P: 40, V: 50, A: 35, C: 31, T: 12, S: 80 },
  { x: 3, y: 5, a: 2, b: 4, k: 7, m: 3, c: 5, p: 6, q: 5, r: 4, l: 8, w: 2, h: 5, n: 6, t: 4, u: 3, v: 14, P: 52, V: 63, A: 48, C: 44, T: 9, S: 60 },
  { x: -2, y: 7, a: 6, b: 3, k: 2, m: 5, c: -4, p: 2, q: 9, r: 5, l: 3, w: 4, h: 7, n: 5, t: 2, u: 5, v: 20, P: 31, V: 77, A: 29, C: 25, T: 16, S: 45 }];

// Values satisfy the unknowns in the text; keep to the letters the expression really uses.
function varsFor(i) { return POINTS[i % POINTS.length]; }

function sameFunction(a, b) {
  return POINTS.every((_, i) => { try { return close(evalText(a, varsFor(i)), evalText(b, varsFor(i))); } catch { return false; } });
}
const rhs = (s) => s.slice(s.indexOf('=') + 1);

export function secondaryCheck(q, fail, where) {
  const id = q.skillId;

  // Expressions that must equal the stated one for every value of the letters.
  if (q.alg) {
    const given = q.alg.given, good = rhs('=' + correctLabel(q)), eq = correctLabel(q).includes('=') ? rhs(correctLabel(q)) : correctLabel(q);
    const want = eq;
    if (!sameFunction(given, want)) fail(`${where}: "${given}" is not equal to the marked answer "${correctLabel(q)}"`);
    // An incomplete factorisation or an unsimplified surd has the right value but is not the finished answer.
    const exempt = new Set(q.choices.filter((c) => c.tag === 'partial-factor' || c.tag === 'surd-not-simplified').map((c) => c.label));
    for (const w of wrongLabels(q)) if (!exempt.has(w) && sameFunction(given, w.includes('=') ? rhs(w) : w)) fail(`${where}: wrong option "${w}" equals "${given}"`);
  }

  // Changing the subject.
  if (q.formula) {
    const [lhs, rest] = q.formula.eq.split('=').map((s) => s.trim()), f = q.formula.find;
    const holds = (label) => POINTS.every((pt, i) => {
      const v = { ...varsFor(i) };
      try {
        const val = evalText(rhs(label), v);
        v[f] = val;
        return close(evalText(lhs, v), evalText(rest, v));
      } catch { return false; }
    });
    if (!holds(correctLabel(q))) fail(`${where}: "${correctLabel(q)}" does not rearrange ${q.formula.eq}`);
    for (const w of wrongLabels(q)) if (holds(w)) fail(`${where}: wrong option "${w}" also works for ${q.formula.eq}`);
  }

  if (id === 's1-directed') {
    const e = en(q).replace(/ = \?$/, '');
    if (evalText(e) !== q.answer) fail(`${where}: "${en(q)}" answer ${q.answer}, expected ${evalText(e)}`);
  }

  if (id === 's1-lineq') {
    const m = /^Solve (.+) = (.+)\.$/.exec(en(q));
    if (!m || !close(evalText(m[1], { x: q.answer }), evalText(m[2], { x: q.answer }))) fail(`${where}: x = ${q.answer} does not solve "${en(q)}"`);
  }

  if (id === 's1-algebra' && /^When a/.test(en(q))) {
    const m = /a = (−?\d+) and b = (−?\d+), find the value of (.+)\.$/.exec(en(q));
    if (!m || evalText(m[3], { a: evalText(m[1]), b: evalText(m[2]) }) !== q.answer) fail(`${where}: substitution answer wrong for "${en(q)}"`);
  }

  if (id === 's1-stat' && /^(Find the mean of|Find the median)/.test(en(q))) {
    const nums = en(q).split(': ')[1].replace(/\.$/, '').split(', ').map(Number);
    const s = nums.slice().sort((a, b) => a - b);
    const med = s.length % 2 ? s[(s.length - 1) / 2] : (s[s.length / 2 - 1] + s[s.length / 2]) / 2;
    const want = /mean/.test(en(q)) ? nums.reduce((a, b) => a + b, 0) / nums.length : med;
    if (!close(want, q.answer)) fail(`${where}: stat answer ${q.answer}, expected ${want}`);
  }

  if (id === 's1-approx' && /^Round [\d.]+ to/.test(en(q))) {
    const m = /^Round ([\d.]+) to (the nearest whole number|\d decimal places?)\.$/.exec(en(q));
    const dp = m[2].startsWith('the') ? 0 : Number(m[2][0]);
    const digits = m[1].replace('.', ''), thousandths = Number(digits.padEnd(m[1].split('.')[0].length + 3, '0'));
    const unit = 10 ** (3 - dp);
    if (!close(Math.floor((thousandths + unit / 2) / unit) / 10 ** dp, q.answer)) fail(`${where}: rounding answer ${q.answer} wrong for ${m[1]}`);
  }

  if (id === 's2-simul') {
    const m = /^Solve (.+) and (.+)\. Find ([xy])\.$/.exec(en(q));
    const sols = [];
    for (let x = -30; x <= 30; x++) for (let y = -30; y <= 30; y++) {
      const ok = [m[1], m[2]].every((e) => { const [l, r] = e.split(' = '); return evalText(l, { x, y }) === evalText(r); });
      if (ok) sols.push({ x, y });
    }
    if (sols.length !== 1 || sols[0][m[3]] !== q.answer) fail(`${where}: simultaneous equations "${en(q)}" give ${JSON.stringify(sols)}, answer ${q.answer}`);
  }

  if (id === 's2-ineq') {
    if (q.kind === 'number') {
      const m = /greatest integer x that satisfies (.+) < (−?\d+)\.$/.exec(en(q));
      let best = null;
      for (let x = -200; x <= 200; x++) if (evalText(m[1], { x }) < evalText(m[2])) best = x;
      if (best !== q.answer) fail(`${where}: greatest integer ${q.answer}, brute force ${best}`);
    } else {
      const m = /^Solve (.+) ([<>]) (−?\d+)\.$/.exec(en(q));
      const truth = (x) => (m[2] === '<' ? evalText(m[1], { x }) < evalText(m[3]) : evalText(m[1], { x }) > evalText(m[3]));
      const parse = (label) => { const k = /^x ([<>]) (−?\d+)$/.exec(label); return (x) => (k[1] === '<' ? x < evalText(k[2]) : x > evalText(k[2])); };
      const pts = []; for (let x = -20; x <= 20; x += 0.5) pts.push(x);
      const good = parse(correctLabel(q));
      if (!pts.every((x) => good(x) === truth(x))) fail(`${where}: "${correctLabel(q)}" does not solve "${en(q)}"`);
      for (const w of wrongLabels(q)) if (pts.every((x) => parse(w)(x) === truth(x))) fail(`${where}: wrong option "${w}" also solves it`);
    }
  }

  if (id === 's2-pyth' && q.pythCheck) {
    const s = q.pythCheck.s.slice().sort((a, b) => a - b), right = s[0] ** 2 + s[1] ** 2 === s[2] ** 2;
    if (right !== q.pythCheck.right) fail(`${where}: right-angle flag wrong for ${s}`);
  }

  if (id === 's2-pyth' && q.visual && q.visual.type === 'rtri') {
    const v = q.visual, n = (x) => (/^[\d.]+$/.test(x) ? Number(x) : null);
    const [b, h, c] = [n(v.base), n(v.height), n(v.hyp)];
    const known = [b, h, c];
    if (c === null) { if (!close(Math.hypot(b, h), q.answer)) fail(`${where}: hypotenuse ${q.answer} wrong`); }
    else { const leg = b === null ? h : b; if (!close(Math.sqrt(c * c - leg * leg), q.answer)) fail(`${where}: leg ${q.answer} wrong for hyp ${c}, leg ${leg}`); }
    void known;
  }

  if (id === 's2-coord' || id === 's5-circle-eq' || q.dist) {
    if (q.dist && !close(Math.hypot(q.dist.a[0] - q.dist.b[0], q.dist.a[1] - q.dist.b[1]), q.answer)) fail(`${where}: distance ${q.answer} wrong`);
    if (q.mid) {
      const lab = /^\((−?\d+), (−?\d+)\)$/.exec(correctLabel(q)), m = q.mid;
      if (!lab || Number(lab[1].replace('−', '-')) !== (m.a[0] + m.b[0]) / 2 || Number(lab[2].replace('−', '-')) !== (m.a[1] + m.b[1]) / 2) fail(`${where}: midpoint label ${correctLabel(q)} wrong`);
      const pts = en(q).match(/\((−?\d+), (−?\d+)\)/g).map((s) => /\((−?\d+), (−?\d+)\)/.exec(s).slice(1).map((z) => Number(z.replace('−', '-'))));
      if (pts[0][0] !== m.a[0] || pts[1][1] !== m.b[1]) fail(`${where}: points in text do not match`);
    }
    if (id === 's2-coord' && q.kind === 'number' && /slope/.test(en(q))) {
      const pts = en(q).match(/\((−?\d+), (−?\d+)\)/g).map((s) => /\((−?\d+), (−?\d+)\)/.exec(s).slice(1).map((z) => Number(z.replace('−', '-'))));
      if (!close((pts[1][1] - pts[0][1]) / (pts[1][0] - pts[0][0]), q.answer)) fail(`${where}: slope ${q.answer} wrong`);
    }
  }

  if (q.frac) {
    const [n, d] = q.frac, g = (a, b) => (b ? g(b, a % b) : a), k = g(n, d);
    const m = /^\{(\d+)\/(\d+)\}$/.exec(correctLabel(q));
    if (!m || Number(m[1]) !== n / k || Number(m[2]) !== d / k) fail(`${where}: probability label ${correctLabel(q)} should be ${n / k}/${d / k}`);
  }

  if (id === 's3-prob' && q.kind === 'choice' && /^A bag has \d+ red, \d+ blue and \d+ green/.test(en(q))) {
    const m = /has (\d+) red, (\d+) blue and (\d+) green balls.*probability that it is (red|blue|green)/.exec(en(q));
    const cnt = { red: m[1], blue: m[2], green: m[3] }[m[4]], tot = +m[1] + +m[2] + +m[3];
    if (q.frac[0] !== +cnt || q.frac[1] !== tot) fail(`${where}: probability fraction does not match the text`);
  }

  if (q.quart) {
    const xs = q.quart.xs, med = (a) => (a.length % 2 ? a[(a.length - 1) / 2] : (a[a.length / 2 - 1] + a[a.length / 2]) / 2);
    const iqr = med(xs.slice(xs.length / 2)) - med(xs.slice(0, xs.length / 2));
    const shown = en(q).split(': ')[1].replace(/\.$/, '').split(', ').map(Number).sort((a, b) => a - b);
    if (shown.join() !== xs.join() || iqr !== q.answer) fail(`${where}: IQR ${q.answer}, expected ${iqr}`);
  }

  if (id === 's3-surd' && q.alg === undefined && q.kind === 'choice') fail(`${where}: surd question without an alg check`);

  // ---- senior ----
  if (q.quad) {
    const [a, b, c] = q.quad.c, d = Math.sqrt(b * b - 4 * a * c), roots = [(-b - d) / (2 * a), (-b + d) / (2 * a)];
    const want = q.quad.ask === 'larger' ? roots[1] : roots[0];
    if (!close(want, q.answer)) fail(`${where}: root ${q.answer}, expected ${want}`);
  }
  if (id === 's4-quadeq' && /discriminant/.test(en(q))) {
    const m = /discriminant of (.+) = 0\.$/.exec(en(q));
    // coefficients via evaluation at three points
    const f = (x) => evalText(m[1], { x }), c = f(0), a = (f(1) + f(-1)) / 2 - c, b = (f(1) - f(-1)) / 2;
    if (b * b - 4 * a * c !== q.answer) fail(`${where}: discriminant ${q.answer}, expected ${b * b - 4 * a * c}`);
  }
  if (q.quadfn) {
    const m = /y = (.+)\?$/.exec(en(q)), f = (x) => evalText(m[1], { x });
    const sign = f(100) > f(0) ? 1 : -1; let best = 0, bv = sign * f(0);
    for (let x = -30; x <= 30; x += 0.01) { const v = sign * f(x); if (v < bv) { bv = v; best = x; } }
    const want = /x coordinate/.test(en(q)) ? best : /y coordinate|minimum|maximum/.test(en(q)) ? f(best) : null;
    if (want === null || !close(want, q.answer, 1e-3)) fail(`${where}: vertex answer ${q.answer}, numeric ${want}`);
  }
  if (q.rem) {
    const m = /when (.+) is divided by \(x ([+−]) (\d+)\)\?$/.exec(en(q)), a = (m[2] === '−' ? 1 : -1) * Number(m[3]);
    if (evalText(m[1], { x: a }) !== q.answer) fail(`${where}: remainder ${q.answer}, expected ${evalText(m[1], { x: a })}`);
  }
  if (q.fact) {
    const m = /^\(x ([+−]) (\d+)\) is a factor of (.+)\. Find k\.$/.exec(en(q)), a = (m[1] === '−' ? 1 : -1) * Number(m[2]);
    if (evalText(m[3], { x: a, k: q.answer }) !== 0) fail(`${where}: k = ${q.answer} does not make the factor work`);
  }
  if (q.rem2) {
    const m = /qx ([+−]) (\d+)\. The remainder is (−?\d+) when .* \(x − 1\) and (−?\d+) when/.exec(en(q));
    const c = (m[1] === '+' ? 1 : -1) * Number(m[2]), f1 = Number(m[3].replace('−', '-')), f2 = Number(m[4].replace('−', '-'));
    // 1 + p + q + c = f1 and 8 + 4p + 2q + c = f2
    const p = (f2 - 8 - c - 2 * (f1 - 1 - c)) / 2;
    if (p !== q.answer) fail(`${where}: p = ${q.answer}, expected ${p}`);
  }
  if (q.linquad) {
    const m = /^Solve y = (.+) and y = (.+)\. Find/.exec(en(q)); let best = null;
    for (let x = -40; x <= 40; x++) if (close(evalText(m[1], { x }), evalText(m[2], { x }))) best = x;
    if (best !== q.answer) fail(`${where}: larger x ${q.answer}, brute force ${best}`);
  }
  if (q.surdeq) {
    const m = /^Solve √\((.+)\) = (.+)\.$/.exec(en(q)), x = q.answer;
    if (!close(Math.sqrt(evalText(m[1], { x })), evalText(m[2], { x }))) fail(`${where}: x = ${x} does not satisfy "${en(q)}"`);
  }
  if (id === 's4-moreeq' && /Solve (.+) = 0\. Find the largest real root/.test(en(q))) {
    const e = /Solve (.+) = 0/.exec(en(q))[1]; let best = null;
    for (let x = -30; x <= 30; x++) if (close(evalText(e, { x }), 0)) best = x;
    if (best !== q.answer) fail(`${where}: largest root ${q.answer}, brute force ${best}`);
  }
  if (id === 's4-explog' && q.kind === 'number') {
    let m = /^Evaluate (\d+)\^\{\{(\d+)\/(\d+)\}\}\.$/.exec(en(q));
    if (m && !close(Number(m[1]) ** (Number(m[2]) / Number(m[3])), q.answer)) fail(`${where}: fractional index ${q.answer}`);
    m = /^Solve (\d+)\^\{x \+ (\d+)\} = (\d+)\.$/.exec(en(q));
    if (m && !close(Number(m[1]) ** (q.answer + Number(m[2])), Number(m[3]))) fail(`${where}: exponential equation answer ${q.answer}`);
  }
  if (id === 's4-line' && q.line) {
    const pts = (en(q).match(/\((−?\d+), (−?\d+)\)/g) || []).map((s) => /\((−?\d+), (−?\d+)\)/.exec(s).slice(1).map((z) => Number(z.replace('−', '-'))));
    const lab = correctLabel(q);
    const f = (x) => evalText(lab.replace(/^y = /, ''), { x });
    for (const [x, y] of pts) if (!close(f(x), y)) fail(`${where}: line ${lab} misses (${x}, ${y})`);
    const k = /x \+ (\d+)y/.exec(en(q));
    if (k && !close((f(1) - f(0)) * (-1 / Number(k[1])), -1)) fail(`${where}: line ${lab} is not perpendicular`);
    for (const w of wrongLabels(q)) { const g = (x) => evalText(w.replace(/^y = /, ''), { x }); if (pts.every(([x, y]) => close(g(x), y)) && !k) fail(`${where}: wrong option ${w} also fits`); }
  }
  if (q.lp) {
    const { s, t, a, b } = q.lp; let best = -1;
    for (let x = 0; x <= t; x++) for (let y = 0; y <= t; y++) if (x + y <= s && x + 2 * y <= t) best = Math.max(best, a * x + b * y);
    const sampleText = en(q);
    if (!sampleText.includes(`x + y ≤ ${s}`) || !sampleText.includes(`x + 2y ≤ ${t}`) || best !== q.answer) fail(`${where}: LP maximum ${q.answer}, brute force ${best}`);
  }
  if (q.ineq2) {
    const m = /^Solve (.+) ([<>]) 0\.$/.exec(en(q)), lab = correctLabel(q).en;
    const truth = (x) => (m[2] === '<' ? evalText(m[1], { x }) < 0 : evalText(m[1], { x }) > 0);
    const a = /^(−?\d+) < x < (−?\d+)$/.exec(lab), b2 = /^x < (−?\d+) or x > (−?\d+)$/.exec(lab);
    const n = (z) => Number(z.replace('−', '-'));
    const inSet = (x) => (a ? x > n(a[1]) && x < n(a[2]) : x < n(b2[1]) || x > n(b2[2]));
    for (let x = -20; x <= 20; x += 0.5) if (truth(x) !== inSet(x)) { fail(`${where}: "${lab}" is wrong for "${en(q)}" at x=${x}`); break; }
  }
  if (q.circ) {
    const m = /centre of the circle (.+) = 0\.$/.exec(en(q)), g = (x, y) => evalText(m[1], { x, y });
    const lab = /^\((−?\d+), (−?\d+)\)$/.exec(correctLabel(q)), cx = Number(lab[1].replace('−', '-')), cy = Number(lab[2].replace('−', '-'));
    const h = 1e-3;
    if (Math.abs(g(cx + h, cy) - g(cx - h, cy)) > 1e-6 || Math.abs(g(cx, cy + h) - g(cx, cy - h)) > 1e-6) fail(`${where}: centre ${correctLabel(q)} is not the centre of ${m[1]}`);
  }
  if (id === 's5-circle-eq' && q.kind === 'number' && /radius of the circle/.test(en(q))) {
    const m = /circle (.+) = (\d+)\?$/.exec(en(q));
    if (q.answer ** 2 !== Number(m[2])) fail(`${where}: radius ${q.answer} for r² = ${m[2]}`);
  }
  if (q.cosr) {
    const { a, b, C, c } = q.cosr, rad = (C * Math.PI) / 180;
    if (!close(c * c, a * a + b * b - 2 * a * b * Math.cos(rad))) fail(`${where}: cosine rule triple ${a},${b},${C},${c} is wrong`);
    if (!(q.answer === c || q.answer === C)) fail(`${where}: cosine rule answer ${q.answer} not ${c} or ${C}`);
    if (!/(BC|∠A)/.test(en(q))) fail(`${where}: odd cosine rule text`);
  }
  if (q.diag3 && (q.diag3.x ** 2 + q.diag3.y ** 2 + q.diag3.z ** 2 !== q.diag3.d ** 2 || q.answer !== q.diag3.d)) fail(`${where}: diagonal wrong`);
  if (id === 's5-trig' && /area/.test(en(q))) {
    const m = /AB = (\d+) cm, AC = (\d+) cm and ∠A = (\d+)°/.exec(en(q));
    if (!close(0.5 * m[1] * m[2] * Math.sin((m[3] * Math.PI) / 180), q.answer)) fail(`${where}: area ${q.answer} wrong`);
  }
  if (q.sd) {
    const d = q.sd.data, mean = d.reduce((a, b) => a + b, 0) / d.length, sd = Math.sqrt(d.reduce((a, b) => a + (b - mean) ** 2, 0) / d.length);
    const shown = en(q).split(': ')[1].replace(/\.$/, '').split(', ').map(Number);
    if (!close(sd, q.answer) || shown.join() !== d.join()) fail(`${where}: SD ${q.answer}, computed ${sd}`);
  }
  if (q.trig) {
    const { key, sols } = q.trig, m = /^(sin|cos|tan) θ = (.+)$/.exec(key), fn = Math[m[1]], val = evalText(m[2]);
    const found = []; for (let d = 0; d <= 360; d++) if (Math.abs(fn((d * Math.PI) / 180) - val) < 1e-9) found.push(d);
    if (found.join() !== sols.join()) fail(`${where}: solutions ${sols}, found ${found}`);
    const want = /larger/.test(en(q)) ? sols[sols.length - 1] : sols[0];
    if (want !== q.answer) fail(`${where}: answer ${q.answer} but expected ${want}`);
  }
  if (q.trigq) {
    const { fn, quad, count } = q.trigq; let n = 0;
    for (let d = 0; d <= 360; d++) { const s = Math[fn]((d * Math.PI) / 180), v = quad[0] * s * s + quad[1] * s + quad[2]; if (Math.abs(v) < 1e-9) n++; }
    if (n !== count || count !== q.answer) fail(`${where}: trig count ${count}, brute force ${n}`);
  }
  if (q.growth) {
    const { P, f, n, val } = q.growth;
    if (!close(Math.round(P * f ** n * 100) / 100, val) || val !== q.answer) fail(`${where}: growth value wrong`);
  }
  if (q.growth3) {
    const { P, pct, target, n } = q.growth3; let m = 0, v = P;
    while (v <= target) { v *= 1 + pct / 100; m++; }
    if (m !== n || n !== q.answer) fail(`${where}: years ${n}, loop ${m}`);
  }
  if (q.locus && q.kind === 'choice') {
    const { ax, ay, bx, by } = q.locus, lab = correctLabel(q);
    const [l, r] = lab.split(' = '), rr = evalText(r);
    for (const [x, y] of [[0, 0], [1, 2], [3, -1]]) {
      const holdsForLine = (px, py) => Math.abs(evalText(l, { x: px, y: py }) - rr) < 1e-9;
      void holdsForLine; void x; void y;
    }
    const mx = (ax + bx) / 2, my = (ay + by) / 2;
    if (Math.abs(evalText(l, { x: mx, y: my }) - rr) > 1e-9) fail(`${where}: locus ${lab} misses the midpoint`);
    // perpendicular to AB: normal vector of the line is along AB
    const a1 = evalText(l, { x: 1, y: 0 }) - evalText(l, { x: 0, y: 0 }), b1 = evalText(l, { x: 0, y: 1 }) - evalText(l, { x: 0, y: 0 });
    if (Math.abs(a1 * (by - ay) - b1 * (bx - ax)) > 1e-9) fail(`${where}: locus ${lab} is not perpendicular to AB`);
  }
  if (q.locus2) {
    const { a, c } = q.locus2;
    if (2 * q.answer ** 2 + 2 * a * a !== c) fail(`${where}: locus radius ${q.answer} does not give ${c}`);
  }
  if (id === 's5-permcomb') {
    // small independent counts
    let m = /^In how many ways can (\d+) people stand in a row\?$/.exec(en(q));
    if (m) { let f = 1; for (let i = 2; i <= Number(m[1]); i++) f *= i; if (f !== q.answer) fail(`${where}: ${m[1]}! wrong`); }
  }
  if (id === 's5-variation' && /^y varies directly as x\./.test(en(q))) {
    const m = /When x = (\d+), y = (\d+)\. Find y when x = (\d+)/.exec(en(q));
    if (q.answer !== (Number(m[2]) / Number(m[1])) * Number(m[3])) fail(`${where}: direct variation answer wrong`);
  }
}
