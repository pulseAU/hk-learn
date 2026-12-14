// A small independent evaluator for the maths text the generators write, used only by the tests.
// It reads the same notation the page shows, e.g. "3x^{2} − 5x", "{y − 2/3}", "2√3", "πr²".

const SUP = { '²': 2, '³': 3 };

function matchBrace(s, i) {
  let d = 0;
  for (let j = i; j < s.length; j++) {
    if (s[j] === '{') d++;
    else if (s[j] === '}' && --d === 0) return j;
  }
  throw new Error('unbalanced braces in ' + s);
}
function splitLastSlash(s) {
  let d = 0, at = -1;
  for (let i = 0; i < s.length; i++) {
    if (s[i] === '{' || s[i] === '(') d++;
    else if (s[i] === '}' || s[i] === ')') d--;
    else if (s[i] === '/' && d === 0) at = i;
  }
  return at;
}

function lex(s) {
  const t = [];
  let i = 0;
  while (i < s.length) {
    const c = s[i];
    if (/\s/.test(c)) { i++; continue; }
    if (/[0-9.]/.test(c)) { let j = i; while (j < s.length && /[0-9.]/.test(s[j])) j++; t.push({ k: 'num', v: Number(s.slice(i, j)) }); i = j; continue; }
    if (c === '{') {
      const j = matchBrace(s, i), inner = s.slice(i + 1, j), prev = t[t.length - 1];
      if (prev && prev.k === 'op' && prev.v === '^') t.push({ k: 'exp', e: inner });
      else { const at = splitLastSlash(inner); t.push(at >= 0 ? { k: 'frac', n: inner.slice(0, at), d: inner.slice(at + 1) } : { k: 'group', e: inner }); }
      i = j + 1; continue;
    }
    if (c === '(' ) { t.push({ k: 'lp' }); i++; continue; }
    if (c === ')') { t.push({ k: 'rp' }); i++; continue; }
    if (c in SUP) { t.push({ k: 'op', v: '^' }, { k: 'num', v: SUP[c] }); i++; continue; }
    if (c === '√') { t.push({ k: 'sqrt' }); i++; continue; }
    if (c === 'π') { t.push({ k: 'num', v: Math.PI, pi: true }); i++; continue; }
    if (c === '−' || c === '-') { t.push({ k: 'op', v: '-' }); i++; continue; }
    if (c === '×' || c === '*') { t.push({ k: 'op', v: '*' }); i++; continue; }
    if (c === '÷' || c === '/') { t.push({ k: 'op', v: '/' }); i++; continue; }
    if (c === '+' || c === '^') { t.push({ k: 'op', v: c }); i++; continue; }
    if (/[A-Za-zα-ωθ]/.test(c)) { t.push({ k: 'id', v: c }); i++; continue; }
    throw new Error(`cannot read "${c}" in "${s}"`);
  }
  return t;
}

export function evalText(str, vars = {}) {
  if (/sin|cos|tan|log/.test(str)) throw new Error('functions not supported: ' + str);
  const t = lex(str);
  let p = 0;
  const peek = () => t[p];
  const startsAtom = (x) => x && (x.k === 'num' || x.k === 'id' || x.k === 'lp' || x.k === 'frac' || x.k === 'sqrt' || x.k === 'group');
  const sub = (s) => evalText(s, vars);
  function expr() {
    let v = term();
    while (peek() && peek().k === 'op' && (peek().v === '+' || peek().v === '-')) { const o = t[p++].v; const r = term(); v = o === '+' ? v + r : v - r; }
    return v;
  }
  function term() {
    let v = unary();
    for (;;) {
      const x = peek();
      if (x && x.k === 'op' && (x.v === '*' || x.v === '/')) { p++; const r = unary(); v = x.v === '*' ? v * r : v / r; }
      else if (startsAtom(x)) v *= unary();
      else return v;
    }
  }
  function unary() {
    if (peek() && peek().k === 'op' && peek().v === '-') { p++; return -unary(); }
    if (peek() && peek().k === 'op' && peek().v === '+') { p++; return unary(); }
    return power();
  }
  function power() {
    let v = atom();
    while (peek() && peek().k === 'op' && peek().v === '^') {
      p++;
      const x = t[p++];
      const e = x.k === 'exp' ? sub(x.e) : x.k === 'num' ? x.v : x.k === 'lp' ? (() => { const r = expr(); p++; return r; })() : NaN;
      v = v ** e;
    }
    return v;
  }
  function atom() {
    const x = t[p++];
    if (!x) throw new Error('unexpected end of ' + str);
    if (x.k === 'num') return x.v;
    if (x.k === 'id') { if (!(x.v in vars)) throw new Error(`no value for ${x.v} in ${str}`); return vars[x.v]; }
    if (x.k === 'lp') { const v = expr(); if (!t[p] || t[p].k !== 'rp') throw new Error('missing ) in ' + str); p++; return v; }
    if (x.k === 'frac') return sub(x.n) / sub(x.d);
    if (x.k === 'group') return sub(x.e);
    if (x.k === 'sqrt') return Math.sqrt(atom());
    throw new Error(`unexpected ${x.k} in ${str}`);
  }
  const v = expr();
  if (p < t.length) throw new Error(`leftover tokens in ${str}`);
  return v;
}

export const lettersIn = (s) => [...new Set((s.match(/[A-Za-zθ]/g) || []).filter((c) => !/sin|cos|tan|log/.test(c)))];
