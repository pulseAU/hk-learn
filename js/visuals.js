// Pictures that go with questions and hints. Everything is plain SVG or HTML
// so it scales on any screen and needs no image files.

import { fmtTime } from './util.js';

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

function durLabel(min, lang) {
  const h = Math.floor(min / 60), m = min % 60;
  if (lang === 'zh') return (h ? `${h}小時` : '') + (m ? `${m}分鐘` : '');
  return (h ? `${h} h` : '') + (h && m ? ' ' : '') + (m ? `${m} min` : '');
}

function emoji(v) {
  const items = Array.from({ length: v.n }, () => `<span>${v.emoji}</span>`);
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
    return `<line x1="100" y1="100" x2="${100 + len * Math.sin(a)}" y2="${100 - len * Math.cos(a)}" class="${cls}"/>`;
  };
  return `<svg class="v-clock" viewBox="0 0 200 200" role="img" aria-label="clock"><circle cx="100" cy="100" r="96" class="face"/>${ticks}${nums}${hand(ha, 44, 'hand hour')}${hand(ma, 70, 'hand minute')}<circle cx="100" cy="100" r="5" class="hub"/></svg>`;
}

function coins(v) {
  const html = v.coins
    .map((c) => Array.from({ length: c.n }, () => `<span class="coin c${c.v}">$${c.v}</span>`).join(''))
    .join('');
  return `<div class="v-coins" role="img" aria-label="coins">${html}</div>`;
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

export function renderVisual(v, lang) {
  if (!v) return '';
  switch (v.type) {
    case 'emoji': return emoji(v);
    case 'clock': return clock(v);
    case 'coins': return coins(v);
    case 'fracbar': return fracbar(v);
    case 'rect': return rect(v);
    case 'cuboid': return cuboid(v);
    case 'circle': return circle(v);
    case 'timeline': return timeline(v, lang);
    default: return '';
  }
}
