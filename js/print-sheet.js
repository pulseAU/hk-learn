// Letterhead shared by everything the site prints: practice papers, exam-style papers and the progress report.
import { getLang } from './i18n.js';

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const tr = (zh, en) => (getLang() === 'zh' ? zh : en);

// Same sprout-and-book mark as the page banner, drawn as SVG so it prints in colour even when background printing is off.
export function logoSvg(size = 46) {
  return `<svg class="sheetLogo" width="${size}" height="${size}" viewBox="0 0 48 48" role="img" aria-label="Learning Garden">
    <rect width="48" height="48" rx="13" fill="#e7f0e2"/>
    <path d="M24 31V17" stroke="#28563e" stroke-width="2.4" stroke-linecap="round"/>
    <path d="M24 22c-1-6-5-8-10-7 0 5 4 8 10 7z" fill="#678d43"/>
    <path d="M24 19c1-6 5-8 10-8 0 5-4 8-10 8z" fill="#39704a"/>
    <path d="M8 31.5c5-1 11-.5 16 3.2 5-3.7 11-4.2 16-3.2V40c-5-1-11-.5-16 3-5-3.5-11-4-16-3z" fill="#28563e"/>
    <path d="M24 34.7V43" stroke="#e7f0e2" stroke-width="1.4"/>
  </svg>`;
}

// title, sub: what this sheet is. fields: [{ label, value?, width? }] a blank line to write on when value is empty.
export function printHead({ title, sub = '', fields = [], note = '' }) {
  const field = (f) => `<span class="sheetField"><span>${esc(f.label)}</span>${f.value ? `<b>${esc(f.value)}</b>` : `<i style="min-width:${f.width || 9}em"></i>`}${f.suffix ? `<span>/ ${esc(f.suffix)}</span>` : ''}</span>`;
  return `<header class="sheetHead">
    <div class="sheetBrand">${logoSvg()}
      <div class="sheetWord"><b lang="zh-Hant-HK">學習樂園</b><small lang="en">LEARNING GARDEN</small></div>
      <div class="sheetTitle"><h2>${esc(title)}</h2>${sub ? `<p>${esc(sub)}</p>` : ''}</div>
    </div>
    ${fields.length ? `<div class="sheetFields">${fields.map(field).join('')}</div>` : ''}
    ${note ? `<p class="sheetNote">${esc(note)}</p>` : ''}
  </header>`;
}

export const nameDateScore = (total) => [
  { label: tr('姓名', 'Name'), width: 12 },
  { label: tr('日期', 'Date'), width: 7 },
  { label: tr('得分', 'Score'), width: 3.5, ...(total ? { suffix: total } : {}) },
];
