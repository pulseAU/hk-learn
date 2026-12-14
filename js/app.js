// The interface. One page, hash routing, no build step.

import { load, save, wipe } from './store.js';
import { t, L, setLang, getLang, gradeName } from './i18n.js';
import { makeRng, fmtNum } from './util.js';
import { SUBJECTS, STRANDS, SKILL_BY_ID, GRADES } from './skills/index.js';
import { TAGS } from './tags.js';
import { renderVisual } from './visuals.js';
import {
  Placement, PracticeRound, placementSummary, roundSummary, recordAnswer, status, accuracy,
  STICKERS, nextSticker, touchDay, recurringSlips, focusSkills,
} from './engine.js';

const app = document.getElementById('app');
let S = load();
setLang(S.lang);

let session = null; // the quiz in progress
let lastResult = null; // what the result screen shows
let ui = { welcome: null, editing: false, confirmReset: false, q: null };

const framed = (() => { try { return window.self !== window.top; } catch { return true; } })();
const AVATARS = ['🐼', '🦊', '🐯', '🐰', '🐙', '🦄'];

// ---------------------------------------------------------------- helpers

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
// {3/4} becomes a stacked fraction. Everything else is escaped text.
const rich = (s) => esc(s).replace(/\{(\d+|□)\/(\d+|□)\}/g, (_, n, d) => `<span class="frac"><span>${n}</span><span>${d}</span></span>`);
const go = (hash) => { if (location.hash === hash) route(); else location.hash = hash; };
const pick = (arr, seed) => arr[Math.abs(seed) % arr.length];
const hashCode = (s) => [...String(s)].reduce((a, c) => (a * 31 + c.charCodeAt(0)) | 0, 7);

function persist() { save(S); }

function shell(inner, cls = '') {
  document.documentElement.lang = getLang() === 'zh' ? 'zh-Hant-HK' : 'en-HK';
  document.title = t('appName');
  app.innerHTML = `
    <header class="top">
      <a class="brand" href="#home"><span class="logo">🧮</span><span>${esc(t('appName'))}</span></a>
      <div class="top-actions"><button class="chip-btn" data-act="lang" aria-label="Language">${esc(t('langToggle'))}</button></div>
    </header>
    <main class="screen ${cls}">${inner}</main>`;
  window.scrollTo(0, 0);
}

const statusLabel = (st) => t('legend')[st];
const childName = () => (S.profile && S.profile.name) || t('friend');

// ---------------------------------------------------------------- router

function route() {
  const page = (location.hash.match(/^#(\w+)/) || [])[1] || 'home';
  if (!S.profile && page !== 'welcome') return go('#welcome');
  switch (page) {
    case 'welcome': return renderWelcome();
    case 'quiz': return session ? (ui.q ? drawQuestion() : renderQuestion()) : go('#home');
    case 'result': return lastResult ? renderResult() : go('#home');
    case 'report': return renderReport();
    default: return renderHome();
  }
}
window.addEventListener('hashchange', route);

// ---------------------------------------------------------------- welcome

function renderWelcome() {
  const editing = ui.editing && S.profile;
  if (!ui.welcome) ui.welcome = { name: editing ? S.profile.name : '', grade: editing ? S.profile.grade : null, avatar: editing ? S.profile.avatar : AVATARS[0] };
  const w = ui.welcome;
  shell(`
    <section class="card welcome">
      <h1>${esc(t('welcomeTitle'))}</h1>
      <p class="muted">${esc(t('welcomeSub'))}</p>
      <label class="field"><span>${esc(t('yourName'))}</span>
        <input id="name" type="text" maxlength="20" autocomplete="off" placeholder="${esc(t('namePlaceholder'))}" value="${esc(w.name)}"></label>
      <div class="field"><span>${esc(t('yourGrade'))}</span>
        <div class="pills">${GRADES.map((g) => `<button class="pill ${w.grade === g ? 'on' : ''}" data-act="grade" data-v="${g}">${esc(gradeName(g))}</button>`).join('')}</div></div>
      <div class="field"><span>${esc(t('pickAvatar'))}</span>
        <div class="pills">${AVATARS.map((a) => `<button class="pill avatar ${w.avatar === a ? 'on' : ''}" data-act="avatar" data-v="${a}" aria-label="${a}">${a}</button>`).join('')}</div></div>
      <div class="row">
        ${editing ? `<button class="btn ghost" data-act="cancel-edit">${esc(t('cancel'))}</button>` : ''}
        <button class="btn primary big" data-act="welcome-go" ${w.grade === null || w.grade === undefined ? 'disabled' : ''}>${esc(editing ? t('save') : t('start'))}</button>
      </div>
      ${editing ? '' : `<p class="tiny muted">${esc(t('comingSoon'))}</p>`}
    </section>`);
}

// ---------------------------------------------------------------- home

function renderHome() {
  const p = S.profile;
  const placed = S.placement;
  const subj = SUBJECTS[S.subject];
  const owned = STICKERS.filter((s) => S.stickers.includes(s.id));
  const nxt = nextSticker(S.stickers);

  const map = GRADES.map((g) => {
    const skills = subj.skills.filter((s) => s.grade === g);
    return `<div class="gradeRow ${g === p.grade ? 'mine' : ''}">
      <h3>${esc(gradeName(g))}${g === p.grade ? ' <span class="star">★</span>' : ''}</h3>
      <div class="tiles">${skills.map((s) => {
        const st = status(S.stats[s.id]);
        return `<button class="tile st-${st}" data-act="drill" data-id="${s.id}"><span class="tn">${esc(L(s.name))}</span><span class="ts">${esc(statusLabel(st))}</span></button>`;
      }).join('')}</div></div>`;
  }).join('');

  shell(`
    <section class="hero card">
      <div class="avatarBig">${esc(p.avatar)}</div>
      <div class="heroText">
        <h1>${esc(p.name ? t('hi', p.name) : t('hiNoName'))}</h1>
        <p class="muted">${placed ? esc(t('workingAt', gradeName(placed.level))) : esc(t('placementNote'))}</p>
      </div>
    </section>

    <section class="statRow">
      <div class="stat"><b>${S.xp}</b><span>${esc(t('xp'))}</span></div>
      <div class="stat"><b>${S.days.count || 0}</b><span>${esc(t('days'))}</span></div>
      <div class="stat"><b>${S.rounds}</b><span>${esc(t('rounds'))}</span></div>
    </section>

    <section class="subjects">
      <button class="subj on">${subj.emoji} ${esc(L(subj.name))}</button>
      <span class="subj off">📖 ${esc(getLang() === 'zh' ? '中文' : 'Chinese')} <em>${esc(t('soon'))}</em></span>
      <span class="subj off">🔤 ${esc(getLang() === 'zh' ? '英文' : 'English')} <em>${esc(t('soon'))}</em></span>
    </section>

    <section class="ctas">
      ${placed
        ? `<button class="btn primary big" data-act="start-practice"><b>${esc(t('practice'))}</b><small>${esc(t('practiceSub'))}</small></button>
           <button class="btn soft" data-act="start-placement"><b>${esc(t('retest'))}</b></button>`
        : `<button class="btn primary big" data-act="start-placement"><b>${esc(t('findLevel'))}</b><small>${esc(t('findLevelSub'))}</small></button>
           <button class="btn soft" data-act="start-practice"><b>${esc(t('practice'))}</b></button>`}
    </section>

    <section class="card">
      <h2>${esc(t('skillMap'))}</h2>
      <p class="muted">${esc(t('skillMapSub'))}</p>
      <div class="legend">${['strong', 'early', 'shaky', 'gap', 'unseen'].map((s) => `<span class="lg st-${s}">${esc(statusLabel(s))}</span>`).join('')}</div>
      ${map}
    </section>

    <section class="card">
      <h2>${esc(t('stickers'))}</h2>
      <div class="stickers">${STICKERS.map((s) => `<div class="sticker ${S.stickers.includes(s.id) ? 'got' : ''}" title="${esc(L(s.name))}"><span>${S.stickers.includes(s.id) ? s.emoji : '❔'}</span><small>${S.stickers.includes(s.id) ? esc(L(s.name)) : ''}</small></div>`).join('')}</div>
      ${nxt ? `<p class="tiny muted">${esc(t('nextSticker'))}</p>` : ''}
    </section>

    <section class="footLinks">
      <button class="btn soft" data-act="report">👨‍👩‍👧 ${esc(t('parentReport'))}</button>
      <button class="linkbtn" data-act="edit-profile">${esc(t('changeProfile'))}</button>
      ${ui.confirmReset
        ? `<span class="confirm">${esc(t('resetAsk'))} <button class="linkbtn danger" data-act="reset-yes">${esc(t('resetYes'))}</button> <button class="linkbtn" data-act="reset-no">${esc(t('resetNo'))}</button></span>`
        : `<button class="linkbtn" data-act="reset-ask">${esc(t('reset'))}</button>`}
    </section>`);
}

// ---------------------------------------------------------------- sessions

function startSession(mode, only = null) {
  const rng = makeRng();
  const engine = mode === 'placement'
    ? new Placement(S.subject, S.profile.grade, rng)
    : new PracticeRound(S.subject, S.profile, S.stats, S.placement, rng, 6, only);
  session = { mode: only ? 'drill' : mode, only, engine, xp: 0 };
  ui.q = null;
  go('#quiz');
}

function renderQuestion() {
  const q = session.engine.next();
  if (!q) return finishSession();
  ui.q = { q, typed: '', picked: null, tries: 0, phase: 'answer', firstTag: undefined, wrongIds: [], msg: null, gain: 0 };
  drawQuestion();
}

function modeLabel() {
  const q = ui.q.q;
  if (session.mode === 'placement') return t('findingLevel');
  if (q.item.kind === 'fix') return '🔁 ' + t('fixIt');
  if (session.mode === 'drill') return t('drilling');
  return t('practising');
}

function keypad() {
  const keys = ['7', '8', '9', '4', '5', '6', '1', '2', '3', '.', '0', '⌫'];
  return `<div class="keypad">${keys.map((k) => `<button class="key" data-act="key" data-k="${k}" aria-label="${k === '⌫' ? 'backspace' : k}">${k}</button>`).join('')}</div>`;
}

function answerText(q) {
  if (q.kind === 'number') return `${fmtNum(q.answer)}${q.unit ? ' ' + L(q.unit) : ''}`;
  return rich(L(q.choices.find((c) => c.correct).label));
}

function drawQuestion() {
  const s = session, e = s.engine, st = ui.q, q = st.q;
  const pct = Math.min(100, Math.round((e.asked / Math.max(1, e.estimatedTotal)) * 100));
  const skill = SKILL_BY_ID[q.skillId];
  const answering = st.phase === 'answer';
  const canCheck = q.kind === 'number' ? st.typed !== '' && st.typed !== '.' : st.picked !== null;

  let answerArea;
  if (q.kind === 'number') {
    answerArea = `<div class="ansbox ${answering ? '' : 'locked'}"><span class="val">${st.typed ? esc(st.typed) : `<i>${esc(t('typeAnswer'))}</i>`}</span>${q.unit ? `<span class="unit">${esc(L(q.unit))}</span>` : ''}</div>${answering ? keypad() : ''}`;
  } else {
    // Short answers (a number, an emoji, a time) sit in a big two column grid, easy for small fingers.
    const short = q.choices.every((c) => L(c.label).length <= 6);
    answerArea = `<div class="choices ${short ? 'short' : ''}">${q.choices.map((c) => {
      const cls = ['choice'];
      if (st.picked === c.id) cls.push('sel');
      if (st.wrongIds.includes(c.id)) cls.push('wrong');
      if (st.phase === 'final' && c.correct) cls.push('right');
      if (st.phase === 'correct' && c.correct) cls.push('right');
      return `<button class="${cls.join(' ')}" data-act="pick" data-id="${c.id}" ${answering && !st.wrongIds.includes(c.id) ? '' : 'disabled'}>${rich(L(c.label))}</button>`;
    }).join('')}</div>`;
  }

  let panel = '';
  if (st.phase === 'hint') {
    panel = `<div class="panel hint" aria-live="polite"><div class="ph">💡 ${esc(t('notQuite'))} <b>${esc(t('hint'))}</b></div><p>${rich(L(q.hint))}</p>${q.hintVisual ? renderVisual(q.hintVisual, getLang()) : ''}</div>
      <div class="actions"><button class="btn primary big" data-act="retry">${esc(t('tryAgain'))}</button></div>`;
  } else if (st.phase === 'correct') {
    panel = `<div class="panel ok" aria-live="polite"><span class="buddy">${esc(S.profile.avatar)}</span><div><b>${esc(st.msg)}</b> <span class="xpgain">${esc(t('xpGain', st.gain))}</span></div></div>
      <div class="actions"><button class="btn primary big" data-act="next">${esc(e.queue.length ? t('next') : t('finish'))}</button></div>`;
  } else if (st.phase === 'final') {
    panel = `<div class="panel final" aria-live="polite"><p><b>${esc(t('answerIs'))}</b> ${answerText(q)}</p><p><b>${esc(t('howItWorks'))}</b> ${rich(L(q.explain))}</p>${q.hintVisual ? renderVisual(q.hintVisual, getLang()) : ''}</div>
      <div class="actions"><button class="btn primary big" data-act="next">${esc(e.queue.length ? t('next') : t('finish'))}</button></div>`;
  } else {
    panel = `<div class="actions">
      <button class="btn ghost" data-act="unsure">${esc(t('notSure'))}</button>
      <button class="btn primary big" data-act="check" ${canCheck ? '' : 'disabled'}>${esc(t('check'))}</button></div>`;
  }

  shell(`
    <div class="qhead">
      <div class="bar" role="progressbar" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100"><i style="width:${pct}%"></i></div>
      <div class="meta"><span class="mode">${esc(modeLabel())}</span><span class="skillname">${esc(L(skill.name))}</span></div>
    </div>
    <section class="card qcard ${q.item.kind === 'fix' ? 'fix' : ''}">
      <h1 class="qtext">${rich(L(q.text))}</h1>
      ${q.visual ? `<div class="vis">${renderVisual(q.visual, getLang())}</div>` : ''}
      ${answerArea}
    </section>
    ${panel}
    ${session.mode === 'placement' ? `<p class="tiny muted center">${esc(t('placementNote'))}</p>` : ''}
    <div class="quit"><button class="linkbtn" data-act="quit">${esc(t('home'))}</button></div>`, 'quiz');
}

function evaluate(unsure = false) {
  const st = ui.q, q = st.q;
  let correct = false, tag;
  if (!unsure) {
    if (q.kind === 'number') {
      const v = parseFloat(st.typed);
      if (Number.isNaN(v)) return;
      correct = Math.abs(v - q.answer) < 1e-6;
      tag = correct ? undefined : q.tags && q.tags[fmtNum(v)];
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

function resolve(correct, tag) {
  const e = session.engine, st = ui.q, q = st.q;
  st.tries++;

  if (session.mode === 'placement') {
    e.record(correct, tag);
    recordAnswer(S.stats, q.skillId, correct, tag);
    persist();
    return renderQuestion();
  }

  const fix = q.item.kind === 'fix';
  let gain = 0;
  if (st.tries === 1) {
    if (correct) {
      e.record({ firstTry: true });
      recordAnswer(S.stats, q.skillId, true);
      gain = fix ? 15 : 10;
      st.phase = 'correct';
      st.msg = fix ? t('gotItNow') : pick(t('good'), hashCode(q.id));
    } else {
      st.firstTag = tag;
      st.phase = 'hint';
    }
  } else if (correct) {
    e.record({ firstTry: false, recovered: true, tag: st.firstTag });
    recordAnswer(S.stats, q.skillId, false, st.firstTag);
    gain = 5;
    st.phase = 'correct';
    st.msg = t('gotItNow');
  } else {
    const tg = st.firstTag || tag;
    e.record({ firstTry: false, recovered: false, tag: tg });
    recordAnswer(S.stats, q.skillId, false, tg);
    st.phase = 'final';
  }
  st.gain = gain;
  S.xp += gain;
  session.xp += gain;
  persist();
  drawQuestion();
}

function award() {
  const s = nextSticker(S.stickers);
  if (s) S.stickers.push(s.id);
  return s;
}

function finishSession() {
  const e = session.engine;
  if (session.mode === 'placement') {
    const sum = placementSummary(e.results, S.profile.grade);
    S.placement = { date: Date.now(), grade: S.profile.grade, level: sum.level, foundation: sum.foundation, byGrade: sum.byGrade };
    S.xp += 20;
    S.days = touchDay(S.days);
    const sticker = S.stickers.length ? null : award();
    lastResult = { type: 'placement', sum, sticker };
  } else {
    const sum = roundSummary(e.results);
    S.rounds++;
    S.days = touchDay(S.days);
    lastResult = { type: 'round', sum, sticker: award(), only: session.only };
  }
  persist();
  session = null;
  ui.q = null;
  go('#result');
}

// ---------------------------------------------------------------- result

function renderResult() {
  const r = lastResult;
  if (r.type === 'placement') {
    const { level, foundation } = r.sum;
    const g = S.profile.grade;
    const weak = focusSkills(S.subject, S.stats, 2);
    const msg = foundation ? t('foundation') : level > g ? t('ahead') : level === g ? t('onTrack') : t('below', gradeName(level));
    shell(`
      <section class="card result">
        <div class="burst">🎉</div>
        <h1>${esc(t('placementDone'))}</h1>
        <p class="big">${esc(t('levelLine', gradeName(level)))}</p>
        <p class="muted">${esc(msg)}</p>
        ${weak.length ? `<div class="focusList">${weak.map((s) => `<span class="lg st-${status(S.stats[s.id])}">${esc(L(s.name))}</span>`).join('')}</div>` : ''}
        ${r.sticker ? stickerCard(r.sticker) : ''}
        <div class="actions col">
          <button class="btn primary big" data-act="start-practice">${esc(t('practice'))}</button>
          <button class="btn soft" data-act="report">${esc(t('seeReport'))}</button>
          <button class="linkbtn" data-act="home">${esc(t('toHome'))}</button>
        </div>
      </section>`);
    return;
  }
  const s = r.sum;
  shell(`
    <section class="card result">
      <div class="stars">${[1, 2, 3].map((i) => `<span class="${i <= s.stars ? 'on' : ''}" style="animation-delay:${i * 0.15}s">⭐</span>`).join('')}</div>
      <h1>${esc(t('roundDone'))}</h1>
      <p class="big">${esc(t('firstTry', s.first, s.total))}</p>
      ${s.fixTotal ? `<p class="muted">${esc(t('fixedLine', s.fixed, s.fixTotal))}</p>` : ''}
      <p class="xpgain big2">${esc(t('xpGain', s.xp))}</p>
      ${r.sticker ? stickerCard(r.sticker) : ''}
      <div class="actions col">
        <button class="btn primary big" data-act="${r.only ? 'drill-again' : 'start-practice'}" data-id="${r.only || ''}">${esc(t('again'))}</button>
        <button class="btn soft" data-act="report">${esc(t('seeReport'))}</button>
        <button class="linkbtn" data-act="home">${esc(t('toHome'))}</button>
      </div>
    </section>`);
}

const stickerCard = (s) => `<div class="newSticker"><span>${s.emoji}</span><div><small>${esc(t('newSticker'))}</small><b>${esc(L(s.name))}</b></div></div>`;

// ---------------------------------------------------------------- report

function renderReport() {
  const p = S.profile, pl = S.placement, subj = SUBJECTS[S.subject];
  const slips = recurringSlips(S.stats);
  const focus = focusSkills(S.subject, S.stats, 3);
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

  const rows = GRADES.map((g) => {
    const skills = subj.skills.filter((s) => s.grade === g);
    return `<div class="rgrade"><h4>${esc(gradeName(g))}</h4>${skills.map((s) => {
      const stt = S.stats[s.id], st = status(stt), acc = accuracy(stt);
      const detail = stt && stt.hist.length ? t('recent', stt.hist.reduce((a, b) => a + b, 0), stt.hist.length) : t('notTried');
      return `<div class="rskill"><div><b>${esc(L(s.name))}</b><small>${esc(L(STRANDS[s.strand]))} · ${esc(detail)}</small></div><span class="lg st-${st}">${esc(statusLabel(st))}</span></div>`;
    }).join('')}</div>`;
  }).join('');

  shell(`
    <section class="card report">
      <div class="rhead"><div><h1>${esc(t('reportTitle'))}</h1><p class="muted">${esc(t('reportFor', childName()))}${date ? ' · ' + esc(date) : ''}</p></div>
        ${framed ? '' : `<button class="btn soft noprint" data-act="print">🖨 ${esc(t('printIt'))}</button>`}</div>
      ${levelBlock}
    </section>

    <section class="card">
      <h2>${esc(t('focus'))}</h2>
      ${focus.length ? `<ul class="plain">${focus.map((s) => `<li><span class="lg st-${status(S.stats[s.id])}">${esc(statusLabel(status(S.stats[s.id])))}</span> <b>${esc(L(s.name))}</b> <small>(${esc(gradeName(s.grade))})</small></li>`).join('')}</ul>` : `<p class="muted">${esc(t('focusEmpty'))}</p>`}
    </section>

    <section class="card">
      <h2>${esc(t('slips'))}</h2>
      ${slips.length ? `<ul class="plain">${slips.map((x) => `<li><b>${esc(L(SKILL_BY_ID[x.skillId].name))}</b><br>${esc(childName())}${getLang() === 'zh' ? '' : ' '}${esc(L(TAGS[x.tag]))} <small class="muted">(${esc(t('slipTimes', x.n))})</small></li>`).join('')}</ul>` : `<p class="muted">${esc(t('slipsEmpty'))}</p>`}
    </section>

    <section class="card"><h2>${esc(t('skillsByArea'))}</h2>${rows}</section>

    <section class="card note"><h3>${esc(t('noteTitle'))}</h3><p class="muted">${esc(t('note'))}</p></section>
    <div class="actions col noprint"><button class="linkbtn" data-act="home">${esc(t('toHome'))}</button></div>`, 'reportPage');
}

// ---------------------------------------------------------------- events

app.addEventListener('click', (ev) => {
  const el = ev.target.closest('[data-act]');
  if (!el || el.disabled) return;
  const act = el.dataset.act;
  const w = ui.welcome;
  switch (act) {
    case 'lang':
      S.lang = getLang() === 'zh' ? 'en' : 'zh';
      setLang(S.lang);
      persist();
      return route();
    case 'grade': w.grade = Number(el.dataset.v); return renderWelcome();
    case 'avatar': w.avatar = el.dataset.v; return renderWelcome();
    case 'welcome-go': {
      const name = (document.getElementById('name').value || '').trim();
      S.profile = { name, grade: w.grade, avatar: w.avatar };
      ui.welcome = null;
      ui.editing = false;
      persist();
      return go('#home');
    }
    case 'cancel-edit': ui.welcome = null; ui.editing = false; return go('#home');
    case 'edit-profile': ui.editing = true; ui.welcome = null; return go('#welcome');
    case 'reset-ask': ui.confirmReset = true; return renderHome();
    case 'reset-no': ui.confirmReset = false; return renderHome();
    case 'reset-yes': wipe(); S = load(); setLang(S.lang); ui = { welcome: null, editing: false, confirmReset: false, q: null }; return go('#welcome');
    case 'start-placement': return startSession('placement');
    case 'start-practice': return startSession('practice');
    case 'drill': return startSession('practice', el.dataset.id);
    case 'drill-again': return startSession('practice', el.dataset.id);
    case 'home': return go('#home');
    case 'report': return go('#report');
    case 'print': return window.print();
    case 'quit': session = null; ui.q = null; return go('#home');
    case 'pick': ui.q.picked = el.dataset.id; return drawQuestion();
    case 'key': {
      const k = el.dataset.k, st = ui.q;
      if (k === '⌫') st.typed = st.typed.slice(0, -1);
      else if (k === '.') { if (!st.typed.includes('.')) st.typed += st.typed ? '.' : '0.'; }
      else if (st.typed.length < 8) st.typed += k;
      return drawQuestion();
    }
    case 'check': return evaluate();
    case 'unsure': return evaluate(true);
    case 'retry': ui.q.phase = 'answer'; ui.q.typed = ''; ui.q.picked = null; return drawQuestion();
    case 'next': return renderQuestion();
    default:
  }
});

app.addEventListener('input', (ev) => {
  if (ev.target.id === 'name' && ui.welcome) ui.welcome.name = ev.target.value;
});

document.addEventListener('keydown', (ev) => {
  if (!session || !ui.q || (location.hash || '') !== '#quiz') return;
  const st = ui.q;
  if (ev.key === 'Enter') {
    if (st.phase === 'answer') { ev.preventDefault(); evaluate(); }
    else if (st.phase === 'hint') { st.phase = 'answer'; st.typed = ''; st.picked = null; drawQuestion(); }
    else renderQuestion();
    return;
  }
  if (st.phase !== 'answer' || st.q.kind !== 'number') return;
  if (/^[0-9]$/.test(ev.key) && st.typed.length < 8) st.typed += ev.key;
  else if (ev.key === '.' && !st.typed.includes('.')) st.typed += st.typed ? '.' : '0.';
  else if (ev.key === 'Backspace') st.typed = st.typed.slice(0, -1);
  else return;
  drawQuestion();
});

// Lets the browser smoke test read the current question. Only active with ?debug in the URL.
if (location.search.includes('debug')) {
  window.__hk = { get q() { if (!ui.q) return null; const { item, ...rest } = ui.q.q; return { ...rest, kindOfItem: item.kind }; }, get phase() { return ui.q && ui.q.phase; }, get state() { return S; } };
}

route();
