// Pictures that go with questions and hints. Everything is plain SVG or HTML
// so it scales on any screen and needs no image files.

import { fmtTime } from './util.js';
import { shadowDiagram, rampDiagram, eclipseDiagram } from './science-visuals.js';
import { hongKongScene } from './hk-scenes.js';
import { coinsHtml, cashHtml, tagHtml, coinSvg } from './money.js';

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

function durLabel(min, lang) {
  const h = Math.floor(min / 60), m = min % 60;
  if (lang === 'zh') return (h ? `${h}小時` : '') + (m ? `${m}分鐘` : '');
  return (h ? `${h} h` : '') + (h && m ? ' ' : '') + (m ? `${m} min` : '');
}

function emoji(v) {
  const k = v.cross || 0;
  const items = Array.from({ length: v.n }, (_, i) => `<span${i >= v.n - k ? ' class="x"' : ''}>${v.emoji}</span>`);
  if (!v.group) return `<div class="v-emoji" role="img" aria-label="${v.n}">${items.join('')}</div>`;
  const groups = [];
  for (let i = 0; i < items.length; i += v.group) groups.push(`<div class="grp">${items.slice(i, i + v.group).join('')}</div>`);
  return `<div class="v-emoji grouped" role="img" aria-label="${v.n}">${groups.join('')}</div>`;
}

function clock(v) {
  let ticks = '', nums = '';
  for (let i = 0; i < 60; i++) {
    const a = (i * 6 * Math.PI) / 180, major = i % 5 === 0;
    const r1 = major ? 80 : 86, r2 = 92;
    ticks += `<line x1="${100 + r1 * Math.sin(a)}" y1="${100 - r1 * Math.cos(a)}" x2="${100 + r2 * Math.sin(a)}" y2="${100 - r2 * Math.cos(a)}" class="${major ? 'tick major' : 'tick'}"/>`;
  }
  for (let i = 1; i <= 12; i++) {
    const a = (i * 30 * Math.PI) / 180;
    nums += `<text x="${100 + 68 * Math.sin(a)}" y="${100 - 68 * Math.cos(a) + 6}" class="cnum">${i}</text>`;
  }
  const ha = ((v.h % 12) + v.m / 60) * 30, ma = v.m * 6;
  const hand = (deg, len, cls) => {
    const a = (deg * Math.PI) / 180;
    return `<line x1="100" y1="100" x2="${100 + len * Math.sin(a)}" y2="${100 - len * Math.cos(a)}" class="${cls}" style="--a:${deg.toFixed(1)}deg"/>`;
  };
  return `<svg class="v-clock" viewBox="0 0 200 200" role="img" aria-label="clock"><circle cx="100" cy="100" r="96" class="face"/>${ticks}${nums}${hand(ha, 44, 'hand hour')}${hand(ma, 70, 'hand minute')}<circle cx="100" cy="100" r="5" class="hub"/></svg>`;
}

// A small street map with north at the top.
function townMap(v, lang) {
  const spots = v.spots.map((s) => {
    const x = 50 + s.x * 90, y = 45 + s.y * 80;
    return `<rect x="${x - 38}" y="${y - 30}" width="76" height="62" rx="10" fill="#fff" stroke="#7a9a86"/><text x="${x}" y="${y}" text-anchor="middle" font-size="24">${s.e}</text><text x="${x}" y="${y + 22}" text-anchor="middle" font-size="13" fill="#1d3557">${esc(s[lang] || s.en)}</text>`;
  }).join('');
  return `<svg viewBox="0 0 330 260" style="max-width:330px;width:100%" role="img" aria-label="${lang === 'zh' ? '地圖' : 'map'}"><rect width="330" height="260" rx="12" fill="#eef4e8"/><path d="M50 125H230M140 45V205" stroke="#cbd5c0" stroke-width="12"/>${spots}<g transform="translate(298 40)"><path d="M0-22 8 4 0-2-8 4Z" fill="#c0453a"/><text y="22" text-anchor="middle" font-size="14" fill="#1d3557">${lang === 'zh' ? '北' : 'N'}</text></g></svg>`;
}

// A plant cell has a thick wall, green chloroplasts and a large vacuole. An animal cell has none of the wall or chloroplasts.
function cell(v) {
  const body = v.plant
    ? `<rect x="20" y="15" width="200" height="130" rx="10" fill="#e9f3df" stroke="#557a3c" stroke-width="8"/><rect x="28" y="23" width="184" height="114" rx="6" fill="none" stroke="#8a6d3b" stroke-width="2"/><ellipse cx="135" cy="80" rx="50" ry="36" fill="#dceefa" stroke="#6b9ac4"/><circle cx="60" cy="55" r="16" fill="#8e6bb0"/>${[[55, 105], [95, 122], [190, 45], [185, 115], [100, 38]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="13" ry="7" fill="#4f9d55"/>`).join('')}`
    : `<path d="M45 40C80 5 170 12 205 50S205 140 140 145 25 130 25 92 25 60 45 40Z" fill="#fbe9e2" stroke="#8a6d3b" stroke-width="2"/><circle cx="118" cy="80" r="23" fill="#8e6bb0"/>${[[65, 60], [170, 105], [75, 115], [170, 55]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="6" fill="#d9a441"/>`).join('')}`;
  return `<svg viewBox="0 0 240 160" style="max-width:260px;width:100%" role="img" aria-label="cell">${body}</svg>`;
}

// Price tags, e.g. bread and a drink.
function prices(v) {
  return `<div class="mShop" role="img" aria-label="prices">${v.items.map((i) => tagHtml(i.v, i.e)).join('')}</div>`;
}

// Money that makes up one or more amounts, as real looking notes and coins.
function cash(v, lang) {
  const groups = v.groups || [{ amount: v.amount, label: v.label }];
  return `<div class="mCashWrap" role="img" aria-label="money">${groups.map((g) => cashHtml(g.amount, g.label ? lab(g.label, lang) : '')).join('')}</div>`;
}

// A price tag and the note paid for it.
function shop(v, lang) {
  return `<div class="mShop">
    <div class="mCash"><span class="mLabel">${lang === 'zh' ? '價錢' : 'Price'}</span>${tagHtml(v.price, v.e || '🛍️')}</div>
    ${cashHtml(v.pay, lang === 'zh' ? '已付' : 'Paid')}
  </div>`;
}

// One big coin and the small coin it can be swapped for.
function coinswap(v) {
  return `<div class="mShop" role="img" aria-label="coin swap">${coinSvg(v.big)}<span class="mArrow" aria-hidden="true">＝ ？ ×</span>${coinSvg(v.small)}</div>`;
}

function fracbar(v) {
  const W = 280, H = 56, w = W / v.d;
  let cells = '';
  for (let i = 0; i < v.d; i++) cells += `<rect x="${2 + i * w}" y="2" width="${w}" height="${H}" class="${i < v.n ? 'cell on' : 'cell'}"/>`;
  return `<svg class="v-fracbar" viewBox="0 0 ${W + 4} ${H + 4}" role="img" aria-label="${v.n}/${v.d}">${cells}</svg>`;
}

function rect(v) {
  const maxW = 240, maxH = 130;
  const k = Math.min(maxW / v.w, maxH / v.h);
  const w = v.w * k, h = v.h * k, x = 40, y = 24;
  const lw = v.unknown === 'w' ? '?' : `${v.w} ${v.unit}`;
  const lh = v.unknown === 'h' ? '?' : `${v.h} ${v.unit}`;
  return `<svg class="v-shape" viewBox="0 0 ${x + w + 70} ${y + h + 34}" role="img" aria-label="rectangle"><rect x="${x}" y="${y}" width="${w}" height="${h}" class="shape"/><text x="${x + w / 2}" y="${y - 8}" class="lbl" text-anchor="middle">${esc(lw)}</text><text x="${x + w + 8}" y="${y + h / 2 + 5}" class="lbl">${esc(lh)}</text></svg>`;
}

function cuboid(v) {
  const k = Math.min(150 / v.l, 90 / v.h), w = v.l * k, h = v.h * k, d = Math.min(46, v.w * k * 0.9);
  const x = 52, y = 30 + d * 0.6;
  const dx = d * 0.8, dy = d * 0.6;
  const lh = v.unknown === 'h' ? '?' : `${v.h} cm`;
  return `<svg class="v-shape" viewBox="0 0 ${x + w + dx + 70} ${y + h + 40}" role="img" aria-label="cuboid">
    <polygon points="${x},${y} ${x + w},${y} ${x + w + dx},${y - dy} ${x + dx},${y - dy}" class="shape top"/>
    <polygon points="${x + w},${y} ${x + w + dx},${y - dy} ${x + w + dx},${y + h - dy} ${x + w},${y + h}" class="shape side"/>
    <rect x="${x}" y="${y}" width="${w}" height="${h}" class="shape"/>
    <text x="${x + w / 2}" y="${y + h + 20}" class="lbl" text-anchor="middle">${v.l} cm</text>
    <text x="${x + w + dx + 8}" y="${y + h / 2 - dy / 2 + 5}" class="lbl">${lh}</text>
    <text x="${x + dx / 2 - 6}" y="${y - dy / 2 + 2}" class="lbl" text-anchor="end">${v.w} cm</text>
  </svg>`;
}

function circle(v) {
  const isD = v.label.trim().startsWith('d');
  const line = isD ? '<line x1="20" y1="80" x2="140" y2="80" class="rline"/>' : '<line x1="80" y1="80" x2="140" y2="80" class="rline"/>';
  return `<svg class="v-shape" viewBox="0 0 180 170" role="img" aria-label="circle"><circle cx="80" cy="80" r="60" class="shape"/>${line}<circle cx="80" cy="80" r="3" class="hub"/><text x="80" y="160" class="lbl" text-anchor="middle">${esc(v.label)}</text></svg>`;
}

// stops are minutes since midnight in time order, steps are the two jumps.
// back = true means the child is counting back from the right hand end.
function timeline(v, lang) {
  const xs = [40, 170, 300];
  const W = 340, H = 132, AX = 88;
  const [a, b, c] = v.stops;
  const lbl = (t, x) => `<text x="${x}" y="${AX + 30}" class="lbl" text-anchor="middle">${esc(fmtTime(Math.floor((t % 1440) / 60), t % 60)[lang])}</text>`;
  const seg = (i, order) => {
    const x1 = xs[i], x2 = xs[i + 1], mid = (x1 + x2) / 2;
    const dir = v.back ? 'back' : 'fwd';
    const sx = v.back ? x2 - 7 : x1 + 7, ex = v.back ? x1 + 7 : x2 - 7;
    return `<path d="M${sx} ${AX - 10} Q${mid} ${AX - 56} ${ex} ${AX - 10}" class="arc ${dir}" marker-end="url(#ah-${dir})"/>
      <circle cx="${mid}" cy="14" r="9" class="badge"/><text x="${mid}" y="18" class="bnum" text-anchor="middle">${order}</text>
      <text x="${mid}" y="42" class="steptxt" text-anchor="middle">${v.back ? '−' : '+'}${esc(durLabel(v.steps[i], lang))}</text>`;
  };
  return `<svg class="v-timeline" viewBox="0 0 ${W} ${H}" role="img" aria-label="timeline">
    <defs>
      <marker id="ah-back" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" class="ahead back"/></marker>
      <marker id="ah-fwd" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" class="ahead fwd"/></marker>
    </defs>
    <line x1="${xs[0] - 18}" y1="${AX}" x2="${xs[2] + 18}" y2="${AX}" class="axis"/>
    ${xs.map((x) => `<circle cx="${x}" cy="${AX}" r="5" class="stop"/>`).join('')}
    ${seg(0, v.back ? 2 : 1)}${seg(1, v.back ? 1 : 2)}
    ${lbl(a, xs[0])}${lbl(b, xs[1])}${lbl(c, xs[2])}
  </svg>`;
}


const lab = (x, lang) => (typeof x === 'string' ? x : x[lang]);
const COLS = ['#8ec5ff', '#ffb3c1', '#ffe08a', '#a8e6b8', '#d4b8ff'];

function regularPolygon(n, cx, cy, r, rot = -90) {
  return Array.from({ length: n }, (_, i) => {
    const a = ((rot + (360 / n) * i) * Math.PI) / 180;
    return `${(cx + r * Math.cos(a)).toFixed(1)},${(cy + r * Math.sin(a)).toFixed(1)}`;
  }).join(' ');
}

// A flat shape, drawn big enough to see on a phone.
function shape(v) {
  const f = `fill="${COLS[v.color || 0]}"`;
  const body = {
    circle: `<circle cx="60" cy="60" r="46" ${f}/>`,
    square: `<rect x="16" y="16" width="88" height="88" ${f}/>`,
    rectangle: `<rect x="6" y="28" width="108" height="64" ${f}/>`,
    triangle: `<polygon points="${regularPolygon(3, 60, 65, 51)}" ${f}/>`,
    isosceles: `<polygon points="60,12 99,102 21,102" ${f}/>`,
    scalene: `<polygon points="39,16 111,98 13,98" ${f}/>`,
    pentagon: `<polygon points="${regularPolygon(5, 60, 62, 48)}" ${f}/>`,
    hexagon: `<polygon points="${regularPolygon(6, 60, 60, 48, 0)}" ${f}/>`,
  }[v.shape];
  return `<svg class="v-flat" viewBox="0 0 120 120" role="img" aria-label="${esc(v.shape)}">${body}</svg>`;
}

// Solid shapes drawn the way a picture book would.
function solid(v) {
  const f = (i) => `fill="${COLS[i]}"`;
  const body = {
    sphere: `<defs><radialGradient id="sg" cx="35%" cy="30%"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#7fb2f5"/></radialGradient></defs><circle cx="60" cy="60" r="46" fill="url(#sg)"/>`,
    cylinder: `<rect x="22" y="28" width="76" height="62" ${f(2)}/><ellipse cx="60" cy="90" rx="38" ry="12" ${f(2)}/><ellipse cx="60" cy="28" rx="38" ry="12" fill="#fff4c4"/><line x1="22" y1="28" x2="22" y2="90"/><line x1="98" y1="28" x2="98" y2="90"/>`,
    cone: `<path d="M60 10 L100 90 A40 12 0 0 1 20 90 Z" ${f(1)}/><ellipse cx="60" cy="90" rx="40" ry="12" fill="#ffd3da"/>`,
    cube: `<polygon points="20,44 76,44 76,100 20,100" ${f(0)}/><polygon points="20,44 44,20 100,20 76,44" fill="#cfe5ff"/><polygon points="76,44 100,20 100,76 76,100" fill="#6aa7ee"/>`,
    cuboid: `<polygon points="10,52 82,52 82,100 10,100" ${f(3)}/><polygon points="10,52 34,28 106,28 82,52" fill="#d3f3de"/><polygon points="82,52 106,28 106,76 82,100" fill="#74c98f"/>`,
    pyramid: `<polygon points="60,10 100,92 20,92" ${f(2)}/><polygon points="60,10 100,92 78,104 20,92" fill="#f2c94c"/>`,
  }[v.solid];
  return `<svg class="v-flat solid" viewBox="0 0 120 120" role="img" aria-label="${esc(v.solid)}">${body}</svg>`;
}

// Two piles side by side, for more / fewer / the same.
function groups(v) {
  return `<div class="v-groups" role="img" aria-label="groups">${v.groups.map((g) => `<div class="side">${emoji({ emoji: g.emoji, n: g.n })}</div>`).join('')}</div>`;
}

// Bars to compare: horizontal for long and short, vertical for tall and short.
function bars(v) {
  const n = v.items.length, vert = v.dir === 'v';
  const W = 300, H = vert ? 170 : 12 + n * 44;
  let out = '';
  v.items.forEach((it, i) => {
    const c = COLS[it.color ?? i];
    if (vert) {
      const bw = 44, gap = (W - n * bw) / (n + 1), x = gap + i * (bw + gap), h = it.len * 12, y = H - 28 - h;
      out += `<rect x="${x}" y="${y}" width="${bw}" height="${h}" rx="6" fill="${c}" class="bar"/><text x="${x + bw / 2}" y="${H - 8}" class="blbl" text-anchor="middle">${it.label}</text>`;
    } else {
      const y = 12 + i * 44, w = it.len * 20;
      out += `<text x="8" y="${y + 20}" class="blbl">${it.label}</text><rect x="34" y="${y}" width="${w}" height="26" rx="13" fill="${c}" class="bar"/>`;
    }
  });
  return `<svg class="v-bars ${vert ? 'vert' : 'horiz'}" viewBox="0 0 ${W} ${H}" role="img" aria-label="bars">${out}</svg>`;
}

// A line of things, optionally numbered underneath, with one picked out.
function row(v) {
  return `<div class="v-row" role="img" aria-label="row">${v.items.map((it, i) => `<div class="cell ${v.mark === i ? 'mark' : ''}"><span class="it">${esc(it)}</span>${v.numbered ? `<small>${i + 1}</small>` : ''}</div>`).join('')}</div>`;
}

// Ten-frames: two rows of five. `n` counters on `frames` frames.
function tenframe(v) {
  const frames = v.frames || 1;
  let out = '';
  for (let f = 0; f < frames; f++) {
    const x0 = 6 + f * 160;
    for (let i = 0; i < 10; i++) {
      const x = x0 + (i % 5) * 30, y = 6 + Math.floor(i / 5) * 30, idx = f * 10 + i;
      out += `<rect x="${x}" y="${y}" width="30" height="30" class="tf"/>${idx < v.n ? `<circle cx="${x + 15}" cy="${y + 15}" r="11" class="dot"/>` : ''}`;
    }
  }
  return `<svg class="v-tenframe" viewBox="0 0 ${frames * 160 + 6} 72" role="img" aria-label="ten frame">${out}</svg>`;
}

// A ruler with an object laid along it from 0.
function ruler(v) {
  const max = v.max, W = 300, px = (W - 24) / max;
  let ticks = '';
  for (let i = 0; i <= max; i++) ticks += `<line x1="${12 + i * px}" y1="62" x2="${12 + i * px}" y2="${i % 5 === 0 ? 82 : 76}" class="tick major"/><text x="${12 + i * px}" y="98" class="rnum" text-anchor="middle">${i}</text>`;
  return `<svg class="v-ruler" viewBox="0 0 ${W} 108" role="img" aria-label="ruler">
    <rect x="${12 + (v.from || 0) * px}" y="10" width="${(v.len - (v.from || 0)) * px}" height="30" rx="8" fill="${COLS[v.color || 2]}" class="obj"/>
    <text x="${12 + ((v.from || 0) + v.len) * px / 2}" y="31" class="olbl" text-anchor="middle">${esc(v.emoji || '')}</text>
    <rect x="6" y="52" width="${W - 12}" height="38" rx="4" class="rbody"/>${ticks}
  </svg>`;
}

// Pictogram: one row per thing, one picture per unit.
function pictogram(v, lang) {
  return `<table class="v-picto" role="img" aria-label="pictogram">${v.rows.map((r) => `<tr><th>${esc(lab(r.label, lang))}</th><td>${Array.from({ length: r.n }, () => `<span>${v.emoji}</span>`).join('')}</td></tr>`).join('')}</table>${v.key ? `<div class="pkey">${v.emoji} = ${esc(lab(v.key, lang))}</div>` : ''}`;
}

// Bar chart with a scale, `step` apart.
function barchart(v, lang) {
  const W = 320, H = 190, L = 34, B = 30, T = 10;
  const ph = H - B - T, pw = W - L - 8, n = v.bars.length, bw = Math.min(40, pw / n - 12);
  let out = '';
  for (let y = 0; y <= v.max; y += v.step) {
    const yy = T + ph - (y / v.max) * ph;
    out += `<line x1="${L}" y1="${yy}" x2="${W - 6}" y2="${yy}" class="grid"/><text x="${L - 6}" y="${yy + 4}" class="blbl" text-anchor="end">${y}</text>`;
  }
  v.bars.forEach((b, i) => {
    const x = L + 8 + i * (pw / n) + (pw / n - bw) / 2, h = (b.value / v.max) * ph;
    out += `<rect x="${x}" y="${T + ph - h}" width="${bw}" height="${h}" rx="3" fill="${COLS[i % COLS.length]}" class="bar"/><text x="${x + bw / 2}" y="${H - 10}" class="blbl" text-anchor="middle">${esc(lab(b.label, lang))}</text>`;
  });
  return `<svg class="v-chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="bar chart">${out}</svg>`;
}

// One angle, vertex at the left, so it is easy to tell from the others.
function angle(v) {
  const vx = 40, vy = 100, len = 100, a = (v.deg * Math.PI) / 180;
  const ex = vx + len * Math.cos(a), ey = vy - len * Math.sin(a);
  const mark = v.deg === 90
    ? `<path d="M${vx + 18} ${vy} L${vx + 18} ${vy - 18} L${vx} ${vy - 18}" class="arcm"/>`
    : `<path d="M${vx + 26} ${vy} A26 26 0 0 0 ${(vx + 26 * Math.cos(a)).toFixed(1)} ${(vy - 26 * Math.sin(a)).toFixed(1)}" class="arcm"/>`;
  return `<svg class="v-angle" viewBox="0 0 180 120" role="img" aria-label="angle"><line x1="${vx}" y1="${vy}" x2="${vx + len}" y2="${vy}" class="ray"/><line x1="${vx}" y1="${vy}" x2="${ex.toFixed(1)}" y2="${ey.toFixed(1)}" class="ray r2" style="--d:${v.deg}deg"/>${mark}<circle cx="${vx}" cy="${vy}" r="3.5" class="hub"/></svg>`;
}


// ---------------------------------------------------------------- secondary school geometry
const esc2 = (x) => String(x).replace(/&/g, '&amp;').replace(/</g, '&lt;');
const pt = (cx, cy, r, deg) => [cx + r * Math.cos((deg * Math.PI) / 180), cy - r * Math.sin((deg * Math.PI) / 180)];
const f1 = (n) => n.toFixed(1);
// Text labels. A label starting with ? or a letter is the unknown and is drawn in red, the rest in blue.
const glabel = (x, y, text, cls = 'given') => (text == null || text === '' ? '' : `<text x="${f1(x)}" y="${f1(y)}" class="lbl ${cls}" text-anchor="middle" dominant-baseline="middle">${esc2(text)}</text>`);
const askcls = (text) => (/^[?a-z]|^x|^∠/.test(String(text)) && !/^\d/.test(String(text)) ? 'ask' : 'given');

// Right-angled triangle. base, height, hyp are side labels; ang labels the angle at the bottom right.
function rtri(v) {
  const A = [50, 110], B = [200, 110], C = [50, 20];
  const ux = -150 / 174.9, uy = -90 / 174.9;
  const arc = v.ang ? `<path d="M${B[0] - 30} 110 A30 30 0 0 1 ${f1(B[0] + ux * 30)} ${f1(110 + uy * 30)}" class="arcm"/>${glabel(B[0] - 44, 100, v.ang, askcls(v.ang))}` : '';
  return `<svg class="v-geo" viewBox="0 0 250 145" role="img" aria-label="right-angled triangle">
    <polygon points="${A} ${B} ${C}" class="tri"/><path d="M50 92 L68 92 L68 110" class="arcm sq"/>${arc}
    ${glabel(125, 128, v.base, askcls(v.base))}${glabel(30, 65, v.height, askcls(v.height))}${glabel(150, 50, v.hyp, askcls(v.hyp))}
  </svg>`;
}

// Triangle with the three angles labelled. ext adds an exterior angle at the bottom right.
function tri(v) {
  const P = [[35, 112], [175, 112], [105, 22]];
  const lb = v.labels;
  const ext = v.ext ? `<line x1="175" y1="112" x2="235" y2="112" class="seg"/>${glabel(214, 98, v.ext, askcls(v.ext))}` : '';
  return `<svg class="v-geo" viewBox="0 0 250 135" role="img" aria-label="triangle">
    <polygon points="${P.map((p) => p.join(',')).join(' ')}" class="tri"/>${ext}
    ${glabel(64, 102, lb[0], askcls(lb[0]))}${glabel(150, 102, lb[1], askcls(lb[1]))}${glabel(105, 55, lb[2], askcls(lb[2]))}
  </svg>`;
}

// Two parallel lines cut by a transversal. Angle positions 0 to 3 are at the top crossing, 4 to 7 at the bottom.
// In each group they go right-up, left-up, left-down, right-down (the acute angle is the first one).
function para(v) {
  const X = [[155.7, 50], [104.3, 110]];
  const dirs = [24.7, 114.7, 204.7, 294.7];
  const lbls = {};
  for (const [pos, text] of Object.entries(v.labels)) {
    const [cx, cy] = X[Math.floor(pos / 4)];
    const [x, y] = pt(cx, cy, 34, dirs[pos % 4]);
    lbls[pos] = glabel(x, y, text, askcls(text));
  }
  return `<svg class="v-geo" viewBox="0 0 260 165" role="img" aria-label="parallel lines">
    <line x1="15" y1="50" x2="245" y2="50" class="seg"/><line x1="15" y1="110" x2="245" y2="110" class="seg"/>
    <line x1="70" y1="150" x2="190" y2="10" class="seg"/>
    <path d="M30 44 l10 6 l-10 6 M30 104 l10 6 l-10 6" class="arrowm"/>
    ${Object.values(lbls).join('')}
  </svg>`;
}

// Four labelled pairs of lines: parallel, perpendicular, crossing at a slant, or closing in on each other.
function linePairs(v) {
  const seg = (x1, y1, x2, y2) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" class="seg"/>`;
  const art = {
    parallel: seg(-38, -14, 38, -14) + seg(-38, 14, 38, 14),
    perpendicular: seg(-38, 0, 38, 0) + seg(0, -38, 0, 38),
    slant: seg(-38, 0, 38, 0) + seg(-23, -30, 23, 30),
    converge: seg(-38, -28, 38, -7) + seg(-38, 28, 38, 7),
  };
  const cells = v.pairs.map(({ k, turn }, i) => `<g transform="translate(${60 + i * 120} 62)"><g transform="rotate(${turn})">${art[k]}</g></g><text x="${60 + i * 120}" y="132" class="plbl" text-anchor="middle">${'ABCD'[i]}</text>`).join('');
  return `<svg class="v-geo v-pairs" viewBox="0 0 480 140" role="img" aria-label="pairs of lines A to D">${cells}</svg>`;
}

// Coordinate grid with points, lines and a parabola y = ax^2 + bx + c.
function coord(v) {
  const [x0, x1] = v.xr || [-5, 5], [y0, y1] = v.yr || [-5, 5];
  const W = 250, H = 250, m = 18;
  const sx = (W - 2 * m) / (x1 - x0), sy = (H - 2 * m) / (y1 - y0);
  const X = (x) => m + (x - x0) * sx, Y = (y) => H - m - (y - y0) * sy;
  let g = '';
  for (let x = Math.ceil(x0); x <= x1; x++) g += `<line x1="${f1(X(x))}" y1="${m}" x2="${f1(X(x))}" y2="${H - m}" class="${x === 0 ? 'axis' : 'grid'}"/>`;
  for (let y = Math.ceil(y0); y <= y1; y++) g += `<line x1="${m}" y1="${f1(Y(y))}" x2="${W - m}" y2="${f1(Y(y))}" class="${y === 0 ? 'axis' : 'grid'}"/>`;
  const step = Math.max(x1 - x0, y1 - y0) > 12 ? 2 : 1;
  let ticks = '';
  for (let x = Math.ceil(x0); x <= x1; x++) if (x && x % step === 0) ticks += `<text x="${f1(X(x))}" y="${f1(Y(0) + 11)}" class="tk" text-anchor="middle">${x < 0 ? '−' + -x : x}</text>`;
  for (let y = Math.ceil(y0); y <= y1; y++) if (y && y % step === 0) ticks += `<text x="${f1(X(0) - 4)}" y="${f1(Y(y) + 4)}" class="tk" text-anchor="end">${y < 0 ? '−' + -y : y}</text>`;
  let curve = '';
  if (v.curve) {
    const [a, b, c] = v.curve, pts = [];
    for (let i = 0; i <= 80; i++) {
      const x = x0 + ((x1 - x0) * i) / 80, y = a * x * x + b * x + c;
      if (y >= y0 - 1 && y <= y1 + 1) pts.push(`${f1(X(x))},${f1(Y(y))}`);
    }
    curve = `<polyline points="${pts.join(' ')}" class="curve"/>`;
  }
  const lines = (v.lines || []).map(({ p, q }) => {
    const dx = q[0] - p[0], dy = q[1] - p[1], k = 60;
    return `<line x1="${f1(X(p[0] - dx * k))}" y1="${f1(Y(p[1] - dy * k))}" x2="${f1(X(q[0] + dx * k))}" y2="${f1(Y(q[1] + dy * k))}" class="gline"/>`;
  }).join('');
  const pts = (v.points || []).map((p) => `<circle cx="${f1(X(p.x))}" cy="${f1(Y(p.y))}" r="4.5" class="gpt"/>${p.label ? `<text x="${f1(X(p.x) + 8)}" y="${f1(Y(p.y) - 7)}" class="plbl">${esc2(p.label)}</text>` : ''}`).join('');
  return `<svg class="v-geo coord" viewBox="0 0 ${W} ${H}" role="img" aria-label="coordinate grid"><defs><clipPath id="cl"><rect x="${m}" y="${m}" width="${W - 2 * m}" height="${H - 2 * m}"/></clipPath></defs>${g}${ticks}<g clip-path="url(#cl)">${curve}${lines}</g>${pts}</svg>`;
}

// Circle diagrams. kind is centre, semi, cyclic or tangent.
function circ(v) {
  const O = [110, 80], r = 58;
  const L = v.labels || {};
  const dot = (p, name, dx = 0, dy = 0) => `<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="2.8" class="hub"/><text x="${f1(p[0] + dx)}" y="${f1(p[1] + dy)}" class="plbl" text-anchor="middle">${name}</text>`;
  let body = '';
  if (v.kind === 'centre') {
    const A = pt(...O, r, 215), B = pt(...O, r, 325), C = pt(...O, r, 90);
    body = `<polyline points="${A} ${C} ${B}" class="seg"/><line x1="110" y1="80" x2="${f1(A[0])}" y2="${f1(A[1])}" class="seg"/><line x1="110" y1="80" x2="${f1(B[0])}" y2="${f1(B[1])}" class="seg"/>
      ${glabel(110, 106, L.o, askcls(L.o))}${glabel(110, 58, L.c, askcls(L.c))}${dot(A, 'A', -10, 6)}${dot(B, 'B', 10, 6)}${dot(C, 'C', 0, -8)}${dot(O, 'O', -12, -3)}`;
  } else if (v.kind === 'semi') {
    const A = [52, 80], B = [168, 80], C = pt(...O, r, 62);
    body = `<line x1="52" y1="80" x2="168" y2="80" class="seg"/><polyline points="${A} ${C} ${B}" class="seg"/>
      ${glabel(A[0] + 22, 76, L.a, askcls(L.a))}${glabel(B[0] - 22, 76, L.b, askcls(L.b))}${glabel(C[0], C[1] + 16, L.c, askcls(L.c))}${dot(A, 'A', -10, 6)}${dot(B, 'B', 10, 6)}${dot(C, 'C', 0, -8)}`;
  } else if (v.kind === 'cyclic') {
    const A = pt(...O, r, 205), B = pt(...O, r, 335), C = pt(...O, r, 55), D = pt(...O, r, 130);
    body = `<polygon points="${A} ${B} ${C} ${D}" class="seg" fill="none"/>
      ${glabel(A[0] + 26, A[1] - 15, L.a, askcls(L.a))}${glabel(B[0] - 26, B[1] - 15, L.b, askcls(L.b))}${glabel(C[0] - 14, C[1] + 16, L.c, askcls(L.c))}${glabel(D[0] + 14, D[1] + 16, L.d, askcls(L.d))}
      ${dot(A, 'A', -10, 8)}${dot(B, 'B', 10, 8)}${dot(C, 'C', 10, -6)}${dot(D, 'D', -10, -6)}`;
  } else {
    const Oc = [70, 85], P = [215, 85], T = pt(...Oc, r - 8, 64);
    body = `<line x1="70" y1="85" x2="215" y2="85" class="seg"/><line x1="70" y1="85" x2="${f1(T[0])}" y2="${f1(T[1])}" class="seg"/><line x1="${f1(T[0])}" y1="${f1(T[1])}" x2="215" y2="85" class="seg"/>
      <path d="M${f1(T[0] + 9)} ${f1(T[1] + 4)} l5 9 l-9 4" class="arcm sq"/>
      ${glabel(Oc[0] + 28, Oc[1] - 8, L.o, askcls(L.o))}${glabel(P[0] - 65, P[1] - 9, L.p, askcls(L.p))}${dot(Oc, 'O', -2, 16)}${dot(T, 'T', 0, -8)}${dot(P, 'P', 10, 6)}`;
    return `<svg class="v-geo" viewBox="0 0 250 165" role="img" aria-label="circle"><circle cx="70" cy="85" r="50" class="cir"/>${body}</svg>`;
  }
  return `<svg class="v-geo" viewBox="0 0 220 165" role="img" aria-label="circle"><circle cx="110" cy="80" r="${r}" class="cir"/>${body}</svg>`;
}

// A sector with its radius and angle.
function sector(v) {
  const cx = 70, cy = 85, r = 62, a = (v.deg * Math.PI) / 180;
  const ex = cx + r * Math.cos(a), ey = cy - r * Math.sin(a);
  const big = v.deg > 180 ? 1 : 0;
  const [lx, ly] = pt(cx, cy, 24, v.deg / 2);
  return `<svg class="v-geo" viewBox="0 0 220 165" role="img" aria-label="sector"><circle cx="${cx}" cy="${cy}" r="${r}" class="cir faint"/>
    <path d="M${cx} ${cy} L${cx + r} ${cy} A${r} ${r} 0 ${big} 0 ${f1(ex)} ${f1(ey)} Z" class="sect"/>
    ${glabel(cx + r / 2, cy + 12, v.r, 'given')}${glabel(lx + 8, ly, v.angle, askcls(v.angle))}<circle cx="${cx}" cy="${cy}" r="3" class="hub"/></svg>`;
}

function table(v, lang) {
  const row = (cells, tag) => `<tr>${cells.map((c) => `<${tag}>${esc2(lab(c, lang))}</${tag}>`).join('')}</tr>`;
  return `<table class="v-table">${row(v.head, 'th')}${v.rows.map((r) => row(r, 'td')).join('')}</table>`;
}

function areaDiagram(v, lang) {
  const unit = lang === 'zh' ? ' 米' : ' m';
  const name = v.trapezium ? (lang === 'zh' ? '梯形' : 'Trapezium') : v.triangle ? (lang === 'zh' ? '三角形' : 'Triangle') : (lang === 'zh' ? '平行四邊形' : 'Parallelogram');
  const points = v.trapezium ? '30,106 245,106 195,24 95,24' : v.triangle ? '30,106 210,106 95,24' : '30,106 210,106 275,24 95,24';
  return `<svg class="v-geo" viewBox="0 0 300 135" role="img" aria-label="${name}">
    <polygon points="${points}" class="tri"/>
    <path d="M95 24 V106 M95 96 H105 V106" class="seg" style="stroke-width:1.5"/>
    ${glabel(125, 125, v.base + unit, 'given')}${glabel(133, 75, v.height === null ? '?' : v.height + unit, v.height === null ? 'ask' : 'given')}
    ${v.trapezium ? glabel(145, 17, v.top + unit, 'given') : ''}
  </svg>`;
}

function lineStudy(v, lang) {
  const x = (i) => 42 + i * 50;
  const y = (value) => 138 - value * 9;
  const grid = Array.from({ length: 7 }, (_, i) => `<line x1="36" x2="252" y1="${y(i * 2)}" y2="${y(i * 2)}" class="grid"/><text x="29" y="${y(i * 2) + 3}" text-anchor="end" class="tk">${i * 2}</text>`).join('');
  return `<svg class="v-geo" viewBox="0 0 260 168" role="img" aria-label="${lang === 'zh' ? '到訪人數折線圖' : 'Line graph of visits'}">
    ${grid}<path d="M36 30 V138 H252" fill="none" class="axis"/>
    <polyline points="${v.values.map((n, i) => `${x(i)},${y(n)}`).join(' ')}" class="gline" fill="none"/>
    ${v.values.map((n, i) => `<circle cx="${x(i)}" cy="${y(n)}" r="4" class="gpt"/><text x="${x(i)}" y="157" text-anchor="middle" class="plbl">${esc2(lab(v.labels[i], lang))}</text>`).join('')}
  </svg>`;
}

function compoundBars(v, lang) {
  const x = (i) => 74 + i * 81;
  const y = (n) => 151 - n * 18;
  const grid = Array.from({ length: 7 }, (_, i) => `<line x1="43" x2="285" y1="${y(i)}" y2="${y(i)}" class="grid"/><text x="37" y="${y(i) + 4}" text-anchor="end" class="tk">${i * 1000}</text>`).join('');
  const bars = v.series.map(([a, b], i) => `<rect x="${x(i) - 18}" y="${y(a)}" width="16" height="${18 * a}" rx="2" fill="#3779b4"/><rect x="${x(i) + 2}" y="${y(b)}" width="16" height="${18 * b}" rx="2" fill="#d3823f"/><text x="${x(i)}" y="170" text-anchor="middle" class="plbl">${esc2(lab(v.sites[i], lang))}</text>`).join('');
  const key = v.months.map((m, i) => `<rect x="${86 + 92 * i}" y="16" width="12" height="12" rx="2" fill="${i === 0 ? '#3779b4' : '#d3823f'}"/><text x="${104 + 92 * i}" y="26" class="plbl">${esc2(lab(m, lang))}</text>`).join('');
  return `<svg class="v-geo" viewBox="0 0 300 180" role="img" aria-label="${lang === 'zh' ? '圖書館到訪人次複合棒形圖' : 'Compound bar chart of library visits'}">${grid}<path d="M43 43 V151 H285" fill="none" class="axis"/>${bars}${key}</svg>`;
}

function pieStudy(v, lang) {
  let angle = 90;
  const end = (deg) => pt(71, 73, 61, deg).map(f1).join(' ');
  const wedges = v.parts.map((part, i) => {
    const from = end(angle);
    // pt uses a y-up angle, so the SVG arc uses the counterclockwise sweep.
    angle += part * 3.6;
    return `<path d="M71 73 L${from} A61 61 0 0 0 ${end(angle)} Z" fill="${COLS[i]}" stroke="#fff" stroke-width="2"/>`;
  }).join('');
  const legend = v.parts.map((part, i) => `<rect x="144" y="${26 + i * 27}" width="14" height="14" rx="2" fill="${COLS[i]}"/><text x="165" y="${38 + i * 27}" class="plbl">${esc2(lab(v.labels[i], lang))} ${part}%</text>`).join('');
  return `<svg class="v-geo" viewBox="0 0 275 146" role="img" aria-label="${lang === 'zh' ? '上學交通圓形圖' : 'Pie chart of school travel'}">${wedges}${legend}</svg>`;
}

export function renderVisual(v, lang, { interactive = false } = {}) {
  if (!v) return '';
  lang = v.lang || lang; // a Chinese question keeps its picture in Chinese
  switch (v.type) {
    case 'emoji': return emoji(v);
    case 'area-diagram': return areaDiagram(v, lang);
    case 'line-study': return lineStudy(v, lang);
    case 'compound-bars': return compoundBars(v, lang);
    case 'pie-study': return pieStudy(v, lang);
    case 'clock': return clock(v);
    case 'hk-scene': return hongKongScene(v, lang);
    case 'townmap': return townMap(v, lang);
    case 'cell': return cell(v);
    case 'science-shadow': return shadowDiagram(lang, interactive);
    case 'science-ramps': return rampDiagram(lang, v.differentCars);
    case 'science-eclipse': return eclipseDiagram(lang, v.solar);
    case 'coins': return coinsHtml(v.coins, lang);
    case 'prices': return prices(v);
    case 'cash': return cash(v, lang);
    case 'shop': return shop(v, lang);
    case 'coinswap': return coinswap(v);
    case 'fracbar': return fracbar(v);
    case 'rect': return rect(v);
    case 'cuboid': return cuboid(v);
    case 'circle': return circle(v);
    case 'timeline': return timeline(v, lang);
    case 'shape': return shape(v);
    case 'solid': return solid(v);
    case 'groups': return groups(v);
    case 'bars': return bars(v);
    case 'row': return row(v);
    case 'tenframe': return tenframe(v);
    case 'ruler': return ruler(v);
    case 'pictogram': return pictogram(v, lang);
    case 'barchart': return barchart(v, lang);
    case 'angle': return angle(v);
    case 'rtri': return rtri(v);
    case 'tri': return tri(v);
    case 'para': return para(v);
    case 'coord': return coord(v);
    case 'linepairs': return linePairs(v);
    case 'circ': return circ(v);
    case 'sector': return sector(v);
    case 'table': return table(v, lang);
    case 'glyph': return glyph(v);
    case 'pic': return pic(v);
    default: return '';
  }
}


// ---------------------------------------------------------------- language visuals

const escHtml = (x) => String(x).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// A big character or word in a practice square, like the 田字格 children write in.
function glyph(v) {
  const sub = v.sub ? `<small>${escHtml(v.sub)}</small>` : '';
  return `<div class="v-glyph ${v.grid === false ? 'nogrid' : ''}"><span>${escHtml(v.text)}</span>${sub}</div>`;
}

// One large picture, for naming things.
function pic(v) {
  return `<div class="v-pic" role="img" aria-label="picture">${escHtml(v.emoji)}</div>`;
}
