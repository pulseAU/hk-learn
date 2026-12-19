// Hong Kong money, drawn as vector pictures. The coins follow the real bauhinia series (colour, relative size,
// scalloped or milled edge, the value side with its Chinese and English wording). The notes are stylised in the
// colour of each real denomination, with a bauhinia flower and the value, so children learn to recognise them
// without these being copies of any bank's design.

let uid = 0;
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

// ---- coins ----------------------------------------------------------------------------------------------------

// key: '10c' '20c' '50c' or a dollar value (1, 2, 5, 10). mm is the real diameter.
const COIN = {
  '10c': { mm: 17.5, metal: 'brass', edge: 'plain', zh: '壹毫', en: 'TEN CENTS', num: '10' },
  '20c': { mm: 18.5, metal: 'brass', edge: 'scallop', zh: '貳毫', en: 'TWENTY CENTS', num: '20' },
  '50c': { mm: 22.5, metal: 'brass', edge: 'milled', zh: '伍毫', en: 'FIFTY CENTS', num: '50' },
  1: { mm: 25.5, metal: 'silver', edge: 'milled', zh: '壹圓', en: 'ONE DOLLAR', num: '1' },
  2: { mm: 28.5, metal: 'silver', edge: 'scallop', zh: '貳圓', en: 'TWO DOLLARS', num: '2' },
  5: { mm: 27, metal: 'silver', edge: 'milled', zh: '伍圓', en: 'FIVE DOLLARS', num: '5' },
  10: { mm: 24, metal: 'bi', edge: 'milled', zh: '拾圓', en: 'TEN DOLLARS', num: '10' },
};
const METAL = {
  brass: ['#fff1b0', '#e9bf55', '#a97a1c', '#6e4c0a'],
  silver: ['#ffffff', '#dfe3ea', '#a3abba', '#5d6577'],
};
export const coinKeys = Object.keys(COIN);

// A round outline, or a scalloped one with twelve gentle bumps.
function outline(r, scallop) {
  if (!scallop) return `<circle cx="50" cy="50" r="${r}"/>`;
  const pts = [];
  for (let i = 0; i <= 120; i++) {
    const a = (i / 120) * Math.PI * 2, rr = r - 1.6 + 1.6 * Math.cos(a * 12);
    pts.push(`${(50 + rr * Math.cos(a)).toFixed(2)},${(50 + rr * Math.sin(a)).toFixed(2)}`);
  }
  return `<polygon points="${pts.join(' ')}"/>`;
}

/** One coin, value side up. `scale` is px per mm. */
export function coinSvg(key, scale = 2.7) {
  const c = COIN[key];
  if (!c) return '';
  const id = `mc${++uid}`, px = Math.round(c.mm * scale);
  const [h, a, b, d] = METAL[c.metal === 'bi' ? 'silver' : c.metal];
  const [h2, a2, b2, d2] = METAL.brass;
  const grad = (n, p) => `<radialGradient id="${id}${n}" cx="35%" cy="30%" r="90%"><stop offset="0" stop-color="${p[0]}"/><stop offset=".4" stop-color="${p[1]}"/><stop offset=".8" stop-color="${p[2]}"/><stop offset="1" stop-color="${p[3]}"/></radialGradient>`;
  const bi = c.metal === 'bi';
  const edge = c.edge === 'milled' ? `<circle cx="50" cy="50" r="46.6" fill="none" stroke="${d}" stroke-opacity=".55" stroke-width="2.6" stroke-dasharray="1 1.55"/>` : '';
  const cents = String(key).endsWith('c');
  const big = c.num.length > 1;
  const numSize = big ? 34 : 42;
  const text = (fill, shade) => `
    <text x="50" y="33" text-anchor="middle" font-size="13" font-weight="800" font-family="'Noto Sans TC','PingFang HK','Microsoft JhengHei',sans-serif" fill="${shade}" opacity=".85">${c.zh}</text>
    <text x="50" y="${big ? 66 : 68}" text-anchor="middle" font-size="${numSize}" font-weight="900" font-family="Nunito,Arial Rounded MT Bold,Arial,sans-serif" fill="${fill}" stroke="${shade}" stroke-width=".9" stroke-opacity=".6" paint-order="stroke">${c.num}${cents ? '<tspan font-size="20" dx="1">¢</tspan>' : ''}</text>
    <text x="50" y="82" text-anchor="middle" font-size="6.2" font-weight="800" letter-spacing=".5" font-family="Arial,sans-serif" fill="${shade}" opacity=".75">${c.en}</text>`;
  const shade = bi ? '#6e4c0a' : c.metal === 'brass' ? '#6e4c0a' : '#4a5263';
  const face = bi
    ? `<circle cx="50" cy="50" r="31" fill="url(#${id}b)" stroke="${d2}" stroke-width="1.6"/>
       <g transform="translate(50 50) scale(.78) translate(-50 -50)">${text('#fff4c0', '#6e4c0a')}</g>`
    : `<circle cx="50" cy="50" r="41" fill="none" stroke="${d}" stroke-opacity=".5" stroke-width="1.4"/>${text(c.metal === 'brass' ? '#fff3c4' : '#ffffff', shade)}`;
  return `<svg class="mCoin" viewBox="0 0 100 100" width="${px}" height="${px}" role="img" aria-label="${esc(c.en.toLowerCase())}"><defs>${grad('a', [h, a, b, d])}${grad('b', [h2, a2, b2, d2])}</defs>
    <g fill="url(#${id}a)" stroke="${d}" stroke-width="1.6" stroke-linejoin="round">${outline(48, c.edge === 'scallop')}</g>${edge}${face}
    <path d="M18,36 A34,34 0 0 1 52,15" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="3.4" stroke-linecap="round"/></svg>`;
}

// ---- notes -----------------------------------------------------------------------------------------------------

const NOTE = {
  10: { px: 112, c: ['#ead6fb', '#ae87d7', '#684797'], ink: '#3e225f', zh: '拾圓' },
  20: { px: 118, c: ['#bcdcff', '#5e9ae8', '#2a58b0'], ink: '#10357a', zh: '貳拾圓' },
  50: { px: 124, c: ['#dbefc8', '#86bf82', '#39744a'], ink: '#214b32', zh: '伍拾圓' },
  100: { px: 130, c: ['#ffc4c0', '#ee6a62', '#b82c2a'], ink: '#7a1414', zh: '壹佰圓' },
  500: { px: 136, c: ['#e8c9a4', '#b17c4a', '#774a22'], ink: '#4b2a0e', zh: '伍佰圓' },
  1000: { px: 142, c: ['#fff0a6', '#e8bb3c', '#a97a12'], ink: '#6b4a06', zh: '壹仟圓' },
};
export const noteKeys = Object.keys(NOTE).map(Number);

const flower = (cx, cy, r, fill, stroke) => `<g transform="translate(${cx} ${cy})">${[0, 72, 144, 216, 288].map((a) => `<ellipse cx="0" cy="${-r * 0.55}" rx="${r * 0.36}" ry="${r * 0.62}" fill="${fill}" stroke="${stroke}" stroke-width=".8" transform="rotate(${a})"/>`).join('')}<circle r="${r * 0.16}" fill="${stroke}"/></g>`;

export function noteSvg(v) {
  const n = NOTE[v];
  if (!n) return '';
  const id = `mn${++uid}`, W = 160, H = 80;
  const waves = [0, 1, 2, 3, 4, 5].map((i) => `<path d="M0,${14 + i * 10} C26,${6 + i * 10} 44,${24 + i * 10} 80,${14 + i * 10} S134,${6 + i * 10} 160,${14 + i * 10}" fill="none" stroke="#fff" stroke-opacity=".28" stroke-width="1.2"/>`).join('');
  const big = String(v).length > 3 ? 20 : String(v).length > 2 ? 24 : 28;
  return `<svg class="mNote" viewBox="0 0 ${W} ${H}" width="${n.px}" role="img" aria-label="${v} dollar note"><defs>
    <linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${n.c[0]}"/><stop offset=".55" stop-color="${n.c[1]}"/><stop offset="1" stop-color="${n.c[2]}"/></linearGradient>
    <clipPath id="${id}c"><rect x="1.5" y="1.5" width="${W - 3}" height="${H - 3}" rx="7"/></clipPath></defs>
    <rect x="1.5" y="1.5" width="${W - 3}" height="${H - 3}" rx="7" fill="url(#${id})" stroke="${n.c[2]}" stroke-width="1.6"/>
    <g clip-path="url(#${id}c)">${waves}<circle cx="30" cy="42" r="46" fill="#fff" opacity=".12"/><circle cx="142" cy="14" r="22" fill="#fff" opacity=".14"/></g>
    <rect x="7" y="7" width="${W - 14}" height="${H - 14}" rx="4.5" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="1.2" stroke-dasharray="3 2"/>
    ${flower(36, 40, 22, '#ffffff', n.ink)}
    <circle cx="140" cy="22" r="8.5" fill="#fff" fill-opacity=".35" stroke="#fff" stroke-opacity=".7" stroke-width="1.2"/>
    <text x="86" y="${44 + big * 0.2}" font-size="${big}" font-weight="900" font-family="Nunito,Arial Rounded MT Bold,Arial,sans-serif" fill="#fff" stroke="${n.ink}" stroke-width="2" stroke-opacity=".55" paint-order="stroke">$${v}</text>
    <text x="12" y="${H - 11}" font-size="8" font-weight="800" fill="${n.ink}" opacity=".85" font-family="'Noto Sans TC','PingFang HK','Microsoft JhengHei',sans-serif">港幣 ${n.zh}</text>
    <text x="${W - 12}" y="${H - 11}" text-anchor="end" font-size="6" font-weight="800" letter-spacing=".6" fill="${n.ink}" opacity=".75" font-family="Arial,sans-serif">教學用 · PRACTICE</text></svg>`;
}

// ---- amounts -------------------------------------------------------------------------------------------------------

/** Break a whole-dollar amount into the fewest notes and coins. */
export function breakdown(amount) {
  const out = [];
  let rest = Math.round(amount);
  for (const v of [1000, 500, 100, 50, 20, 10]) { const n = Math.floor(rest / v); if (n) out.push({ note: v, n }); rest -= n * v; }
  for (const v of [10, 5, 2, 1]) { const n = Math.floor(rest / v); if (n) out.push({ coin: v, n }); rest -= n * v; }
  return out;
}

const piece = (it) => `<span class="mItem">${it.note ? noteSvg(it.note) : coinSvg(it.coin)}${it.n > 1 ? `<b class="mCount">× ${it.n}</b>` : ''}</span>`;

/** The money that makes up an amount, notes first. */
export function cashHtml(amount, label) {
  const whole = Number.isInteger(amount) && amount >= 1 && amount <= 20000;
  if (!whole) return tagHtml(amount, label);
  return `<div class="mCash">${label ? `<span class="mLabel">${esc(label)}</span>` : ''}<span class="mRow">${breakdown(amount).map(piece).join('')}</span></div>`;
}

/** A shop price tag. */
export function tagHtml(v, emoji = '') {
  const t = Number.isInteger(v) ? String(v) : (Math.round(v * 100) / 100).toFixed(2).replace(/0$/, '');
  return `<span class="mTag">${emoji ? `<i aria-hidden="true">${emoji}</i>` : ''}<b>$${t}</b></span>`;
}

/** Draw each piece separately, so children can count the coins and notes. */
export function coinsHtml(list, lang) {
  const labels = list.map(({ c, v, n, note }) => {
    const key = String(c || v);
    const cents = key.endsWith('c');
    const denomination = cents ? key.slice(0, -1) : key;
    if (note) return lang === 'zh' ? `${n} 張 ${v} 元紙幣` : `${n} × HK$${v} ${n === 1 ? 'note' : 'notes'}`;
    return lang === 'zh'
      ? `${n} 個 ${denomination} ${cents ? '仙' : '元'}硬幣`
      : `${n} × ${cents ? `${denomination}¢` : `HK$${denomination}`} ${n === 1 ? 'coin' : 'coins'}`;
  });
  return `<div class="mCoins" role="img" aria-label="${esc(labels.join(lang === 'zh' ? '、' : ', '))}">${list.map((c) => Array.from({ length: c.n }, () => c.note ? noteSvg(c.v) : coinSvg(c.c || c.v)).join('')).join('')}</div>`;
}
