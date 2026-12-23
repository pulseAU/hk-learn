// The buddies, drawn as layered, shaded vector characters. Every one shares the same 200 x 220 frame,
// the same named parts (bodyg, headg, tail, eye, mouth) and the same expression classes, so the
// animation code does not care which animal it is moving.
//
// Gradients live once in a hidden defs block (petDefs) that the app puts in the page.

// ---- shared defs ----------------------------------------------------------------------------

export const petDefs = () => `<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false"><defs>
  <radialGradient id="pgSclera" cx="45%" cy="35%" r="75%"><stop offset="0" stop-color="#fff"/><stop offset=".65" stop-color="#f1f3f8"/><stop offset="1" stop-color="#c9d0dd"/></radialGradient>
  <radialGradient id="pgShadow" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#0b1b3a" stop-opacity=".34"/><stop offset="1" stop-color="#0b1b3a" stop-opacity="0"/></radialGradient>
  ${[
    ['pgPandaW', '#ffffff', '#eceff4', '#c3cad6'],
    ['pgPandaB', '#555b68', '#262a32', '#101216'],
    ['pgFox', '#ffc06b', '#f48a2a', '#c35a10'],
    ['pgFoxW', '#ffffff', '#f6efe8', '#dccfc2'],
    ['pgTiger', '#ffc766', '#f39a24', '#bd5d0a'],
    ['pgCream', '#fffdf6', '#f6ecd8', '#dccaa8'],
    ['pgRabbit', '#ffffff', '#f4efec', '#d3c9c6'],
    ['pgPink', '#ffe1e8', '#f8a9bd', '#e07896'],
    ['pgOcto', '#e3a1ff', '#a05be6', '#5d2ea6'],
    ['pgOctoL', '#f6d0ff', '#d493fb', '#a05be6'],
    ['pgUni', '#ffffff', '#f4f2fc', '#d3cfe8'],
    ['pgGold', '#fff1a8', '#ffcf3d', '#c98a00'],
    ['pgRed', '#ff7a7a', '#e53b3b', '#a31b1b'],
    ['pgBlue', '#7fb7ff', '#3b7be8', '#1d4aa5'],
    ['pgDark', '#4a4f5c', '#262a33', '#12141a'],
    ['pgCat', '#d6dbe6', '#9aa3b8', '#626c82'],
    ['pgDog', '#f2c78e', '#cf9556', '#8f5a28'],
    ['pgBrown', '#b27a4a', '#7a4a26', '#4a2a12'],
    ['pgDrag', '#b4f09a', '#52c866', '#238644'],
    ['pgDragW', '#8fe6e0', '#3fb8c8', '#1f7d99'],
    ['pgOwl', '#d9ac75', '#a97240', '#684020'],
    ['pgOwlDk', '#b98650', '#835028', '#4c2a12'],
    ['pgFrog', '#c4f77a', '#5fc943', '#2b8426'],
  ].map(([id, a, b, c]) => `<radialGradient id="${id}" cx="40%" cy="30%" r="85%"><stop offset="0" stop-color="${a}"/><stop offset=".55" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></radialGradient>`).join('')}
  ${[
    ['ir-amber', '#ffd77a', '#e0902a', '#7a3d0c'],
    ['ir-brown', '#c98a52', '#7a4a26', '#2d1a0d'],
    ['ir-dark', '#6b5646', '#2f2219', '#0f0a07'],
    ['ir-green', '#d9f06a', '#8ab52a', '#3d5a0f'],
    ['ir-violet', '#d9b8ff', '#8e5be0', '#3a1c7a'],
    ['ir-blue', '#bfe3ff', '#4a9be8', '#164c8f'],
  ].map(([id, a, b, c]) => `<radialGradient id="${id}" cx="50%" cy="38%" r="70%"><stop offset="0" stop-color="${a}"/><stop offset=".6" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></radialGradient>`).join('')}
  <linearGradient id="pgMane" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff8fd0"/><stop offset=".5" stop-color="#b79cff"/><stop offset="1" stop-color="#6fd0ff"/></linearGradient>
  <linearGradient id="pgHorn" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#ffe9a0"/><stop offset=".5" stop-color="#ffd23f"/><stop offset="1" stop-color="#d79a00"/></linearGradient>
  <linearGradient id="pgGlass" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4b5565"/><stop offset="1" stop-color="#0d1117"/></linearGradient>
  <linearGradient id="pgCoin" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff3b0"/><stop offset=".5" stop-color="#ffc928"/><stop offset="1" stop-color="#c88400"/></linearGradient>
  <linearGradient id="pgCape" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ef4466"/><stop offset="1" stop-color="#8f1737"/></linearGradient>
</defs></svg>`;

// ---- parts shared by every animal ---------------------------------------------------------------

const eye = (cx, cy, rx, ry, iris, o = {}) => {
  const ir = Math.min(rx, ry) * (o.ir ?? 0.94);
  const y2 = cy + ry * 0.04;
  return `<g class="eye" style="transform-origin:${cx}px ${cy}px">
    ${o.sclera === false ? '' : `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="url(#pgSclera)"/>`}
    <g class="look"><circle cx="${cx}" cy="${y2}" r="${ir}" fill="url(#ir-${iris})"/><circle cx="${cx}" cy="${y2}" r="${ir * 0.48}" fill="#0a0a0f"/></g>
    <circle cx="${cx - ir * 0.36}" cy="${cy - ir * 0.38}" r="${ir * 0.3}" fill="#fff"/>
    <circle cx="${cx + ir * 0.4}" cy="${cy + ir * 0.4}" r="${ir * 0.13}" fill="#fff" opacity=".75"/>
    <path d="M${cx - rx},${cy - ry * 0.1} Q${cx},${cy - ry * 1.25} ${cx + rx},${cy - ry * 0.1}" fill="none" stroke="rgba(0,0,0,.28)" stroke-width="2" stroke-linecap="round"/>
  </g>
  <path class="ec" d="M${cx - rx},${cy + ry * 0.25} Q${cx},${cy - ry * 1.45} ${cx + rx},${cy + ry * 0.25}" fill="none" stroke="#24160f" stroke-width="3.2" stroke-linecap="round"/>`;
};

const mouth = (cx, y, w = 11, ink = '#3a2218') => `<g class="mouth">
  <path class="m-smile" d="M${cx},${y} L${cx},${y + 4} Q${cx - w * 0.45},${y + w * 0.7} ${cx - w},${y + 3} M${cx},${y + 4} Q${cx + w * 0.45},${y + w * 0.7} ${cx + w},${y + 3}" fill="none" stroke="${ink}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>
  <g class="m-open"><path d="M${cx - w},${y + 2} Q${cx},${y + w * 2.5} ${cx + w},${y + 2} Q${cx},${y + 6} ${cx - w},${y + 2}Z" fill="#5b1a2a" stroke="${ink}" stroke-width="2" stroke-linejoin="round"/><ellipse cx="${cx}" cy="${y + w * 1.12}" rx="${w * 0.5}" ry="${w * 0.3}" fill="#ff8fa6"/></g>
</g>`;

const gloss = (cx, cy, rx, ry, op = 0.5, rot = 0) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="#fff" opacity="${op}" transform="rotate(${rot} ${cx} ${cy})"/>`;
const nose = (cx, cy, w, h, fill = '#1a1c21') => `<path d="M${cx - w},${cy - h * 0.4} Q${cx},${cy - h} ${cx + w},${cy - h * 0.4} Q${cx + w * 0.8},${cy + h * 0.6} ${cx},${cy + h} Q${cx - w * 0.8},${cy + h * 0.6} ${cx - w},${cy - h * 0.4}Z" fill="${fill}"/>${gloss(cx - w * 0.3, cy - h * 0.35, w * 0.35, h * 0.2, 0.55)}`;
const cheeks = (y, dx = 46, c = '#ff9aa8') => `<ellipse cx="${100 - dx}" cy="${y}" rx="9" ry="5.5" fill="${c}" opacity=".38"/><ellipse cx="${100 + dx}" cy="${y}" rx="9" ry="5.5" fill="${c}" opacity=".38"/>`;
const whisk = (y, spread = 30) => [-1, 1].map((s) => [-4, 4].map((o) => `<path d="M${100 + s * 22},${y + o * 0.6} Q${100 + s * (22 + spread / 2)},${y + o * 2.2 - 2} ${100 + s * (22 + spread)},${y + o * 3 - 4}" fill="none" stroke="rgba(40,30,25,.45)" stroke-width="1.3" stroke-linecap="round"/>`).join('')).join('');

// ---- the animals ------------------------------------------------------------------------------------

const ANIMALS = {
  panda: {
    name: ['熊貓', 'Panda'],
    head: { top: 38, cx: 100, hat: { x: 100, y: 44, s: 1.1 }, face: { x: 100, y: 93, w: 50 }, neck: { y: 138, w: 60 } },
    body: () => `
      <ellipse cx="100" cy="146" rx="54" ry="57" fill="url(#pgPandaW)"/>
      <ellipse cx="100" cy="158" rx="36" ry="38" fill="#fff" opacity=".55"/>
      <ellipse cx="68" cy="190" rx="26" ry="17" fill="url(#pgPandaB)"/><ellipse cx="132" cy="190" rx="26" ry="17" fill="url(#pgPandaB)"/>
      ${[58, 68, 78].map((x) => `<ellipse cx="${x}" cy="196" rx="3.4" ry="4" fill="#3b404b"/>`).join('')}${[122, 132, 142].map((x) => `<ellipse cx="${x}" cy="196" rx="3.4" ry="4" fill="#3b404b"/>`).join('')}
      <g class="armL" style="transform-origin:62px 120px"><ellipse cx="50" cy="150" rx="17" ry="36" transform="rotate(12 50 150)" fill="url(#pgPandaB)"/></g>
      <g class="armR" style="transform-origin:138px 120px"><ellipse cx="150" cy="150" rx="17" ry="36" transform="rotate(-12 150 150)" fill="url(#pgPandaB)"/></g>`,
    tail: () => `<circle cx="150" cy="188" r="11" fill="url(#pgPandaW)"/>`,
    head_: () => `
      <circle cx="54" cy="52" r="20" fill="url(#pgPandaB)"/><circle cx="54" cy="54" r="10" fill="#3d424d"/>
      <circle cx="146" cy="52" r="20" fill="url(#pgPandaB)"/><circle cx="146" cy="54" r="10" fill="#3d424d"/>
      <ellipse cx="100" cy="92" rx="63" ry="55" fill="url(#pgPandaW)"/>
      ${gloss(78, 58, 22, 9, 0.5, -12)}
      <ellipse cx="73" cy="93" rx="15" ry="21" transform="rotate(28 73 93)" fill="url(#pgPandaB)"/><ellipse cx="127" cy="93" rx="15" ry="21" transform="rotate(-28 127 93)" fill="url(#pgPandaB)"/>
      ${eye(75, 94, 8, 9, 'dark', { sclera: false })}${eye(125, 94, 8, 9, 'dark', { sclera: false })}
      <ellipse cx="100" cy="115" rx="26" ry="18" fill="#fff"/><ellipse cx="100" cy="121" rx="22" ry="10" fill="#e6e9ef" opacity=".7"/>
      ${nose(100, 106, 11, 7)}
      ${mouth(100, 114, 11, '#20232a')}`,
  },

  fox: {
    name: ['狐狸', 'Fox'],
    head: { top: 50, cx: 100, hat: { x: 100, y: 52, s: 1 }, face: { x: 100, y: 88, w: 48 }, neck: { y: 134, w: 56 } },
    tail: () => `<path d="M132,186 C166,198 204,176 194,128 C190,106 174,94 160,98 C172,118 162,148 130,162Z" fill="url(#pgFox)"/>
      <path d="M194,128 C190,106 174,94 160,98 C168,108 172,118 174,128 C182,124 190,126 194,128Z" fill="url(#pgFoxW)"/>
      <path d="M140,176 C160,178 180,160 184,140" fill="none" stroke="#fff" stroke-opacity=".25" stroke-width="3" stroke-linecap="round"/>`,
    body: () => `
      <ellipse cx="100" cy="152" rx="44" ry="54" fill="url(#pgFox)"/>
      <path d="M100,112 C76,128 74,172 100,204 C126,172 124,128 100,112Z" fill="url(#pgFoxW)"/>
      <rect x="68" y="168" width="24" height="34" rx="12" fill="url(#pgFox)"/><rect x="108" y="168" width="24" height="34" rx="12" fill="url(#pgFox)"/>
      <path d="M68,192 Q80,186 92,192 Q94,206 80,206 Q66,206 68,192Z" fill="url(#pgDark)"/><path d="M108,192 Q120,186 132,192 Q134,206 120,206 Q106,206 108,192Z" fill="url(#pgDark)"/>`,
    head_: () => `
      <g class="earL" style="transform-origin:70px 56px"><path d="M52,74 L46,14 Q74,18 94,48Z" fill="url(#pgFox)"/><path d="M60,64 L56,28 Q72,32 84,50Z" fill="#3a2218"/><path d="M60,64 L58,38 Q70,42 80,54Z" fill="#7a4a3a" opacity=".6"/></g>
      <g class="earR" style="transform-origin:130px 56px"><path d="M148,74 L154,14 Q126,18 106,48Z" fill="url(#pgFox)"/><path d="M140,64 L144,28 Q128,32 116,50Z" fill="#3a2218"/><path d="M140,64 L142,38 Q130,42 120,54Z" fill="#7a4a3a" opacity=".6"/></g>
      <path d="M44,94 Q46,52 100,50 Q154,52 156,94 Q154,122 100,130 Q46,122 44,94Z" fill="url(#pgFox)"/>
      <path d="M46,98 Q64,92 86,102 Q100,110 114,102 Q136,92 154,98 Q146,128 100,134 Q54,128 46,98Z" fill="url(#pgFoxW)"/>
      <path d="M82,56 Q100,48 118,56 L110,92 Q100,100 90,92Z" fill="#ffb255" opacity=".55"/>
      ${gloss(80, 62, 18, 6, 0.4, -14)}
      ${eye(74, 90, 10, 9, 'amber')}${eye(126, 90, 10, 9, 'amber')}
      <path d="M62,82 Q74,76 86,82" fill="none" stroke="#7a3a10" stroke-width="2.4" stroke-linecap="round" opacity=".5"/><path d="M114,82 Q126,76 138,82" fill="none" stroke="#7a3a10" stroke-width="2.4" stroke-linecap="round" opacity=".5"/>
      ${nose(100, 106, 9, 6.5)}
      ${mouth(100, 113, 11, '#3a2218')}
      ${cheeks(108, 50, '#ff8a7a')}`,
  },

  tiger: {
    name: ['老虎', 'Tiger'],
    head: { top: 40, cx: 100, hat: { x: 100, y: 42, s: 1.08 }, face: { x: 100, y: 87, w: 46 }, neck: { y: 134, w: 60 } },
    tail: () => `<path d="M138,188 C184,196 204,152 178,118" fill="none" stroke="#f39a24" stroke-width="17" stroke-linecap="round"/>
      <path d="M138,188 C184,196 204,152 178,118" fill="none" stroke="#2b1608" stroke-width="17" stroke-dasharray="5 13" stroke-dashoffset="4"/>
      <path d="M178,118 L176,122" stroke="#2b1608" stroke-width="17" stroke-linecap="round"/>`,
    body: (key) => `
      <clipPath id="${key}-body"><ellipse cx="100" cy="150" rx="47" ry="55"/></clipPath>
      <ellipse cx="100" cy="150" rx="47" ry="55" fill="url(#pgTiger)"/>
      <g clip-path="url(#${key}-body)"><ellipse cx="100" cy="166" rx="26" ry="42" fill="url(#pgCream)"/>
        ${[122, 140, 158, 176].map((y) => `<path d="M48,${y} Q62,${y - 4} 74,${y + 6} Q60,${y + 8} 48,${y + 10}Z M152,${y} Q138,${y - 4} 126,${y + 6} Q140,${y + 8} 152,${y + 10}Z" fill="#2b1608"/>`).join('')}</g>
      <ellipse cx="72" cy="196" rx="22" ry="14" fill="url(#pgTiger)"/><ellipse cx="128" cy="196" rx="22" ry="14" fill="url(#pgTiger)"/>
      ${[64, 72, 80, 120, 128, 136].map((x) => `<path d="M${x},200 L${x},205" stroke="#a45a10" stroke-width="2" stroke-linecap="round"/>`).join('')}
      <path d="M60,186 L66,192 M138,186 L132,192" stroke="#2b1608" stroke-width="4" stroke-linecap="round"/>`,
    head_: (key) => `
      <g class="earL" style="transform-origin:62px 58px"><circle cx="58" cy="50" r="18" fill="url(#pgTiger)"/><circle cx="58" cy="52" r="9" fill="url(#pgCream)"/></g>
      <g class="earR" style="transform-origin:138px 58px"><circle cx="142" cy="50" r="18" fill="url(#pgTiger)"/><circle cx="142" cy="52" r="9" fill="url(#pgCream)"/></g>
      <clipPath id="${key}-head"><ellipse cx="100" cy="90" rx="59" ry="51"/></clipPath>
      <ellipse cx="100" cy="90" rx="59" ry="51" fill="url(#pgTiger)"/>
      <g clip-path="url(#${key}-head)">
        <ellipse cx="62" cy="112" rx="26" ry="18" fill="url(#pgCream)"/><ellipse cx="138" cy="112" rx="26" ry="18" fill="url(#pgCream)"/>
        <path d="M100,38 L100,62 M84,40 Q88,52 90,64 M116,40 Q112,52 110,64" stroke="#2b1608" stroke-width="5.5" stroke-linecap="round" fill="none"/>
        <path d="M38,82 L58,88 M36,96 L56,98 M40,110 L58,108 M162,82 L142,88 M164,96 L144,98 M160,110 L142,108" stroke="#2b1608" stroke-width="4.6" stroke-linecap="round"/>
      </g>
      ${gloss(80, 56, 18, 6, 0.4, -12)}
      <ellipse cx="100" cy="114" rx="27" ry="18" fill="url(#pgCream)"/>
      ${eye(78, 86, 10, 9, 'amber')}${eye(122, 86, 10, 9, 'amber')}
      ${nose(100, 103, 9.5, 7, '#c8566a')}
      ${mouth(100, 111, 11, '#4a2418')}
      ${whisk(114, 26)}`,
  },

  rabbit: {
    name: ['兔仔', 'Rabbit'],
    head: { top: 54, cx: 100, hat: { x: 100, y: 58, s: 0.86 }, face: { x: 100, y: 96, w: 44 }, neck: { y: 138, w: 54 } },
    tail: () => `<circle cx="146" cy="188" r="14" fill="url(#pgRabbit)"/>${gloss(142, 183, 5, 3, 0.7)}`,
    body: () => `
      <ellipse cx="100" cy="152" rx="46" ry="52" fill="url(#pgRabbit)"/>
      <ellipse cx="100" cy="162" rx="30" ry="34" fill="#fff" opacity=".6"/>
      <ellipse cx="68" cy="198" rx="26" ry="11" fill="url(#pgRabbit)"/><ellipse cx="132" cy="198" rx="26" ry="11" fill="url(#pgRabbit)"/>
      <ellipse cx="82" cy="184" rx="11" ry="15" fill="url(#pgRabbit)"/><ellipse cx="118" cy="184" rx="11" ry="15" fill="url(#pgRabbit)"/>
      <path d="M76,190 L76,196 M82,190 L82,196 M88,190 L88,196 M112,190 L112,196 M118,190 L118,196 M124,190 L124,196" stroke="#c9bdb8" stroke-width="1.4" stroke-linecap="round"/>`,
    head_: () => `
      <g class="earL" style="transform-origin:80px 74px"><ellipse cx="72" cy="30" rx="16" ry="48" transform="rotate(-9 72 30)" fill="url(#pgRabbit)"/><ellipse cx="72" cy="34" rx="8.5" ry="36" transform="rotate(-9 72 34)" fill="url(#pgPink)"/></g>
      <g class="earR" style="transform-origin:120px 74px"><ellipse cx="128" cy="30" rx="16" ry="48" transform="rotate(9 128 30)" fill="url(#pgRabbit)"/><ellipse cx="128" cy="34" rx="8.5" ry="36" transform="rotate(9 128 34)" fill="url(#pgPink)"/></g>
      <ellipse cx="100" cy="98" rx="52" ry="45" fill="url(#pgRabbit)"/>
      <circle cx="72" cy="112" r="21" fill="#fff" opacity=".7"/><circle cx="128" cy="112" r="21" fill="#fff" opacity=".7"/>
      ${gloss(80, 70, 18, 6, 0.6, -12)}
      ${eye(77, 97, 9, 10, 'brown')}${eye(123, 97, 9, 10, 'brown')}
      <g class="nosewig" style="transform-origin:100px 108px"><path d="M93,104 Q100,100 107,104 Q104,111 100,113 Q96,111 93,104Z" fill="#f08aa2"/>${gloss(98, 103, 3, 1.6, 0.7)}</g>
      ${mouth(100, 112, 9, '#8a5060')}
      <rect class="teeth" x="96" y="121" width="8" height="8" rx="2" fill="#fff" stroke="#d7c9c6" stroke-width="1"/>
      ${cheeks(112, 48, '#ff9fb2')}${whisk(112, 24)}`,
  },

  octopus: {
    name: ['八爪魚', 'Octopus'],
    head: { top: 34, cx: 100, hat: { x: 100, y: 40, s: 1.12 }, face: { x: 100, y: 100, w: 46 }, neck: { y: 142, w: 66 } },
    tail: () => '',
    body: () => {
      const arms = [
        ['tn1', 'M62,148 C40,168 36,190 52,202 C62,208 72,198 64,190', '#8a45d6'],
        ['tn2', 'M78,154 C70,178 66,200 84,208 C94,210 98,196 88,192', '#9650e0'],
        ['tn3', 'M100,156 C100,180 100,200 104,210', '#9b55e4'],
        ['tn4', 'M122,154 C130,178 134,200 116,208 C106,210 102,196 112,192', '#9650e0'],
        ['tn5', 'M138,148 C160,168 164,190 148,202 C138,208 128,198 136,190', '#8a45d6'],
      ];
      return arms.map(([c, d, col]) => `<g class="${c}" style="transform-origin:${c === 'tn3' ? '100px 150px' : '100px 146px'}">
        <path d="${d}" fill="none" stroke="${col}" stroke-width="19" stroke-linecap="round"/>
        <path d="${d}" fill="none" stroke="#f3caff" stroke-opacity=".35" stroke-width="7" stroke-linecap="round" transform="translate(-3 -3)"/>
        <path d="${d}" fill="none" stroke="#f7dcff" stroke-opacity=".55" stroke-width="4.4" stroke-dasharray="0 10" stroke-linecap="round" transform="translate(2 3)"/></g>`).join('');
    },
    head_: () => `
      <ellipse cx="100" cy="92" rx="60" ry="58" fill="url(#pgOcto)"/>
      <ellipse cx="100" cy="132" rx="52" ry="18" fill="#5d2ea6" opacity=".28"/>
      ${gloss(74, 54, 24, 10, 0.45, -28)}${gloss(60, 72, 6, 4, 0.4, -30)}
      ${[[132, 52, 5], [148, 70, 3.6], [118, 46, 3], [60, 108, 4]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="url(#pgOctoL)" opacity=".8"/>`).join('')}
      ${eye(76, 100, 13, 15, 'violet')}${eye(124, 100, 13, 15, 'violet')}
      ${cheeks(120, 46, '#ff7fb8')}
      ${mouth(100, 118, 11, '#3b1a5e')}`,
  },

  unicorn: {
    name: ['獨角獸', 'Unicorn'],
    head: { top: 46, cx: 100, hat: { x: 70, y: 56, s: 0.84, rot: -14 }, face: { x: 100, y: 94, w: 46 }, neck: { y: 138, w: 58 } },
    tail: () => `<g class="flow">
      <path d="M134,190 C170,200 202,176 192,138 C180,152 170,166 150,170Z" fill="url(#pgMane)"/>
      <path d="M138,186 C166,192 190,178 196,150 C184,166 164,176 144,176Z" fill="#ff9fd8" opacity=".6"/>
      <path d="M140,182 C162,186 184,172 190,152" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="2.4" stroke-linecap="round"/></g>`,
    body: () => `
      <ellipse cx="100" cy="152" rx="45" ry="53" fill="url(#pgUni)"/>
      <ellipse cx="100" cy="162" rx="28" ry="34" fill="#fff" opacity=".55"/>
      <rect x="68" y="170" width="24" height="32" rx="12" fill="url(#pgUni)"/><rect x="108" y="170" width="24" height="32" rx="12" fill="url(#pgUni)"/>
      <path d="M68,194 Q80,190 92,194 L92,202 Q80,208 68,202Z" fill="#c9bfe8"/><path d="M108,194 Q120,190 132,194 L132,202 Q120,208 108,202Z" fill="#c9bfe8"/>`,
    head_: () => `
      <g class="flow"><path d="M62,62 C42,68 36,98 46,124 C48,106 54,90 66,78Z" fill="url(#pgMane)"/><path d="M56,74 C46,88 46,106 50,116 C52,102 58,90 64,82Z" fill="#fff" opacity=".3"/>
      <path d="M138,62 C158,68 164,98 154,124 C152,106 146,90 134,78Z" fill="url(#pgMane)"/></g>
      <path d="M100,2 L88,56 L112,56Z" fill="url(#pgHorn)"/>
      <path d="M94,34 L106,28 M92,44 L108,38 M96,22 L104,18" stroke="#b97d00" stroke-opacity=".6" stroke-width="2.4" stroke-linecap="round"/>
      <g class="earL" style="transform-origin:76px 60px"><path d="M62,64 L56,22 L88,48Z" fill="url(#pgUni)"/><path d="M66,58 L62,32 L82,48Z" fill="url(#pgPink)"/></g>
      <g class="earR" style="transform-origin:124px 60px"><path d="M138,64 L144,22 L112,48Z" fill="url(#pgUni)"/><path d="M134,58 L138,32 L118,48Z" fill="url(#pgPink)"/></g>
      <ellipse cx="100" cy="92" rx="50" ry="46" fill="url(#pgUni)"/>
      <ellipse cx="100" cy="118" rx="29" ry="21" fill="#fff4f6"/><ellipse cx="100" cy="124" rx="24" ry="12" fill="#f5dde6" opacity=".6"/>
      ${gloss(80, 62, 16, 6, 0.6, -12)}
      <path d="M78,50 C66,70 82,86 98,68 C92,62 84,56 78,50Z" fill="url(#pgMane)"/><path d="M96,52 C90,66 100,74 110,62 C106,58 100,54 96,52Z" fill="#ffa6dc"/>
      ${eye(80, 96, 11, 12, 'violet')}${eye(120, 96, 11, 12, 'violet')}
      <ellipse cx="91" cy="117" rx="3.6" ry="2.6" fill="#e9a6bb"/><ellipse cx="109" cy="117" rx="3.6" ry="2.6" fill="#e9a6bb"/>
      ${mouth(100, 124, 8, '#8a5060')}
      ${cheeks(108, 46, '#ff9fc4')}`,
  },

  cat: {
    name: ['貓咪', 'Cat'],
    head: { top: 40, cx: 100, hat: { x: 100, y: 48, s: 1 }, face: { x: 100, y: 90, w: 48 }, neck: { y: 134, w: 56 } },
    tail: () => `<path d="M136,190 C186,204 206,150 174,118" fill="none" stroke="#8d97ad" stroke-width="16" stroke-linecap="round"/>
      <path d="M136,190 C186,204 206,150 174,118" fill="none" stroke="#4c566b" stroke-width="16" stroke-dasharray="5 15" stroke-dashoffset="6"/>
      <path d="M136,190 C186,204 206,150 174,118" fill="none" stroke="#fff" stroke-opacity=".22" stroke-width="4" stroke-linecap="round" transform="translate(-2 -3)"/>`,
    body: () => `
      <ellipse cx="100" cy="150" rx="44" ry="54" fill="url(#pgCat)"/>
      <ellipse cx="100" cy="162" rx="26" ry="38" fill="url(#pgCream)"/>
      ${[132, 146, 160].map((y) => `<path d="M58,${y} Q66,${y - 3} 74,${y + 4} M142,${y} Q134,${y - 3} 126,${y + 4}" stroke="#4c566b" stroke-width="3.4" stroke-linecap="round" fill="none" opacity=".7"/>`).join('')}
      <rect x="68" y="170" width="24" height="32" rx="12" fill="url(#pgCat)"/><rect x="108" y="170" width="24" height="32" rx="12" fill="url(#pgCat)"/>
      <ellipse cx="80" cy="199" rx="15" ry="9" fill="url(#pgCream)"/><ellipse cx="120" cy="199" rx="15" ry="9" fill="url(#pgCream)"/>
      <path d="M75,198 L75,203 M81,199 L81,204 M87,198 L87,203 M113,198 L113,203 M119,199 L119,204 M125,198 L125,203" stroke="#b9b0a0" stroke-width="1.3" stroke-linecap="round"/>`,
    head_: () => `
      <g class="earL" style="transform-origin:68px 60px"><path d="M48,80 L44,22 Q72,26 90,54Z" fill="url(#pgCat)"/><path d="M56,70 L54,36 Q68,40 80,56Z" fill="url(#pgPink)"/></g>
      <g class="earR" style="transform-origin:132px 60px"><path d="M152,80 L156,22 Q128,26 110,54Z" fill="url(#pgCat)"/><path d="M144,70 L146,36 Q132,40 120,56Z" fill="url(#pgPink)"/></g>
      <ellipse cx="100" cy="92" rx="60" ry="50" fill="url(#pgCat)"/>
      <path d="M100,44 L100,64 M86,46 Q90,56 92,66 M114,46 Q110,56 108,66" stroke="#4c566b" stroke-width="4.6" stroke-linecap="round" fill="none" opacity=".75"/>
      <path d="M42,88 L58,92 M42,100 L58,100 M158,88 L142,92 M158,100 L142,100" stroke="#4c566b" stroke-width="3.6" stroke-linecap="round" opacity=".6"/>
      <ellipse cx="100" cy="112" rx="30" ry="21" fill="url(#pgCream)"/>
      ${gloss(80, 60, 18, 6, 0.45, -12)}
      ${eye(76, 90, 11, 12, 'green')}${eye(124, 90, 11, 12, 'green')}
      ${nose(100, 103, 7, 5, '#ee8aa2')}
      ${mouth(100, 110, 10, '#5a3a40')}
      ${cheeks(108, 50, '#ff9fb0')}${whisk(112, 30)}`,
  },

  dog: {
    name: ['狗仔', 'Puppy'],
    head: { top: 40, cx: 100, hat: { x: 100, y: 46, s: 1.04 }, face: { x: 100, y: 90, w: 48 }, neck: { y: 134, w: 58 } },
    tail: () => `<path d="M136,184 C164,184 172,156 160,134" fill="none" stroke="#c4894a" stroke-width="15" stroke-linecap="round"/>
      <path d="M136,184 C164,184 172,156 160,134" fill="none" stroke="#fff" stroke-opacity=".2" stroke-width="4" stroke-linecap="round" transform="translate(-2 -2)"/>`,
    body: () => `
      <ellipse cx="100" cy="150" rx="46" ry="54" fill="url(#pgDog)"/>
      <ellipse cx="100" cy="162" rx="28" ry="38" fill="url(#pgCream)"/>
      <path d="M62,120 Q80,128 100,124 Q120,128 138,120 L134,134 Q100,142 66,134Z" fill="url(#pgRed)"/><circle cx="100" cy="140" r="5" fill="#ffd23f" stroke="#c88400" stroke-width="1"/>
      <rect x="66" y="170" width="26" height="32" rx="13" fill="url(#pgDog)"/><rect x="108" y="170" width="26" height="32" rx="13" fill="url(#pgDog)"/>
      <ellipse cx="79" cy="199" rx="16" ry="9" fill="url(#pgCream)"/><ellipse cx="121" cy="199" rx="16" ry="9" fill="url(#pgCream)"/>
      <path d="M73,198 L73,203 M79,199 L79,204 M85,198 L85,203 M115,198 L115,203 M121,199 L121,204 M127,198 L127,203" stroke="#b9a58a" stroke-width="1.3" stroke-linecap="round"/>`,
    head_: () => `
      <g class="earL" style="transform-origin:62px 60px"><path d="M64,50 C34,48 26,92 38,118 C58,114 70,88 70,60Z" fill="url(#pgBrown)"/><path d="M52,66 C44,80 44,96 48,108" fill="none" stroke="#fff" stroke-opacity=".22" stroke-width="3" stroke-linecap="round"/></g>
      <g class="earR" style="transform-origin:138px 60px"><path d="M136,50 C166,48 174,92 162,118 C142,114 130,88 130,60Z" fill="url(#pgBrown)"/></g>
      <ellipse cx="100" cy="92" rx="55" ry="50" fill="url(#pgDog)"/>
      <path d="M92,44 Q100,40 108,44 L106,84 Q100,90 94,84Z" fill="url(#pgCream)"/>
      <ellipse cx="100" cy="114" rx="30" ry="22" fill="url(#pgCream)"/>
      ${gloss(80, 58, 18, 6, 0.4, -12)}
      ${eye(76, 88, 10, 11, 'brown')}${eye(124, 88, 10, 11, 'brown')}
      <circle cx="66" cy="72" r="3.4" fill="#8a5524" opacity=".6"/><circle cx="134" cy="72" r="3.4" fill="#8a5524" opacity=".6"/>
      ${nose(100, 102, 12, 8)}
      ${mouth(100, 111, 11, '#3a2218')}
      ${cheeks(110, 52, '#ff9a8a')}`,
  },

  penguin: {
    name: ['企鵝', 'Penguin'],
    head: { top: 40, cx: 100, hat: { x: 100, y: 46, s: 1.04 }, face: { x: 100, y: 88, w: 46 }, neck: { y: 136, w: 62 } },
    tail: () => `<path d="M122,198 L150,208 L120,210Z" fill="url(#pgDark)"/>`,
    body: () => `
      <ellipse cx="100" cy="150" rx="50" ry="58" fill="url(#pgDark)"/>
      <ellipse cx="100" cy="160" rx="33" ry="46" fill="url(#pgPandaW)"/>
      ${gloss(84, 130, 10, 18, 0.35, 8)}
      <ellipse cx="76" cy="205" rx="20" ry="8" fill="url(#pgFox)"/><ellipse cx="124" cy="205" rx="20" ry="8" fill="url(#pgFox)"/>
      <path d="M66,206 L66,210 M76,208 L76,212 M86,206 L86,210 M114,206 L114,210 M124,208 L124,212 M134,206 L134,210" stroke="#c35a10" stroke-width="2" stroke-linecap="round"/>
      <g class="armL" style="transform-origin:56px 118px"><path d="M54,114 C30,130 24,164 32,180 C48,170 58,146 62,122Z" fill="url(#pgDark)"/></g>
      <g class="armR" style="transform-origin:144px 118px"><path d="M146,114 C170,130 176,164 168,180 C152,170 142,146 138,122Z" fill="url(#pgDark)"/></g>`,
    head_: () => `
      <ellipse cx="100" cy="90" rx="56" ry="50" fill="url(#pgDark)"/>
      ${gloss(78, 58, 20, 7, 0.28, -12)}
      <ellipse cx="76" cy="98" rx="26" ry="28" fill="url(#pgPandaW)"/><ellipse cx="124" cy="98" rx="26" ry="28" fill="url(#pgPandaW)"/><ellipse cx="100" cy="108" rx="32" ry="22" fill="url(#pgPandaW)"/>
      ${eye(76, 90, 9, 10, 'dark')}${eye(124, 90, 9, 10, 'dark')}
      <path d="M84,102 Q100,94 116,102 Q112,118 100,121 Q88,118 84,102Z" fill="url(#pgTiger)"/><path d="M86,105 Q100,110 114,105" fill="none" stroke="#bd5d0a" stroke-width="1.6" stroke-linecap="round"/>${gloss(94, 100, 6, 2.2, 0.6)}
      ${mouth(100, 123, 8, '#7a3a10')}
      ${cheeks(110, 56, '#ff9aa8')}`,
  },

  dragon: {
    name: ['小龍', 'Dragon'],
    head: { top: 38, cx: 100, hat: { x: 100, y: 44, s: 0.96 }, face: { x: 100, y: 92, w: 48 }, neck: { y: 136, w: 58 } },
    tail: () => `<path d="M136,190 C176,206 206,170 188,130" fill="none" stroke="#3aa957" stroke-width="17" stroke-linecap="round"/>
      <path d="M136,190 C176,206 206,170 188,130" fill="none" stroke="#fff" stroke-opacity=".2" stroke-width="4" stroke-linecap="round" transform="translate(-2 -3)"/>
      <path d="M188,130 L176,112 L202,118Z" fill="url(#pgGold)" stroke="#c98a00" stroke-width="1.2" stroke-linejoin="round"/>
      ${[[150, 198], [172, 196], [190, 178], [196, 154]].map(([x, y], i) => `<path d="M${x - 5},${y} L${x},${y - 11} L${x + 5},${y}Z" fill="#ffd23f" transform="rotate(${[10, 30, 70, 100][i]} ${x} ${y})"/>`).join('')}`,
    body: () => `
      <g class="armL" style="transform-origin:62px 116px"><path d="M60,120 C30,92 14,100 10,70 C34,76 52,84 66,102Z" fill="url(#pgDragW)"/><path d="M50,108 C36,96 24,92 16,82" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="2.4" stroke-linecap="round"/></g>
      <g class="armR" style="transform-origin:138px 116px"><path d="M140,120 C170,92 186,100 190,70 C166,76 148,84 134,102Z" fill="url(#pgDragW)"/><path d="M150,108 C164,96 176,92 184,82" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="2.4" stroke-linecap="round"/></g>
      <ellipse cx="100" cy="152" rx="46" ry="54" fill="url(#pgDrag)"/>
      <ellipse cx="100" cy="162" rx="28" ry="40" fill="url(#pgCream)"/>
      ${[134, 146, 158, 170, 182].map((y) => `<path d="M76,${y} Q100,${y + 6} 124,${y}" fill="none" stroke="#dccaa8" stroke-width="2.2" stroke-linecap="round"/>`).join('')}
      <rect x="66" y="172" width="26" height="30" rx="13" fill="url(#pgDrag)"/><rect x="108" y="172" width="26" height="30" rx="13" fill="url(#pgDrag)"/>
      <ellipse cx="79" cy="200" rx="16" ry="9" fill="url(#pgDrag)"/><ellipse cx="121" cy="200" rx="16" ry="9" fill="url(#pgDrag)"/>
      ${[70, 79, 88, 112, 121, 130].map((x) => `<path d="M${x},204 L${x},208" stroke="#ffd23f" stroke-width="3" stroke-linecap="round"/>`).join('')}`,
    head_: () => `
      <g class="earL" style="transform-origin:68px 56px"><path d="M62,60 Q48,34 56,16 Q76,30 82,54Z" fill="url(#pgHorn)"/></g>
      <g class="earR" style="transform-origin:132px 56px"><path d="M138,60 Q152,34 144,16 Q124,30 118,54Z" fill="url(#pgHorn)"/></g>
      ${[[88, 44], [100, 40], [112, 44]].map(([x, y]) => `<path d="M${x - 5},${y + 6} L${x},${y - 8} L${x + 5},${y + 6}Z" fill="#ffd23f"/>`).join('')}
      <ellipse cx="100" cy="92" rx="56" ry="49" fill="url(#pgDrag)"/>
      ${gloss(78, 58, 20, 7, 0.45, -12)}
      <ellipse cx="100" cy="114" rx="32" ry="22" fill="url(#pgCream)"/>
      <ellipse cx="91" cy="106" rx="2.8" ry="3.8" fill="#2a7d22"/><ellipse cx="109" cy="106" rx="2.8" ry="3.8" fill="#2a7d22"/>
      ${eye(74, 86, 11, 12, 'amber')}${eye(126, 86, 11, 12, 'amber')}
      ${mouth(100, 114, 10, '#1f5a2a')}
      ${cheeks(108, 52, '#ff9aa8')}`,
  },

  owl: {
    name: ['貓頭鷹', 'Owl'],
    head: { top: 38, cx: 100, hat: { x: 100, y: 44, s: 1 }, face: { x: 100, y: 92, w: 52 }, neck: { y: 138, w: 62 } },
    tail: () => `<path d="M124,196 L152,206 L122,208Z" fill="url(#pgOwlDk)"/>`,
    body: () => `
      <ellipse cx="100" cy="152" rx="50" ry="56" fill="url(#pgOwl)"/>
      <ellipse cx="100" cy="162" rx="32" ry="42" fill="url(#pgCream)"/>
      ${[[88, 138], [112, 138], [100, 150], [86, 162], [114, 162], [100, 174], [90, 186], [110, 186]].map(([x, y]) => `<path d="M${x - 8},${y} Q${x},${y + 9} ${x + 8},${y}" fill="none" stroke="#c9a56d" stroke-width="2.4" stroke-linecap="round"/>`).join('')}
      <g class="armL" style="transform-origin:58px 120px"><path d="M56,116 C28,132 22,172 36,190 C54,180 64,150 64,124Z" fill="url(#pgOwlDk)"/><path d="M38,150 Q46,152 52,148 M38,164 Q46,166 54,162" stroke="#fff" stroke-opacity=".25" stroke-width="2.4" fill="none" stroke-linecap="round"/></g>
      <g class="armR" style="transform-origin:142px 120px"><path d="M144,116 C172,132 178,172 164,190 C146,180 136,150 136,124Z" fill="url(#pgOwlDk)"/><path d="M162,150 Q154,152 148,148 M162,164 Q154,166 146,162" stroke="#fff" stroke-opacity=".25" stroke-width="2.4" fill="none" stroke-linecap="round"/></g>
      <ellipse cx="78" cy="206" rx="18" ry="7" fill="url(#pgFox)"/><ellipse cx="122" cy="206" rx="18" ry="7" fill="url(#pgFox)"/>
      <path d="M70,205 L70,210 M78,207 L78,212 M86,205 L86,210 M114,205 L114,210 M122,207 L122,212 M130,205 L130,210" stroke="#c35a10" stroke-width="2" stroke-linecap="round"/>`,
    head_: () => `
      <g class="earL" style="transform-origin:62px 60px"><path d="M46,74 L42,24 Q70,26 86,52Z" fill="url(#pgOwlDk)"/></g>
      <g class="earR" style="transform-origin:138px 60px"><path d="M154,74 L158,24 Q130,26 114,52Z" fill="url(#pgOwlDk)"/></g>
      <ellipse cx="100" cy="94" rx="60" ry="52" fill="url(#pgOwl)"/>
      ${gloss(78, 58, 20, 7, 0.35, -12)}
      <circle cx="74" cy="92" r="30" fill="url(#pgCream)"/><circle cx="126" cy="92" r="30" fill="url(#pgCream)"/>
      <circle cx="74" cy="92" r="30" fill="none" stroke="#c9a56d" stroke-width="3"/><circle cx="126" cy="92" r="30" fill="none" stroke="#c9a56d" stroke-width="3"/>
      ${eye(74, 92, 17, 18, 'amber')}${eye(126, 92, 17, 18, 'amber')}
      <path d="M90,100 Q100,94 110,100 Q106,116 100,120 Q94,116 90,100Z" fill="url(#pgTiger)"/>${gloss(96, 100, 4, 2, 0.6)}
      ${mouth(100, 122, 7, '#7a3a10')}
      ${cheeks(114, 56, '#ff9a8a')}`,
  },

  frog: {
    name: ['青蛙', 'Frog'],
    head: { top: 40, cx: 100, hat: { x: 100, y: 52, s: 0.9 }, face: { x: 100, y: 76, w: 56 }, neck: { y: 138, w: 66 } },
    tail: () => '',
    body: () => `
      <ellipse cx="100" cy="152" rx="48" ry="52" fill="url(#pgFrog)"/>
      <ellipse cx="100" cy="164" rx="32" ry="38" fill="url(#pgCream)"/>
      ${[[70, 138, 5], [128, 134, 4], [82, 130, 3.2], [118, 146, 3.6]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#2a7d22" opacity=".45"/>`).join('')}
      <path d="M56,170 C30,164 18,188 28,202 C44,208 64,200 70,186Z" fill="url(#pgFrog)"/><path d="M144,170 C170,164 182,188 172,202 C156,208 136,200 130,186Z" fill="url(#pgFrog)"/>
      <ellipse cx="34" cy="205" rx="22" ry="8" fill="url(#pgFrog)"/><ellipse cx="166" cy="205" rx="22" ry="8" fill="url(#pgFrog)"/>
      ${[16, 26, 36, 46, 154, 164, 174, 184].map((x) => `<circle cx="${x}" cy="208" r="3.2" fill="#58c23f"/>`).join('')}
      <g class="armL" style="transform-origin:64px 130px"><ellipse cx="62" cy="158" rx="11" ry="26" transform="rotate(14 62 158)" fill="url(#pgFrog)"/></g>
      <g class="armR" style="transform-origin:136px 130px"><ellipse cx="138" cy="158" rx="11" ry="26" transform="rotate(-14 138 158)" fill="url(#pgFrog)"/></g>`,
    head_: () => `
      <ellipse cx="100" cy="96" rx="62" ry="44" fill="url(#pgFrog)"/>
      <g class="earL" style="transform-origin:72px 62px"><circle cx="70" cy="62" r="22" fill="url(#pgFrog)"/></g>
      <g class="earR" style="transform-origin:128px 62px"><circle cx="130" cy="62" r="22" fill="url(#pgFrog)"/></g>
      ${gloss(100, 66, 24, 7, 0.3)}
      ${eye(70, 62, 15, 16, 'brown')}${eye(130, 62, 15, 16, 'brown')}
      <ellipse cx="93" cy="96" rx="2.4" ry="3.2" fill="#2a7d22"/><ellipse cx="107" cy="96" rx="2.4" ry="3.2" fill="#2a7d22"/>
      <ellipse cx="100" cy="116" rx="34" ry="18" fill="url(#pgCream)" opacity=".85"/>
      ${mouth(100, 106, 22, '#1f4a1c')}
      ${cheeks(106, 54, '#ff8fa6')}`,
  },
};

export { BUDDY_SPECIES as SPECIES } from './buddy.js';
export const speciesName = (id) => ANIMALS[id].name;

// ---- hats and clothes (drawn around 0,0 where the hat meets the head, pointing up) --------------------

const HAT_ART = {
  flower: () => `<g transform="translate(34 6) rotate(12)">${[0, 72, 144, 216, 288].map((a) => `<ellipse cx="0" cy="-10" rx="7" ry="10" fill="#ff9ec4" stroke="#e0679a" stroke-width="1" transform="rotate(${a})"/>`).join('')}<circle r="6.5" fill="#ffd54a" stroke="#d29a00" stroke-width="1"/><path d="M-4,12 Q-18,22 -26,16 Q-18,8 -4,12Z" fill="#5cb85c"/></g>`,
  cap: () => `<path d="M-36,2 Q-38,-34 0,-38 Q38,-34 36,2Z" fill="url(#pgRed)"/><path d="M-6,-37 Q4,-20 2,2 L-8,2 Q-8,-20 -6,-37Z" fill="#fff" opacity=".18"/><circle cx="0" cy="-38" r="4" fill="#a31b1b"/><path d="M14,0 Q54,-4 58,8 Q32,12 12,6Z" fill="#a31b1b"/><path d="M-36,2 Q0,10 36,2 L36,6 Q0,14 -36,6Z" fill="#8f1717"/>`,
  bow: () => `<g transform="translate(26 -4) rotate(16)"><path d="M0,0 C-8,-24 -34,-22 -32,-6 C-32,6 -12,8 0,0Z" fill="url(#pgPink)" stroke="#d1607f" stroke-width="1.2"/><path d="M0,0 C8,-24 34,-22 32,-6 C32,6 12,8 0,0Z" fill="url(#pgPink)" stroke="#d1607f" stroke-width="1.2"/><path d="M-22,-10 Q-14,-6 -6,-2 M22,-10 Q14,-6 6,-2" stroke="#fff" stroke-opacity=".55" stroke-width="2" fill="none" stroke-linecap="round"/><circle r="6.5" fill="#f0809f" stroke="#d1607f" stroke-width="1.2"/></g>`,
  tophat: () => `<ellipse cx="0" cy="-1" rx="44" ry="9" fill="#14161c"/><path d="M-27,-2 L-25,-50 Q0,-56 25,-50 L27,-2Z" fill="url(#pgDark)"/><ellipse cx="0" cy="-50" rx="25" ry="6" fill="#363b47"/><path d="M-26,-12 Q0,-6 26,-12 L26,-20 Q0,-14 -26,-20Z" fill="#c9252d"/><path d="M-17,-46 L-17,-8" stroke="#fff" stroke-opacity=".18" stroke-width="4"/>`,
  shades: (w = 48) => {
    const rx = w * 0.36, ry = w * 0.27;
    return `<g><path d="M${-w / 2 + rx},0 Q0,${-ry * 0.5} ${w / 2 - rx},0" fill="none" stroke="#0d1117" stroke-width="3"/>
      <path d="M${-w / 2 - rx},-1 L${-w / 2 - rx - 14},-4 M${w / 2 + rx},-1 L${w / 2 + rx + 14},-4" stroke="#0d1117" stroke-width="3" stroke-linecap="round"/>
      ${[-1, 1].map((s) => `<rect x="${(s * w) / 2 - rx}" y="${-ry}" width="${rx * 2}" height="${ry * 2.1}" rx="${ry * 0.8}" fill="url(#pgGlass)" stroke="#0d1117" stroke-width="2.4"/><path d="M${(s * w) / 2 - rx * 0.55},${ry * 0.15} L${(s * w) / 2 - rx * 0.1},${-ry * 0.6}" stroke="#fff" stroke-opacity=".45" stroke-width="2" stroke-linecap="round" fill="none"/>`).join('')}</g>`;
  },
  phones: () => `<path d="M-48,14 C-52,-52 52,-52 48,14" fill="none" stroke="#252a34" stroke-width="8" stroke-linecap="round"/><path d="M-48,14 C-52,-52 52,-52 48,14" fill="none" stroke="#6b7385" stroke-opacity=".5" stroke-width="2.4" stroke-linecap="round" transform="translate(0 -2)"/>${[-1, 1].map((s) => `<rect x="${s * 49 - 9}" y="4" width="18" height="30" rx="9" fill="url(#pgRed)" stroke="#6e1212" stroke-width="1.6"/><rect x="${s * 49 - 5}" y="9" width="10" height="20" rx="5" fill="#2a2f3a"/>`).join('')}`,
  grad: () => `<path d="M-26,-8 L-26,6 Q0,16 26,6 L26,-8Z" fill="#1b1e26"/><path d="M-50,-20 L0,-38 L50,-20 L0,-2Z" fill="#262a33"/><path d="M-50,-20 L0,-38 L50,-20" fill="none" stroke="#4a5060" stroke-width="1.4"/><circle cx="0" cy="-20" r="3.4" fill="#ffc928"/><path d="M0,-20 L38,-16 L40,6" fill="none" stroke="#ffc928" stroke-width="2.2"/><path d="M40,6 l-3,10 l3,-2 l3,2z" fill="#ffc928" stroke="#c88400" stroke-width="1"/>`,
  crown: () => `<path d="M-34,2 L-38,-34 L-18,-16 L0,-44 L18,-16 L38,-34 L34,2Z" fill="url(#pgGold)" stroke="#a96f00" stroke-width="1.6" stroke-linejoin="round"/><path d="M-34,-6 Q0,2 34,-6 L34,2 Q0,10 -34,2Z" fill="#e9a900"/><path d="M-20,-18 L-8,-32" stroke="#fff" stroke-opacity=".6" stroke-width="3" stroke-linecap="round"/><circle cx="-38" cy="-34" r="4.2" fill="#ff4d6d"/><circle cx="0" cy="-44" r="4.8" fill="#4da3ff"/><circle cx="38" cy="-34" r="4.2" fill="#38d39f"/><circle cx="0" cy="-6" r="3.4" fill="#ff4d6d"/>`,
};

// A hat on its own, for the shop card.
export const hatIcon = (id) => {
  if (!HAT_ART[id]) return '';
  const body = id === 'shades' ? HAT_ART.shades(48) : HAT_ART[id]();
  const view = { flower: '-20 -20 80 60', cap: '-50 -50 120 70', bow: '-20 -30 90 50', tophat: '-56 -64 112 80', shades: '-48 -22 96 44', phones: '-64 -50 128 100', grad: '-64 -48 128 72', crown: '-52 -56 104 74' }[id];
  return `<svg class="hatIcon" viewBox="${view}" aria-hidden="true">${body}</svg>`;
};

// ---- outfits, worn at the neck and back. Drawn in the pet's own coordinates, centred on x = 100 -----------

const OUTFIT_ART = {
  bowtie: (y, w) => ({ front: `<g transform="translate(100 ${y + 8}) scale(${w / 30})"><path d="M0,0 L-24,-12 L-24,12Z" fill="url(#pgRed)" stroke="#7c1020" stroke-width="1.3" stroke-linejoin="round"/><path d="M0,0 L24,-12 L24,12Z" fill="url(#pgRed)" stroke="#7c1020" stroke-width="1.3" stroke-linejoin="round"/><rect x="-5.5" y="-7" width="11" height="14" rx="3.5" fill="#a31b1b" stroke="#7c1020" stroke-width="1.2"/></g>` }),
  bell: (y, w) => ({ front: `<path d="M${100 - w},${y - 1} Q100,${y + 15} ${100 + w},${y - 1}" fill="none" stroke="#d94a4a" stroke-width="7" stroke-linecap="round"/><path d="M${100 - w},${y - 1} Q100,${y + 15} ${100 + w},${y - 1}" fill="none" stroke="#fff" stroke-opacity=".25" stroke-width="2" stroke-linecap="round"/><circle cx="100" cy="${y + 17}" r="8" fill="url(#pgGold)" stroke="#a96f00" stroke-width="1.3"/><path d="M92.5,${y + 19} L107.5,${y + 19}" stroke="#a96f00" stroke-width="1.3"/><circle cx="100" cy="${y + 22}" r="1.8" fill="#a96f00"/>` }),
  bandana: (y, w) => ({ front: `<path d="M${100 - w - 2},${y - 3} Q100,${y + 10} ${100 + w + 2},${y - 3} L100,${y + 38}Z" fill="#2f6fd6" stroke="#1b4690" stroke-width="1.4" stroke-linejoin="round"/>${[[-14, 6], [0, 8], [14, 6], [-6, 18], [8, 18], [1, 28]].map(([dx, dy]) => `<circle cx="${100 + dx * w / 30}" cy="${y + dy}" r="2.3" fill="#fff"/>`).join('')}` }),
  medal: (y, w) => ({ front: `<path d="M${100 - 13},${y - 3} L100,${y + 21} L${100 + 13},${y - 3}" fill="none" stroke="#2a6fdb" stroke-width="7" stroke-linejoin="round"/><circle cx="100" cy="${y + 27}" r="11" fill="url(#pgGold)" stroke="#a96f00" stroke-width="1.5"/><path d="M100,${y + 20} l2.6,5.2 5.7,.8 -4.1,4 1,5.7 -5.2,-2.7 -5.2,2.7 1,-5.7 -4.1,-4 5.7,-.8z" fill="#fff6c8" stroke="#a96f00" stroke-width=".8"/>` }),
  lei: (y, w) => ({ front: `<path d="M${100 - w},${y - 2} Q100,${y + 22} ${100 + w},${y - 2}" fill="none" stroke="#3f9b4b" stroke-width="3"/>${Array.from({ length: 9 }, (_, i) => { const t = i / 8, x = 100 - w + 2 * w * t, yy = y - 2 + 24 * t * (1 - t) * 2 * 0.5 * 2; const c = ['#ff7aa8', '#ffd23f', '#ff9ec4'][i % 3]; return `<g transform="translate(${x.toFixed(1)} ${yy.toFixed(1)})">${[0, 72, 144, 216, 288].map((a) => `<ellipse cx="0" cy="-4.2" rx="2.9" ry="4.2" fill="${c}" transform="rotate(${a})"/>`).join('')}<circle r="2" fill="#fff3a6"/></g>`; }).join('')}` }),
  wings: (y, w) => {
    const wing = (s) => `<path d="M${100 + s * (w - 2)},${y + 12} C${100 + s * (w + 40)},${y - 34} ${100 + s * (w + 62)},${y + 18} ${100 + s * (w + 26)},${y + 48} C${100 + s * (w + 12)},${y + 42} ${100 + s * (w + 2)},${y + 32} ${100 + s * (w - 2)},${y + 12}Z" fill="#eef5ff" stroke="#7d9bd1" stroke-width="1.8" stroke-linejoin="round"/><path d="M${100 + s * (w + 4)},${y + 18} C${100 + s * (w + 30)},${y - 6} ${100 + s * (w + 42)},${y + 14} ${100 + s * (w + 22)},${y + 38}" fill="none" stroke="#b4c8ea" stroke-width="2"/>`;
    return { back: wing(-1) + wing(1), front: '' };
  },
};

// An outfit on its own, for the shop card.
export const outfitIcon = (id) => {
  const f = OUTFIT_ART[id];
  if (!f) return '';
  const a = f(0, 30);
  const view = id === 'wings' ? '-102 -40 204 100' : id === 'medal' ? '-30 -12 60 54' : id === 'bandana' ? '-44 -14 88 58' : '-44 -16 88 54';
  return `<svg class="hatIcon outfitIcon" viewBox="${view}" aria-hidden="true"><g transform="translate(-100 0)">${a.back || ''}${a.front || ''}</g></svg>`;
};

// ---- clothes that come with growing up ---------------------------------------------------------------------

const stageGear = (stage, neck, outfit = null) => {
  if (outfit && OUTFIT_ART[outfit]) {
    const o = OUTFIT_ART[outfit](neck.y, neck.w / 2);
    return { back: o.back || '', front: o.front || '' };
  }
  if (!stage) return { back: '', front: '' };
  const y = neck.y, w = neck.w / 2;
  const scarf = `<path d="M${100 - w},${y - 2} Q100,${y + 14} ${100 + w},${y - 2} L${100 + w - 4},${y + 8} Q100,${y + 22} ${100 - w + 4},${y + 8}Z" fill="url(#pgRed)" stroke="#7c1020" stroke-width="1.2"/>
    <path d="M${100 + w - 14},${y + 10} L${100 + w - 6},${y + 34} L${100 + w - 22},${y + 28}Z" fill="url(#pgRed)" stroke="#7c1020" stroke-width="1.2"/><path d="M${100 - w + 10},${y + 4} Q100,${y + 14} ${100 + w - 10},${y + 4}" fill="none" stroke="#fff" stroke-opacity=".3" stroke-width="2"/>`;
  const cape = `<path d="M${100 - w},${y} C${100 - w - 26},${y + 12} ${100 - w - 30},${y + 34} ${100 - w - 16},${y + 50} Q100,${y + 62} ${100 + w + 16},${y + 50} C${100 + w + 30},${y + 34} ${100 + w + 26},${y + 12} ${100 + w},${y}Z" fill="url(#pgCape)"/>`;
  const badge = `<path d="M100,${y + 22} l4,8 9,1 -6.5,6 2,9 -8.5,-4.5 -8.5,4.5 2,-9 -6.5,-6 9,-1z" fill="url(#pgGold)" stroke="#a96f00" stroke-width="1"/>`;
  return { back: stage >= 2 ? cape : '', front: scarf + (stage >= 2 ? badge : '') };
};

// ---- the whole pet ------------------------------------------------------------------------------------------

let portraitId = 0;

/**
 * @param {string} id species id
 * @param {{hat?: string|null, outfit?: string|null, stage?: number, state?: string, delay?: number}} o
 */
export function petSvg(id, o = {}) {
  const a = ANIMALS[id] || ANIMALS.panda;
  const stage = o.stage || 0;
  const h = a.head;
  const gear = stageGear(stage, h.neck, o.outfit);
  const key = `pet-${++portraitId}`;
  let hat = '';
  if (o.hat && HAT_ART[o.hat]) {
    if (o.hat === 'shades') hat = `<g class="hatg" transform="translate(${h.face.x} ${h.face.y})">${HAT_ART.shades(h.face.w)}</g>`;
    else if (o.hat === 'phones') hat = `<g class="hatg" transform="translate(${h.hat.x} ${h.hat.y + 36}) scale(${h.hat.s * 1.04})">${HAT_ART.phones()}</g>`;
    else hat = `<g class="hatg" transform="translate(${h.hat.x} ${h.hat.y}) rotate(${h.hat.rot || 0}) scale(${h.hat.s})">${HAT_ART[o.hat]()}</g>`;
  }
  const bits = `<ellipse class="shd" cx="100" cy="208" rx="${58 + stage * 2}" ry="8" fill="url(#pgShadow)"/>
    ${gear.back ? `<g class="gearback">${gear.back}</g>` : ''}
    <g class="tail" style="transform-origin:132px 186px">${a.tail()}</g>
    <g class="bodyg" style="transform-origin:100px 206px">${a.body(key)}${gear.front}
      <g class="headg" style="transform-origin:100px 124px">${a.head_(key)}${hat}</g></g>`;
  const stars = stage >= 3 ? `<g class="halo"><path d="M30,40 l3,7 7,1 -5,5 1.5,7 -6.5,-3.5 -6.5,3.5 1.5,-7 -5,-5 7,-1z" fill="#ffd23f"/><path d="M172,52 l2.4,5.6 5.6,.8 -4,4 1,5.6 -5,-2.8 -5,2.8 1,-5.6 -4,-4 5.6,-.8z" fill="#ffd23f"/></g>` : '';
  return `<svg class="pet pet-${id} s-${o.state || 'idle'}" viewBox="0 0 200 220" role="img" aria-label="${a.name[1]}" style="--d:${o.delay || 0}s">${stars}${bits}</svg>`;
}

// ---- food ------------------------------------------------------------------------------------------------------

const FOOD_ART = {
  apple: `<path d="M24,14 C14,8 4,16 6,28 C8,40 16,46 24,42 C32,46 40,40 42,28 C44,16 34,8 24,14Z" fill="url(#pgRed)"/><path d="M24,14 C24,10 25,7 28,4" stroke="#6b3b17" stroke-width="2.6" fill="none" stroke-linecap="round"/><path d="M27,9 Q36,2 40,8 Q32,13 27,9Z" fill="#4caf50"/><ellipse cx="15" cy="22" rx="3.6" ry="6" fill="#fff" opacity=".45" transform="rotate(20 15 22)"/>`,
  dumpling: `<path d="M4,30 Q24,2 44,30 Q24,42 4,30Z" fill="#fff6e6" stroke="#e1c9a0" stroke-width="1.6"/><path d="M10,28 Q12,22 14,29 M17,24 Q20,18 22,26 M26,22 Q29,17 31,25 M34,25 Q36,21 38,28" fill="none" stroke="#d7b98a" stroke-width="1.8" stroke-linecap="round"/><path d="M8,32 Q24,40 40,32" fill="none" stroke="#e1c9a0" stroke-width="1.6"/><ellipse cx="18" cy="24" rx="6" ry="2.6" fill="#fff" opacity=".7"/>`,
  rice: `<path d="M24,6 Q40,26 43,38 Q24,44 5,38 Q8,26 24,6Z" fill="#fff" stroke="#d6dbe4" stroke-width="1.6"/><path d="M14,32 L34,32 L38,40 Q24,45 10,40Z" fill="#1d2a24"/><path d="M16,30 Q24,12 30,26" fill="none" stroke="#e8ecf2" stroke-width="3" stroke-linecap="round"/><circle cx="22" cy="36" r="1.2" fill="#fff" opacity=".6"/>`,
  tea: `<path d="M20,4 L26,4 L25,14 L21,14Z" fill="#ff7aa8"/><path d="M13,15 L35,15 L32,43 Q24,46 16,43Z" fill="#e8c9a0" stroke="#bd9a6c" stroke-width="1.4"/><path d="M14,22 L34,22 L32,43 Q24,46 16,43Z" fill="#b97f4b" opacity=".85"/><rect x="11" y="12" width="26" height="5" rx="2.5" fill="#fff" stroke="#d6dbe4" stroke-width="1.2"/>${[[19, 39], [25, 40], [30, 38], [22, 35], [28, 34]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.6" fill="#2a1a10"/>`).join('')}<path d="M17,24 L18,38" stroke="#fff" stroke-opacity=".5" stroke-width="2" stroke-linecap="round"/>`,
  cake: `<path d="M9,26 L39,26 L35,44 L13,44Z" fill="#ff8fb1"/><path d="M15,26 L17,44 M22,26 L22,44 M29,26 L28,44 M35,26 L33,44" stroke="#ff6f9c" stroke-width="1.6"/><path d="M8,26 Q6,18 14,18 Q14,10 24,10 Q34,10 34,18 Q42,18 40,26Z" fill="#fff6ef" stroke="#ecd2bd" stroke-width="1.4"/><circle cx="24" cy="8" r="4" fill="url(#pgRed)"/><path d="M24,5 Q26,2 29,3" stroke="#4caf50" stroke-width="1.6" fill="none"/><ellipse cx="17" cy="16" rx="4" ry="2" fill="#fff" opacity=".8"/>`,
  icecream: `<path d="M14,22 L24,46 L34,22Z" fill="#e8b568" stroke="#c48c3c" stroke-width="1.4"/><path d="M17,28 L31,28 M19,34 L29,34 M16,24 L28,42 M32,24 L20,42" stroke="#c48c3c" stroke-width="1.2"/><circle cx="24" cy="17" r="11" fill="#ffe3ec" stroke="#f3bcd0" stroke-width="1.4"/><circle cx="17" cy="21" r="8" fill="#ffc2d8"/><circle cx="31" cy="21" r="8" fill="#fff0c9"/><circle cx="24" cy="8" r="3.6" fill="url(#pgRed)"/><ellipse cx="20" cy="13" rx="3.4" ry="1.8" fill="#fff" opacity=".7"/>`,
};
export const foodIcon = (id) => `<svg class="foodIcon" viewBox="0 0 48 48" aria-hidden="true">${FOOD_ART[id] || ''}</svg>`;

export const coinIcon = (cls = '') => `<svg class="coinI ${cls}" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="11" fill="url(#pgCoin)" stroke="#a96f00" stroke-width="1.2"/><circle cx="12" cy="12" r="7.6" fill="none" stroke="#b98400" stroke-width="1.3"/><path d="M12 7.3l1.4 3 3.2.4-2.4 2.2.6 3.2-2.8-1.6-2.8 1.6.6-3.2-2.4-2.2 3.2-.4z" fill="#b98400"/><path d="M6 8 Q9 4 14 4" stroke="#fff" stroke-opacity=".7" stroke-width="1.6" fill="none" stroke-linecap="round"/></svg>`;
export const flameIcon = (cls = '') => `<svg class="flameI ${cls}" viewBox="0 0 24 28" aria-hidden="true"><path d="M12 1c1 5 6 7 6 14a6 6 0 0 1-12 0c0-3 1.6-4.6 2.8-6 .2 2 1.4 3 2.4 3C10 8 10 4 12 1z" fill="#ff7a1a"/><path d="M12 12c.8 2.6 3.4 3.6 3.4 7a3.4 3.4 0 0 1-6.8 0c0-1.8 1-2.6 1.6-3.6.4 1 1 1.4 1.4 1.4C11.4 15.4 11.2 13.6 12 12z" fill="#ffd23f"/></svg>`;
export const starIcon = (cls = '', c = '#ffd23f') => `<svg class="starI ${cls}" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1.5l3 6.6 7.2.8-5.4 4.8 1.6 7.1L12 17.2l-6.4 3.6 1.6-7.1L1.8 8.9l7.2-.8z" fill="${c}" stroke="#d59a00" stroke-width="1" stroke-linejoin="round"/></svg>`;

// ---- rooms ---------------------------------------------------------------------------------------------------------

const cloud = (x, y, s = 1, c = '#fff') => `<g transform="translate(${x} ${y}) scale(${s})"><g class="drift" style="--dx:${24 + (x % 30)}px;animation-delay:${-(x % 9)}s"><ellipse cx="0" cy="0" rx="26" ry="9" fill="${c}"/><ellipse cx="-12" cy="-6" rx="14" ry="10" fill="${c}"/><ellipse cx="8" cy="-9" rx="16" ry="12" fill="${c}"/></g></g>`;
const stars = (n, seed = 7, h = 120) => Array.from({ length: n }, (_, i) => {
  const r = (k) => { const v = Math.sin(seed * 999 + i * 77.7 + k * 13.3) * 43758.5453; return v - Math.floor(v); };
  return `<circle class="twk" cx="${(r(1) * 320).toFixed(0)}" cy="${(r(2) * h).toFixed(0)}" r="${(0.6 + r(3) * 1.4).toFixed(1)}" fill="#fff" style="animation-delay:${(-r(4) * 4).toFixed(1)}s"/>`;
}).join('');
const pine = (x, y, s = 1, snow = false) => `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-2.5" y="0" width="5" height="9" fill="#5a3a22"/><path d="M0,-34 L-14,-10 L-6,-10 L-17,6 L17,6 L6,-10 L14,-10Z" fill="#2e7d4f"/>${snow ? '<path d="M0,-34 L-6,-22 L0,-24 L6,-22Z M-9,-8 L-4,-8 L-12,2 L-17,2Z" fill="#fff" opacity=".95"/>' : ''}</g>`;

const ROOM_ART = {
  meadow: () => `<defs><linearGradient id="rmSky1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7cc8ff"/><stop offset="1" stop-color="#e5f6ff"/></linearGradient></defs>
    <rect width="320" height="200" fill="url(#rmSky1)"/><circle cx="262" cy="40" r="46" fill="#fff6b0" opacity=".35"/><circle cx="262" cy="40" r="22" fill="#ffe36b"/>
    ${cloud(60, 38, 1)}${cloud(170, 60, 0.7)}${cloud(250, 90, 0.8)}
    <path d="M0,130 Q70,90 150,122 T320,110 L320,200 L0,200Z" fill="#9bd58f"/><path d="M0,150 Q90,120 190,146 T320,138 L320,200 L0,200Z" fill="#6fbf6a"/>
    <rect y="170" width="320" height="30" fill="#59ad5a"/><path d="M0,170 Q80,160 160,170 T320,168 L320,200 L0,200Z" fill="#69bd64"/>
    <g transform="translate(262 112)"><rect x="-4" y="14" width="8" height="26" fill="#7a4a26"/><circle cx="0" cy="6" r="24" fill="#3f9d57"/><circle cx="-10" cy="0" r="14" fill="#4db36a"/><circle cx="11" cy="9" r="13" fill="#378f4d"/></g>
    ${[[30, 178, '#ff7aa8'], [58, 186, '#fff'], [92, 180, '#ffd54a'], [220, 184, '#ff7aa8'], [290, 182, '#fff']].map(([x, y, c]) => `<g transform="translate(${x} ${y})"><path d="M0,0 L0,10" stroke="#3f8f46" stroke-width="1.6"/><circle r="3.4" fill="${c}"/><circle r="1.3" fill="#ffb300"/></g>`).join('')}`,
  beach: () => `<defs><linearGradient id="rmSky2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#66c6ff"/><stop offset="1" stop-color="#d8f1ff"/></linearGradient><linearGradient id="rmSea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#32b4e6"/><stop offset="1" stop-color="#127fc0"/></linearGradient></defs>
    <rect width="320" height="200" fill="url(#rmSky2)"/><circle cx="60" cy="42" r="44" fill="#fff2a8" opacity=".4"/><circle cx="60" cy="42" r="20" fill="#ffe066"/>
    ${cloud(180, 36, 0.8)}${cloud(270, 70, 0.6)}
    <rect y="104" width="320" height="52" fill="url(#rmSea)"/><path class="wave" d="M-20,112 q20,-8 40,0 t40,0 t40,0 t40,0 t40,0 t40,0 t40,0 t40,0 t40,0" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="2.4"/><path class="wave w2" d="M-20,128 q20,-8 40,0 t40,0 t40,0 t40,0 t40,0 t40,0 t40,0 t40,0 t40,0" fill="none" stroke="#fff" stroke-opacity=".4" stroke-width="2"/>
    <path d="M0,150 Q90,138 170,150 T320,146 L320,200 L0,200Z" fill="#f4dfa1"/><path d="M0,168 Q100,158 200,168 T320,166 L320,200 L0,200Z" fill="#ecd085"/>
    <g transform="translate(272 70)"><path d="M0,90 Q-6,50 4,10" fill="none" stroke="#8a5a30" stroke-width="7" stroke-linecap="round"/>${[[-30, -4], [-20, -22], [10, -26], [30, -8], [24, 8]].map(([x, y]) => `<path d="M4,10 Q${4 + x * 0.6},${10 + y - 14} ${4 + x},${10 + y}" fill="none" stroke="#2f9e57" stroke-width="7" stroke-linecap="round"/>`).join('')}</g>
    <path d="M64,176 q8,-12 18,-2 q-6,8 -18,2z" fill="#ffc2d6" stroke="#f08aa8" stroke-width="1"/><path d="M200,182 l6,-4 l6,4 l-6,5z" fill="#ff8a5c"/>`,
  candy: () => `<defs><linearGradient id="rmSky3" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffb3dd"/><stop offset="1" stop-color="#ffeaf6"/></linearGradient></defs>
    <rect width="320" height="200" fill="url(#rmSky3)"/>${cloud(70, 40, 1, '#fff')}${cloud(200, 62, 0.8, '#ffe6f4')}${cloud(280, 30, 0.7, '#fff')}
    <path d="M0,136 Q80,104 160,132 T320,120 L320,200 L0,200Z" fill="#ffc6e1"/><path d="M0,158 Q100,134 200,156 T320,150 L320,200 L0,200Z" fill="#ff9fcb"/>
    ${[[40, 112, '#ff5c9a'], [130, 98, '#7fd6ff'], [230, 108, '#ffd24a'], [290, 122, '#b79cff']].map(([x, y, c]) => `<g transform="translate(${x} ${y})"><rect x="-1.6" y="14" width="3.2" height="40" fill="#fff" stroke="#e8c3d6" stroke-width=".8"/><circle r="16" fill="${c}"/><path d="M0,0 m-2,0 a2,2 0 1 1 4,0 a5,5 0 1 1 -10,0 a8,8 0 1 1 16,0" fill="none" stroke="#fff" stroke-opacity=".75" stroke-width="2.6"/></g>`).join('')}
    ${[[20, 176], [70, 184], [120, 172], [180, 186], [240, 176], [300, 184]].map(([x, y], i) => `<rect x="${x}" y="${y}" width="9" height="3.4" rx="1.7" fill="${['#fff', '#7fd6ff', '#ffd24a', '#b79cff'][i % 4]}" transform="rotate(${i * 35} ${x} ${y})"/>`).join('')}`,
  snow: () => `<defs><linearGradient id="rmSky4" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9fc6f2"/><stop offset="1" stop-color="#eef5ff"/></linearGradient></defs>
    <rect width="320" height="200" fill="url(#rmSky4)"/>${cloud(90, 40, 0.9, '#f3f7ff')}${cloud(240, 56, 0.7, '#f3f7ff')}
    <path d="M-10,140 L70,60 L120,112 L170,50 L240,128 L290,80 L330,140Z" fill="#b8cdea"/><path d="M70,60 L52,82 L70,76 L86,86Z M170,50 L150,76 L170,70 L190,80Z M290,80 L276,98 L290,92 L304,100Z" fill="#fff"/>
    <path d="M0,148 Q90,128 180,146 T320,140 L320,200 L0,200Z" fill="#f4f8ff"/><path d="M0,170 Q100,156 200,170 T320,166 L320,200 L0,200Z" fill="#fff"/>
    ${pine(40, 136, 1, true)}${pine(76, 144, 0.8, true)}${pine(274, 134, 1.1, true)}
    ${Array.from({ length: 26 }, (_, i) => `<circle class="fall" cx="${(i * 37) % 320}" cy="-6" r="${1.4 + (i % 3) * 0.7}" fill="#fff" style="animation-delay:${-((i * 0.53) % 6).toFixed(2)}s;animation-duration:${5 + (i % 4)}s"/>`).join('')}`,
  space: () => `<defs><linearGradient id="rmSky5" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#090f33"/><stop offset=".7" stop-color="#2a2a78"/><stop offset="1" stop-color="#4a3a96"/></linearGradient><radialGradient id="rmNeb" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#ff6fd8" stop-opacity=".45"/><stop offset="1" stop-color="#ff6fd8" stop-opacity="0"/></radialGradient><radialGradient id="rmPlanet" cx="35%" cy="30%" r="80%"><stop offset="0" stop-color="#ffd9a0"/><stop offset=".6" stop-color="#e68a4a"/><stop offset="1" stop-color="#8e3d1e"/></radialGradient></defs>
    <rect width="320" height="200" fill="url(#rmSky5)"/><circle cx="90" cy="70" r="90" fill="url(#rmNeb)"/>${stars(60, 5, 150)}
    <g transform="translate(246 56) rotate(-18)"><ellipse rx="44" ry="9" fill="none" stroke="#ffd9a0" stroke-opacity=".5" stroke-width="5"/><circle r="22" fill="url(#rmPlanet)"/><path d="M-44,0 A44,9 0 0 0 44,0" fill="none" stroke="#ffe9c4" stroke-opacity=".75" stroke-width="5"/></g>
    <circle cx="48" cy="40" r="11" fill="#cfd8ff"/><circle cx="44" cy="37" r="3" fill="#aab4e6"/>
    <path d="M0,160 Q80,142 160,158 T320,152 L320,200 L0,200Z" fill="#59518f"/><path d="M0,178 Q100,166 200,178 T320,174 L320,200 L0,200Z" fill="#403a78"/>
    ${[[60, 176, 12], [180, 184, 9], [270, 178, 11]].map(([x, y, r]) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * 0.32}" fill="#2e2a5e"/>`).join('')}`,
  castle: () => `<defs><linearGradient id="rmSky6" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffb88a"/><stop offset=".55" stop-color="#ffe0b4"/><stop offset="1" stop-color="#fff2dc"/></linearGradient></defs>
    <rect width="320" height="200" fill="url(#rmSky6)"/><circle cx="240" cy="92" r="30" fill="#fff0b5" opacity=".7"/>${cloud(70, 44, 0.9, '#fff7ee')}${cloud(220, 30, 0.7, '#fff7ee')}
    <g transform="translate(160 150)"><rect x="-70" y="-48" width="140" height="62" fill="#e9d8f5"/><rect x="-96" y="-72" width="34" height="86" fill="#d9c3ee"/><rect x="62" y="-72" width="34" height="86" fill="#d9c3ee"/><rect x="-18" y="-96" width="36" height="110" fill="#e3cff3"/>
      ${[[-79, -72], [79, -72], [0, -96]].map(([x, y]) => `<path d="M${x - 24},${y} L${x},${y - 34} L${x + 24},${y}Z" fill="#c64f6e"/><path d="M${x},${y - 34} L${x},${y - 50}" stroke="#7a4a26" stroke-width="2"/><path d="M${x},${y - 50} l14,5 l-14,5z" fill="#ffd23f"/>`).join('')}
      <path d="M-14,14 L-14,-12 Q0,-30 14,-12 L14,14Z" fill="#7a4a8a"/>${[[-79, -44], [79, -44], [0, -64]].map(([x, y]) => `<rect x="${x - 4}" y="${y}" width="8" height="14" rx="4" fill="#7a4a8a"/>`).join('')}</g>
    <path d="M0,160 Q90,140 190,158 T320,150 L320,200 L0,200Z" fill="#88c46a"/><path d="M0,178 Q110,164 220,178 T320,172 L320,200 L0,200Z" fill="#6aaf58"/>
    ${[[30, 184], [280, 186]].map(([x, y]) => `<g transform="translate(${x} ${y})"><path d="M0,0 L0,10" stroke="#3f8f46" stroke-width="1.6"/><circle r="3.6" fill="#ff7aa8"/></g>`).join('')}`,
  city: () => `<defs><linearGradient id="rmSky7" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0b1030"/><stop offset=".65" stop-color="#2a2c78"/><stop offset="1" stop-color="#6a3f98"/></linearGradient></defs>
    <rect width="320" height="200" fill="url(#rmSky7)"/>${stars(46, 11, 100)}<circle cx="262" cy="42" r="20" fill="#fff6d0"/><circle cx="270" cy="38" r="17" fill="#2a2c78" opacity=".0"/>
    ${(() => { let x = 0, i = 0, s = ''; const hs = [70, 100, 56, 120, 84, 64, 110, 76, 96, 60, 88, 104]; while (x < 320) { const w = 22 + (i % 3) * 8, h = hs[i % hs.length]; s += `<rect x="${x}" y="${158 - h}" width="${w}" height="${h + 42}" fill="${i % 2 ? '#171a4a' : '#1f2260'}"/>`; for (let wy = 158 - h + 8; wy < 150; wy += 12) for (let wx = x + 4; wx < x + w - 6; wx += 9) if ((wx * 7 + wy * 13 + i) % 5 < 2) s += `<rect class="${(wx + wy) % 4 === 0 ? 'twk' : ''}" x="${wx}" y="${wy}" width="4" height="6" fill="#ffd979" opacity=".9" style="animation-delay:${-((wx + wy) % 5)}s"/>`; x += w + 2; i++; } return s; })()}
    <rect y="170" width="320" height="30" fill="#15183e"/><path d="M0,184 L320,184" stroke="#ffd979" stroke-opacity=".55" stroke-width="2" stroke-dasharray="14 12"/>`,
};

export const ROOM_IDS = Object.keys(ROOM_ART);
export const roomSvg = (id, floorAligned = false) => `<svg class="roomsvg" viewBox="0 0 320 200" preserveAspectRatio="xMidY${floorAligned ? 'Max' : 'Mid'} slice" aria-hidden="true">${(ROOM_ART[id] || ROOM_ART.meadow)()}</svg>`;
