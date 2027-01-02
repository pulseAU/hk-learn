// The spin-and-grab page. It owns the flow (insert a coin, wait for the moment, press STOP) and leaves the
// rules to game.js and the drawing to scene.js. app.js loads this file only when someone opens the machine.

import { PegGame, makeWheel, MIX, TOOTH } from './game.js';
import * as B from '../buddy.js';
import * as Pets from '../pets.js';
import * as Sfx from '../sfx.js';
import { tierOf, TIERS } from '../claw/stock.js';
import { L } from '../i18n.js';
import { bi } from '../util.js';

const T = {
  title: bi('轉盤抓寶', 'Spin & Grab'),
  back: bi('返回', 'Back'),
  insert: (n) => bi(`投幣 (${n} 金幣)`, `Insert coin (${n})`),
  insertFree: bi('免費開始', 'Start free'),
  free: bi('免費試玩一次', 'One free try'),
  again: (n) => bi(`再玩 (${n} 金幣)`, `Play again (${n})`),
  againFree: bi('再玩', 'Play again'),
  stop: bi('停！', 'STOP'),
  done: bi('完成', 'Done'),
  practise: bi('去做練習', 'Practise to earn'),
  needCoins: (n) => bi(`需要 ${n} 金幣才可以玩。做練習便可賺取金幣。`, `You need ${n} coins to play. Practise to earn some!`),
  resting: bi('機器今日休息，明天再玩！', 'The machine is resting for today. Come back tomorrow!'),
  triesLeft: (n, m) => bi(`今日尚餘 ${n} / ${m} 次`, `${n} of ${m} tries left today`),
  win: (name) => bi(`摸到${name}！`, `You got the ${name}!`),
  coins: (v) => bi(`+${v} 金幣`, `+${v} coins`),
  newToy: bi('新公仔！', 'New plush!'),
  gold: bi('金色稀有公仔！', 'Rare golden plush!'),
  goldName: bi('金色', 'Golden'),
  miss: bi('摸中空位！再試下', 'The arm found a gap. Try again'),
  time: bi('時間', 'Time'),
  tier: { legend: bi('傳說', 'Legendary'), rare: bi('稀有', 'Rare'), uncommon: bi('少見', 'Uncommon'), common: bi('普通', 'Common') },
  wheelTitle: bi('今轉盤上的獎品', 'On the wheel now'),
  wheelSub: bi('釘越幼越難摸中。轉盤每次重新排過，想要邊件都要靠運氣。', 'The thinner the peg, the harder it is to touch. The wheel is shuffled every round, so getting the one you want takes luck.'),
  pegs: (n) => bi(`${n} 個`, `${n}`),
  vFront: bi('正面', 'Front'), vSide: bi('側面', 'Side'), vHigh: bi('高處', 'High'),
  zin: bi('放大', 'Zoom in'), zout: bi('縮小', 'Zoom out'),
  loading: bi('準備緊機器…', 'Warming up the machine…'),
  noGL: bi('這部機需要 3D 顯示，這個瀏覽器暫時不支援。', 'This machine needs 3D graphics, which this browser does not offer.'),
  how: bi('轉盤停下前，手臂會在紅色箭咀下面伸出去。摸中釘就得獎品，摸中空位便沒有獎品。', 'The arm reaches down under the red arrow. If it touches a peg you get that prize, and if it finds a gap you get nothing.'),
};
const t = (k, ...a) => L(typeof T[k] === 'function' ? T[k](...a) : T[k]);
const PLAY_SECONDS = 20;

export async function mountPeg(root, api) {
  const daily = api.daily !== false;
  const today = B.dayKey();
  const state = { phase: 'ready', timeLeft: PLAY_SECONDS, disposed: false, raf: 0, played: false };
  root.innerHTML = `
    <section class="clawPage pegPage">
      <div class="clawBar">
        <button class="btn soft sm" data-peg="back">← ${t('back')}</button>
        <h1>${t('title')}</h1>
        <span class="chip cash" id="pegCoins">${api.CI} ${api.getBuddy().coins}</span>
      </div>
      <div class="clawStage" id="pegStage">
        <canvas id="pegCv" tabindex="0" aria-label="${t('title')}"></canvas>
        <div class="clawHud"><span class="clawTime" id="pegTime" role="timer"></span></div>
        <div class="clawViews">
          <button data-peg="view-front">${t('vFront')}</button><button data-peg="view-side">${t('vSide')}</button><button data-peg="view-high">${t('vHigh')}</button>
          <button class="zm" data-peg="zoom-in" aria-label="${t('zin')}">+</button><button class="zm" data-peg="zoom-out" aria-label="${t('zout')}">−</button>
        </div>
        <div class="clawOverlay show" id="pegOv"><p class="tiny">${t('loading')}</p></div>
      </div>
      <div class="clawPad" id="pegPad">
        <button disabled class="dropBtn stopBtn" id="pegStop" data-peg="stop">${t('stop')}</button>
      </div>
      <section class="card clawCollection" id="pegCol"></section>
    </section>`;
  const $ = (s) => root.querySelector(s);
  const cv = $('#pegCv'), ov = $('#pegOv'), timeEl = $('#pegTime'), stopBtn = $('#pegStop');
  const listeners = new AbortController();
  const { signal } = listeners;
  let scene;
  try {
    const gl = document.createElement('canvas').getContext('webgl2');
    if (!gl) throw new Error('WebGL 2 unavailable');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    const mod = await import('./scene.js');
    scene = mod.createScene(cv);
  } catch {
    ov.innerHTML = `<div class="clawCard"><p>${t('noGL')}</p><button class="btn primary" data-peg="back">${t('back')}</button></div>`;
    $('#pegPad').hidden = true;
    root.addEventListener('click', (ev) => { if (ev.target.closest('[data-peg="back"]')) api.onHome(); }, { signal });
    return { dispose() { state.disposed = true; listeners.abort(); } };
  }

  let wheel = makeWheel();
  scene.buildWheel(wheel);
  let game = null;

  const triesLeft = () => (daily ? B.pegTriesLeft(api.getBuddy(), today) : Infinity);
  const triesNote = () => (daily && Number.isFinite(B.PEG_DAILY) ? `<p class="tiny muted">${t('triesLeft', triesLeft(), B.PEG_DAILY)}</p>` : '');
  const canPlayNow = () => { const b = api.getBuddy(); return triesLeft() > 0 && (b.pegFree > 0 || b.coins >= B.PEG_COST); };
  const costLabel = () => (api.getBuddy().pegFree > 0 ? t('insertFree') : t('insert', B.PEG_COST));
  const updateCoins = () => { const e = $('#pegCoins'); if (e) e.innerHTML = `${api.CI} ${api.getBuddy().coins}`; };
  function setPad(on) {
    $('#pegPad').classList.toggle('off', !on);
    stopBtn.disabled = !on;
    scene.setControls(false, on);
  }

  function showReady() {
    state.phase = 'ready';
    const b = api.getBuddy();
    const resting = daily && triesLeft() <= 0;
    ov.className = 'clawOverlay show';
    ov.innerHTML = `<div class="clawCard">
      <p class="tiny">${t('how')}</p>
      ${canPlayNow()
        ? `<button class="btn primary big clawPulse" data-peg="insert">${api.CI} ${costLabel()}</button>${b.pegFree > 0 ? `<p class="tiny">${t('free')}</p>` : ''}${triesNote()}`
        : resting
          ? `<p>${t('resting')}</p><button class="btn primary" data-peg="home">${t('practise')}</button>`
          : `<p>${t('needCoins', B.PEG_COST)}</p><button class="btn primary" data-peg="home">${t('practise')}</button>${triesNote()}`}
    </div>`;
    setPad(false);
  }
  function showResult(res, win) {
    state.phase = 'result';
    const b = api.getBuddy();
    const can = canPlayNow();
    const resting = daily && triesLeft() <= 0;
    let body;
    if (win) {
      const sp = Pets.speciesName(win.species);
      const nm = L(bi(sp[0], sp[1]));
      const tid = tierOf(win.species, win.golden);
      body = `<span class="tierTag t-${tid}">${L(T.tier[tid])}</span>
        <div class="winToy ${win.golden ? 'goldToy' : ''}">${Pets.petSvg(win.species, { state: 'happy', stage: 1 })}</div>
        <h2>${t('win', win.golden ? `${t('goldName')} ${nm}` : nm)}</h2>
        <p class="winLine">${api.CI} ${t('coins', win.value)}${win.isNew ? ` <span class="newTag">${t('newToy')}</span>` : ''}</p>
        ${win.golden ? `<p class="goldLine">${t('gold')}</p>` : ''}`;
    } else {
      body = `<h2>${t('miss')}</h2>`;
    }
    if (daily && resting) body += `<p class="tiny">${t('resting')}</p>`;
    ov.className = 'clawOverlay show win' + (win ? ' yes' : '');
    ov.innerHTML = `<div class="clawCard">${body}
      <div class="crow">
        ${can ? `<button class="btn primary" data-peg="insert">${api.CI} ${b.pegFree > 0 ? t('againFree') : t('again', B.PEG_COST)}</button>` : ''}
        <button class="btn soft" data-peg="home">${t('done')}</button>
      </div>${can ? triesNote() : ''}</div>`;
    setPad(false);
    ov.querySelector('button')?.focus({ preventScroll: true });
    if (win) { Sfx.streak(); confetti(); const rank = TIERS.length - 1 - TIERS.findIndex((x) => x.id === tierOf(win.species, win.golden)); Sfx.claw.win(Math.max(0, rank)); }
    renderPanel();
    updateCoins();
  }
  function confetti() {
    const st = $('#pegStage');
    const cols = ['#ff5fa2', '#ffd23f', '#3ec5c0', '#8f6bff', '#ff8a3d'];
    for (let i = 0; i < 46; i++) {
      const s = document.createElement('i');
      s.className = 'cf';
      s.style.setProperty('--x', (Math.random() * 100).toFixed(1) + '%');
      s.style.setProperty('--d', (1.6 + Math.random() * 1.6).toFixed(2) + 's');
      s.style.setProperty('--dl', (Math.random() * 0.5).toFixed(2) + 's');
      s.style.setProperty('--r', Math.round(Math.random() * 720 - 360) + 'deg');
      s.style.background = cols[i % cols.length];
      st.appendChild(s);
      setTimeout(() => s.remove(), 3600);
    }
  }

  // What is on the wheel now, by tier, with the width of its pegs.
  function renderPanel() {
    const rows = TIERS.map((tier) => {
      const n = wheel.filter((p) => p.tier === tier.id).length;
      return `<div class="pegRow t-${tier.id}">
        <span class="pegSwatch" style="--w:${Math.round(TOOTH[tier.id] * 100)}%"><i></i></span>
        <b>${L(T.tier[tier.id])}</b>
        <span class="pegN">× ${n}</span>
        <span class="pyrVal">${api.CI} +${tier.value}</span>
      </div>`;
    }).join('');
    $('#pegCol').innerHTML = `<h3>${t('wheelTitle')}</h3><p class="tiny muted">${t('wheelSub')}</p><div class="pegList">${rows}</div>
      <p class="tiny muted">${t('kinds', B.collectionSize(api.getBuddy()), B.COLLECTION_TOTAL)}</p>`;
  }
  T.kinds = (n, m) => bi(`已收集 ${n} / ${m}`, `Collected ${n} / ${m}`);

  // ---- playing -----------------------------------------------------------------------------------------
  function insert() {
    if (state.phase !== 'ready' && state.phase !== 'result') return;
    const r = daily ? B.pegTry(api.getBuddy(), today) : B.pegTry(api.getBuddy(), `lab-${Math.random()}`);
    if (!r.ok) { showReady(); return; }
    api.setBuddy(r.b);
    api.played?.();
    updateCoins();
    state.played = true;
    // The machine is reloaded for every try, so a prize that was won is replaced and the order changes.
    wheel = makeWheel();
    scene.buildWheel(wheel);
    scene.clearFlying();
    game = new PegGame(wheel, Math.random, { angle: scene.angle, dir: 1 });
    state.phase = 'playing';
    state.timeLeft = PLAY_SECONDS;
    ov.className = 'clawOverlay'; ov.innerHTML = '';
    setPad(true);
    cv.focus({ preventScroll: true });
    Sfx.coin();
    renderPanel();
  }
  function stopNow() {
    if (state.phase !== 'playing' || !game) return;
    if (game.stop()) { state.phase = 'braking'; setPad(false); Sfx.tap(); }
  }
  function handleEvents() {
    if (!game) return;
    for (const e of game.takeEvents()) {
      if (e.type === 'tick') Sfx.peg.tick(e.speed);
      else if (e.type === 'stop') { Sfx.peg.brake(); setTimeout(() => !state.disposed && Sfx.peg.reach(), 350); }
      else if (e.type === 'hit') Sfx.peg.hit();
      else if (e.type === 'miss') Sfx.peg.miss();
      else if (e.type === 'end') {
        const res = e.result;
        let win = null;
        if (res.hit) {
          const p = res.prize;
          const w = B.pegWin(api.getBuddy(), p.species, p.variant, !!p.golden);
          api.setBuddy(w.b);
          api.award?.(p.golden ? 40 : 20); // winning a prize earns points
          win = { species: p.species, variant: p.variant, golden: !!p.golden, value: w.value, isNew: w.isNew };
        }
        const g = game;
        // let the prize drop into the chute and the arm settle before the card appears
        setTimeout(() => { if (!state.disposed && game === g) { game = null; showResult(res, win); } }, res.hit ? 700 : 250);
        game = g;
        state.phase = 'ending';
      }
    }
  }

  // ---- wiring -----------------------------------------------------------------------------------------------
  root.addEventListener('click', (ev) => {
    const el = ev.target.closest('[data-peg]');
    if (!el) return;
    switch (el.dataset.peg) {
      case 'back': case 'home': return api.onHome();
      case 'insert': return insert();
      case 'stop': return stopNow();
      case 'view-front': return scene.setView('front');
      case 'view-side': return scene.setView('side');
      case 'view-high': return scene.setView('high');
      case 'zoom-in': return scene.zoomBy(1.3);
      case 'zoom-out': return scene.zoomBy(1 / 1.3);
      default:
    }
  }, { signal });
  const onKey = (e) => {
    if (state.disposed || (e.key !== ' ' && e.key !== 'Enter')) return;
    if (e.target && /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return;
    if (e.target?.closest?.('button, a')) return;
    e.preventDefault();
    if (e.type !== 'keydown' || e.repeat) return;
    if (state.phase === 'playing') stopNow();
    else if (state.phase === 'ready' || state.phase === 'result') insert();
  };
  window.addEventListener('keydown', onKey, { signal });
  document.addEventListener('visibilitychange', () => {}, { signal });

  // ---- the loop -----------------------------------------------------------------------------------------------
  const ro = typeof ResizeObserver === 'function' ? new ResizeObserver(() => scene.resize()) : null;
  ro?.observe(cv.parentElement);
  let last = performance.now(), shown = '';
  function loop(now) {
    if (state.disposed) return;
    state.raf = requestAnimationFrame(loop);
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (game) {
      // the physics runs in small steps so nothing is skipped on a slow frame
      let left = dt;
      while (left > 0) { const s = Math.min(1 / 120, left); game.step(s); left -= s; }
      handleEvents();
      if (state.phase === 'playing') {
        state.timeLeft = Math.max(0, PLAY_SECONDS - game.t);
      }
    }
    const label = state.phase === 'playing' ? `${t('time')} ${Math.ceil(state.timeLeft)}` : '';
    if (label !== shown) timeEl.textContent = shown = label;
    timeEl.classList.toggle('low', state.phase === 'playing' && state.timeLeft <= 5);
    scene.frame(dt, game);
  }
  setPad(false);
  scene.resize();
  renderPanel();
  showReady();
  state.raf = requestAnimationFrame(loop);

  window.__peg = { scene, state, get game() { return game; }, get wheel() { return wheel; } };
  return {
    dispose() {
      state.disposed = true;
      cancelAnimationFrame(state.raf);
      listeners.abort();
      ro?.disconnect();
      try { scene.dispose(); } catch { /* already gone */ }
      if (window.__peg && window.__peg.scene === scene) delete window.__peg;
    },
  };
}
