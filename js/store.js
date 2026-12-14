// Progress lives in the browser (localStorage) for now. Nothing leaves the device.

const KEY = 'hklearn.v1';

export function fresh() {
  return {
    v: 1,
    lang: 'zh',
    profile: null, // { name, grade, avatar }
    subject: 'maths',
    stats: {}, // skillId -> see engine.newStat
    placement: null, // { date, grade, level, byGrade }
    xp: 0,
    rounds: 0,
    stickers: [],
    days: { count: 0, last: null },
  };
}

export function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return fresh();
    return { ...fresh(), ...JSON.parse(raw) };
  } catch {
    return fresh();
  }
}

export function save(state) {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    /* private mode or full storage. The app still works for this visit. */
  }
}

export function wipe() {
  try {
    localStorage.removeItem(KEY);
  } catch {
    /* ignore */
  }
}

export const today = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};
