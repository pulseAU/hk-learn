// Letterhead shared by everything the site prints: practice papers, exam-style papers and the progress report.
import { getLang } from './i18n.js';
import { LOGO_PATHS } from './icons.js';

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const tr = (zh, en) => (getLang() === 'zh' ? zh : en);

// Same mark as the page banner, drawn as SVG so it prints in colour even when background printing is off.
export function logoSvg(size = 46) {
  return `<svg class="sheetLogo" width="${size}" height="${size}" viewBox="0 0 48 48" role="img" aria-label="AAA 三A學堂">
    ${LOGO_PATHS}
  </svg>`;
}

// title, sub: what this sheet is. fields: [{ label, value?, width? }] a blank line to write on when value is empty.
export function printHead({ title, sub = '', fields = [], note = '' }) {
  const field = (f) => `<span class="sheetField"><span>${esc(f.label)}</span>${f.value ? `<b>${esc(f.value)}</b>` : `<i style="min-width:${f.width || 9}em"></i>`}${f.suffix ? `<span>/ ${esc(f.suffix)}</span>` : ''}</span>`;
  return `<header class="sheetHead">
    <div class="sheetBrand">${logoSvg()}
      <div class="sheetWord" data-keep><b lang="zh-Hant-HK">三A學堂</b><small lang="en">AAA</small></div>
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
