// Progress lives in the browser (localStorage). Nothing leaves the device unless a parent signs in, when
// sync.js keeps a copy on the server as well.
// Several children can share one browser. Each has their own record under hklearn.p.<id>,
// and hklearn.profiles remembers which one is active.

import { newBuddy, normalise } from './buddy.js';
import { freshBank } from './streak.js';

// A preview copy served from a /v2/ folder keeps its own profiles, so it never touches the live site's data.
const NS = typeof location !== 'undefined' && /\/v2\//.test(location.pathname) ? 'hklearn2' : 'hklearn';
const LEGACY = `${NS}.v1`; // the single profile record from before profiles existed
const META = `${NS}.profiles`;
const dataKey = (id) => `${NS}.p.${id}`;

export function fresh() {
  return {
    v: 1,
    lang: 'zh',
    profile: null, // { name, grade, avatar }
    subject: 'maths',
    stats: {}, // skillId -> see engine.newStat
    assessments: {},
    assessmentDraft: null,
    lastAssessmentKey: null,
    placements: {}, // subject -> { date, grade, level, foundation, byGrade }
    xp: 0,
    rounds: 0,
    stickers: [],
    mission: null, // today's mission, see mission.js
    log: {}, // day -> { rounds, xp }, about five weeks
    days: { count: 0, last: null },
    streakBank: freshBank(), // freezes and which milestones are paid, see streak.js
    buddy: newBuddy(),
  };
}

const get = (k) => { try { return localStorage.getItem(k); } catch { return null; } };
const put = (k, v) => { try { localStorage.setItem(k, v); } catch { /* private mode or full storage */ } };
const drop = (k) => { try { localStorage.removeItem(k); } catch { /* ignore */ } };
const newId = () => 'p' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);

// What has and has not reached the server. For each child: owner is the account it was saved to, version is
// the server version last seen, rev counts changes made here and clean is the last rev the server has.
const SYNC = `${NS}.sync`;
let onChange = () => {};
export const onStoreChange = (fn) => { onChange = fn; };
export function readSync() {
  const empty = { kids: {}, deletions: [] };
  try { return { ...empty, ...JSON.parse(get(SYNC) || '{}') }; } catch { return empty; }
}
export const writeSync = (s) => put(SYNC, JSON.stringify(s));

function readData(id) {
  try {
    const raw = get(dataKey(id));
    if (!raw) return null;
    const d = { ...fresh(), ...JSON.parse(raw) };
    // Records from before there were several subjects held one placement, and it was for maths.
    if (d.placement) { d.placements = { maths: d.placement, ...d.placements }; }
    delete d.placement;
    d.buddy = normalise(d.buddy);
    return d;
  } catch {
    return null;
  }
}

function meta() {
  try {
    const m = JSON.parse(get(META) || 'null');
    if (m && Array.isArray(m.ids) && m.ids.length && m.ids.includes(m.active)) return m;
  } catch { /* fall through */ }
  // First run, or an older single profile to carry over.
  const id = newId();
  const old = get(LEGACY);
  if (old) { put(dataKey(id), old); drop(LEGACY); }
  const m = { active: id, ids: [id] };
  put(META, JSON.stringify(m));
  return m;
}

const writeMeta = (m) => put(META, JSON.stringify(m));

export function load() {
  const m = meta();
  return readData(m.active) || fresh();
}

export function save(state) {
  const id = meta().active;
  const next = JSON.stringify(state);
  if (next === get(dataKey(id))) return;
  put(dataKey(id), next);
  const sync = readSync();
  const kid = sync.kids[id] || { owner: null, version: 0, rev: 0, clean: 0 };
  kid.rev += 1;
  sync.kids[id] = kid;
  writeSync(sync);
  onChange();
}

export function listProfiles() {
  const m = meta();
  return m.ids
    .map((id) => ({ id, d: readData(id) }))
    .filter((x) => x.d && x.d.profile)
    .map((x) => ({ id: x.id, name: x.d.profile.name, avatar: x.d.profile.avatar, grade: x.d.profile.grade, active: x.id === m.active }));
}

// Drops profiles that were started but never finished, apart from the one in use.
function tidy(m) {
  m.ids = m.ids.filter((id) => id === m.active || (readData(id) && readData(id).profile));
}

export function switchProfile(id) {
  const m = meta();
  if (!m.ids.includes(id)) return;
  const old = m.active;
  m.active = id;
  if (old !== id) m.ids = m.ids.filter((x) => x !== old || (readData(old) && readData(old).profile));
  tidy(m);
  writeMeta(m);
}

export function addProfile() {
  const m = meta();
  const id = newId();
  m.ids.push(id);
  const prev = m.active;
  m.active = id;
  tidy(m);
  writeMeta(m);
  return prev;
}

function forget(id) {
  const m = meta();
  drop(dataKey(id));
  m.ids = m.ids.filter((x) => x !== id);
  if (m.active === id || !m.ids.length) {
    const next = m.ids.find((x) => readData(x) && readData(x).profile);
    if (next) m.active = next;
    else { m.active = newId(); m.ids = [...m.ids, m.active]; }
  }
  writeMeta(m);
}

// Removes the active child's record and moves to another child if there is one.
export function removeActive() {
  const id = meta().active;
  const sync = readSync();
  const kid = sync.kids[id];
  if (kid && kid.owner) sync.deletions.push({ id, owner: kid.owner });
  delete sync.kids[id];
  writeSync(sync);
  forget(id);
  onChange();
}

// The next four are for sync.js. They work on any child, not only the one in use.
export const childIds = () => meta().ids.filter((id) => readData(id)?.profile);
export const readChild = (id) => readData(id);

export function writeChild(id, data) {
  const m = meta();
  put(dataKey(id), JSON.stringify(data));
  if (!m.ids.includes(id)) m.ids.push(id);
  if (!readData(m.active)?.profile) m.active = id;
  writeMeta(m);
}

export function dropChild(id) {
  const sync = readSync();
  delete sync.kids[id];
  writeSync(sync);
  forget(id);
}

// After an account is deleted the records stay on this device, but belong to nobody.
export function disown() {
  writeSync({ kids: {}, deletions: [] });
}

export const today = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};
