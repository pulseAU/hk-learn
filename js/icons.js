// Line icons and the site mark, drawn here so they look the same on every device.
const PATHS = {
  home: 'M4 11.5 12 4l8 7.5V20h-5.5v-5.5h-5V20H4z',
  practice: 'M4 20l1-4.5L15.5 5 19 8.5 8.5 19zM13.5 7l3.5 3.5',
  assess: 'M8 5H5.5v15.5h13V5H16M9 3.5h6v3H9zM8.5 13l2.5 2.5 4.5-5',
  play: 'M4.5 11h15v9.5h-15zM3 7.5h18V11H3zM12 7.5v13M12 7.5C8 7.5 6.800 3.5 9.300 3.5 11.300 3.5 12 7.5 12 7.5s.7-4 2.700-4c2.5 0 1.300 4-2.700 4z',
  report: 'M4 20h16M7 20v-6M12 20V6M17 20v-9',
  write: 'M5 4h9l5 5v11H5zM14 4v5h5M8.5 13h7M8.5 16.5h5',
  speak: 'M12 3.5a2.5 2.5 0 0 1 2.5 2.5v5a2.5 2.5 0 0 1-5 0V6A2.5 2.5 0 0 1 12 3.5zM6.5 11a5.5 5.5 0 0 0 11 0M12 16.5V20M9 20h6',
  map: 'M4 6l5.5-2 5 2L20 4v14l-5.5 2-5-2L4 20zM9.5 4v14M14.5 6v14',
  shop: 'M12 3.5l2.5 5.300 5.700.8-4.100 4 1 5.800L12 16.600l-5.100 2.800 1-5.800-4.100-4 5.700-.8z',
  exam: 'M12 7.5v5l3 2M12 3.5a8.5 8.5 0 1 0 0 17 8.5 8.5 0 0 0 0-17z',
};
export const icon = (id) => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="${PATHS[id]}"/></svg>`;

// One small tile per subject, used wherever a subject is named.
const MARKS = { maths: '÷', chinese: '文', english: 'Aa', science: '<svg viewBox="0 0 24 24"><path d="M9.5 4h5M10.5 4v6L5.5 19h13l-5-9V4M8 15h8"/></svg>',
  humanities: '<svg viewBox="0 0 24 24"><path d="M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16zM4 12h16M12 4c3 2.5 3 13.5 0 16M12 4c-3 2.5-3 13.5 0 16"/></svg>', putonghua: '話' };
export const subjectIcon = (id) => `<span class="subjIcon s-${id}" aria-hidden="true">${MARKS[id]}</span>`;

// The site mark is three A shapes climbing like steps.
export const LOGO_PATHS = `<rect width="48" height="48" rx="11" fill="#1f5a41"/>
    <g fill="none" stroke-linecap="round" stroke-linejoin="round" stroke-width="3.4">
      <path d="M7 38l5-12 5 12M9 34h6" stroke="#9fd0b0"/><path d="M17.5 38l6-17 6 17M20 32.5h7" stroke="#d3ecd9"/><path d="M29 38l6.5-26L42 38M31 30.5h9" stroke="#f4c542"/>
    </g>`;
export const logo = (size = 36) => `<svg class="mark" width="${size}" height="${size}" viewBox="0 0 48 48" aria-hidden="true">${LOGO_PATHS}</svg>`;
