// Small learning diagrams for Hong Kong settings. Text stays outside the artwork so it prints clearly.
const ART = {
  ferry: `<path fill="#c4e4ec" d="M0 54h124v20H0z"/>
    <path d="M4 61h26m49 2h37M16 69h26m18-2h25" stroke="#fff" stroke-width="2" stroke-linecap="round"/>
    <path d="M13 50h99l-14 13H24z" fill="#275b49"/>
    <path d="M27 31h66l8 19H21z" fill="#fff9e6"/>
    <path d="M35 24h48l8 7H29z" fill="#275b49"/>
    <path d="M56 15h8v10h-8z" fill="#a54038"/>
    <path d="M33 39h12m8 0h12m8 0h12" stroke="#326875" stroke-width="7" stroke-linecap="round"/>`,
  tram: `<path d="m11 66 102 0m-86 5h70" stroke="#657875" stroke-width="2" stroke-linecap="round"/>
    <path d="M40 14h39l7 10v35H33V24z" fill="#3b7360" stroke="#254c43" stroke-width="2"/>
    <path d="M38 28h43M38 44h43" stroke="#fcf2d0" stroke-width="10"/>
    <path d="M50 23v27m15-27v27" stroke="#3b7360" stroke-width="2"/>
    <path d="m62 13 15-10h33" fill="none" stroke="#657875" stroke-width="2" stroke-linecap="round"/>
    <circle cx="44" cy="61" r="4" fill="#273f3b"/><circle cx="75" cy="61" r="4" fill="#273f3b"/>`,
  bus: `<rect x="10" y="20" width="102" height="42" rx="8" fill="#c95243" stroke="#86342d" stroke-width="2"/>
    <path d="M16 27h90m-90 14h90" stroke="#ffedce" stroke-width="9"/>
    <path d="M33 23v24m19-24v24m19-24v24m19-24v32" stroke="#c95243" stroke-width="2"/>
    <circle cx="30" cy="63" r="7" fill="#263738"/><circle cx="91" cy="63" r="7" fill="#263738"/>`,
  train: `<path d="M10 61h104M13 67h98" stroke="#647b79" stroke-width="2" stroke-linecap="round"/>
    <path d="M11 35h86l16 14v10H11z" fill="#e7efed" stroke="#416465" stroke-width="2"/>
    <path d="M14 51h97" stroke="#c14b4a" stroke-width="5"/>
    <path d="M22 41h12m12 0h12m12 0h12m8 0h9" stroke="#376772" stroke-width="6" stroke-linecap="round"/>
    <circle cx="30" cy="61" r="4" fill="#263738"/><circle cx="95" cy="61" r="4" fill="#263738"/>`,
  market: `<path d="M20 30h84v32H20z" fill="#f7e5c5" stroke="#96705c" stroke-width="2"/>
    <path d="m20 19-8 17h100l-8-17z" fill="#e6a06c"/>
    <path d="m36 19-4 17m22-17-2 17m20-17 2 17m16-17 4 17" stroke="#fff6df" stroke-width="10"/>
    <path d="M17 59h90v10H17z" fill="#956747"/>
    <ellipse cx="36" cy="56" rx="12" ry="5" fill="#db964f"/><ellipse cx="61" cy="55" rx="11" ry="6" fill="#7f9650"/><ellipse cx="87" cy="56" rx="12" ry="5" fill="#d76d50"/>`,
  park: `<path d="M0 65q24-22 52 0 38-17 72 0v9H0z" fill="#92b685"/>
    <path d="M39 60V40m44 20V41" stroke="#6e6a42" stroke-width="5"/>
    <circle cx="39" cy="37" r="15" fill="#638b68"/><circle cx="83" cy="38" r="14" fill="#668e70"/>
    <path d="M53 63h21m-19 1v6m17-6v6" stroke="#875f46" stroke-width="3" stroke-linecap="round"/>`,
  library: `<rect x="23" y="14" width="78" height="53" rx="4" fill="#fff2d6" stroke="#97744c" stroke-width="2"/>
    <path d="M30 36h64M30 57h64" stroke="#97744c" stroke-width="3"/>
    <path d="M35 34V22m12 12V20m12 14V24m12 10V20m14 14V23M39 55V42m14 13V43m13 12V40m14 15V44" stroke="#457669" stroke-width="6"/>
    <path d="M47 34V20m24 14V20m-18 35V43m27 12V44" stroke="#c26d4e" stroke-width="6"/>`,
};

const esc = (text) => String(text).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

export function hongKongScene(v, lang) {
  if (!ART[v.scene]) return '';
  return `<figure class="v-hkScene">
    <svg viewBox="0 0 124 74" aria-hidden="true" focusable="false">
      <rect width="124" height="74" rx="9" fill="#eff6f1"/>
      <path d="M0 49 23 30l18 13 20-17 35 23 28-17v42H0z" fill="#d7e8df"/>
      ${ART[v.scene]}
    </svg>
    <figcaption>
      ${v.caption ? `<b>${esc(v.caption[lang])}</b>` : ''}
      ${v.facts?.length ? `<dl>${v.facts.map(({ label, value }) => `<div><dt>${esc(label[lang])}</dt><dd>${esc(value[lang])}</dd></div>`).join('')}</dl>` : ''}
    </figcaption>
  </figure>`;
}
