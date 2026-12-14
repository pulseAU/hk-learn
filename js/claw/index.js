// The claw machine page. It owns the game flow (insert a coin, steer, drop, win or miss)
// and leaves the physics to sim.js and the drawing to scene.js. app.js loads this file only when
// someone opens the machine, because the 3D libraries are a few hundred KB.

import { ClawSim } from './sim.js';
import { createOverhead } from './overhead.js';
import * as B from '../buddy.js';
import * as Pets from '../pets.js';
import * as Sfx from '../sfx.js';
import { L } from '../i18n.js';
import { bi } from '../util.js';

const T = {
  title: bi('夾公仔機', 'Claw machine'),
  back: bi('返回', 'Back'),
  free: bi('免費試玩一次', 'One free try'),
  insert: (n) => bi(`投幣 (${n} 金幣)`, `Insert coin (${n})`),
  insertFree: bi('免費開始', 'Start free'),
  steer: bi('用方向鍵移動，按空白鍵放下爪', 'Arrow keys to steer, Space to drop'),
  steerTouch: bi('按住箭咀移動，再按「放下」', 'Hold the arrows to steer, then tap Drop'),
  drop: bi('放下', 'Drop'),
  left: bi('左', 'Left'), right: bi('右', 'Right'), up: bi('上', 'Up'), down: bi('下', 'Down'),
  needCoins: (n) => bi(`要 ${n} 金幣先玩到。做練習賺金幣啦！`, `You need ${n} coins to play. Practise to earn some!`),
  practise: bi('去做練習', 'Practise to earn'),
  win: (name, v) => bi(`夾到${name}！`, `You got the ${name}!`),
  coins: (v) => bi(`+${v} 金幣`, `+${v} coins`),
  newToy: bi('新公仔！', 'New plush!'),
  gold: bi('金色稀有公仔！', 'Rare golden plush!'),
  miss: bi('差少少！再試下', 'So close! Try again'),
  again: (n) => bi(`再玩 (${n} 金幣)`, `Play again (${n})`),
  againFree: bi('再玩', 'Play again'),
  done: bi('完成', 'Done'),
  buddy: bi('去我的小夥伴', 'Go to my buddy'),
  skip: bi('跳過', 'Skip for now'),
  welcomeTitle: bi('歡迎禮物！', 'Welcome gift!'),
  welcomeSub: bi('送你一次免費夾公仔機會，夾到的公仔會收藏起來。', 'Here is one free try. Any plush you win goes in your collection.'),
  time: bi('時間', 'Time'),
  collection: bi('我的公仔', 'My plushies'),
  kinds: (n, m) => bi(`已收集 ${n} / ${m}`, `Collected ${n} / ${m}`),
  overhead: bi('俯視模式', 'Overhead view'),
  map: bi('機台俯視圖', 'Overhead aiming map'),
  noGL: bi('這部機需要 3D 顯示，這個瀏覽器暫時不支援。', 'This machine needs 3D graphics, which this browser does not offer.'),
  vFront: bi('正面', 'Front'), vSide: bi('側面', 'Side'), vHigh: bi('高處', 'High'),
  zin: bi('放大', 'Zoom in'), zout: bi('縮小', 'Zoom out'),
  loading: bi('準備緊機器…', 'Warming up the machine…'),
  goldName: bi('金色', 'Golden'),
  lowering: bi('落爪中…', 'Lowering…'),
  gripping: bi('夾緊…', 'Grabbing…'),
  lifting: bi('提起中…', 'Lifting…'),
  carrying: bi('移向出口…', 'Moving to the chute…'),
  releasing: bi('放入出口…', 'Releasing…'),
  hint1: bi('用圓圈瞄準公仔中間，等爪停穩再放落去。', 'Line up the ring with the middle of a plush and let the claw settle before dropping.'),
};
const t = (k, ...a) => L(typeof T[k] === 'function' ? T[k](...a) : T[k]);
const PLAY_SECONDS = 30;
const DROP_STATUS = {
  lowering: 'lowering', settle: 'lowering', closing: 'gripping', squeeze: 'gripping',
  raising: 'lifting', carry: 'carrying', releasing: 'releasing',
};

export async function mountClaw(root, api) {
  const state = { phase: 'ready', timeLeft: PLAY_SECONDS, won: [], keys: new Set(), pad: new Map(), disposed: false, raf: 0 };
  root.innerHTML = `
    <section class="clawPage">
      <div class="clawBar">
        <button class="btn soft sm" data-claw="back">← ${t('back')}</button>
        <h1>${t('title')}</h1>
        <span class="chip cash" id="clawCoins">${api.CI} ${api.getBuddy().coins}</span>
      </div>
      <div class="clawStage" id="clawStage">
        <canvas id="clawCv" tabindex="0" aria-label="${t('title')}"></canvas>
        <canvas id="clawOverhead" tabindex="0" aria-label="${t('overhead')}" hidden></canvas>
        <canvas class="clawMap" aria-label="${t('map')}" hidden></canvas>
        <div class="clawHud"><span class="clawTime" id="clawTime" role="timer"></span><span class="clawTime" id="clawStatus" role="status"></span></div>
        <div class="clawViews" id="clawViews">
          <button data-claw="view-front">${t('vFront')}</button><button data-claw="view-side">${t('vSide')}</button><button data-claw="view-high">${t('vHigh')}</button>
          <button class="zm" data-claw="zoom-in" aria-label="${t('zin')}">+</button><button class="zm" data-claw="zoom-out" aria-label="${t('zout')}">−</button>
        </div>
        <div class="clawOverlay show" id="clawOv"><p class="tiny">${t('loading')}</p></div>
      </div>
      <div class="clawPad" id="clawPad">
        <div class="dpad">
          <button disabled class="dp up" data-dir="up" aria-label="${t('up')}"><b>▲</b></button>
          <button disabled class="dp left" data-dir="left" aria-label="${t('left')}"><b>◀</b></button>
          <button disabled class="dp right" data-dir="right" aria-label="${t('right')}"><b>▶</b></button>
          <button disabled class="dp down" data-dir="down" aria-label="${t('down')}"><b>▼</b></button>
        </div>
        <button disabled class="dropBtn" id="clawDrop" data-claw="drop">${t('drop')}</button>
      </div>
      <p class="tiny muted center" id="clawHint"></p>
      <section class="card clawCollection" id="clawCol"></section>
    </section>`;
  const $ = (s) => root.querySelector(s);
  const cv = $('#clawCv'), flat = $('#clawOverhead'), mapCanvas = $('.clawMap'), ov = $('#clawOv'), timeEl = $('#clawTime'), hint = $('#clawHint');
  const statusEl = $('#clawStatus');
  const padButtons = [...root.querySelectorAll('#clawPad button')];
  const coarse = typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches;
  hint.textContent = coarse ? t('steerTouch') : t('steer');

  const sim = new ClawSim((Date.now() % 100000) + 1);
  markGolden();
  let scene, map, aimCanvas = cv;
  const listeners = new AbortController();
  const { signal } = listeners;
  const prizeTimers = new Set();
  function afterPrize(delay, work) {
    const timer = setTimeout(() => { prizeTimers.delete(timer); work(); }, delay);
    prizeTimers.add(timer);
  }
  try {
    const gl = document.createElement('canvas').getContext('webgl2');
    if (!gl) throw new Error('WebGL 2 unavailable');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    const mod = await import('./scene.js');
    scene = mod.createScene(cv, sim);
    map = createOverhead(mapCanvas, sim);
  } catch {
    cv.hidden = true;
    flat.hidden = false;
    $('#clawViews').innerHTML = `<span class="clawMode">${t('overhead')}</span>`;
    aimCanvas = flat;
    scene = createOverhead(flat, sim, true);
    if (!scene) {
      ov.innerHTML = `<div class="clawCard"><p>${t('noGL')}</p><button class="btn primary" data-claw="back">${t('back')}</button></div>`;
      $('#clawPad').hidden = true;
      wire();
      return { dispose() { state.disposed = true; listeners.abort(); } };
    }
  }

  function markGolden() {
    if (sim.prizes.some((p) => p.golden && !p.collected)) return;
    const pool = sim.prizes.filter((p) => !p.collected && p.body.position.y < 3.5);
    if (pool.length) pool[Math.floor(sim.rand() * pool.length)].golden = true;
  }

  // ---- screens over the canvas -------------------------------------------------------------------------------
  const coinsNow = () => api.getBuddy().coins;
  const costLabel = () => (api.getBuddy().clawFree > 0 ? t('insertFree') : t('insert', B.CLAW_COST));
  function showReady(extra = '') {
    state.phase = 'ready';
    const b = api.getBuddy();
    const canPlay = b.clawFree > 0 || b.coins >= B.CLAW_COST;
    ov.className = 'clawOverlay show';
    ov.innerHTML = `<div class="clawCard">
      ${api.welcome && !state.played ? `<h2>${t('welcomeTitle')}</h2><p>${t('welcomeSub')}</p>` : ''}
      ${extra}
      ${canPlay
        ? `<button class="btn primary big clawPulse" data-claw="insert">${api.CI} ${costLabel()}</button>${b.clawFree > 0 ? `<p class="tiny">${t('free')}</p>` : ''}`
        : `<p>${t('needCoins', B.CLAW_COST)}</p><button class="btn primary" data-claw="home">${t('practise')}</button>`}
      ${api.welcome && !state.played ? `<button class="btn soft sm" data-claw="skip">${t('skip')}</button>` : ''}
    </div>`;
    setPadEnabled(false);
  }
  function showResult(wins) {
    state.phase = 'result';
    const b = api.getBuddy();
    const canPlay = b.clawFree > 0 || b.coins >= B.CLAW_COST;
    let body;
    if (wins.length) {
      const w = wins[0];
      const sp = Pets.speciesName(w.species);
      const nm = L(bi(sp[0], sp[1]));
      const label = w.golden ? `${t('goldName')} ${nm}` : nm;
      body = `<div class="winToy">${Pets.petSvg(w.species, { state: 'happy', stage: 1 })}</div>
        <h2>${t('win', label)}</h2>
        <p class="winLine">${api.CI} ${t('coins', w.value)}${w.isNew ? ` <span class="newTag">${t('newToy')}</span>` : ''}</p>
        ${w.golden ? `<p class="goldLine">${t('gold')}</p>` : ''}`;
    } else {
      body = `<h2>${t('miss')}</h2><p class="tiny">${t('hint1')}</p>`;
    }
    ov.className = 'clawOverlay show win' + (wins.length ? ' yes' : '');
    ov.innerHTML = `<div class="clawCard">
      ${body}
      <div class="crow">
        ${canPlay ? `<button class="btn primary" data-claw="insert">${api.CI} ${b.clawFree > 0 ? t('againFree') : t('again', B.CLAW_COST)}</button>` : ''}
        ${api.welcome && !state.cameFromBuddy ? `<button class="btn soft" data-claw="buddy">${t('buddy')}</button>` : `<button class="btn soft" data-claw="home">${t('done')}</button>`}
      </div>
    </div>`;
    setPadEnabled(false);
    const next = ov.querySelector('button');
    next?.focus({ preventScroll: true });
    if (wins.length) { Sfx.streak(); confetti(); } else Sfx.oops();
    renderCollection();
    updateCoins();
  }
  function hideOverlay() { ov.className = 'clawOverlay'; ov.innerHTML = ''; }
  function setPadEnabled(on) {
    root.querySelector('#clawPad').classList.toggle('off', !on);
    padButtons.forEach((button) => { button.disabled = !on; });
    if (!on) { state.keys.clear(); state.pad.clear(); }
    scene?.setControls?.(0, 0, false, on);
    if (map) {
      mapCanvas.hidden = !on;
      if (on) map.resize();
    }
  }
  function updateCoins() { const e = $('#clawCoins'); if (e) e.innerHTML = `${api.CI} ${api.getBuddy().coins}`; }

  function confetti() {
    const st = $('#clawStage');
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

  function renderCollection() {
    const b = api.getBuddy();
    const tiles = B.SPECIES_IDS.map((sp) => {
      const have = [0, 1, 2].filter((v) => B.toyCount(b, B.toyKey(sp, v, false)) > 0).length;
      const gold = B.toyCount(b, B.toyKey(sp, 0, true)) > 0;
      const total = [0, 1, 2].reduce((n, v) => n + B.toyCount(b, B.toyKey(sp, v, false)), 0) + B.toyCount(b, B.toyKey(sp, 0, true));
      const nm = Pets.speciesName(sp);
      return `<div class="toyTile ${total ? 'has' : ''} ${gold ? 'gold' : ''}">
        <span class="tp">${Pets.petSvg(sp, { stage: 1, state: total ? 'happy' : 'idle' })}</span>
        <b>${L(bi(nm[0], nm[1]))}</b>
        <small>${have + (gold ? 1 : 0)}/4${total > 1 ? ` · x${total}` : ''}</small>
      </div>`;
    }).join('');
    $('#clawCol').innerHTML = `<h3>${t('collection')}</h3><p class="tiny muted">${t('kinds', B.collectionSize(b), B.COLLECTION_TOTAL)}</p><div class="toyGrid">${tiles}</div>`;
  }

  // ---- playing --------------------------------------------------------------------------------------------------------
  function insert() {
    if (state.phase !== 'ready' && state.phase !== 'result') return;
    const r = B.clawTry(api.getBuddy());
    if (!r.ok) { showReady(`<p>${t('needCoins', B.CLAW_COST)}</p>`); return; }
    api.setBuddy(r.b);
    updateCoins();
    state.played = true;
    state.phase = 'playing';
    state.timeLeft = PLAY_SECONDS;
    state.won = [];
    hideOverlay();
    setPadEnabled(true);
    aimCanvas.focus({ preventScroll: true });
    Sfx.coin();
    markGolden();
  }
  function dropNow() {
    if (state.phase !== 'playing') return;
    if (sim.drop()) { state.phase = 'dropping'; Sfx.tap(); setPadEnabled(false); }
  }

  function steer() {
    const playing = state.phase === 'playing';
    const k = state.keys, p = new Set(state.pad.values());
    const l = k.has('ArrowLeft') || p.has('left'), r = k.has('ArrowRight') || p.has('right');
    const u = k.has('ArrowUp') || p.has('up'), d = k.has('ArrowDown') || p.has('down');
    const sr = playing ? Number(r) - Number(l) : 0;
    const su = playing ? Number(u) - Number(d) : 0;
    const length = Math.max(1, Math.hypot(sr, su));
    // Map the screen directions onto the floor at the current camera angle.
    const { yaw } = scene.view;
    const cs = Math.cos(yaw), sn = Math.sin(yaw);
    const x = (sr * cs - su * sn) / length, z = (-sr * sn - su * cs) / length;
    sim.setInput(x, z);
    scene.setControls?.(x, z, state.phase === 'dropping', playing);
    padButtons.forEach((b) => b.classList.toggle('on', playing && p.has(b.dataset.dir)));
  }

  function handleEvents() {
    for (const e of sim.takeEvents()) {
      if (e.type === 'prize') {
        const pz = e.prize;
        const w = B.clawWin(api.getBuddy(), pz.species, pz.variant, !!pz.golden);
        api.setBuddy(w.b);
        state.won.push({ species: pz.species, variant: pz.variant, golden: !!pz.golden, value: w.value, isNew: w.isNew });
        updateCoins();
        afterPrize(2600, () => { sim.remove(pz); scene.removePrize?.(pz); });
        afterPrize(1800, () => { const np = sim.restock(); if (np) { if (sim.rand() < B.GOLD_CHANCE) np.golden = true; markGolden(); scene.addPrize?.(np); } });
      } else if (e.type === 'round-end') {
        showResult(state.won);
      }
    }
  }

  // ---- input wiring ----------------------------------------------------------------------------------------------------
  function wire() {
    root.addEventListener('click', (ev) => {
      const el = ev.target.closest('[data-claw]');
      if (!el) return;
      switch (el.dataset.claw) {
        case 'back': case 'home': case 'done': return api.onHome();
        case 'skip': return api.onHome();
        case 'buddy': return api.onBuddy();
        case 'insert': return insert();
        case 'drop': return dropNow();
        case 'view-front': return scene?.setView?.('front');
        case 'view-side': return scene?.setView?.('side');
        case 'view-high': return scene?.setView?.('high');
        case 'zoom-in': return scene?.zoomBy?.(1.3);
        case 'zoom-out': return scene?.zoomBy?.(1 / 1.3);
        default:
      }
    }, { signal });
  }
  wire();
  const onKey = (e) => {
    if (state.disposed) return;
    const name = ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key) ? e.key : e.key === ' ' || e.key === 'Spacebar' ? ' ' : e.key === 'Enter' ? 'Enter' : null;
    if (!name) return;
    if (e.target && /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return;
    if ((name === ' ' || name === 'Enter') && e.target?.closest?.('button, a')) return;
    if (name.startsWith('Arrow') && state.phase !== 'playing') return;
    e.preventDefault();
    if (e.type === 'keydown') {
      if (e.repeat && (name === ' ' || name === 'Enter')) return;
      if (name === ' ' || name === 'Enter') {
        if (state.phase === 'playing') dropNow();
        else if (state.phase === 'ready' || state.phase === 'result') insert();
        return;
      }
      state.keys.add(name);
    } else {
      state.keys.delete(name);
    }
  };
  window.addEventListener('keydown', onKey, { signal });
  window.addEventListener('keyup', onKey, { signal });
  const clearKeys = () => { state.keys.clear(); state.pad.clear(); };
  window.addEventListener('blur', clearKeys, { signal });
  // hold-to-steer buttons
  root.querySelectorAll('.dp').forEach((b) => {
    b.addEventListener('pointerdown', (e) => {
      if (state.phase !== 'playing' || e.button !== 0) return;
      e.preventDefault();
      state.pad.set(e.pointerId, b.dataset.dir);
      b.setPointerCapture?.(e.pointerId);
    }, { signal });
    const up = (e) => state.pad.delete(e.pointerId);
    for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) {
      b.addEventListener(type, up, { signal });
    }
    b.addEventListener('contextmenu', (e) => e.preventDefault(), { signal });
  });

  // ---- the loop ---------------------------------------------------------------------------------------------------------
  const ro = typeof ResizeObserver === 'function' ? new ResizeObserver(() => { scene.resize(); map?.resize(); }) : null;
  ro?.observe(cv.parentElement);
  let last = performance.now();
  let displayedTime = '', displayedStatus = '';
  function loop(now) {
    if (state.disposed) return;
    state.raf = requestAnimationFrame(loop);
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    steer();
    if (state.phase === 'playing') {
      state.timeLeft -= dt;
      if (state.timeLeft <= 0) { state.timeLeft = 0; dropNow(); }
    }
    sim.advance(dt);
    handleEvents();
    const timeLabel = state.phase === 'playing' ? `${t('time')} ${Math.ceil(state.timeLeft)}` : '';
    const status = state.phase === 'dropping' ? DROP_STATUS[sim.phase] : '';
    if (timeLabel !== displayedTime) timeEl.textContent = displayedTime = timeLabel;
    if (status !== displayedStatus) { displayedStatus = status; statusEl.textContent = status ? t(status) : ''; }
    timeEl.classList.toggle('low', state.phase === 'playing' && state.timeLeft <= 5);
    scene.frame(dt);
    if (state.phase === 'playing') map?.frame();
  }
  setPadEnabled(false);
  scene.resize();
  renderCollection();
  showReady();
  state.raf = requestAnimationFrame(loop);

  window.__claw = { sim, scene, state };
  return {
    dispose() {
      state.disposed = true;
      cancelAnimationFrame(state.raf);
      listeners.abort();
      prizeTimers.forEach((timer) => clearTimeout(timer));
      prizeTimers.clear();
      ro?.disconnect();
      try { scene.dispose?.(); } catch { /* already gone */ }
      if (window.__claw && window.__claw.sim === sim) delete window.__claw;
    },
  };
}
