// Exact, printable diagrams. The practice controls only change what the model shows.
const local = (lang, zh, en) => lang === 'zh' ? zh : en;
const svg = (width, height, description, contents) =>
  `<svg class="scienceDiagram" viewBox="0 0 ${width} ${height}" role="img" aria-label="${description}">${contents}</svg>`;
const caption = (x, y, text) =>
  `<text x="${x}" y="${y}" text-anchor="middle" fill="#244336" font-size="14" font-weight="600">${text}</text>`;

function shadowScene(lang, blocked) {
  const description = blocked
    ? local(lang, '手電筒照向屏幕。不透光的卡紙擋在中間，屏幕上有一個影子。', 'A torch shines towards a screen. A card in its path blocks some light, leaving a shadow on the screen.')
    : local(lang, '卡紙已移離光束，手電筒照亮屏幕中央。', 'The card is out of the beam, so the torch lights the middle of the screen.');
  return svg(328, 132, description, `
    <rect x="1" y="1" width="326" height="130" rx="12" fill="#f0f6ee"/>
    <path d="M64 55L284 27V89L64 66Z" fill="#ffe58b"/>
    <path d="M285 22l20 12v56l-20-9z" fill="#fff6cf" stroke="#64786b" stroke-width="2"/>
    ${blocked ? '<path d="M158 53L285 45l19 3v26l-19 3-127-8Z" fill="#5e616e" opacity=".67"/>' : ''}
    <rect x="20" y="51" width="34" height="20" rx="5" fill="#32666b"/>
    <path d="M50 53l14-7v30l-14-7z" fill="#427b80" stroke="#244336" stroke-width="2"/>
    <rect x="148" y="${blocked ? 53 : 84}" width="10" height="16" rx="2" fill="#a76241" stroke="#744127" stroke-width="2"/>
    ${caption(42, 119, local(lang, '手電筒', 'Torch'))}
    ${caption(153, blocked ? 101 : 117, local(lang, '卡紙', 'Card'))}
    ${caption(292, 119, local(lang, '屏幕', 'Screen'))}
  `);
}

export function shadowDiagram(lang, interactive) {
  const blocked = shadowScene(lang, true);
  if (!interactive) return blocked;
  return `<details class="scienceModel">
    <summary>
      <span class="scienceWhenClosed">${local(lang, '移開卡紙', 'Move the card away')}</span>
      <span class="scienceWhenOpen">${local(lang, '把卡紙放回去', 'Put the card back')}</span>
      <span class="scienceModelBefore">${blocked}</span>
    </summary>
    <div class="scienceModelAfter">${shadowScene(lang, false)}</div>
  </details>`;
}

export function rampDiagram(lang, differentCars) {
  const description = differentCars
    ? local(lang, '斜板甲較低，放客貨車。斜板乙較高，放小汽車。', 'Ramp A is lower and has a van on it. Ramp B is higher and has a small car on it.')
    : local(lang, '斜板甲較低，斜板乙較高，兩塊斜板上放同一款玩具車。', 'Ramp A is lower than ramp B. The same model of toy car is on both ramps.');
  const ramp = (x, high, van) => {
    const top = high ? 61 : 78;
    return `<g transform="translate(${x} 0)">
      <path d="M12 110V${top}L143 110Z" fill="#efd5ae" stroke="#987143" stroke-width="2"/>
      <g transform="translate(17 ${top}) rotate(${high ? 20 : 13})">
        <path d="${van ? 'M0-5V-23h21l10 10h5v8Z' : 'M0-5v-8h7l6-8h12l8 8h3v8Z'}" fill="${van ? '#ad643f' : '#3d757d'}" stroke="#244336" stroke-width="2"/>
        <circle cx="8" cy="-5" r="4.5" fill="#244336"/><circle cx="28" cy="-5" r="4.5" fill="#244336"/>
      </g>
      ${caption(78, 131, high ? local(lang, '斜板乙', 'Ramp B') : local(lang, '斜板甲', 'Ramp A'))}
    </g>`;
  };
  return svg(328, 144, description, `
    <rect x="1" y="1" width="326" height="142" rx="12" fill="#f0f6ee"/>
    ${ramp(10, false, differentCars)}${ramp(163, true, false)}
  `);
}

export function eclipseDiagram(lang, solar) {
  const sun = local(lang, '太陽', 'Sun');
  const earth = local(lang, '地球', 'Earth');
  const moon = local(lang, '月球', 'Moon');
  const description = solar
    ? local(lang, '由左至右是太陽、月球和地球。月球的影子落在地球上。', 'From left to right: Sun, Moon and Earth. The Moon’s shadow falls on Earth.')
    : local(lang, '由左至右是太陽、地球和月球。地球的影子落在月球上。', 'From left to right: Sun, Earth and Moon. The Earth’s shadow falls on the Moon.');
  const globe = (x) => `<circle cx="${x}" cy="57" r="15" fill="#4281ad"/><path d="M${x - 8} 48l11-4 6 7-5 5-1 10-9 2-1-6-4-4z" fill="#9dcb87"/>`;
  const satellite = (x) => `<circle cx="${x}" cy="57" r="7" fill="#a6adb5" stroke="#535b69"/>`;
  return svg(328, 120, description, `
    <rect x="1" y="1" width="326" height="118" rx="12" fill="#f0f6ee"/>
    <path d="M86 38L294 49M86 76L294 65" stroke="#ca851e" stroke-width="2" stroke-dasharray="5 4"/>
    <circle cx="57" cy="57" r="29" fill="#ffd266" stroke="#ca851e" stroke-width="2"/>
    ${solar ? globe(278) : satellite(278)}
    <path d="${solar ? 'M165 50l109 5v4l-109 5Z' : 'M165 42L290 48v18l-125 6Z'}" fill="#343c57" opacity=".72"/>
    ${solar ? satellite(165) : globe(165)}
    <text x="164" y="18" text-anchor="middle" fill="#5b6b63" font-size="11">${local(lang, '不按比例', 'Not to scale')}</text>
    ${caption(57, 102, sun)}${caption(165, 102, solar ? moon : earth)}${caption(278, 102, solar ? earth : moon)}
  `);
}
