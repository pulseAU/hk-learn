// The interface. One page, hash routing, no build step.

import { load, save, removeActive, listProfiles, switchProfile, addProfile } from './store.js';
import { account, startAccount, signOut, deleteAccount, googleButton } from './account.js';
import { t, L, setLang, getLang, gradeName, stageName } from './i18n.js';
import { makeRng, fmtNum } from './util.js';
import { SUBJECTS, STRANDS, SKILL_BY_ID, GRADES, stageOf, subjectsFor, skillsOfGrade } from './skills/index.js';
import { topicLabel } from './skills/topics.js';
import { isArrange, isComplete, slots, tap } from './answers.js';
import { TAGS } from './tags.js';
import { renderVisual } from './visuals.js';
import * as B from './buddy.js';
import * as Pets from './pets.js';
import * as Sfx from './sfx.js';
import { bi } from './util.js';
import {
  Placement, PracticeRound, placementSummary, roundSummary, recordAnswer, status,
  speedStatus, targetSecs, COMBO_AT, COMBO_BONUS, QUICK_COINS,
  STICKERS, nextSticker, touchDay, recurringSlips, focusSkills,
} from './engine.js';

import { questionVoice, speechText } from './question-speech.js';
import * as Mi from './mission.js';
import * as St from './streak.js';


import { assessmentLength, assessmentQuestions, assessmentResult, assessmentStrands, assessmentTopics, examPaper, paperTopics } from './assessment.js';
import { assessmentSummary, evidenceCard, subjectProgressCard } from './parent-view.js';
import { ZONES, zoneView } from './zones.js';
import { assessmentNav, examStartView, paperView, pastPapersView, writtenPaperView } from './assessment-view.js';
import { printHead } from './print-sheet.js';
import { createWriting } from './writing.js';
import { createSpeaking } from './speaking.js';
import { CATALOG, STARTER, TIERS, VOUCHERS, stickerFor, tierOf } from './stickershop.js';
import { WRITTEN_PAPERS } from './written-papers.js';

const app = document.getElementById('app');
let S = load();
setLang(S.lang);

let session = null; // the quiz in progress
let lastResult = null; // what the result screen shows
let ui = { welcome: null, editing: false, confirmReset: false, q: null, stage: {} };

const framed = (() => { try { return window.self !== window.top; } catch { return true; } })();
// The profile picture is a sticker. Older profiles stored an animal, which maps to the sticker in the same
// place in the first set of stickers so every child still has a picture.
const OLD_AVATARS = ['🐼', '🦊', '🐯', '🐰', '🐙', '🦄', '🐱', '🐶', '🐧', '🐲', '🦉', '🐸'];
const picOf = (a) => (a === STARTER || stickerFor(a) ? a : STICKERS[OLD_AVATARS.indexOf(a)]?.emoji || STARTER);
const avatar = (a, size = '') => `<span class="pic ${size} ${stickerFor(picOf(a))?.tier || ''}" aria-hidden="true">${picOf(a)}</span>`;
// The stickers this child owns. A record from before the shop keeps its picture and the stickers it had collected.
function owned() {
  if (!S.owned) {
    const had = (S.stickers || []).map((id) => STICKERS.find((x) => x.id === id)?.emoji);
    S.owned = [...new Set([STARTER, S.profile && picOf(S.profile.avatar), ...had].filter(Boolean))];
  }
  return S.owned;
}
const todayKey = () => B.dayKey();
const yesterdayKey = () => { const d = new Date(); d.setDate(d.getDate() - 1); return B.dayKey(d); };
const dayKeys = () => { const d = new Date(); d.setDate(d.getDate() - 2); return { today: todayKey(), yesterday: yesterdayKey(), dayBefore: B.dayKey(d) }; };
const bank = () => S.streakBank || (S.streakBank = St.freshBank());
const streakShown = () => St.shown(S.days, bank(), dayKeys());
let pendingStreak = null;
const latestPaper = (subject) => Object.values(S.assessments || {}).filter((r) => r.subject === subject).sort((a, b) => (b.completedAt || 0) - (a.completedAt || 0))[0] || null;
function mission() {
  const day = todayKey();
  const next = Mi.ensureMission(S.mission, {
    day, subject: S.subject, placed: !!plc(),
    pick: () => Mi.chooseSkill({ day, skills: SUBJECTS[S.subject].skills, stats: S.stats, status, latestPaper: latestPaper(S.subject), grade: S.profile.grade }),
  });
  if (next !== S.mission) { S.mission = next; persist(); }
  return S.mission;
}
// Ticks a step off. Pays the bonus when it was the last one. Returns what happened, or null if nothing changed.
function missionStep(step) {
  if (!S.profile) return null;
  const r = Mi.finishStep(mission(), step);
  if (!r.changed) return null;
  S.mission = r.m;
  if (r.bonus) studyEarn(r.bonus);
  persist();
  return { step, bonus: r.bonus, complete: Mi.isComplete(r.m), count: Mi.doneCount(r.m) };
}
let toastTimer = 0;
function missionToast(r) {
  if (!r) return;
  document.querySelector('.toast')?.remove();
  const el = document.createElement('div');
  el.className = 'toast'; el.setAttribute('role', 'status');
  el.textContent = r.complete ? label(`🎉 今日任務完成！+${r.bonus} 金幣`, `🎉 Mission complete! +${r.bonus} coins`) : label(`✅ 任務完成 ${r.count}/3`, `✅ Mission step done ${r.count}/3`);
  document.body.appendChild(el);
  if (r.complete) confetti(40, 1.3);
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.remove(), 3200);
  app.querySelector('.statusBar')?.replaceWith(Object.assign(document.createElement('div'), { innerHTML: statusBar() }).firstElementChild || '');
}
const CI = Pets.coinIcon();
const FI = Pets.flameIcon();

const BT = {
  tummy: bi('飽肚度', 'Tummy'),
  visit: bi('前往獎勵屋', 'Go to Rewards'),
  title: bi('獎勵屋', 'Rewards'),
  back: bi('返回', 'Back'),
  claw: bi('夾公仔機', 'Claw machine'),
  peg: bi('轉盤抓寶', 'Spin & Grab'),
  rainbow: bi('掟彩虹', 'Rainbow toss'),
  coins: bi('金幣', 'Coins'),
  power: bi('力量', 'Power'),
  stage: bi('階段', 'Stage'),
  happy: bi('精神飽滿', 'Happy'),
  hungry: bi('想食小食', 'Fancies a snack'),
  sleepy: bi('睏睏的，等你回來', 'Sleepy, waiting for you'),
  earn: bi('做練習、答對題目就可以賺金幣。', 'Answer questions to earn coins.'),
  dressing: (n) => bi(`幫${n}揀服飾`, `Dressing ${n}`),
  growing: (n) => bi(`幫${n}成長`, `Growing up ${n}`),
  peckish: bi('有點肚餓', 'Peckish'),
  fed: bi('飽足', 'Satisfied'),
  tooFull: (name) => bi(`${name}已經食飽了。`, `${name} is already full.`),
  fedBuddy: (name, full) => bi(`餵了${name}！飽肚度 ${full}%。`, `Fed ${name}. Fullness is now ${full}%.`),
  foodLabel: (name, cost) => bi(`${name}，${cost} 金幣`, `${name}, ${cost} coins`),
  buy: bi('買', 'Buy'),
  feedBtn: bi('餵', 'Feed'),
  wear: bi('戴上', 'Wear'),
  takeOff: bi('脫下', 'Take off'),
  wearing: bi('戴着', 'Wearing'),
  owned: bi('已擁有', 'Owned'),
  use: bi('使用', 'Use'),
  inUse: bi('使用中', 'In use'),
  short: (n) => bi(`還差 ${n} 金幣`, `${n} more coins`),
  xpNeed: (n) => bi(`還差 ${n} 經驗值`, `${n} more XP`),
  growBtn: bi('長大！', 'Grow up!'),
  maxed: bi('已經是最強形態', 'Fully grown'),
  growNote: bi('需要足夠經驗值和金幣。', 'Needs enough XP and coins.'),
  nextStage: bi('下一階段', 'Next stage'),
  yum: bi('好味！', 'Yum!'),
  grew: (n) => bi(`長大了，變成${n}！`, `Grew up into a ${n}!`),
  daily: bi('今日第一課獎勵', 'First round today'),
  streak: bi('連勝', 'Streak'),
  bonusAt: (n) => bi(`${n} 題有獎`, `Bonus at ${n}`),
  milestone: (n, c) => bi(`連續答對 ${n} 題！額外 +${c} 金幣`, `${n} in a row! +${c} bonus coins`),
  coinsEarned: (n) => bi(`+${n} 金幣`, `+${n} coins`),
};
const bt = (k, ...a) => L(typeof BT[k] === 'function' ? BT[k](...a) : BT[k]);


// ---------------------------------------------------------------- helpers

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
// {3/4} becomes a stacked fraction. Everything else is escaped text.
// Fractions are written {n/d} and powers ^{n}. Both turn into proper maths layout.
const rich = (s) => esc(s)
  .replace(/\{([^{}/]+)\/([^{}/]+)\}/g, (_, n, d) => `<span class="frac"><span>${n}</span><span>${d}</span></span>`)
  .replace(/\^\{([^{}]+)\}/g, (_, e) => `<sup>${e}</sup>`);
const go = (hash) => { if (location.hash === hash) route(); else location.hash = hash; };
const pick = (arr, seed) => arr[Math.abs(seed) % arr.length];
const hashCode = (s) => [...String(s)].reduce((a, c) => (a * 31 + c.charCodeAt(0)) | 0, 7);

function persist() { save(S); }
// Coins from studying go in the purse and are also counted towards the vouchers. Game prizes are not.
function studyEarn(n) {
  S.buddy = B.earn(S.buddy, n);
  S.study = (S.study || 0) + n;
}

function toast(text) {
  document.querySelector('.toast')?.remove();
  const el = document.createElement('div');
  el.className = 'toast'; el.setAttribute('role', 'status');
  el.textContent = text;
  document.body.appendChild(el);
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.remove(), 3200);
}
// Points earned outside a quiz, such as winning a prize or finishing a piece of writing.
function awardPoints(points) {
  S.xp += points;
  persist();
  toast(label(`⭐ +${points} 分`, `⭐ +${points} points`));
}
const speaking = createSpeaking({
  getState: () => S,
  shell: (...args) => shell(...args),
  esc: (x) => esc(x),
  label: (zh, en) => label(zh, en),
  say: (text) => { if (canRead) speakQuestion({ readAloud: { text, lang: 'pth' } }); else toast(label('這部裝置未能朗讀', 'This device can’t read aloud')); },
});
const writing = createWriting({
  getState: () => S,
  persist,
  account,
  childId: () => listProfiles().find((p) => p.active)?.id || '',
  shell: (...args) => shell(...args),
  esc: (v) => esc(v),
  label: (zh, en) => label(zh, en),
  go: (hash) => go(hash),
  toast,
  award: awardPoints,
});

// ---------------------------------------------------------------- parent account
// Shown only where there is a server to save to. The slot is filled in once that is known.
const accountLink = () => (account.clientId
  ? `<button class="linkbtn" data-act="account">${account.parent ? label('家長帳戶（已登入）', 'Parent account (signed in)') : label('家長登入，儲存進度', 'Parent sign in to save progress')}</button>`
  : '');
const accountSlot = () => `<span class="accountSlot" data-account-slot>${accountLink()}</span>`;
const saveState = () => ({
  saving: label('正在儲存……', 'Saving…'),
  saved: label('進度已儲存到你的帳戶。', 'Progress is saved to your account.'),
  offline: label('暫時未能連線。進度仍儲存在這部裝置，稍後會再試。', "Can't connect just now. Progress is still saved on this device and will be sent later."),
}[account.state] || '');

function renderAccount(message = '') {
  if (!account.clientId) return go(S.profile ? '#home' : '#welcome');
  const signedIn = !!account.parent;
  shell(`
    <section class="card accountCard">
      <h1>${label('家長帳戶', 'Parent account')}</h1>
      ${signedIn ? `
        <p>${label('已登入', 'Signed in as')} <b>${esc(account.parent.email)}</b></p>
        <p class="muted" data-save-state role="status">${saveState()}</p>
        <p class="muted">${label('在其他裝置用同一個 Google 帳戶登入，便可繼續進度。', 'Sign in with the same Google account on another device to carry on.')}</p>
        <div class="row"><button class="btn soft" data-act="sign-out">${label('登出', 'Sign out')}</button></div>
        <p class="tiny muted">${label('登出後，這部裝置上的進度仍會保留。', 'Progress stays on this device after you sign out.')}</p>`
      : `
        <p>${label('登入後，小朋友的進度會儲存到你的帳戶，換手機或平板也可以繼續。', "Sign in to save your child's progress to your account and carry on from another phone or tablet.")}</p>
        <p class="muted">${label('這部裝置上所有未屬於其他帳戶的小朋友資料，會上載到你的帳戶。', "Children's records on this device that don't belong to another account will be uploaded to yours.")}</p>
        <div id="googleButton" class="googleButton"></div>`}
      <p class="tiny" data-account-error role="alert">${message}</p>
      <p class="tiny"><a href="privacy.html" target="_blank" rel="noopener">${label('私隱說明', 'Privacy notice')}</a></p>
      ${signedIn ? (ui.confirmDelete
        ? `<p class="confirm">${label('刪除帳戶和伺服器上的所有進度？這部裝置上的紀錄會保留。', 'Delete your account and all progress on the server? Records on this device are kept.')} <button class="linkbtn danger" data-act="account-delete-yes">${label('刪除', 'Delete')}</button> <button class="linkbtn" data-act="account-delete-no">${label('取消', 'Cancel')}</button></p>`
        : `<button class="linkbtn danger" data-act="account-delete-ask">${label('刪除帳戶', 'Delete account')}</button>`) : ''}
      <div class="row"><button class="btn ghost" data-act="account-back">${label('返回', 'Back')}</button></div>
    </section>`, 'accountPage');
  if (!signedIn) {
    const failed = () => {
      const out = app.querySelector('[data-account-error]');
      if (out) out.innerHTML = label('登入失敗，請檢查網絡後再試。', "Sign in didn't work. Check your connection and try again.");
    };
    googleButton(document.getElementById('googleButton'), getLang(), () => { if (location.hash === '#account') route(); }, failed);
  }
}

// ---------------------------------------------------------------- account menu
// The child's own buddy sits top right and opens everything about who is using the site.
function meButton() {
  const page = (location.hash.match(/^#(\w+)/) || [])[1] || 'home';
  if (!S.profile || page === 'welcome' || page === 'quiz' || location.hash === '#assessments/exam') return '';
  return `<button class="meButton ${account.parent ? 'signedIn' : ''}" data-act="me" aria-label="${label('我的帳戶', 'My account')}"${page === 'me' ? ' aria-current="page"' : ''}>${avatar(S.profile.avatar, 'sm')}</button>`;
}

function renderMe() {
  shell(`
    <section class="card meCard">
      <div class="meWho">${avatar(S.profile.avatar, 'lg')}<div><h1>${esc(childName())}</h1><p class="muted">${esc(gradeName(S.profile.grade))}</p></div></div>
      <button class="btn soft" data-act="edit-profile">${label('更改名字、年級或頭像', 'Change name, grade or picture')}</button>
    </section>
    ${profileStrip()}
    <section class="card meCard">
      <h2>${label('家長', 'For parents')}</h2>
      ${account.parent ? `<p class="muted">${label('已登入', 'Signed in as')} <b>${esc(account.parent.email)}</b></p>` : ''}
      ${accountSlot()}
      <button class="linkbtn" data-act="report">${label('查看學習報告', 'See the learning report')}</button>
    </section>`, 'mePage');
}

// Another device's progress has arrived, so read the record again before anything saves over it.
function pulled() {
  const lang = getLang();
  S = load();
  if (!S.profile) S.lang = lang;
  setLang(S.lang);
  session = null; lastResult = null; // a half finished round belongs to the old record
  ui.welcome = null; ui.editing = false; ui.q = null;
  if (location.hash === '#welcome' && S.profile) return go('#home');
  route();
}

function accountChanged() {
  document.querySelectorAll('[data-account-slot]').forEach((el) => { el.innerHTML = accountLink(); });
  document.querySelector('.meButton')?.classList.toggle('signedIn', !!account.parent);
  const state = document.querySelector('[data-save-state]');
  if (state) state.innerHTML = saveState();
}


// The placement for the subject on screen. Each subject has its own.
const plc = () => (S.placements && S.placements[S.subject]) || null;

// Grades are grouped into Kindergarten, Primary and Secondary so fifteen classes do not make one long page.
const STAGES = ['k', 'p', 's'];
const gradesOf = (st) => GRADES.filter((g) => stageOf(g) === st);
function stageOpen(prefix, st) {
  const key = prefix + st;
  if (key in ui.stage) return ui.stage[key];
  const here = new Set([S.profile && S.profile.grade, plc() && plc().level].filter((g) => g !== null && g !== undefined).map(stageOf));
  return here.has(st);
}
const stageBlock = (prefix, st, inner) => `<details class="stage" data-stage="${prefix}${st}" ${stageOpen(prefix, st) ? 'open' : ''}><summary>${esc(stageName(st))}</summary>${inner}</details>`;
document.addEventListener('toggle', (e) => { const d = e.target; if (d && d.dataset && d.dataset.stage) ui.stage[d.dataset.stage] = d.open; }, true);

// There is no countdown. Time on each question is noted quietly, until the first answer is checked.
const timing = () => !!(ui.q && ui.q.tries === 0 && ui.q.phase === 'answer');
const ROUND_LOG = 200; // how many question times the record keeps
// How long as "45 秒" or "2 分 5 秒".
const duration = (secs) => {
  const s = Math.round(secs), m = Math.floor(s / 60);
  return m ? label(`${m} 分 ${s % 60} 秒`, `${m} min ${s % 60} s`) : label(`${s} 秒`, `${s} s`);
};

// ---------------------------------------------------------------- motion

const reduceMotion = () => window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Gives items inside a question a position number, so CSS can bring them in one after another.
const STAGGER = '.vis .v-emoji span, .vis .coin, .vis .v-row .cell, .vis .v-picto td span, .vis .v-tenframe .dot, .vis .v-chart .bar, .vis .v-bars .bar, .vis .v-fracbar .cell.on, .vis .v-flat';
function stagger(root) {
  root.querySelectorAll(STAGGER).forEach((el, i) => el.style.setProperty('--i', Math.min(i, 16)));
  root.querySelectorAll('.choices .choice').forEach((el, i) => el.style.setProperty('--i', i));
  root.querySelectorAll('.tiles .tile').forEach((el, i) => el.style.setProperty('--i', Math.min(i, 14)));
}

// Tap the pictures to count them. The numbers stay on while the child works.
const countables = () => [...app.querySelectorAll('.vis .v-emoji span:not(.x)')];
function applyTaps() {
  const st = ui.q;
  if (!st || !st.taps.length) return;
  const items = countables();
  st.taps.forEach((idx, n) => { const el = items[idx]; if (el) { el.classList.add('tapped', 'still'); el.dataset.n = n + 1; } });
}
function tapCount(el) {
  const st = ui.q;
  if (!st) return;
  const idx = countables().indexOf(el);
  if (idx < 0) return;
  if (st.taps.includes(idx)) {
    st.taps = [];
    countables().forEach((x) => { x.classList.remove('tapped', 'still'); delete x.dataset.n; });
    return;
  }
  st.taps.push(idx);
  el.dataset.n = st.taps.length;
  el.classList.remove('tapped');
  void el.offsetWidth;
  el.classList.add('tapped');
}

function confetti(n = 14, power = 1) {
  if (reduceMotion()) return;
  const host = document.createElement('div');
  host.className = 'confetti';
  for (let i = 0; i < n; i++) {
    const b = document.createElement('span');
    const dx = (Math.random() * 2 - 1) * 150 * power;
    b.style.setProperty('--dx', `${dx.toFixed(0)}px`);
    b.style.setProperty('--dy', `${(-70 - Math.random() * 150 * power).toFixed(0)}px`);
    b.style.setProperty('--r', `${(Math.random() * 720 - 360).toFixed(0)}deg`);
    b.style.animationDelay = `${(Math.random() * 0.12).toFixed(2)}s`;
    const col = ['#3b82f6', '#f43f5e', '#f5b301', '#22c55e', '#a855f7', '#06b6d4'][i % 6];
    if (i % 4 === 3) b.innerHTML = Pets.starIcon('', col), b.className = 'st';
    else b.className = i % 4 === 2 ? 'ci' : 'sq', b.style.background = col;
    host.appendChild(b);
  }
  document.body.appendChild(host);
  setTimeout(() => host.remove(), 1800);
}

function countUp(el, to, format = (v) => String(v), ms = 700) {
  if (!el) return;
  if (reduceMotion() || to <= 0) { el.textContent = format(to); return; }
  const t0 = performance.now();
  const step = (now) => {
    const k = Math.min(1, (now - t0) / ms), eased = 1 - (1 - k) ** 3;
    el.textContent = format(Math.round(to * eased));
    if (k < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

// Floating maths symbols, maths icons and the learning icons behind everything.
const FLOAT_SYMBOLS = ['＋', '－', '×', '÷', '＝', '½', '∠', '△', '○', '□', 'π', '√', '%', '²', '7', '3'];
const FLOAT_ICONS = ['📐', '📏', '🌱', '🍃', '🔢'];
function floaters() {
  if (reduceMotion()) return;
  if (document.querySelector('.floaters')) return;
  const host = document.createElement('div');
  host.className = 'floaters';
  host.setAttribute('aria-hidden', 'true');
  const items = [];
  FLOAT_SYMBOLS.forEach((c) => items.push({ c, icon: false }));
  FLOAT_ICONS.forEach((c) => items.push({ c, icon: true }));
  items.forEach((it, i) => {
    const e = document.createElement('span');
    e.textContent = it.c;
    if (it.icon) e.className = 'ic';
    e.style.left = `${(i * 37 + 5) % 96}%`;
    e.style.fontSize = `${it.icon ? 26 + (i * 5) % 18 : 24 + (i * 7) % 30}px`;
    e.style.animationDuration = `${16 + (i * 5) % 16}s`;
    e.style.animationDelay = `-${(i * 3.7) % 24}s`;
    host.appendChild(e);
  });
  document.body.prepend(host);
}

// The clock only runs while a child is on their first try, and stops when the tab is hidden.
let lastTick = performance.now();
setInterval(() => {
  const now = performance.now(), dt = Math.min(now - lastTick, 400);
  lastTick = now;
  if (location.hash === '#assessments/exam' && S.assessmentDraft) paintExamTimer();
  if (!session || !timing() || document.hidden || questionReading?.started) return;
  ui.q.ms += dt;
}, 100);

const label = (zh, en) => esc(L(bi(zh, en)));
const labelHtml = (zh, en) => L(bi(zh, en)); // only for strings that carry trusted markup such as the coin icon

const soundIcon = () => Sfx.isOn()
  ? '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9z" fill="currentColor"/><path d="M16 8.5a5 5 0 0 1 0 7M18.6 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>'
  : '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9z" fill="currentColor"/><path d="M16 9l5 6M21 9l-5 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';

const speech = window.speechSynthesis;
const canRead = !!speech && typeof window.SpeechSynthesisUtterance === 'function';
let questionReading = null;
const readIcon = '<svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9z" fill="currentColor"/><path d="M16 8.5a5 5 0 0 1 0 7m2.6-9a8.5 8.5 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
const stopIcon = '<svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="6" width="12" height="12" rx="2" fill="currentColor"/></svg>';
const readLabel = () => questionReading ? t('stopReading') : t('readAloud');

function paintSpeechButton() {
  const listening = app.querySelector('[data-act="read-written"]');
  if (listening) {
    listening.textContent = questionReading ? L(bi('停止播放', 'Stop listening')) : L(bi('播放聆聽材料', 'Play listening passage'));
  }
  app.querySelectorAll('.qRead').forEach((button) => {
    const on = !!questionReading && questionReading.key === (button.dataset.key || '');
    const name = on ? t('stopReading') : t('readAloud');
    button.innerHTML = on ? stopIcon : readIcon;
    button.setAttribute('aria-label', name);
    button.title = name;
  });
}

// A speaker button for any question outside the main quiz card: previous question, printed-paper previews.
function sayButton(key, q) {
  if (!canRead) return '';
  const text = q.readAloud?.text || L(q.text);
  return `<button type="button" class="qRead noprint" data-act="read-item" data-key="${esc(key)}" data-say="${esc(text)}" data-lang="${esc(q.readAloud?.lang || '')}" aria-label="${esc(t('readAloud'))}" title="${esc(t('readAloud'))}">${readIcon}</button>`;
}

function readItem(button) {
  const { key, say, lang } = button.dataset;
  const same = questionReading?.key === key;
  stopQuestionReading();
  if (!same && canRead) speakQuestion({ readAloud: { text: say, lang: lang || undefined } }, key);
}

function stopQuestionReading() {
  if (!questionReading) return;
  questionReading = null;
  speech.cancel();
  paintSpeechButton();
}

function readQuestion() {
  if (questionReading) return stopQuestionReading();
  if (!canRead) return;
  const draft = S.assessmentDraft;
  const question = location.hash === '#assessments/exam'
    ? draft?.questions[draft.index] : ui.q?.q;
  if (question) speakQuestion(question);
}

function speakQuestion(question, key = '') {
  const status = app.querySelector('.quizSpeechStatus');
  if (status) status.textContent = '';
  const text = question.readAloud?.text || L(question.text);
  const { chinese, lang, voice } = questionVoice(text, getLang(), speech.getVoices(), question.readAloud?.lang);
  const utterance = new SpeechSynthesisUtterance(speechText(text, chinese));
  utterance.lang = lang;
  if (voice) utterance.voice = voice;
  utterance.rate = 0.9;
  const request = { question, key, utterance, started: false };
  questionReading = request;
  utterance.onstart = () => { if (questionReading === request) request.started = true; };
  const finish = (error) => {
    if (questionReading !== request) return;
    questionReading = null;
    paintSpeechButton();
    if (error) {
      const currentStatus = app.querySelector('.quizSpeechStatus');
      if (currentStatus) currentStatus.textContent = t('readUnavailable');
    }
  };
  utterance.onend = () => finish(false);
  utterance.onerror = () => finish(true);
  paintSpeechButton();
  try { speech.speak(utterance); } catch { finish(true); }
}

document.addEventListener('visibilitychange', () => { if (document.hidden) stopQuestionReading(); });
window.addEventListener('pagehide', stopQuestionReading);

// Buttons along the banner. They reuse the same actions as the buttons on the home screen.
function topNav() {
  const page0 = (location.hash.match(/^#(\w+)/) || [])[1] || 'home';
  const zoneId = page0 === 'zone' ? (location.hash.split('/')[1] || 'p3') : '';
  const page = page0 === 'progress' ? 'home' : zoneId ? `zone-${zoneId}` : page0;
  if (!S.profile || page === 'welcome' || page === 'quiz' || location.hash === '#assessments/exam') return '';
  const items = [
    ['home', 'home', '📚', '學習', 'Learning'],
    ['go-zone', 'zone-p3', ZONES.p3.icon, L(ZONES.p3.short), L(ZONES.p3.short), 'p3'],
    ['go-zone', 'zone-s1', ZONES.s1.icon, L(ZONES.s1.short), L(ZONES.s1.short), 's1'],
    ['assessments', 'assessments', '📝', '評估', 'Assessments'],
    ['report', 'report', '📊', '家長', 'Parents'],
    ['go-play', 'play', '🎁', '獎勵', 'Rewards'],
  ];
  return `<nav class="topNav noprint" aria-label="${label('主選單', 'Main menu')}">${items.map(([act, id, icon, zh, en, arg]) =>
    `<button class="navBtn ${page === id ? 'on' : ''}" data-act="${act}"${arg ? ` data-id="${arg}"` : ''}${page === id ? ' aria-current="page"' : ''}><span aria-hidden="true">${icon}</span><span>${label(zh, en)}</span></button>`).join('')}</nav>`;
}

function playNav(active) {
  return `<nav class="playNav" aria-label="${label('獎勵', 'Rewards')}">
    <a class="btn soft" href="#play" >${esc(bt('title'))}</a>
    <a class="btn soft" href="#play/claw" ${active === 'claw' ? 'aria-current="page"' : ''}>${esc(bt('claw'))}</a>
    <a class="btn soft" href="#play/peg" ${active === 'peg' ? 'aria-current="page"' : ''}>${esc(bt('peg'))}</a>
    <a class="btn soft" href="#play/rainbow" ${active === 'rainbow' ? 'aria-current="page"' : ''}>${esc(bt('rainbow'))}</a>
    <a class="btn soft" href="#play/shop" ${active === 'shop' ? 'aria-current="page"' : ''}>${label('貼紙店', 'Sticker shop')}</a>
  </nav>`;
}

// Streak, today's mission and coins, on every page. Each one is a way to the next thing to do.
function statusBar() {
  const page = (location.hash.match(/^#(\w+)/) || [])[1] || 'home';
  if (!S.profile || page === 'welcome' || page === 'quiz' || location.hash === '#assessments/exam') return '';
  const streak = streakShown(), m = mission(), n = Mi.doneCount(m);
  return `<div class="statusBar noprint" role="group" aria-label="${label('我的進度', 'My progress')}">
    <a class="sbChip ${streak ? 'hot' : ''}" href="#home" aria-label="${label(`連續練習 ${streak} 日`, `${streak} day streak`)}"><span aria-hidden="true">🔥</span><b>${streak}</b><small>${label('日連續', 'day streak')}</small>${bank().freezes ? `<em class="sbFreeze" aria-hidden="true">❄️${bank().freezes}</em>` : ''}</a>
    <a class="sbChip ${Mi.isComplete(m) ? 'ok' : ''}" href="#home" aria-label="${label(`今日任務 ${n}/3`, `Today's mission ${n} of 3`)}"><span aria-hidden="true">${Mi.isComplete(m) ? '✅' : '🎯'}</span><b>${n}/3</b><small>${label('任務', 'mission')}</small></a>
    <a class="sbChip cash" href="#play" aria-label="${esc(bt('coins'))} ${S.buddy.coins}">${CI}<b>${S.buddy.coins}</b><small>${label('獎勵屋', 'rewards')}</small></a>
  </div>`;
}

function shell(inner, cls = '', keepScroll = false) {
  const enter = ui.enter;
  ui.enter = false;
  if (enter) cls += ' enter';
  document.documentElement.lang = getLang() === 'zh' ? 'zh-Hant-HK' : 'en-HK';
  document.title = t('appName');
  app.innerHTML = `${Pets.petDefs()}
    <header class="top">
      <div class="top-inner">
        <a class="brand" href="#home" aria-label="學習樂園 Learning Garden"><span class="logo" aria-hidden="true"><span class="gardenSprout"></span><span class="gardenBook"></span></span><span class="wordmark" aria-hidden="true"><b lang="zh-Hant-HK">學習樂園</b><small lang="en">Learning Garden</small></span></a>
        ${topNav()}
        <div class="top-actions"><button class="chip-btn snd" data-act="sound" aria-label="${label('聲音', 'Sound')}" aria-pressed="${Sfx.isOn()}">${soundIcon()}</button><button class="chip-btn" data-act="lang" aria-label="${label('切換至英文', 'Switch to Traditional Chinese')}">${esc(t('langToggle'))}</button>${meButton()}</div>
      </div>
      ${statusBar()}
    </header>
    <main class="screen ${cls}">${inner}</main>`;
  if (!keepScroll) window.scrollTo(0, 0);
  postRender(enter);
}

function postRender(enter) {
  stagger(app);
  if (enter) {
    app.querySelectorAll('.stat b[data-to]').forEach((el) => countUp(el, Number(el.dataset.to)));
    const xp = app.querySelector('.xpgain[data-to]');
    if (xp) countUp(xp, Number(xp.dataset.to), (v) => t('xpGain', v), 900);
  }
  const burst = app.querySelector('[data-confetti]');
  if (burst) setTimeout(() => confetti(Number(burst.dataset.confetti), 1.6), 250);
}

const statusLabel = (st) => t('legend')[st];
const childName = () => (S.profile && S.profile.name) || t('friend');

// ---------------------------------------------------------------- router

const legacyRoutes = {
  '#buddy': '#play',
  '#claw': '#play/claw',
  '#papers': '#assessments/papers',
  '#exam': '#assessments/exam',
  '#examresult': '#assessments/results',
};

function route() {
  const replacement = legacyRoutes[location.hash];
  if (replacement) history.replaceState(null, '', replacement);
  if (location.hash !== '#play/claw') ui.clawWelcome = false;
  stopQuestionReading();
  if (clawCtl) { clawCtl.dispose?.(); clawCtl = null; }
  if (pegCtl) { pegCtl.dispose?.(); pegCtl = null; }
  if (rainbowCtl) { rainbowCtl.dispose?.(); rainbowCtl = null; }
  ui.enter = true;
  floaters();
  const page = (location.hash.match(/^#(\w+)/) || [])[1] || 'home';
  if (!S.profile && !['welcome', 'year', 'account'].includes(page)) return go('#welcome');
  switch (page) {
    case 'account': return renderAccount();
    case 'me': return renderMe();
    case 'welcome': return renderWelcome();
    case 'year': return renderYear(gradeFromHash());
    case 'quiz': return session ? (ui.q ? drawQuestion() : renderQuestion()) : go('#home');
    case 'result': return lastResult ? renderResult() : go('#home');
    case 'report': return renderReport();
    case 'assessments': return renderAssessments();
    case 'progress': return renderProgress();
    case 'writing': return writing.render();
    case 'speak': return speaking.render();
    case 'zone': return renderZone();
    case 'play': return location.hash === '#play/shop' ? renderShop() : location.hash === '#play/claw' ? renderClaw() : location.hash === '#play/peg' ? renderPeg() : location.hash === '#play/rainbow' ? renderRainbow() : renderRewards();
    default: return renderHome();
  }
}
window.addEventListener('hashchange', route);

// The claw machine loads its 3D code only when someone opens it.
let clawCtl = null;
async function renderClaw() {
  const welcome = !!ui.clawWelcome;
  shell(`${playNav('claw')}<div id="clawRoot"></div>`, 'clawScreen');
  const root = document.getElementById('clawRoot');
  const mine = {};
  clawCtl = mine;
  try {
    const m = await import('./claw/index.js');
    if (clawCtl !== mine) return; // they left before it finished loading
    const ctl = await m.mountClaw(root, {
      CI,
      welcome,
      daily: true,
      getBuddy: () => S.buddy,
      setBuddy: (b) => { S.buddy = b; persist(); },
      award: awardPoints,
      played: () => missionToast(missionStep('play')),
      onHome: () => go(welcome ? '#home' : '#play'),
      onBuddy: () => go('#play'),
    });
    if (clawCtl !== mine) { ctl.dispose(); return; }
    clawCtl = ctl;
  } catch (e) {
    console.error(e);
    root.innerHTML = `<section class="card center"><p>${esc(L(bi('機器暫時開唔到，之後再試。', 'The machine could not open. Please try again later.')))}</p><button class="btn primary" data-act="${welcome ? 'home' : 'go-buddy'}">${esc(L(BT.back))}</button></section>`;
  }
}

// The spin and grab machine loads the same way.
let pegCtl = null;
async function renderPeg() {
  shell(`${playNav('peg')}<div id="pegRoot"></div>`, 'clawScreen');
  const root = document.getElementById('pegRoot');
  const mine = {};
  pegCtl = mine;
  try {
    const m = await import('./peg/index.js');
    if (pegCtl !== mine) return;
    const ctl = await m.mountPeg(root, {
      CI,
      daily: true,
      getBuddy: () => S.buddy,
      setBuddy: (b) => { S.buddy = b; persist(); },
      award: awardPoints,
      played: () => missionToast(missionStep('play')),
      onHome: () => go('#play'),
    });
    if (pegCtl !== mine) { ctl.dispose(); return; }
    pegCtl = ctl;
  } catch (e) {
    console.error(e);
    root.innerHTML = `<section class="card center"><p>${esc(L(bi('機器暫時開唔到，之後再試。', 'The machine could not open. Please try again later.')))}</p><button class="btn primary" data-act="go-buddy">${esc(L(BT.back))}</button></section>`;
  }
}

// The rainbow toss loads the same way.
let rainbowCtl = null;
async function renderRainbow() {
  shell(`${playNav('rainbow')}<div id="rainbowRoot"></div>`, 'clawScreen');
  const root = document.getElementById('rainbowRoot');
  const mine = {};
  rainbowCtl = mine;
  try {
    const m = await import('./rainbow/index.js');
    if (rainbowCtl !== mine) return;
    const ctl = await m.mountRainbow(root, {
      CI,
      daily: true,
      getBuddy: () => S.buddy,
      setBuddy: (b) => { S.buddy = b; persist(); },
      award: awardPoints,
      played: () => missionToast(missionStep('play')),
      onHome: () => go('#play'),
    });
    if (rainbowCtl !== mine) { ctl.dispose(); return; }
    rainbowCtl = ctl;
  } catch (e) {
    console.error(e);
    root.innerHTML = `<section class="card center"><p>${esc(L(bi('遊戲暫時開唔到，之後再試。', 'The game could not open. Please try again later.')))}</p><button class="btn primary" data-act="go-buddy">${esc(L(BT.back))}</button></section>`;
  }
}

// ---------------------------------------------------------------- children

// Chips along the top of the home screen. One chip per child, plus a button to add another.
function profileStrip() {
  const list = listProfiles();
  return `<section class="kids noprint">${list.map((c) => `<button class="kid ${c.active ? 'on' : ''}" aria-pressed="${c.active}" data-act="switch-child" data-id="${esc(c.id)}">${avatar(c.avatar, 'sm')}${esc(c.name || t('friend'))}</button>`).join('')}<button class="kid add" data-act="add-child">${esc(t('addChild'))}</button></section>`;
}

// Saves the child in use, swaps to another, and redraws from the top.
function changeChild(swap) {
  persist();
  const lang = getLang();
  const prev = swap();
  S = load();
  if (!S.profile) S.lang = lang;
  setLang(S.lang);
  session = null; lastResult = null;
  ui = { welcome: null, editing: false, confirmReset: false, q: null, stage: {}, prevProfile: prev || null };
  return go(S.profile ? '#home' : '#welcome');
}

// ---------------------------------------------------------------- welcome

// Year pages have short addresses such as #year/k1, #year/p3 and #year/s1.
const yearCode = (g) => (g <= 0 ? `k${g + 3}` : g <= 6 ? `p${g}` : `s${g - 6}`);
const gradeFromHash = () => { const code = location.hash.split('/')[1]; const g = GRADES.find((x) => yearCode(x) === code); return g === undefined ? null : g; };

function yearPicker(current) {
  // Once a year is chosen the buttons shrink to one scrolling row, so the subjects stay in view.
  return `<nav class="yearPicker noprint ${current === null ? '' : 'compact'}" aria-label="${label('年級', 'Year')}">${STAGES.map((st) => `<div class="pillgroup"><small>${esc(stageName(st))}</small><div class="pills">${gradesOf(st).map((g) => `<a class="pill ${current === g ? 'on' : ''}" href="#year/${yearCode(g)}" data-year="${g}"${current === g ? ' aria-current="page"' : ''}>${esc(gradeName(g))}</a>`).join('')}</div></div>`).join('')}</nav>`;
}

// Pick a year, pick a subject, and the questions start. A first-time visitor needs nothing else.
function renderYear(g) {
  const chosen = g !== null;
  shell(`
    <section class="card quickStart">
      <h1>${chosen ? label(`${gradeName(g, 'zh')}練習`, `${gradeName(g, 'en')} practice`) : esc(t('welcomeTitle'))}</h1>
      <p class="muted">${chosen ? label('選一個科目，馬上開始做題目。', 'Choose a subject and the questions start straight away.') : label('選年級，再選科目，就可以開始做題目。', 'Pick your year, then a subject, and start answering.')}</p>
      ${chosen ? '' : `<h2 class="stepHead">1. ${label('你讀哪一級？', 'Which year are you in?')}</h2>`}
      ${yearPicker(g)}
      ${chosen ? `<h2 class="stepHead">${label('選科目開始', 'Pick a subject to start')}</h2>
      <div class="startGrid">${subjectsFor(g).map((x) => {
    const topics = paperTopics(x.id, g);
    return `<button class="startCard" data-act="year-start" data-id="${x.id}" data-v="${g}"><span class="startIcon" aria-hidden="true">${x.emoji}</span><b>${esc(L(x.name))}</b><small>${topics.slice(0, 3).map((id) => esc(L(topicLabel(id, STRANDS)))).join(label('、', ', '))}${topics.length > 3 ? '…' : ''}</small><span class="startGo">${label('開始 ›', 'Start ›')}</span></button>`;
  }).join('')}</div>
      ${S.profile && ZONES[yearCode(g)] ? `<p><a class="linkbtn" href="#zone/${yearCode(g)}">${esc(L(ZONES[yearCode(g)].short))}</a></p>` : ''}` : ''}
      ${S.profile ? `<button class="linkbtn" data-act="home">${esc(t('toHome'))}</button>` : `<button class="linkbtn" data-act="set-up">${label('先設定名字', 'Add a name first')}</button>${accountSlot()}`}
    </section>`, 'quickPage');
  showCurrentYear();
}

function showCurrentYear() {
  const row = app.querySelector('.yearPicker.compact'), on = row?.querySelector('.pill.on');
  if (on) row.scrollLeft = on.offsetLeft - row.offsetLeft - (row.clientWidth - on.offsetWidth) / 2;
}

// A subject tapped on a year page. Someone new gets a profile for that year, with no form to fill in.
function startYear(subject, grade) {
  if (!S.profile) {
    S.profile = { name: '', grade, avatar: STARTER };
    owned();
    ui.welcome = null;
    ui.prevProfile = null;
  }
  S.subject = subject;
  persist();
  startSession('year', null, grade);
}

function renderWelcome() {
  const editing = ui.editing && S.profile;
  // The full form is for editing a profile, adding another child, or someone who wants a name first.
  if (!S.profile && !ui.prevProfile && !ui.setUp) return renderYear(null);
  if (S.profile && !editing) return renderYear(null);
  if (!ui.welcome) ui.welcome = { name: editing ? S.profile.name : '', grade: editing ? S.profile.grade : null, avatar: editing ? picOf(S.profile.avatar) : STARTER };
  const w = ui.welcome;
  shell(`
    <section class="card welcome">
      <h1>${esc(t('welcomeTitle'))}</h1>
      <p class="muted">${esc(t('welcomeSub'))}</p>
      <label class="field"><span>${esc(t('yourName'))}</span>
        <input id="name" type="text" maxlength="20" autocomplete="off" placeholder="${esc(t('namePlaceholder'))}" value="${esc(w.name)}"></label>
      <div class="field"><span>${esc(t('yourGrade'))}</span>
        ${STAGES.map((st) => `<div class="pillgroup"><small>${esc(stageName(st))}</small><div class="pills">${gradesOf(st).map((g) => `<button class="pill ${w.grade === g ? 'on' : ''}" aria-pressed="${w.grade === g}" data-act="grade" data-v="${g}">${esc(gradeName(g))}</button>`).join('')}</div></div>`).join('')}</div>
      ${editing ? `<div class="field"><span>${esc(t('pickAvatar'))}</span>
        <div class="picGrid">${owned().map((e) => `<button class="picCard ${w.avatar === e ? 'on' : ''}" data-act="avatar" data-v="${e}" aria-pressed="${w.avatar === e}">${avatar(e, 'lg')}<small>${esc(stickerFor(e) ? L(stickerFor(e).name) : label('小樹苗', 'Sprout'))}</small></button>`).join('')}</div></div>`
    : `<div class="field starterPic">${avatar(STARTER, 'lg')}<p class="muted">${label('你由小樹苗開始。練習和評估賺到分數和金幣，便可解鎖更多貼紙。', 'You start as a sprout. Earn points and coins from practice and assessments to unlock more stickers.')}</p></div>`}
      <div class="row">
        ${editing || ui.prevProfile ? `<button class="btn ghost" data-act="cancel-edit">${esc(t('cancel'))}</button>` : ''}
        <button class="btn primary big" data-act="welcome-go" ${w.grade === null || w.grade === undefined ? 'disabled' : ''}>${esc(editing ? t('save') : t('start'))}</button>
      </div>
      ${accountSlot()}
    </section>`);
}

// ---------------------------------------------------------------- home

// Science, Humanities and Putonghua stop at Primary 6, so an older child falls back to Maths.
function fitSubject() {
  if (S.profile && !SUBJECTS[S.subject]?.grades.includes(S.profile.grade)) { S.subject = 'maths'; persist(); }
}

// One tab per subject. Each subject keeps its own level and skill map.
function subjectTabs() {
  return `<div class="subjects noprint" role="group" aria-label="${label('科目', 'Subject')}">${subjectsFor(S.profile.grade).map((x) => `<button class="subj ${x.id === S.subject ? 'on' : ''}" aria-pressed="${x.id === S.subject}" data-act="subject" data-id="${x.id}"><span aria-hidden="true">${x.emoji}</span> ${esc(L(x.name))}</button>`).join('')}</div>`;
}

// Today's mission. Three short steps and one button for the next one.
function missionCard() {
  const m = mission(), n = Mi.doneCount(m), next = Mi.nextStep(m), skill = m.skill ? SKILL_BY_ID[m.skill] : null;
  const game = Mi.gameOfDay(m.day);
  const steps = [
    ['weak', m.level ? label('找出我的程度', 'Find my level') : label('溫習一個弱項', 'Fix a weak spot'), m.level ? label('約 10 條題目', 'About 10 questions') : skill ? L(skill.name) : label('5 條題目', '5 questions')],
    ['mix', label('綜合練習', 'Mixed practice'), label('6 條題目', '6 questions')],
    ['play', label('玩一次遊戲', 'Play one game'), bt(game)],
  ];
  const placed = !!plc();
  return `<section class="card mission ${next ? '' : 'done'}" aria-label="${label('今日任務', "Today's mission")}">
    <div class="missionHead"><h2>🎯 ${label('今日任務', "Today's mission")}</h2><span class="chip">${n}/3</span></div>
    <div class="missionBar" role="progressbar" aria-valuemin="0" aria-valuemax="3" aria-valuenow="${n}"><i style="width:${Math.round(100 * n / 3)}%"></i></div>
    <ol class="missionSteps">${steps.map(([id, title, sub], i) => `<li class="${m.done[id] ? 'done' : id === next ? 'now' : ''}">
      <span class="mDot" aria-hidden="true">${m.done[id] ? '✓' : i + 1}</span>
      <div class="mText"><b>${esc(title)}</b><small>${esc(sub)}</small></div>
      ${id === next ? `<button class="btn primary sm" data-act="mission-go" data-id="${id}">${label('開始', 'Start')}</button>` : ''}
    </li>`).join('')}</ol>
    <p class="tiny muted missionNote">${next ? labelHtml(`做完三步可得 ${CI} ${Mi.MISSION_BONUS} 金幣`, `Finish all three to earn ${CI} ${Mi.MISSION_BONUS} coins`) : labelHtml(`任務完成！已得 ${CI} ${Mi.MISSION_BONUS} 金幣。明天有新任務。`, `Mission complete. You earned ${CI} ${Mi.MISSION_BONUS} coins. A new one comes tomorrow.`)}</p>
    <div class="missionMore"><button class="btn soft sm" data-act="start-practice">${label('多練習一回', 'Practise more')}</button>${placed ? `<button class="btn soft sm" data-act="start-placement">${esc(t('retest'))}</button>` : ''}</div>
  </section>`;
}

// True for a child who hasn't done anything yet. They get a guided first screen instead of the full page.
const isNewChild = () => !ui.explore && !S.rounds && !Object.keys(S.placements || {}).length && !Object.keys(S.assessments || {}).length;

function renderFirstDay() {
  const p = S.profile;
  const steps = [
    ['🎯', label('找出我的程度', 'Find my level'), label('約 10 條題目，答錯都冇問題', 'About 10 questions, and wrong answers are fine')],
    ['✏️', label('做一輪練習', 'Do a practice round'), label('每輪 6 條，答啱就有金幣', 'Six questions a round, with coins for right answers')],
    ['🎁', label('玩一次遊戲', 'Play a game'), label('用金幣玩轉盤、夾公仔和掟彩虹', 'Spend coins on the claw, spin and rainbow games')],
  ];
  shell(`
    ${profileStrip()}
    <section class="card firstDay">
      <div class="fdBuddy">${avatar(p.avatar, 'xl')}</div>
      <div class="fdBubble">${p.name ? label(`你好 ${p.name}！`, `Hi ${p.name}!`) : label('你好！', 'Hi!')}<br>${label('先做個小熱身，找出你學到邊度。冇合格同唔合格，慢慢嚟。', "Let's start with a short warm up so I know where you are. There's no pass or fail, so take your time.")}</div>
      ${subjectTabs()}
      <ol class="fdSteps">${steps.map(([e, a, b], i) => `<li><span class="fdNum">${i + 1}</span><span class="fdIcon" aria-hidden="true">${e}</span><div><b>${a}</b><small>${b}</small></div></li>`).join('')}</ol>
      <p class="tiny muted fdBonus">${labelHtml(`三步都完成，今日有額外 ${CI} ${Mi.MISSION_BONUS} 金幣。`, `Finish all three today for ${CI} ${Mi.MISSION_BONUS} bonus coins.`)}</p>
      <button class="btn primary big clawPulse" data-act="mission-go" data-id="weak">${label('開始熱身', "Let's start")}</button>
      <button class="linkbtn" data-act="explore">${label('先睇睇其他地方', 'Look around first')}</button>
      <a class="linkbtn" href="#year/${yearCode(p.grade)}">${label('按年級和科目練習', 'Practise by year and subject')}</a>
      ${accountSlot()}
    </section>`, 'homePage firstDayPage');
}

function renderHome() {
  fitSubject();
  if (isNewChild()) return renderFirstDay();
  const p = S.profile;
  const placed = plc();
  const subj = SUBJECTS[S.subject];

  shell(`
    ${profileStrip()}
    <section class="hero card">
      <div class="heroText">
        <h1>${esc(p.name ? t('hi', p.name) : t('hiNoName'))}</h1>
        <p class="muted">${label('選擇科目，然後完成今日任務。', "Pick a subject, then finish today's mission.")}</p>
      </div>
      ${subjectTabs()}
      <p class="learningLevel"><b>${esc(L(subj.name))}</b> <span>${placed ? esc(t('workingAt', gradeName(placed.level))) : esc(t('placementNote'))}</span></p>
    </section>

    ${missionCard()}

    <section class="card yearCard"><h2>${label('按年級練習', 'Practise by year')}</h2>${yearPicker(p.grade)}</section>

    <div class="homeOverview">
      <section class="card rewardsCard">
        <h2>${esc(bt('title'))} <span class="chip cash" aria-label="${esc(bt('coins'))} ${S.buddy.coins}">${CI} ${S.buddy.coins}</span></h2>
        <button class="btn soft sm" data-act="go-play">${label('前往獎勵屋', 'Go to Rewards')}</button>
        <button class="btn soft sm" data-act="go-shop">${label('貼紙店', 'Sticker shop')}</button>
      </section>
    </div>

    ${writing.homeCard()}
    ${speaking.homeCard()}

    <section class="homeProgress" aria-label="${label('學習進度', 'Learning progress')}">
      <div class="statRow">
        <div class="stat"><b data-to="${S.xp}">${S.xp}</b><span>${esc(t('xp'))}</span></div>
        <div class="stat"><b data-to="${streakShown()}">${streakShown()}</b><span>${esc(t('days'))}</span></div>
        <div class="stat"><b data-to="${S.rounds}">${S.rounds}</b><span>${esc(t('rounds'))}</span></div>
      </div>
    </section>

    ${Object.values(S.stats).some((x) => x?.hist?.length) ? subjectProgressCard(p.grade, S.stats, ui.homeSubject || S.subject) : ''}

    <section class="card progressLink">
      <div><h2>${label('我的進度', 'My progress')}</h2><p class="muted">${label('技能地圖和貼紙', 'Skill map and stickers')}</p></div>
      <div class="row"><button class="btn soft" data-act="go-progress">${label('查看技能地圖', 'Open the skill map')}</button><button class="btn soft" data-act="report">${label(`${subj.name.zh}家長報告`, `${subj.name.en} parent report`)}</button></div>
    </section>

    <section class="footLinks">
      <button class="linkbtn" data-act="edit-profile">${esc(t('changeProfile'))}</button>
      ${ui.confirmReset
        ? `<span class="confirm">${esc(t('resetAsk'))} <button class="linkbtn danger" data-act="reset-yes">${esc(t('resetYes'))}</button> <button class="linkbtn" data-act="reset-no">${esc(t('resetNo'))}</button></span>`
        : `<button class="linkbtn" data-act="reset-ask">${esc(t('reset'))}</button>`}
      ${accountSlot()}
    </section>`, 'homePage');
  showCurrentYear();
}

// Every skill for the subject, and the stickers. It used to sit on the Learning page.
// The streak and its milestones. Lives on the Progress page.
function streakCard() {
  const n = streakShown(), bk = bank();
  const nx = St.nextMilestone(n);
  const earned = new Set(bk.claimed);
  return `<section class="card streakCard">
    <div class="streakHead"><div><h2>🔥 ${label('連續練習', 'Streak')}</h2><p class="muted">${n ? label(`已經連續 ${n} 日`, `${n} ${n === 1 ? 'day' : 'days'} in a row`) : label('今日做一輪就開始', 'Finish a round today to start one')}</p></div>
      <div class="freezeChip" title="${esc(L(bi('凍結卡可以保住一日冇練習嘅連續日數', 'A freeze covers one missed day')))}">❄️ <b>${bk.freezes}</b><small>${label('凍結卡', 'freezes')}</small></div></div>
    <ol class="miles">${St.MILESTONES.slice(0, 4).map((m) => `<li class="${earned.has(m.days) && n >= m.days ? 'got' : n >= m.days ? 'got' : ''}"><b>${m.days}</b><small>${label('日', 'days')}</small><span>${CI} ${m.coins}${m.freeze ? ' ❄️' : ''}</span></li>`).join('')}</ol>
    <p class="tiny muted">${nx ? label(`再 ${nx.days - n} 日就有 ${nx.coins} 金幣`, `${nx.days - n} more ${nx.days - n === 1 ? 'day' : 'days'} for ${nx.coins} coins`) : label('你已經去到最高目標！', 'You have reached every milestone!')} ${label('隔一日冇練習都唔緊要，凍結卡會幫你保住。', 'Miss a day and a freeze keeps your streak.')}</p>
  </section>`;
}

function renderShop(keepScroll = false) {
  const mine = owned(), using = picOf(S.profile.avatar);
  const next = TIERS.find((x) => x.xp > S.xp);
  shell(`${playNav('shop')}
    <section class="card"><h1>${label('貼紙店', 'Sticker shop')}</h1>
      <p><b>⭐ ${S.xp}</b> ${label('分', 'points')} · <b>${CI} ${S.buddy.coins}</b> ${label('金幣', 'coins')}</p>
      <p class="muted">${label('分數解鎖貨架，金幣購買貼紙。', 'Points unlock the shelves. Coins buy the stickers.')}${next ? ` ${label(`再賺 ${next.xp - S.xp} 分解鎖${next.name.zh}。`, `${next.xp - S.xp} more points unlocks ${next.name.en}.`)}` : ''}</p></section>
    ${TIERS.map((tier) => `<section class="card shelf"><h2>${esc(L(tier.name))}</h2>
      ${S.xp < tier.xp ? `<p class="muted">🔒 ${label(`${tier.xp} 分解鎖`, `Unlocks at ${tier.xp} points`)}</p>` : ''}
      <div class="picGrid">${CATALOG.filter((x) => x.tier === tier.id).map((x) => {
        const have = mine.includes(x.emoji), locked = !have && S.xp < tier.xp, short = !have && S.buddy.coins < tier.price;
        const action = using === x.emoji ? label('使用中', 'In use') : have ? label('使用', 'Use') : locked ? '🔒' : `${CI} ${tier.price}`;
        return `<button class="picCard ${using === x.emoji ? 'on' : ''} ${locked ? 'locked' : ''}" data-act="sticker-pick" data-v="${x.emoji}" ${locked || (short && !have) ? 'disabled' : ''}>${avatar(x.emoji, 'lg')}<small>${esc(L(x.name))}</small><span>${action}</span></button>`;
      }).join('')}</div></section>`).join('')}
    <section class="card shelf vouchers"><h2>🎟️ ${label('百佳超級市場現金券', 'PARKnSHOP vouchers')}</h2>
      <p>${label('溫習金幣', 'Study coins')} <b>${S.study || 0}</b></p>
      <p class="muted">${label('即將推出，暫時未能換領。只計算溫習賺到的金幣，遊戲獎品不計。本網站與百佳超級市場沒有任何合作或認可關係。', "Coming soon, so they can't be claimed yet. Only coins earned by studying count, not game prizes. This site isn't affiliated with or endorsed by PARKnSHOP.")}</p>
      <div class="picGrid">${VOUCHERS.map((v) => `<button class="picCard" disabled><span class="voucherValue">HK$${v.hkd}</span><span>${CI} ${v.coins.toLocaleString('en-HK')}</span><small>${label('即將推出', 'Coming soon')}</small><progress max="${v.coins}" value="${Math.min(S.study || 0, v.coins)}" aria-label="HK$${v.hkd}"></progress></button>`).join('')}</div></section>`, 'shopPage', keepScroll);
}
function pickSticker(emoji) {
  const item = stickerFor(emoji);
  if (!item) return;
  if (!owned().includes(emoji)) {
    const tier = tierOf(item.tier);
    if (S.xp < tier.xp || S.buddy.coins < tier.price) return;
    S.buddy = B.earn(S.buddy, -tier.price);
    S.owned.push(emoji);
    toast(label(`🎉 得到新貼紙：${item.name.zh}`, `🎉 New sticker: ${item.name.en}`));
  }
  S.profile.avatar = emoji;
  persist();
  renderShop(true);
}

function renderProgress() {
  fitSubject();
  const p = S.profile;
  const subj = SUBJECTS[S.subject];
  const nxt = nextSticker(S.stickers);
  const mapRows = (g) => {
    const skills = subj.skills.filter((s) => s.grade === g);
    return `<div class="gradeRow ${g === p.grade ? 'mine' : ''}">
      <h3>${esc(gradeName(g))}${g === p.grade ? ' <span class="star">★</span>' : ''}</h3>
      <div class="tiles">${skills.map((s) => {
        const st = status(S.stats[s.id]);
        return `<button class="tile st-${st}" data-act="drill" data-id="${s.id}"><span class="tn">${esc(L(s.name))}</span><span class="ts">${esc(statusLabel(st))}${speedStatus(S.stats[s.id]) === 'fast' ? ' ⚡' : ''}</span></button>`;
      }).join('')}</div></div>`;
  };
  const map = STAGES.map((st) => stageBlock('m', st, gradesOf(st).map(mapRows).join(''))).join('');
  shell(`
    <div class="pageBack noprint"><button class="linkbtn" data-act="home">← ${label('返回學習', 'Back to Learning')}</button></div>
    ${streakCard()}
    ${subjectTabs()}
    <section class="card">
      <h2>${esc(t('skillMap'))}</h2>
      <p class="muted">${esc(t('skillMapSub'))}</p>
      <div class="legend">${['strong', 'early', 'shaky', 'gap', 'unseen'].map((x) => `<span class="lg st-${x}">${esc(statusLabel(x))}</span>`).join('')}</div>
      ${map}
    </section>
    <section class="card">
      <h2>${esc(t('stickers'))}</h2>
      <p>${owned().map((e) => avatar(e)).join(' ')}</p>
      <button class="btn soft" data-act="go-shop">${label('前往貼紙店', 'Visit the sticker shop')}</button>
    </section>`, 'progressPage');
}

// ---------------------------------------------------------------- sessions

function startSession(mode, only = null, year = null) {
  const rng = makeRng();
  const engine = mode === 'placement'
    ? new Placement(S.subject, S.profile.grade, rng)
    : new PracticeRound(S.subject, S.profile, S.stats, plc(), rng, 6, only, year);
  session = { mode: only ? 'drill' : mode, only, year, engine, xp: 0 };
  ui.q = null;
  go('#quiz');
}

function renderQuestion() {
  const q = session.engine.next();
  if (!q) return finishSession();
  ui.q = { q, typed: '', picked: null, tries: 0, phase: 'answer', firstTag: undefined, wrongIds: [], msg: null, gain: 0, cb: 0, ms: 0, target: targetSecs(q), fresh: true, taps: [], fx: null };
  drawQuestion();
}

function modeLabel() {
  const q = ui.q.q;
  if (session.mode === 'placement') return t('findingLevel');
  if (q.item.kind === 'fix') return '🔁 ' + t('fixIt');
  if (session.mode === 'drill') return t('drilling');
  if (session.mode === 'year') return `${gradeName(session.year)} ${t('practising')}`;
  return t('practising');
}

// Secondary questions can have negative answers, so those get a minus key.
function keypad(neg) {
  const keys = neg
    ? ['7', '8', '9', '⌫', '4', '5', '6', '−', '1', '2', '3', '.', '0']
    : ['7', '8', '9', '4', '5', '6', '1', '2', '3', '.', '0', '⌫'];
  return `<div class="keypad ${neg ? 'neg' : ''}">${keys.map((k) => `<button class="key ${neg && k === '0' ? 'zero' : ''}" data-act="key" data-k="${k}" aria-label="${k === '⌫' ? 'backspace' : k === '−' ? 'minus' : k}">${k}</button>`).join('')}</div>`;
}

function answerText(q) {
  if (isArrange(q)) return rich(L(q.explain));
  if (q.kind === 'number') return `${fmtNum(q.answer)}${q.unit ? ' ' + L(q.unit) : ''}`;
  return rich(L(q.choices.find((c) => c.correct).label));
}

const typedAnswer = (st) => st.typed ? esc(st.typed.replace('-', '−')) : `<i>${esc(t('typeAnswer'))}</i>`;
const canCheckAnswer = (st) => st.q.kind === 'number' ? /\d/.test(st.typed) : isArrange(st.q) ? isComplete(st.q, st.picked || '') : st.picked !== null;
// A sort question is complete when every item has a group. Other kinds only need something entered.
const isAnswered = (q, value) => isArrange(q) ? isComplete(q, value) : !!value.trim();

// Sort and match: pick a group under each item. Order: tap the items in turn, tap again to take one back.
function arrangeHtml(q, value, { act, locked = false }) {
  const got = slots(q, value || '');
  const off = locked ? 'disabled' : '';
  if (q.kind === 'order') {
    return `<div class="arrange order"><p class="tiny muted">${label('按次序逐個點選，再點一次可取消。', 'Tap one at a time in order. Tap again to undo.')}</p>${q.items.map((item, i) => {
      const at = got.indexOf(String(i));
      return `<button class="choice arrItem ${at >= 0 ? 'sel' : ''}" data-act="${act}" data-item="${i}" aria-pressed="${at >= 0}" ${off}><span class="arrNum">${at >= 0 ? at + 1 : ''}</span><span>${rich(L(item))}</span></button>`;
    }).join('')}</div>`;
  }
  return `<div class="arrange sort">${q.items.map((item, i) => `<div class="arrRow" role="group" aria-label="${esc(L(item))}"><b>${rich(L(item))}</b><div class="arrBins">${q.bins.map((bin, b) =>
    `<button class="choice ${got[i] === String(b) ? 'sel' : ''}" data-act="${act}" data-item="${i}" data-bin="${b}" aria-pressed="${got[i] === String(b)}" ${off}>${rich(L(bin))}</button>`).join('')}</div></div>`).join('')}</div>`;
}

// Redraw only the arranging area, keeping keyboard focus on the button just tapped.
function paintArrange(q, value, el, act) {
  const { item, bin } = el.dataset;
  app.querySelector('.arrange').outerHTML = arrangeHtml(q, value, { act });
  app.querySelector(`.arrange [data-item="${item}"]${bin === undefined ? '' : `[data-bin="${bin}"]`}`)?.focus({ preventScroll: true });
}

// Preserve the question, scroll position and running timer when only the answer changes.
function paintAnswer() {
  const st = ui.q;
  if (st.q.kind === 'number') {
    app.querySelector('.ansbox .val').innerHTML = typedAnswer(st);
  } else if (!isArrange(st.q)) {
    app.querySelectorAll('.choices [data-act="pick"]').forEach((choice) => {
      const selected = choice.dataset.id === st.picked;
      choice.classList.toggle('sel', selected);
      choice.setAttribute('aria-pressed', String(selected));
    });
  }
  app.querySelector('[data-act="check"]').disabled = !canCheckAnswer(st);
}

function editNumber(key) {
  const st = ui.q;
  if (key === '⌫') st.typed = st.typed.slice(0, -1);
  else if (key === '−') st.typed = st.typed.startsWith('-') ? st.typed.slice(1) : '-' + st.typed;
  else if (key === '.') {
    if (!st.typed.includes('.')) st.typed += /\d/.test(st.typed) ? '.' : '0.';
  } else if (st.typed.replace('-', '').length < 8) st.typed += key;
  paintAnswer();
}

function answerExplanation(q) {
  return `<p><b>${esc(t('answerIs'))}</b> ${answerText(q)}</p>${isArrange(q) ? '' : `<p><b>${esc(t('howItWorks'))}</b> ${rich(L(q.explain))}</p>`}${q.hintVisual ? renderVisual(q.hintVisual, getLang()) : ''}`;
}

function answerReview(q) {
  return q ? `<details class="card answerReview"><summary>${label('重溫上一題', 'Review previous answer')}</summary>
    ${q.passage ? `<div class="passage">${rich(L(q.passage))}</div>` : ''}
    <div class="quizPrompt"><p>${rich(L(q.text))}</p>${sayButton('review', q)}</div>${q.visual ? `<div class="vis">${renderVisual(q.visual, getLang())}</div>` : ''}
    ${answerExplanation(q)}</details>` : '';
}

function drawQuestion() {
  const s = session, e = s.engine, st = ui.q, q = st.q;
  const fresh = st.fresh, fx = st.fx;
  st.fresh = false;
  st.fx = null;
  const pct = Math.min(100, Math.round((e.asked / Math.max(1, e.estimatedTotal)) * 100));
  const skill = SKILL_BY_ID[q.skillId];
  const answering = st.phase === 'answer';
  const canCheck = canCheckAnswer(st);

  let answerArea;
  if (q.kind === 'number') {
    answerArea = `<div class="ansbox ${answering ? '' : 'locked'}"><span class="val">${typedAnswer(st)}</span>${q.unit ? `<span class="unit">${esc(L(q.unit))}</span>` : ''}</div>${answering ? keypad(q.grade >= 7) : ''}`;
  } else if (isArrange(q)) {
    answerArea = arrangeHtml(q, st.picked, { act: 'arrange', locked: !answering });
  } else {
    // Short answers (a number, an emoji, a time) sit in a big two column grid, easy for small fingers.
    const short = q.choices.every((c) => L(c.label).length <= 6);
    answerArea = `<div class="choices ${short ? 'short' : ''}">${q.choices.map((c) => {
      const cls = ['choice'];
      if (!short) cls.push('lang');
      if (st.picked === c.id) cls.push('sel');
      if (st.wrongIds.includes(c.id)) cls.push('wrong');
      if (st.phase === 'final' && c.correct) cls.push('right');
      if (st.phase === 'correct' && c.correct) cls.push('right');
      return `<button class="${cls.join(' ')}" data-act="pick" data-id="${c.id}" aria-pressed="${st.picked === c.id}" ${answering && !st.wrongIds.includes(c.id) ? '' : 'disabled'}>${rich(L(c.label))}</button>`;
    }).join('')}</div>`;
  }

  const previous = app.querySelector('.quizContent');
  const samePhase = !fresh && previous?.dataset.phase === st.phase;
  const previousScroll = samePhase ? previous.scrollTop : 0;
  if (!samePhase || questionReading?.question !== q) stopQuestionReading();
  let panel = '', actions = '';
  if (st.phase === 'hint') {
    panel = `<div class="panel hint" aria-live="polite"><div class="ph">💡 ${esc(t('notQuite'))} <b>${esc(t('hint'))}</b></div><p>${rich(L(q.hint))}</p>${q.hintVisual ? renderVisual(q.hintVisual, getLang()) : ''}<p class="tiny muted">${label('稍後會自動到下一題。', 'Moving to the next question shortly.')}</p></div>`;
    actions = `<button class="btn primary big" data-act="retry">${esc(t('tryAgain'))}</button>`;
  } else if (st.phase === 'correct') {
    panel = `<div class="panel ok" aria-live="polite">
        <div class="bubble" id="celebrate"><b>${esc(st.msg)}</b>
          <div class="rewards"><span class="rw xp">${esc(t('xpGain', st.gain))}</span><span class="rw cn">${CI} +${st.coins || 0}</span>${st.cb ? `<span class="rw sp">${esc(t('comboBonus', st.cb))}</span>` : ''}</div>
          ${st.milestone ? `<div class="mile">${FI} ${esc(bt('milestone', st.combo, st.milestone))}</div>` : ''}</div></div>`;
  } else if (st.phase === 'final') {
    panel = `<div class="panel final" aria-live="polite">${answerExplanation(q)}</div>`;
  } else {
    actions = `<button class="btn ghost" data-act="unsure">${esc(t('notSure'))}</button>
      <button class="btn primary big" data-act="check" ${canCheck ? '' : 'disabled'}>${esc(t('next'))}</button>`;
  }

  shell(`
    <div class="qhead">
      <div class="bar" role="progressbar" aria-label="${label('練習進度', 'Round progress')}" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100"><i style="width:${pct}%"></i></div>
      <div class="meta"><span class="mode">${esc(modeLabel())}</span><span class="skillname">${esc(L(skill.name))}</span></div>
      ${session.mode !== 'placement' ? hudHtml(st, fx) : ''}
    </div>
    <div class="quizContent" data-phase="${st.phase}" role="region" aria-label="${label('題目與回饋', 'Question and feedback')}" tabindex="0">
      <section class="card qcard ${q.item.kind === 'fix' ? 'fix' : ''} ${fx === 'bad' ? 'shake' : ''}">
        ${q.listenOnly && canRead && answering
          ? `<div class="passage listenCue">${label('按喇叭掣收聽，再回答問題。', 'Press the speaker button to listen, then answer.')}</div>`
          : q.passage ? `<div class="passage">${rich(L(q.passage))}</div>` : ''}
        <div class="quizPrompt">
          <h1 class="qtext">${rich(L(q.text))}</h1>
          ${canRead ? `<button type="button" class="qRead" data-act="read-question" aria-label="${esc(readLabel())}" title="${esc(readLabel())}">${questionReading ? stopIcon : readIcon}</button>` : ''}
        </div>
        <p class="quizSpeechStatus tiny" role="status"></p>
        ${q.visual ? `<div class="vis">${renderVisual(q.visual, getLang(), { interactive: answering && session.mode !== 'placement' })}</div>` : ''}
        ${answerArea}
      </section>
      ${panel}
      ${answering ? answerReview(s.review) : ''}
      ${session.mode === 'placement' ? `<p class="tiny muted center placementNote">${esc(t('placementNote'))}</p>` : ''}
    </div>
    <div class="quizFooter">
      ${actions ? `<div class="actions">${actions}</div>` : ''}
      <div class="quit"><button class="linkbtn" data-act="quit">${esc(t('home'))}</button></div>
    </div>`, `quiz ${fresh ? 'fresh' : ''}`);
  const content = app.querySelector('.quizContent');
  if (samePhase) {
    content.scrollTop = previousScroll;
  } else if (panel) {
    const feedback = content.querySelector('.panel');
    content.scrollTop = feedback.getBoundingClientRect().top - content.getBoundingClientRect().top;
  }
  applyTaps();
  if (fx === 'ok' && session.mode !== 'placement') celebrate(st);
  if (fx === 'bad' && session.mode !== 'placement') Sfx.oops();
  if (fx === 'ok' && st.cb) confetti(26, 1.2);
  if (fx === 'ok' && navigator.vibrate) navigator.vibrate(25);
  if (fx === 'bad' && navigator.vibrate) navigator.vibrate([30, 40, 30]);
}

// ---------------------------------------------------------------- rewards feedback

const reduceMotionNow = () => window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Coins leave the feedback and land in the purse at the top, and the number counts up as they arrive.
function flyCoins(from, n) {
  const to = document.getElementById('hudCoins');
  const total = S.buddy.coins;
  const setNum = (v) => { const cur = document.getElementById('hudCoins'); if (cur) cur.querySelector('b').textContent = v; };
  if (!from || !to || reduceMotionNow() || n <= 0) { setNum(total); return; }
  const a = from.getBoundingClientRect(), b = to.getBoundingClientRect();
  const sx = a.left + a.width / 2, sy = a.top + a.height * 0.35, ex = b.left + 20, ey = b.top + b.height / 2;
  const k = Math.min(n, 7);
  let shown = total - n;
  for (let i = 0; i < k; i++) {
    const chunk = Math.floor(n / k) + (i < n % k ? 1 : 0);
    const el = document.createElement('div');
    el.className = 'flycoin';
    el.innerHTML = CI;
    document.body.appendChild(el);
    const mx = sx + (ex - sx) * 0.4 + (Math.random() - 0.5) * 90, my = Math.min(sy, ey) - 50 - Math.random() * 40;
    const anim = el.animate([
      { transform: `translate(${sx}px,${sy}px) scale(.3)`, opacity: 0 },
      { transform: `translate(${mx}px,${my}px) scale(1.15)`, opacity: 1, offset: 0.4 },
      { transform: `translate(${ex}px,${ey}px) scale(.7)`, opacity: 1 },
    ], { duration: 780, delay: 260 + i * 90, easing: 'cubic-bezier(.4,.1,.5,1)', fill: 'backwards' });
    anim.onfinish = () => {
      el.remove();
      shown += chunk;
      setNum(shown);
      const cur = document.getElementById('hudCoins');
      if (cur) { cur.classList.remove('pop'); void cur.offsetWidth; cur.classList.add('pop'); }
      if (i === 0 || i === k - 1) Sfx.coin();
      if (i === k - 1) setNum(total);
    };
  }
}

// What happens when a question is answered right, scaled to how well the child is doing.
function celebrate(st) {
  if (st.milestone) { confetti(70, 1.7); Sfx.streak(st.combo); }
  else if (st.cb) Sfx.streak(st.combo);
  else Sfx.ok(st.combo);
  const sc = document.getElementById('hudStreak');
  if (sc) { sc.classList.remove('pop'); void sc.offsetWidth; sc.classList.add('pop'); }
  flyCoins(document.getElementById('celebrate'), st.coins || 0);
}

// The strip above a question. The purse fills, the streak builds toward a bonus.
function hudHtml(st, fx) {
  const c = session.combo || 0;
  const startCoins = fx === 'ok' ? S.buddy.coins - (st.coins || 0) : S.buddy.coins;
  const next = [5, 10, 15, 20].find((m) => m > c);
  const prev = [0, 5, 10, 15].filter((m) => m <= c).pop() || 0;
  const pct = next ? Math.round(((c - prev) / (next - prev)) * 100) : 100;
  return `<div class="hud">
    <span class="chip cash" id="hudCoins">${CI}<b>${startCoins}</b></span>
    <span class="streakChip ${c >= 2 ? 'on' : ''} ${c >= 5 ? 'hot' : ''}" id="hudStreak">${FI}<b>${c}</b>
      <span class="sbar"><u style="width:${pct}%"></u></span><small>${next ? esc(bt('bonusAt', next)) : ''}</small></span>
  </div>`;
}

function evaluate(unsure = false) {
  const st = ui.q;
  if (!session || st?.phase !== 'answer') return;
  const q = st.q;
  let correct = false, tag;
  if (!unsure) {
    if (q.kind === 'number') {
      const v = parseFloat(st.typed);
      if (Number.isNaN(v)) return;
      correct = Math.abs(v - q.answer) < 1e-6;
      tag = correct ? undefined : q.tags && q.tags[fmtNum(v)];
    } else if (isArrange(q)) {
      if (!isComplete(q, st.picked || '')) return;
      correct = st.picked === q.answer;
    } else {
      const c = q.choices.find((x) => x.id === st.picked);
      if (!c) return;
      correct = c.correct;
      tag = correct ? undefined : c.tag;
      if (!correct) st.wrongIds.push(c.id);
    }
  }
  resolve(correct, tag);
}

function resolve(correct, tag, advance = false) {
  const e = session.engine, st = ui.q, q = st.q;
  st.tries++;

  // Seconds spent before the first answer, noted whether it was right or not.
  const secs = Math.round(st.ms / 100) / 10, ratio = secs / st.target;
  const timed = { secs, target: st.target };
  if (st.tries === 1) S.times = [...(S.times || []), { subject: S.subject, skillId: q.skillId, secs, slow: secs > st.target, right: correct, at: Date.now() }].slice(-ROUND_LOG);

  if (session.mode === 'placement') {
    e.record(correct, tag);
    recordAnswer(S.stats, q.skillId, correct, tag, correct ? ratio : null);
    persist();
    return renderQuestion();
  }

  const fix = q.item.kind === 'fix';
  let gain = 0, coins = 0;
  if (st.tries === 1) {
    if (correct) {
      session.combo = (session.combo || 0) + 1;
      const cb = session.combo >= COMBO_AT ? COMBO_BONUS : 0;
      st.milestone = B.milestoneCoins(session.combo);
      st.combo = session.combo;
      e.record({ firstTry: true, ratio, ...timed, bonus: cb });
      recordAnswer(S.stats, q.skillId, true, undefined, ratio);
      gain = (fix ? 15 : 10) + cb;
      coins = B.coinsForAnswer({ firstTry: true, combo: cb, fix }) + st.milestone;
      st.cb = cb;
      st.phase = 'correct';
      st.fx = 'ok';
      st.msg = fix ? t('gotItNow') : pick(t('good'), hashCode(q.id));
    } else {
      session.combo = 0;
      st.fx = 'bad';
      st.firstTag = tag;
      st.firstSecs = secs;
      st.phase = 'hint';
    }
  } else if (correct) {
    e.record({ firstTry: false, recovered: true, tag: st.firstTag, secs: st.firstSecs, target: st.target });
    recordAnswer(S.stats, q.skillId, false, st.firstTag);
    gain = 5;
    coins = B.coinsForAnswer({ firstTry: false });
    st.phase = 'correct';
    st.fx = 'ok';
    st.msg = t('gotItNow');
  } else {
    const tg = st.firstTag || tag;
    e.record({ firstTry: false, recovered: false, tag: tg, secs: st.firstSecs ?? secs, target: st.target });
    recordAnswer(S.stats, q.skillId, false, tg);
    st.phase = 'final';
    st.fx = 'bad';
  }
  st.gain = gain;
  st.coins = coins;
  S.xp += gain;
  studyEarn(coins);
  session.xp += gain;
  session.coins = (session.coins || 0) + coins;
  persist();
  if (st.phase === 'final') session.review = q;
  else if (st.phase === 'correct') session.review = null;
  if (advance) return renderQuestion();
  drawQuestion();

  const phase = st.phase;
  const delay = phase === 'correct' ? 1100 : 3000;
  setTimeout(() => {
    if (!session || ui.q !== st || st.phase !== phase || location.hash !== '#quiz') return;
    if (phase === 'hint') resolve(false, undefined, true);
    else renderQuestion();
  }, delay);
}

function award() {
  return null; // stickers now come from the shop
}

// The first finished round of a new day pays a bonus. Returns the coins paid, or 0.
function dailyBonus() {
  const r = St.advance(S.days, bank(), dayKeys());
  if (!r.newDay) return 0;
  const c = St.claim(r.days.count, St.resetClaims(r.bank, r.days.count));
  S.days = r.days;
  S.streakBank = c.bank;
  const prize = c.won.reduce((n, m) => n + m.coins, 0);
  studyEarn(B.DAILY_BONUS + prize);
  pendingStreak = { count: r.days.count, froze: r.froze, won: c.won, prize, freezes: c.bank.freezes };
  return B.DAILY_BONUS;
}

function finishSession() {
  const e = session.engine;
  if (session.mode === 'placement') {
    const sum = placementSummary(e.results, S.profile.grade);
    S.placements = { ...S.placements, [S.subject]: { date: Date.now(), grade: S.profile.grade, level: sum.level, foundation: sum.foundation, byGrade: sum.byGrade } };
    S.xp += 20;
    S.log = Mi.logRound(S.log || {}, todayKey(), 20);
    const daily = dailyBonus();
    const sticker = S.stickers.length ? null : award();
    const mi = mission().level ? missionStep('weak') : null;
    lastResult = { type: 'placement', first: !Object.keys(S.placements).filter((k) => k !== S.subject).length && !S.rounds, sum, sticker, daily, mission: mi, streak: pendingStreak };
    pendingStreak = null;
  } else {
    const sum = roundSummary(e.results);
    if (sum.quickBonus) {
      S.xp += sum.quickBonus;
      studyEarn(QUICK_COINS);
      session.coins = (session.coins || 0) + QUICK_COINS;
    }
    S.rounds++;
    const daily = dailyBonus();
    // A personal best only counts for full rounds, and not the very first one.
    const prev = S.best || 0;
    const isBest = !session.only && prev > 0 && sum.xp > prev;
    if (!session.only) S.best = Math.max(prev, sum.xp);
    S.log = Mi.logRound(S.log || {}, todayKey(), sum.xp);
    // A drill on today's weak skill ticks the first step. A normal round ticks the second.
    const mi = session.only ? (mission().skill === session.only ? missionStep('weak') : null) : missionStep('mix');
    lastResult = { type: 'round', sum, sticker: award(), only: session.only, year: session.year, isBest, best: S.best || 0, daily, coins: session.coins || 0, review: session.review, mission: mi, streak: pendingStreak };
    pendingStreak = null;
  }
  persist();
  session = null;
  ui.q = null;
  go('#result');
}

// A short no-thanks wobble for something that costs too much.

// ---------------------------------------------------------------- rewards page

function renderRewards() {
  const games = [
    ['claw', '🕹️', label('用金幣夾公仔。', 'Use coins on the claw machine.')],
    ['peg', '🎡', label('轉一轉，看看停在哪裏。', 'Spin the wheel and see where it stops.')],
    ['rainbow', '🌈', label('把金幣掟到彩虹上。', 'Toss a coin onto the rainbow.')],
  ];
  shell(`
    <section class="rewardsHead">
      <h1>${esc(bt('title'))}</h1>
      <span class="chip cash big">${CI} ${S.buddy.coins}</span>
    </section>
    <p class="rewardNote">${label('在「學習」賺金幣，在這裡玩遊戲。', 'Earn coins in Learning and spend them on the games here.')} <button class="linkbtn" data-act="home">${label('去賺金幣', 'Earn coins')}</button></p>
    ${games.map(([id, icon, text]) => `<a class="card gameCard" href="#play/${id}"><span aria-hidden="true">${icon}</span><div><b>${esc(bt(id))}</b><small>${text}</small></div></a>`).join('')}`, 'rewardsPage');
}

// ---------------------------------------------------------------- result

function resultFx() {
  Sfx.streak(4);
}

// Every question with the time it took. The slower ones are marked so they can be looked at again.
function timeList(s) {
  if (!s.times.length) return '';
  const slow = s.times.filter((x) => x.slow).length;
  return `<details class="timeList"><summary>${slow ? label(`有 ${slow} 題用了較長時間`, `${slow} took longer`) : label('每題用時', 'Time on each question')}</summary>
    <ol>${s.times.map((x) => `<li class="${x.slow ? 'slow' : ''}"><div class="tq">${x.slow ? '🐢 ' : ''}${esc(L(SKILL_BY_ID[x.skillId].name))}<small>${rich(L(x.text))}</small></div><b>${duration(x.secs)}</b></li>`).join('')}</ol></details>`;
}

// A line on the result screen when the round ticked off a mission step.
function missionLine(m) {
  if (!m) return '';
  return `<p class="missionLine ${m.complete ? 'done' : ''}">${m.complete ? labelHtml(`🎉 今日任務完成！${CI} +${m.bonus}`, `🎉 Mission complete! ${CI} +${m.bonus}`) : label(`🎯 任務 ${m.count}/3 完成`, `🎯 Mission ${m.count} of 3 done`)}</p>`;
}

// What the streak did on the first round of the day. Shown on the result pages.
function streakLine(r) {
  if (!r) return '';
  const bits = [`<p class="streakLine">🔥 ${label(`連續練習 ${r.count} 日`, `${r.count} day streak`)}</p>`];
  if (r.froze) bits.push(`<p class="streakFroze">❄️ ${label('用咗一張凍結卡，連續日數保住咗。', 'A freeze covered the day you missed. Your streak is safe.')}</p>`);
  for (const m of r.won) {
    bits.push(`<div class="streakWin"><span>🏆</span><div><b>${label(`連續 ${m.days} 日！`, `${m.days} days in a row!`)}</b><small>${labelHtml(`${CI} +${m.coins} 金幣${m.freeze ? '，另加一張凍結卡 ❄️' : ''}`, `${CI} +${m.coins} coins${m.freeze ? ', plus a freeze ❄️' : ''}`)}</small></div></div>`);
  }
  return bits.join('');
}

function renderResult() {
  const r = lastResult;
  if (r.type === 'placement') {
    const { level, foundation } = r.sum;
    const g = S.profile.grade;
    const weak = focusSkills(S.subject, S.stats, 2);
    const msg = foundation ? t('foundation') : level > g ? t('ahead') : level === g ? t('onTrack') : t('below', gradeName(level));
    shell(`
      <section class="card result" data-confetti="30">
        <h1>${esc(t('placementDone'))}</h1>
        <p class="big">${esc(t('levelLine', gradeName(level), L(SUBJECTS[S.subject].name)))}</p>
        <p class="muted">${esc(msg)}</p>
        ${weak.length ? `<div class="focusList">${weak.map((s) => `<span class="lg st-${status(S.stats[s.id])}">${esc(L(s.name))}</span>`).join('')}</div>` : ''}
        ${r.sticker ? stickerCard(r.sticker) : ''}
        ${r.daily ? `<p class="coinline">${CI} ${esc(bt('daily'))} +${r.daily}</p>` : ''}
        ${r.first ? `<p class="firstNote">${label('我而家知道由邊度開始啦。今日仲有兩步，跟住做一輪練習！', 'Now I know where to start. Two more steps today, so let’s do a practice round next.')}</p>` : ''}
        ${streakLine(r.streak)}
        ${missionLine(r.mission)}
        <div class="actions col">
          <button class="btn primary big" data-act="start-practice">${esc(t('practice'))}</button>
          <button class="btn soft" data-act="go-play">🎁 ${esc(bt('visit'))}</button>
          <button class="btn soft" data-act="report">${esc(t('seeReport'))}</button>
          <button class="linkbtn" data-act="home">${esc(t('toHome'))}</button>
        </div>
      </section>`);
    resultFx();
    return;
  }
  const s = r.sum;
  shell(`
    <section class="card result" data-confetti="${r.isBest ? 60 : 36}">
      <div class="stars">${[1, 2, 3].map((i) => `<span class="${i <= s.stars ? 'on' : ''}" style="animation-delay:${i * 0.15}s">⭐</span>`).join('')}</div>
      <h1>${esc(t('roundDone'))}</h1>
      <p class="big">${esc(t('firstTry', s.first, s.total))}</p>
      ${s.fixTotal ? `<p class="muted">${esc(t('fixedLine', s.fixed, s.fixTotal))}</p>` : ''}
      ${s.times.length ? `<p class="muted">⏱ ${label('總用時', 'Total time')} ${duration(s.seconds)}</p>` : ''}
      ${s.quickBonus ? `<p class="newbest">⚡ ${label(`全部題目都答得快，加 ${s.quickBonus} 經驗值和 ${QUICK_COINS} 金幣！`, `Every question was quick. +${s.quickBonus} XP and ${QUICK_COINS} coins!`)}</p>` : ''}
      <p class="xpgain big2" data-to="${s.xp}">${esc(t('xpGain', s.xp))}</p>
      ${s.bonusXp ? `<p class="tiny muted">${esc(t('bonusTotal', s.bonusXp))}</p>` : ''}
      ${r.isBest ? `<p class="newbest">${esc(t('newBest'))}</p>` : r.best && !r.only ? `<p class="tiny muted">${esc(t('bestLine', r.best))}</p>` : ''}
      ${r.sticker ? stickerCard(r.sticker) : ''}
      ${timeList(s)}
      ${answerReview(r.review)}
      <p class="coinline">${CI} ${esc(bt('coinsEarned', r.coins + (r.daily || 0)))}${r.daily ? ` <small>(${esc(bt('daily'))} +${r.daily})</small>` : ''}</p>
      ${streakLine(r.streak)}
      ${missionLine(r.mission)}
      <div class="actions col">
        ${!S.buddy.clawPlays && S.buddy.clawFree > 0 ? `<button class="btn primary big clawPulse" data-act="first-claw">🎁 ${label('領取免費夾公仔一次', 'Claim your free claw machine go')}</button>` : ''}
        <button class="btn primary big" data-act="${r.only ? 'drill-again' : r.year != null ? 'year-start' : 'start-practice'}" data-id="${r.only || (r.year != null ? S.subject : '')}"${r.year != null ? ` data-v="${r.year}"` : ''}>${esc(t('again'))}</button>
        ${r.year != null ? `<a class="btn soft" href="#year/${yearCode(r.year)}">${label('選另一科或年級', 'Another subject or year')}</a>` : ''}
        <button class="btn soft" data-act="go-play">🎁 ${esc(bt('visit'))}</button>
        <button class="btn soft" data-act="report">${esc(t('seeReport'))}</button>
        <button class="linkbtn" data-act="home">${esc(t('toHome'))}</button>
      </div>
    </section>`);
  resultFx();
}

const stickerCard = (s) => `<div class="newSticker"><span>${s.emoji}</span><div><small>${esc(t('newSticker'))}</small><b>${esc(L(s.name))}</b></div></div>`;

// ---------------------------------------------------------------- exams and papers

function assessmentSettings() {
  return ui.assessmentSettings ||= { subject: S.subject, grade: S.profile.grade, seed: Date.now(), hasKey: true, count: 20, topics: null };
}

function writtenPaperId() {
  const id = location.hash.split('/')[2];
  return Object.hasOwn(WRITTEN_PAPERS, id) ? id : 'maths';
}

function renderAssessments(keepScroll = false) {
  if (location.hash !== '#assessments/exam') stopQuestionReading();
  if (location.hash === '#assessments/written' || location.hash.startsWith('#assessments/written/')) {
    return shell(assessmentNav('written') + writtenPaperView({
      id: writtenPaperId(), hasKey: !!ui.writtenKey, rich, canRead, sayButton,
    }), 'assessmentPage paperPage', keepScroll);
  }
  switch (location.hash) {
    case '#assessments/exam': return S.assessmentDraft ? renderExam() : go('#assessments');
    case '#assessments/results': return renderExamResult();
    case '#assessments/past-papers':
      return shell(assessmentNav('past') + pastPapersView(), 'assessmentPage');
    case '#assessments/papers': {
      const paper = assessmentSettings();
      const topics = paperTopics(paper.subject, paper.grade);
      const kept = (paper.topics || topics).filter((id) => topics.includes(id));
      const selected = kept.length ? kept : topics;
      const built = examPaper({ ...paper, topics: selected });
      return shell(assessmentNav('papers') + paperView({ ...paper, paper: built, topics, selected, rich, sayButton }), 'assessmentPage paperPage', keepScroll);
    }
    default: {
      const settings = assessmentSettings();
      const latest = S.assessments[`${settings.subject}:${settings.grade}`];
      const summary = latest && settings.grade > 0 ? assessmentSummary(latest) : '';
      return shell(assessmentNav('exams') + examStartView({ ...settings, draft: S.assessmentDraft, now: Date.now(), guidedComplete: ui.guidedComplete }) + summary, 'assessmentPage', keepScroll);
    }
  }
}

function renderZone(keepScroll = false) {
  const id = Object.hasOwn(ZONES, location.hash.split('/')[1]) ? location.hash.split('/')[1] : 'p3';
  const z = ZONES[id];
  const wanted = (ui.zoneSubject ||= {})[id] || S.subject;
  const subject = SUBJECTS[wanted].grades.includes(z.grade) ? wanted : 'maths';
  const latest = S.assessments[`${subject}:${z.grade}`];
  return shell(zoneView({
    zone: id, subject, stats: S.stats, draft: S.assessmentDraft,
    summary: latest ? assessmentSummary(latest) : '',
  }), 'zonePage', keepScroll);
}

function startExam() {
  ui.guidedComplete = false;
  if (!S.assessmentDraft) {
    const { subject, grade } = assessmentSettings();
    const { count, minutes } = assessmentLength(grade);
    const now = Date.now();
    const questions = assessmentQuestions(subject, grade, count, now, { listening: canRead });
    S.assessmentDraft = { subject, grade, questions, answers: Array(questions.length).fill(''), index: 0, deadline: minutes === null ? null : now + minutes * 60000 };
    persist();
  }
  go('#assessments/exam');
}

function paintExamTimer() {
  if (S.assessmentDraft.grade <= 0) return;
  const seconds = Math.max(0, Math.ceil((S.assessmentDraft.deadline - Date.now()) / 1000));
  const el = document.getElementById('examTimer');
  if (el) el.textContent = `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
  if (!seconds) finishExam();
}

function renderExam() {
  const d = S.assessmentDraft;
  const guided = d.grade <= 0;
  if (!guided && Date.now() >= d.deadline) return finishExam();
  const q = d.questions[d.index];
  if (questionReading?.question !== q) stopQuestionReading();
  const answer = d.answers[d.index];
  const done = d.answers.filter((value, i) => isAnswered(d.questions[i], value)).length;
  shell(`
    <div class="qhead examHead"><div><b>${guided ? label('成人陪伴活動', 'Adult-guided activity') : label('全年級評估', 'Year assessment')}</b><br><span>${esc(gradeName(d.grade))} · ${esc(L(SUBJECTS[d.subject].name))}</span></div>
      ${guided ? '' : `<span class="examTimer" id="examTimer" role="timer" aria-label="${label('剩餘時間', 'Time remaining')}"></span>`}
      <small>${d.index + 1} / ${d.questions.length}${guided ? '' : ' · ' + done + ' ' + label('已答', 'answered')}</small></div>
    <div class="quizContent" tabindex="0" role="region" aria-label="${label('評估題目', 'Assessment question')}">
      <section class="card qcard">
        ${q.listenOnly
          ? `<div class="passage listenCue">${canRead ? label('按喇叭掣收聽，再回答問題。', 'Press the speaker button to listen, then answer.') : label('此裝置不能播放，請成人朗讀或略過本題。', 'This device cannot play sound. Skip this question.')}</div>`
          : q.passage ? `<div class="passage">${rich(L(q.passage))}</div>` : ''}
        <div class="quizPrompt">
          <h1 class="qtext">${rich(L(q.text))}</h1>
          ${canRead ? `<button type="button" class="qRead" data-act="read-question" aria-label="${esc(readLabel())}" title="${esc(readLabel())}">${questionReading ? stopIcon : readIcon}</button>` : ''}
        </div>
        <p class="quizSpeechStatus tiny" role="status"></p>
        ${q.visual ? `<div class="vis">${renderVisual(q.visual, getLang())}</div>` : ''}
        ${isArrange(q) ? arrangeHtml(q, answer, { act: 'exam-arrange' }) : q.kind === 'number'
          ? `<label class="examNumber"><span>${label('答案', 'Answer')}</span><input id="examAnswer" type="text" inputmode="decimal" maxlength="24" autocomplete="off" value="${esc(answer)}"> ${q.unit ? esc(L(q.unit)) : ''}</label>`
          : `<div class="choices ${q.readAloud ? 'short' : ''}">${q.choices.map((c) => `<button class="choice ${answer === c.id ? 'sel' : ''}" aria-pressed="${answer === c.id}" data-act="exam-choice" data-id="${c.id}">${rich(L(c.label))}</button>`).join('')}</div>`}
      </section>
      ${guided ? '' : `<details class="card examNavigator" ${ui.examConfirm ? 'open' : ''}><summary>${label('查看所有題目', 'Review all questions')}</summary>
        <div class="examQuestionList">${d.questions.map((_, i) => `<button class="btn ${isAnswered(d.questions[i], d.answers[i]) ? 'soft' : ''}" data-act="exam-jump" data-id="${i}" aria-label="${label(`第 ${i + 1} 題`, `Question ${i + 1}`)} · ${isAnswered(d.questions[i], d.answers[i]) ? label('已答', 'Answered') : label('未答', 'Unanswered')}" ${i === d.index ? 'aria-current="true"' : ''}>${i + 1}</button>`).join('')}</div>
      </details>
      ${ui.examConfirm ? `<div class="panel hint" role="status">${label(`已答 ${done} 題，共 ${d.questions.length} 題。交卷後將顯示成績。`, `You answered ${done} of ${d.questions.length} questions. Submitting will show your results.`)}</div>` : ''}
      `}
    </div>
    <div class="quizFooter examFooter"><div class="actions">
      ${ui.examConfirm ? `<button class="btn ghost" data-act="exam-cancel-submit">${label('返回', 'Back')}</button><button class="btn primary" data-act="exam-submit">${label('確認交卷', 'Submit now')}</button>`
      : `<button class="btn ghost" data-act="exam-prev" ${d.index === 0 ? 'disabled' : ''}>${label('上一題', 'Previous')}</button>
      ${d.index < d.questions.length - 1 ? `<button class="btn primary" data-act="exam-next">${label('下一題', 'Next')}</button>` : ''}
      ${guided ? `<button class="btn soft" data-act="exam-submit">${label('完成活動', 'Finish activity')}</button>` : `<button class="btn soft" data-act="exam-review">${label('交卷', 'Submit')}</button>`}`}
    </div><button class="linkbtn" data-act="assessments">${label('離開', 'Leave')}</button></div>`, 'quiz examPage');
  paintExamTimer();
}

function saveExamAnswer(value) {
  const d = S.assessmentDraft;
  if (!d) return;
  if (d.grade > 0 && Date.now() >= d.deadline) return finishExam();
  d.answers[d.index] = value;
  if (d.grade <= 0) return persist();
  const count = document.querySelector('.examHead small');
  const done = d.answers.filter((answer, i) => isAnswered(d.questions[i], answer)).length;
  if (count) count.textContent = `${d.index + 1} / ${d.questions.length} · ${done} ${L(bi('已答', 'answered'))}`;
  const button = document.querySelector(`.examQuestionList [data-id="${d.index}"]`);
  if (button) {
    const answered = isAnswered(d.questions[d.index], value);
    button.classList.toggle('soft', answered);
    button.setAttribute('aria-label', L(bi(`第 ${d.index + 1} 題`, `Question ${d.index + 1}`)) + ' · ' + (answered ? L(bi('已答', 'Answered')) : L(bi('未答', 'Unanswered'))));
  }
  persist();
}

function moveExam(index) {
  const draft = S.assessmentDraft;
  draft.index = Math.min(draft.questions.length - 1, Math.max(0, index));
  ui.examConfirm = false;
  persist();
  renderExam();
}

function finishExam() {
  const draft = S.assessmentDraft;
  if (!draft) return;
  if (draft.grade <= 0) {
    S.assessmentDraft = null;
    ui.examConfirm = false;
    ui.guidedComplete = true;
    Object.assign(assessmentSettings(), { subject: draft.subject, grade: draft.grade });
    persist();
    return go('#assessments');
  }
  const result = assessmentResult(draft, Date.now());
  const key = `${result.subject}:${result.grade}`;
  const old = S.assessments[key];
  if (old) result.previous = { completedAt: old.completedAt, correct: old.correct, total: old.total, topics: assessmentTopics(old) };
  const paid = old?.rewardDay === todayKey();
  result.rewardDay = todayKey();
  S.assessments[key] = result;
  if (!paid && result.correct) {
    studyEarn(result.correct * 2);
    awardPoints(result.correct * 5);
  }
  S.lastAssessmentKey = key;
  S.subject = result.subject;
  ui.reportGrade = result.grade;
  S.assessmentDraft = null;
  ui.examConfirm = false;
  persist();
  go('#assessments/results');
}

function renderExamResult() {
  const result = S.assessments[S.lastAssessmentKey];
  if (!result) return go('#assessments');
  const gaps = Object.entries(result.skills).filter(([id, score]) => SKILL_BY_ID[id] && score.correct < score.total)
    .sort((a, b) => a[1].correct / a[1].total - b[1].correct / b[1].total).slice(0, 4);
  const topics = Object.values(assessmentStrands(result));
  const nextGrade = GRADES[GRADES.indexOf(result.grade) + 1];
  const ready = nextGrade !== undefined && topics.every((topic) => topic.correct / topic.total >= 0.75);
  const guidance = ready
    ? label('本次各範疇均達 75%，可試做下一年級的練習卷。', 'You scored at least 75% in every topic on this paper. Try a practice paper from the next year.')
    : nextGrade === undefined && !gaps.length
      ? label('已完成本站最高年級的評估。', 'You’ve completed the highest year assessment in HK Learn.')
      : label('先複習錯題涉及的技能，再做一份同年級評估。', 'Practise the skills you missed, then try another assessment at this year level.');
  shell(`${assessmentNav('exams')}
    <div class="card"><h2>${label('評估結果', 'Assessment results')}</h2><p class="muted">${esc(L(SUBJECTS[result.subject].name))}</p></div>
    ${assessmentSummary(result)}
    <p class="card">${guidance}</p>
    ${gaps.length ? `<p class="card missionNoteCard">🎯 ${label('這些弱項會放進「今日任務」。', 'These weak spots feed Today’s mission.')} <button class="linkbtn" data-act="home">${label('去看今日任務', 'See today’s mission')}</button></p>` : ''}
    <div class="paperButtons noprint"><button class="btn primary" data-act="${ready ? 'practice-papers' : 'assessments'}" data-subject="${result.subject}" data-grade="${ready ? nextGrade : result.grade}">${ready ? label('下一年級試卷', 'Next-year practice paper') : label('返回評估', 'Back to assessments')}</button><button class="btn soft" data-act="report">${label('學習進度', 'Progress')}</button></div>`, 'assessmentPage');
}

// ---------------------------------------------------------------- report

// The last seven days, for the parent.
function weeklyCard() {
  const w = Mi.weekSummary(S.log || {}, todayKey());
  const top = Math.max(1, ...w.days.map((d) => d.rounds));
  const names = getLang() === 'zh' ? ['日', '一', '二', '三', '四', '五', '六'] : ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
  const bars = [...w.days].reverse().map((d) => {
    const dow = new Date(`${d.key}T00:00:00`).getDay();
    return `<div class="wkDay ${d.rounds ? 'on' : ''}" title="${esc(d.key)} · ${d.rounds}"><i style="height:${d.rounds ? Math.max(14, Math.round(60 * d.rounds / top)) : 6}px"></i><span>${names[dow]}</span></div>`;
  }).join('');
  const weak = focusSkills(S.subject, S.stats, 2);
  return `<section class="card weekCard">
    <h2>${label('這一週', 'This week')}</h2>
    <div class="wkBars" role="img" aria-label="${label(`過去七日練習了 ${w.active} 日`, `Practised on ${w.active} of the last 7 days`)}">${bars}</div>
    <p class="wkLine"><b>${w.active}</b> ${label('日有練習', 'of 7 days practised')} · <b>${w.rounds}</b> ${label('回', 'rounds')} · <b>${w.xp}</b> XP · 🔥 <b>${streakShown()}</b> ${label('日連續', 'day streak')}</p>
    ${weak.length ? `<p class="muted">${label('下星期可以多練', 'Worth more practice next week')} ${weak.map((x) => `<b>${esc(L(x.name))}</b>`).join(label('、', ', '))}</p>` : ''}
  </section>`;
}

// Three numbers a parent can read in a few seconds, before anything else.
function glanceCard(pl) {
  const week = Mi.weekSummary(S.log || {}, todayKey());
  const skills = SUBJECTS[S.subject].skills;
  const strong = skills.filter((x) => status(S.stats[x.id]) === 'strong').length;
  const weak = focusSkills(S.subject, S.stats, 2);
  const tile = (v, l) => `<div class="gl"><b>${v}</b><span>${l}</span></div>`;
  return `<section class="card glanceCard">
    <div class="glanceRow">
      ${tile(pl ? esc(gradeName(pl.level)) : '–', label('現時程度', 'Working level'))}
      ${tile(`${week.active}/7`, label('今週練習日數', 'Days practised this week'))}
      ${tile(`${strong}`, label('已掌握技能', 'Skills mastered'))}
    </div>
    ${weak.length ? `<p class="glanceFocus">${label('建議重點', 'Focus next')} <b>${weak.map((x) => esc(L(x.name))).join('、')}</b></p>` : ''}
  </section>`;
}

function renderReport() {
  fitSubject();
  const p = S.profile, pl = plc(), subj = SUBJECTS[S.subject];
  const slips = recurringSlips(S.stats).filter(({ skillId, tag }) => SKILL_BY_ID[skillId]?.subject === S.subject && TAGS[tag]);
  const reportGrade = ui.reportGrade ?? p.grade;
  const date = pl ? new Date(pl.date).toLocaleDateString(getLang() === 'zh' ? 'zh-HK' : 'en-HK', { year: 'numeric', month: 'long', day: 'numeric' }) : '';

  const levelBlock = pl
    ? `<div class="levelRow">
        <div class="lv"><span>${esc(t('gradeLevel'))}</span><b>${esc(gradeName(p.grade))}</b></div>
        <div class="lv big"><span>${esc(t('workingLevel'))}</span><b>${esc(gradeName(pl.level))}</b></div>
      </div>
      <div class="byGrade">${Object.keys(pl.byGrade).map(Number).sort((a, b) => a - b).map((g) => {
        const x = pl.byGrade[g];
        return `<div class="bg"><span>${esc(gradeName(g))}</span><div class="bgbar"><i style="width:${Math.round((100 * x.c) / x.n)}%"></i></div><small>${x.c}/${x.n}</small></div>`;
      }).join('')}</div>`
    : `<p class="muted">${esc(t('notTested'))}</p>`;

  const reportRows = (g) => {
    const skills = subj.skills.filter((s) => s.grade === g);
    return `<div class="rgrade"><h4>${esc(gradeName(g))}</h4>${skills.map((s) => {
      const stt = S.stats[s.id], st = status(stt);
      const spd = speedStatus(stt);
      const detail = (stt && stt.hist.length ? t('recent', stt.hist.reduce((a, b) => a + b, 0), stt.hist.length) : t('notTried')) + (spd ? ` · ${spd === 'fast' ? '⚡ ' + t('speedFast') : spd === 'slow' ? '🐢 ' + t('speedSlow') : t('speedOk')}` : '');
      return `<div class="rskill"><div><b>${esc(L(s.name))}</b><small>${esc(L(STRANDS[s.strand]))} · ${esc(detail)}</small></div><span class="lg st-${st}">${esc(statusLabel(st))}</span></div>`;
    }).join('')}</div>`;
  };
  const rows = STAGES.map((st) => stageBlock('r', st, gradesOf(st).map(reportRows).join(''))).join('');

  const latest = S.assessments[`${S.subject}:${reportGrade}`];

  const timedSkills = subj.skills.map((s) => ({ s, v: speedStatus(S.stats[s.id]) })).filter((x) => x.v);
  const group = (v, cls) => {
    const xs = timedSkills.filter((x) => x.v === v);
    return xs.length ? `<div class="spgroup"><span class="lg ${cls}">${esc(v === 'fast' ? t('speedFast') : v === 'slow' ? t('speedSlow') : t('speedOk'))}</span> ${xs.map((x) => `<b>${esc(L(x.s.name))}</b> <small>(${esc(gradeName(x.s.grade))})</small>`).join(getLang() === 'zh' ? '、' : ', ')}</div>` : '';
  };
  const slowTimes = (S.times || []).filter((x) => x.subject === S.subject && x.slow && SKILL_BY_ID[x.skillId]).slice(-8).reverse();
  const slowList = slowTimes.length ? `<h3>${label('最近用時較長的題目', 'Recent questions that took longer')}</h3><ul>${slowTimes.map((x) => `<li>${esc(L(SKILL_BY_ID[x.skillId].name))} · ${duration(x.secs)}${x.right ? '' : ` · ${label('首次未答對', 'not right first time')}`}</li>`).join('')}</ul>` : '';
  const speedBlock = timedSkills.length
    ? group('fast', 'st-strong') + group('ok', 'st-early') + group('slow', 'st-shaky') + (timedSkills.some((x) => x.v === 'slow') ? `<p class="tiny muted">${esc(t('speedSlowHint'))}</p>` : '')
    : `<p class="muted">${esc(t('speedNone'))}</p>`;

  shell(`
    <section class="card report">
      <div class="printOnly">${printHead({
        title: t('reportTitle'),
        sub: L(subj.name),
        fields: [
          { label: t('pName'), value: childName() },
          { label: t('pYear'), value: gradeName(p.grade) },
          { label: t('pDate'), value: date || new Date().toLocaleDateString(getLang() === 'zh' ? 'zh-HK' : 'en-HK', { year: 'numeric', month: 'long', day: 'numeric' }) },
        ],
      })}</div>
      <div class="rhead"><div><h1>${esc(t('reportTitle'))}</h1><p class="muted">${esc(t('reportFor', childName()))} · ${esc(L(subj.name))}${date ? ' · ' + esc(date) : ''}</p></div>
        ${framed ? '' : `<button class="btn soft sm noprint" data-act="print">🖨 ${esc(t('printIt'))}</button>`}</div>
    </section>
    ${glanceCard(pl)}
    ${weeklyCard()}
    ${subjectTabs()}
    ${evidenceCard(S.subject, reportGrade, S.stats)}
    ${latest ? assessmentSummary(latest) : ''}
    <details class="card repMore" data-more="placement">
      <summary>${label('程度測試摘要', 'Placement summary')}${pl ? `<small>${esc(gradeName(pl.level))}</small>` : ''}</summary>
      ${levelBlock}
    </details>

    <details class="card repMore" data-more="slips">
      <summary>${esc(t('slips'))}${slips.length ? `<small>${slips.length}</small>` : ''}</summary>
      ${slips.length ? `<ul class="plain">${slips.map((x) => `<li><b>${esc(L(SKILL_BY_ID[x.skillId].name))}</b><br>${esc(childName())}${getLang() === 'zh' ? '' : ' '}${esc(L(TAGS[x.tag]))} <small class="muted">(${esc(t('slipTimes', x.n))})</small></li>`).join('')}</ul>` : `<p class="muted">${esc(t('slipsEmpty'))}</p>`}
    </details>

    <details class="card repMore" data-more="speed">
      <summary>⏱ ${esc(t('speedTitle'))}</summary>
      <p class="muted">${esc(t('speedSub'))}</p>
      ${speedBlock}${slowList}
    </details>

    <details class="card repMore reportSkills" data-more="skills">
      <summary>${esc(t('skillsByArea'))}</summary>${rows}
    </details>

    <section class="card note"><h3>${esc(t('noteTitle'))}</h3><p class="muted">${esc(t('note'))}</p></section>
    <div class="actions col noprint">${accountSlot()}<button class="linkbtn" data-act="home">${esc(t('toHome'))}</button></div>`, 'reportPage');
}

// Closed sections still print. They open for the printer and close again afterwards.
let reopened = [];
window.addEventListener('beforeprint', () => { reopened = [...document.querySelectorAll('details.repMore:not([open])')]; reopened.forEach((d) => d.setAttribute('open', '')); });
window.addEventListener('afterprint', () => { reopened.forEach((d) => d.removeAttribute('open')); reopened = []; });

// ---------------------------------------------------------------- events

app.addEventListener('click', (ev) => {
  const em = ev.target.closest('.vis .v-emoji span');
  if (em && !em.classList.contains('x')) return tapCount(em);
  const el = ev.target.closest('[data-act]');
  if (!el || el.disabled) return;
  const act = el.dataset.act;
  const w = ui.welcome;
  if (act.startsWith('w-')) return writing.click(act, el.dataset.id);
  if (act.startsWith('s-')) return speaking.click(act, el.dataset.id);
  switch (act) {
    case 'lang':
      S.lang = getLang() === 'zh' ? 'en' : 'zh';
      setLang(S.lang);
      persist();
      return route();
    case 'grade': case 'avatar':
      if (act === 'grade') {
        w.grade = Number(el.dataset.v);
        app.querySelector('[data-act="welcome-go"]').disabled = false;
      } else {
        w.avatar = el.dataset.v;
      }
      // Update the form in place so the selection keeps its scroll position and focus.
      app.querySelectorAll(`[data-act="${act}"]`).forEach((button) => {
        const selected = button === el;
        button.classList.toggle('on', selected);
        button.setAttribute('aria-pressed', String(selected));
      });
      return;
    case 'year-start': return startYear(el.dataset.id, Number(el.dataset.v));
    case 'set-up': ui.setUp = true; return renderWelcome();
    case 'first-claw': ui.clawWelcome = true; return go('#play/claw');
    case 'welcome-go': {
      const name = (document.getElementById('name').value || '').trim();
      const wasEditing = ui.editing;
      S.profile = { name, grade: w.grade, avatar: w.avatar };
      owned();
      ui.welcome = null;
      ui.editing = false;
      ui.setUp = false;
      ui.prevProfile = null;
      const first = !wasEditing && !S.buddy.clawPlays && S.buddy.clawFree > 0;
      persist();
      // A new child gets one free go on the claw machine as a welcome gift.
      if (first) { ui.clawWelcome = true; return go('#play/claw'); }
      return go('#home');
    }
    case 'cancel-edit': {
      ui.welcome = null; ui.editing = false;
      if (ui.prevProfile && !S.profile) { const back = ui.prevProfile; ui.prevProfile = null; return changeChild(() => { switchProfile(back); }); }
      ui.prevProfile = null;
      return go('#home');
    }
    case 'switch-child': return changeChild(() => { switchProfile(el.dataset.id); });
    case 'add-child': return changeChild(() => addProfile());
    case 'edit-profile': ui.editing = true; ui.welcome = null; return go('#welcome');
    case 'reset-ask': ui.confirmReset = true; return renderHome();
    case 'reset-no': ui.confirmReset = false; return renderHome();
    case 'reset-yes': removeActive(); S = load(); setLang(S.lang); session = null; lastResult = null; ui = { welcome: null, editing: false, confirmReset: false, q: null, stage: {} }; return go(S.profile ? '#home' : '#welcome');
    case 'explore': ui.explore = true; return route();
    case 'account': return go('#account');
    case 'me': return go('#me');
    case 'account-back': ui.confirmDelete = false; return go(S.profile ? '#home' : '#welcome');
    case 'sign-out':
      el.disabled = true;
      return signOut().then(() => route(), () => renderAccount(label('未能登出，請稍後再試。', "Couldn't sign out. Please try again.")));
    case 'account-delete-ask': ui.confirmDelete = true; return renderAccount();
    case 'account-delete-no': ui.confirmDelete = false; return renderAccount();
    case 'account-delete-yes':
      ui.confirmDelete = false;
      return deleteAccount().then(() => renderAccount(label('帳戶已刪除。', 'Your account has been deleted.')),
        () => renderAccount(label('未能刪除，請稍後再試。', "Couldn't delete it. Please try again.")));
    case 'mission-go': {
      const m = mission();
      if (el.dataset.id === 'weak') return m.level || !m.skill ? startSession(m.level ? 'placement' : 'practice') : startSession('practice', m.skill);
      if (el.dataset.id === 'mix') return startSession('practice');
      return go(`#play/${Mi.gameOfDay(m.day)}`);
    }
    case 'go-progress': return go('#progress');
    case 'start-placement': return startSession('placement');
    case 'start-practice': return startSession('practice');
    case 'drill': return startSession('practice', el.dataset.id);
    case 'drill-again': return startSession('practice', el.dataset.id);
    case 'subject': if (SUBJECTS[el.dataset.id]) { S.subject = el.dataset.id; persist(); ui.stage = {}; } return route();
    case 'sound': Sfx.setOn(!Sfx.isOn()); el.innerHTML = soundIcon(); el.setAttribute('aria-pressed', Sfx.isOn()); if (Sfx.isOn()) Sfx.tap(); return;
    case 'go-zone': return go(`#zone/${Object.hasOwn(ZONES, el.dataset.id) ? el.dataset.id : 'p3'}`);
    case 'zone-subject': {
      const zoneId = location.hash.split('/')[1];
      (ui.zoneSubject ||= {})[Object.hasOwn(ZONES, zoneId) ? zoneId : 'p3'] = el.dataset.id;
      return renderZone(true);
    }
    case 'zone-exam':
    case 'zone-print': {
      const zoneId = Object.hasOwn(ZONES, el.dataset.zone) ? el.dataset.zone : 'p3';
      ui.assessmentSettings = { subject: el.dataset.subject, grade: ZONES[zoneId].grade, seed: Date.now(), hasKey: true };
      if (act === 'zone-print') return go('#assessments/papers');
      return startExam();
    }
    case 'go-shop': return go('#play/shop');
    case 'sticker-pick': return pickSticker(el.dataset.v);
    case 'go-play': if (location.hash !== '#play' && location.hash !== '#play/claw' && location.hash !== '#play/peg' && location.hash !== '#play/rainbow') return go('#play'); return;
    case 'home': return go('#home');
    case 'progress-subject': {
      if (!SUBJECTS[el.dataset.id]) return;
      ui.homeSubject = el.dataset.id;
      const card = el.closest('.subjectProgress');
      if (card) card.outerHTML = subjectProgressCard(S.profile.grade, S.stats, ui.homeSubject);
      return;
    }
    case 'report':
      if (el.dataset.subject && SUBJECTS[el.dataset.subject]) {
        S.subject = el.dataset.subject;
        ui.reportGrade = S.profile.grade;
        ui.stage = {};
        persist();
      }
      return go('#report');
    case 'assessments':
    case 'practice-papers':
      if (el.dataset.grade !== undefined) Object.assign(assessmentSettings(), { subject: el.dataset.subject || S.subject, grade: Number(el.dataset.grade) });
      return go(act === 'practice-papers' ? '#assessments/papers' : '#assessments');
    case 'retest':
      Object.assign(assessmentSettings(), { subject: el.dataset.subject, grade: Number(el.dataset.grade) });
      return S.assessmentDraft ? go('#assessments') : startExam();
    case 'new-paper': assessmentSettings().seed = Date.now(); return renderAssessments(true);
    case 'start-exam': return startExam();
    case 'exam-choice':
      saveExamAnswer(el.dataset.id);
      if (!S.assessmentDraft) return;
      app.querySelectorAll('[data-act="exam-choice"]').forEach((choice) => {
        choice.classList.toggle('sel', choice === el);
        choice.setAttribute('aria-pressed', String(choice === el));
      });
      return;
    case 'exam-prev': return moveExam(S.assessmentDraft.index - 1);
    case 'exam-next': return moveExam(S.assessmentDraft.index + 1);
    case 'exam-jump': return moveExam(Number(el.dataset.id));
    case 'exam-review': ui.examConfirm = true; return renderExam();
    case 'exam-cancel-submit': ui.examConfirm = false; return renderExam();
    case 'exam-submit': return finishExam();
    case 'assessment-drill':
      S.subject = SKILL_BY_ID[el.dataset.id].subject;
      persist();
      return startSession('practice', el.dataset.id);
    case 'print': return window.print();
    case 'quit': session = null; ui.q = null; return go('#home');
    case 'pick': ui.q.picked = el.dataset.id; Sfx.tap(); return paintAnswer();
    case 'key': return editNumber(el.dataset.k);
    case 'check': return evaluate();
    case 'arrange': {
      const st = ui.q;
      st.picked = tap(st.q, st.picked || '', Number(el.dataset.item), el.dataset.bin);
      Sfx.tap();
      paintArrange(st.q, st.picked, el, 'arrange');
      return paintAnswer();
    }
    case 'exam-arrange': {
      const d = S.assessmentDraft, q = d.questions[d.index];
      const value = tap(q, d.answers[d.index], Number(el.dataset.item), el.dataset.bin);
      saveExamAnswer(value);
      if (S.assessmentDraft) paintArrange(q, value, el, 'exam-arrange');
      return;
    }
    case 'read-question': return readQuestion();
    case 'read-item': return readItem(el);
    case 'read-written': {
      if (questionReading) return stopQuestionReading();
      const audio = WRITTEN_PAPERS[writtenPaperId()].sections.find((section) => section.audio)?.audio;
      if (canRead && audio) speakQuestion({ readAloud: audio });
      return;
    }
    case 'unsure': return evaluate(true);
    case 'retry': ui.q.phase = 'answer'; ui.q.typed = ''; ui.q.picked = null; return drawQuestion();
    default:
  }
});

app.addEventListener('input', (ev) => {
  if (ev.target.dataset.task) writing.input(ev.target);
  if (ev.target.id === 'name' && ui.welcome) ui.welcome.name = ev.target.value;
  if (ev.target.id === 'examAnswer') saveExamAnswer(ev.target.value);
});

app.addEventListener('change', (event) => {
  if (event.target.id === 'wPhoto') return writing.change(event.target);
  const { id, value, checked } = event.target;
  if (id === 'reportGrade') {
    ui.reportGrade = Number(value);
    renderReport();
    document.getElementById(id)?.focus();
    return;
  }
  if (id === 'writtenKey') {
    stopQuestionReading();
    ui.writtenKey = checked;
    renderAssessments(true);
    document.getElementById(id)?.focus({ preventScroll: true });
    return;
  }
  if (!['paperSubject', 'paperGrade', 'paperKey', 'paperCount'].includes(id) && !id.startsWith('paperTopic-')) return;
  const paper = assessmentSettings();
  if (id === 'paperSubject' || id === 'paperGrade') paper.topics = null;
  if (id === 'paperCount') paper.count = Number(value);
  if (id.startsWith('paperTopic-')) {
    const all = paperTopics(paper.subject, paper.grade);
    const topic = id.slice('paperTopic-'.length);
    const next = all.filter((x) => (x === topic ? checked : (paper.topics || all).includes(x)));
    if (next.length) paper.topics = next; // at least one topic stays ticked
  }
  if (id === 'paperSubject') paper.subject = value;
  if (id === 'paperGrade') {
    paper.grade = Number(value);
    if (!SUBJECTS[paper.subject].grades.includes(paper.grade)) paper.subject = 'maths';
  }
  if (id === 'paperKey') paper.hasKey = checked;
  renderAssessments(true);
  document.getElementById(id)?.focus({ preventScroll: true });
});

document.addEventListener('keydown', (ev) => {
  if (!session || !ui.q || (location.hash || '') !== '#quiz') return;
  const st = ui.q;
  if (ev.key === 'Enter') {
    if (ev.target.closest?.('button:not(.key), a, summary')) return;
    ev.preventDefault();
    if (st.phase === 'answer' && !ev.repeat) evaluate();
    else if (st.phase === 'hint') { st.phase = 'answer'; st.typed = ''; st.picked = null; drawQuestion(); }
    return;
  }
  if (st.phase !== 'answer' || st.q.kind !== 'number' || ev.ctrlKey || ev.metaKey || ev.altKey) return;
  const key = ev.key;
  if (/^[0-9.]$/.test(key)) editNumber(key);
  else if ((key === '-' || key === '−') && st.q.grade >= 7) editNumber('−');
  else if (key === 'Backspace') editNumber('⌫');

});

// Lets the browser smoke test read the current question. Only active with ?debug in the URL.
if (location.search.includes('debug')) {
  window.__hk = { get q() { if (!ui.q) return null; const { item, ...rest } = ui.q.q; return { ...rest, kindOfItem: item.kind }; }, get phase() { return ui.q && ui.q.phase; }, get state() { return S; } };
}

floaters();
route();
startAccount({ canApply: () => !/^#(quiz|play|result)/.test(location.hash) && !ui.editing, onPulled: pulled, onStatus: accountChanged });
