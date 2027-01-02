// Small helpers for writing secondary school algebra as text.
// Powers are written with ^{n}, which the page turns into a real superscript.

export const M = '−';
export const sgn = (n) => (n < 0 ? M + Math.abs(n) : String(n));
export const par = (n) => (n < 0 ? `(${M}${-n})` : String(n));
// " + 5" or " − 5", and nothing for 0
export const addn = (n) => (n === 0 ? '' : n < 0 ? ` ${M} ${-n}` : ` + ${n}`);
// a coefficient with its letter, 3x, x, −x
export const coef = (c, v) => (c === 1 ? v : c === -1 ? M + v : sgn(c) + v);
export const pw = (v, e) => (e === 0 ? '1' : e === 1 ? v : `${v}^{${e}}`);

// Polynomials are arrays of coefficients, highest power first.
export function polyStr(cs, v = 'x') {
  const deg = cs.length - 1;
  let out = '';
  cs.forEach((c, i) => {
    if (c === 0) return;
    const e = deg - i, a = Math.abs(c);
    const body = e === 0 ? String(a) : (a === 1 ? '' : String(a)) + pw(v, e);
    if (!out) out = (c < 0 ? M : '') + body;
    else out += (c < 0 ? ` ${M} ` : ' + ') + body;
  });
  return out || '0';
}
export const polyMul = (p, q) => {
  const r = Array(p.length + q.length - 1).fill(0);
  p.forEach((a, i) => q.forEach((b, j) => { r[i + j] += a * b; }));
  return r;
};
export const polyAdd = (p, q) => {
  const n = Math.max(p.length, q.length), r = Array(n).fill(0);
  p.forEach((a, i) => { r[n - p.length + i] += a; });
  q.forEach((a, i) => { r[n - q.length + i] += a; });
  return r;
};
export const polyNeg = (p) => p.map((a) => -a);
export const polyEval = (p, x) => p.reduce((acc, c) => acc * x + c, 0);
// A linear factor (ax + b) as text, with brackets.
export const lf = (a, b, v = 'x') => `(${coef(a, v)}${b === 0 ? '' : addn(b)})`;

// ---- helpers shared by the secondary skill files ----------------------------
import { makeChoices, fmtNum, gcd } from '../util.js';

export const rnd = (x, d = 6) => Math.round(x * 10 ** d) / 10 ** d;
export const nz = (r, a, b) => { let v; do { v = r.int(a, b); } while (v === 0); return v; };
export const samePoly = (p, q) => p.length === q.length && p.every((c, i) => c === q[i]);

// Choices that are polynomials. correct is an array of coefficients, wrongs are [coeffs, tag].
// If fewer than two usable wrong options are left, the middle coefficient is nudged to fill up.
export function polyOpts(r, correct, wrongs, v = 'x') {
  const list = wrongs.filter(([p]) => !samePoly(p, correct)).map(([p, tag]) => ({ label: polyStr(p, v), tag }));
  const mid = Math.floor(correct.length / 2);
  for (const d of [1, -1, 2, -2, 3]) {
    const p = correct.slice();
    p[mid] += d;
    if (p[0] !== 0) list.push({ label: polyStr(p, v) });
  }
  return makeChoices(r, { label: polyStr(correct, v) }, list);
}
// A fraction label, reduced, as {n/d} (or a whole number).
export function fr(n, d) {
  const g = gcd(Math.abs(n), Math.abs(d)) || 1;
  n /= g; d /= g;
  if (d < 0) { n = -n; d = -d; }
  const body = d === 1 ? String(Math.abs(n)) : `{${Math.abs(n)}/${d}}`;
  return n < 0 ? M + body : body;
}
export const piStr = (k) => (k === 1 ? 'π' : `${fmtNum(k)}π`);
