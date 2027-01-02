// The rainbow toss page. You stand back from the table, pull down like a slingshot to set the power, drag the
// bar on the right to set the angle, and let go. The rules and the physics live in game.js, the 3D in scene.js.

import { ELEV_DEFAULT, ROUND_TOKENS, YAW_MAX, ZONES, describe, judge, PRIZE_OF, release, rollPlush, scatterOf, simulate, speedOf, powerOf } from './game.js';
import * as B from '../buddy.js';
import * as Pets from '../pets.js';
import * as Sfx from '../sfx.js';
import { L } from '../i18n.js';
import { bi } from '../util.js';

const T = {
  title: bi('掟彩虹', 'Rainbow toss'),
  back: bi('返回', 'Back'),
  start: (n) => bi(`擲一次 (${n} 金幣)`, `Throw (${n} ${n === 1 ? 'coin' : 'coins'})`),
  startFree: bi('免費擲一次', 'Throw free'),
  free: bi('免費擲一次', 'One free throw'),
  again: (n) => bi(`再擲 (${n} 金幣)`, `Throw again (${n})`),
  againFree: bi('再擲', 'Throw again'),
  done: bi('完成', 'Done'),
  practise: bi('去做練習', 'Practise to earn'),
  needCoins: (n) => bi(`需要 ${n} 金幣才可以玩。做練習便可賺取金幣。`, `You need ${n} coins to play. Practise to earn some!`),
  resting: bi('今日的次數已用完，明天再來！', 'All of today’s rounds are used. Come back tomorrow!'),
  roundsLeft: (n, m) => bi(`今日尚餘 ${n} / ${m} 轉`, `${n} of ${m} rounds left today`),
  hint: bi('向下拉，放手便會擲出。拉得愈遠，力度愈大；左右拉可以改變方向。', 'Pull down and let go to throw. The further you pull, the harder it goes. Pull left or right to change direction.'),
  noGL: bi('這部裝置未能顯示 3D，請試用另一個瀏覽器。', 'This device cannot show the 3D table. Try another browser.'),
  how: bi('每次擲 1 個代幣，擲完後枱面會重新開始。在枱前向下拉，拉得愈遠，力度愈大；左右拉可以改變方向。代幣會在膠面上滑行，必須完全停在顏色帶內，不可碰到黑線。', 'You get one token a go, and the table resets after each throw. Pull down like a slingshot, and the further you pull the harder you throw. Pull left or right to aim. The token skates on the acrylic and must stop fully inside a colour band without touching the black line.'),
  tokens: (n) => bi(`代幣 ${n}`, `Tokens ${n}`),
  zone: { red: bi('紅色', 'Red'), yellow: bi('黃色', 'Yellow'), green: bi('綠色', 'Green'), blue: bi('藍色', 'Blue'), circle: bi('動物圈', 'Animal circle') },
  coins: (n) => bi(`+${n} 金幣`, `+${n} coins`),
  win: (z, p) => bi(`擲中${z}！${p}`, `${z}! ${p}`),
  close: bi('壓着黑線，差一點點！', 'On the black line. So close!'),
  line: bi('碰到黑線，不計分', 'Touched the black line'),
  miss: bi('落在空位', 'Missed the rainbows'),
  newToy: bi('新公仔！', 'New plush!'),
  gold: bi('金色稀有公仔！', 'Rare golden plush!'),
  goldName: bi('金色', 'Golden'),
  sumTitle: bi('這次結果', 'Result'),
  sumNone: bi('這次沒有擲中。試試擲高一點，代幣會更穩定。', 'No win this time. Try a higher lob. The ring gets smaller and the throw is steadier.'),
  sumEarn: (n) => bi(`共 ${n} 金幣`, `${n} coins in total`),
  throws: (w, n) => bi(`擲中 ${w} / ${n}`, `${w} of ${n} tokens won`),
  prizeTitle: bi('獎品', 'Prizes'),
  prizeSub: bi('顏色帶愈窄，愈難中，獎品愈好。', 'The narrower the band, the harder it is and the better the prize.'),
  hard: { red: bi('容易', 'Easier'), yellow: bi('一般', 'Medium'), green: bi('困難', 'Hard'), blue: bi('極難', 'Very hard'), circle: bi('困難', 'Hard') },
  prize: { red: bi('+2 金幣', '+2 coins'), yellow: bi('+4 金幣', '+4 coins'), green: bi('普通公仔', 'Common plush'), blue: bi('稀有公仔，有機會金色', 'Rare plush, sometimes golden'), circle: bi('+4 金幣', '+4 coins') },
  rule: bi('碰到黑線便輸', 'Touching the black line loses'),
  loading: bi('準備緊…', 'Getting ready…'),
};
const t = (k, ...a) => L(typeof T[k] === 'function' ? T[k](...a) : T[k]);
const COL = { red: '#e63946', yellow: '#ffcf33', green: '#2fa866', blue: '#3b82f6' };
const SLOW = 0.55; // the flight is shown in slow motion so you can follow it
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

export async function mountRainbow(root, api) {
  const daily = api.daily !== false;
  const today = B.dayKey();
  const S = {
    phase: 'ready', disposed: false, tokens: ROUND_TOKENS, wins: [], earned: 0, raf: 0, flight: null, parked: [], round: 0,
    yaw: 0, elev: ELEV_DEFAULT, p: 0.42, pulling: false, charging: 0,
  };
  root.innerHTML = `
    <section class="clawPage rainbowPage">
      <div class="clawBar">
        <button class="btn soft sm" data-rb="back">← ${t('back')}</button>
        <h1>${t('title')}</h1>
        <span class="chip cash" id="rbCoins">${api.CI} ${api.getBuddy().coins}</span>
      </div>
      <div class="clawStage rbStage" id="rbStage">
        <canvas id="rbCv" tabindex="0" aria-label="${t('title')}"></canvas>
        <div class="clawHud"><span class="clawTime" id="rbTokens"></span></div>
        <div class="rbBand" id="rbBand" hidden><u id="rbBandLine"></u><i id="rbBandDot"></i></div>
        <div class="rbBanner" id="rbBanner" role="status" aria-live="polite"></div>
        <div class="clawOverlay show" id="rbOv"><p class="tiny">${t('loading')}</p></div>
      </div>
      <div class="clawPad rbHintPad" id="rbPad"><p class="tiny" id="rbHint">${t('hint')}</p></div>
      <section class="card clawCollection" id="rbPrizes"></section>
    </section>`;
  const $ = (s) => root.querySelector(s);
  const cv = $('#rbCv'), ov = $('#rbOv'), banner = $('#rbBanner'), tokensEl = $('#rbTokens'), stage = $('#rbStage');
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
    ov.innerHTML = `<div class="clawCard"><p>${t('noGL')}</p><button class="btn primary" data-rb="back">${t('back')}</button></div>`;
    $('#rbPad').hidden = true;
    root.addEventListener('click', (ev) => { if (ev.target.closest('[data-rb="back"]')) api.onHome(); }, { signal });
    return { dispose() { S.disposed = true; listeners.abort(); } };
  }

  const roundsLeft = () => (daily ? B.rainbowRoundsLeft(api.getBuddy(), today) : Infinity);
  const canStart = () => { const b = api.getBuddy(); return roundsLeft() > 0 && (b.rbFree > 0 || b.coins >= B.RAINBOW_COST); };
  const note = () => (daily && Number.isFinite(B.RAINBOW_DAILY) ? `<p class="tiny muted">${t('roundsLeft', roundsLeft(), B.RAINBOW_DAILY)}</p>` : '');
  const updateCoins = () => { const e = $('#rbCoins'); if (e) e.innerHTML = `${api.CI} ${api.getBuddy().coins}`; };

  // ---- the prize table under the board ----
  function renderPrizes() {
    const rows = [...ZONES].reverse().map((z) => `<div class="pegRow rbRow">
      <span class="rbSwatch" style="background:${COL[z.id]}"></span><b>${L(T.zone[z.id])}</b><span class="pegN">${L(T.hard[z.id])}</span><span class="pyrVal">${L(T.prize[z.id])}</span></div>`).join('')
      + `<div class="pegRow rbRow"><span class="rbSwatch rbDot"></span><b>${L(T.zone.circle)}</b><span class="pegN">${L(T.hard.circle)}</span><span class="pyrVal">${L(T.prize.circle)}</span></div>`;
    $('#rbPrizes').innerHTML = `<h3>${t('prizeTitle')}</h3><p class="tiny muted">${t('prizeSub')}</p><div class="pegList">${rows}</div><p class="tiny muted">${t('rule')}</p>`;
  }

  // ---- the aiming guide ----
  const shotNow = () => ({ yaw: S.yaw, elev: S.elev, v: speedOf(S.p) });
  function refreshGuide() {
    if (S.phase !== 'aiming') { scene.setGuide(null); return; }
    const shot = shotNow();
    const sim = simulate(shot);
    const sc = scatterOf(shot);
    S.guide = { sim, ring: sc.rLand };
    scene.setGuide(sim, sc.rLand, sc.r < 1.4 ? '#4ade80' : sc.r < 2.4 ? '#fbbf24' : '#fb7185');
  }

  // ---- flow ----
  function showReady() {
    S.phase = 'ready';
    const b = api.getBuddy();
    ov.className = 'clawOverlay show';
    ov.innerHTML = `<div class="clawCard">
      <p class="tiny">${t('how')}</p>
      ${canStart()
        ? `<button class="btn primary big clawPulse" data-rb="start">${api.CI} ${b.rbFree > 0 ? t('startFree') : t('start', B.RAINBOW_COST)}</button>${b.rbFree > 0 ? `<p class="tiny">${t('free')}</p>` : ''}${note()}`
        : `<p>${daily && roundsLeft() <= 0 ? t('resting') : t('needCoins', B.RAINBOW_COST)}</p><button class="btn primary" data-rb="home">${t('practise')}</button>${daily && roundsLeft() > 0 ? note() : ''}`}
    </div>`;
    scene.setHand(true);
    scene.cameraHome();
    refreshGuide();
  }
  function startRound() {
    if (S.phase !== 'ready' && S.phase !== 'summary') return;
    const r = daily ? B.rainbowTry(api.getBuddy(), today) : B.rainbowTry(api.getBuddy(), `lab-${Math.random()}`);
    if (!r.ok) { showReady(); return; }
    api.setBuddy(r.b);
    api.played?.();
    updateCoins();
    Sfx.coin();
    Object.assign(S, { tokens: ROUND_TOKENS, wins: [], earned: 0, parked: [], flight: null, round: S.round + 1 });
    scene.setParked([]);
    ov.className = 'clawOverlay'; ov.innerHTML = '';
    beginAim();
  }
  function beginAim() {
    S.phase = 'aiming';
    S.flight = null;
    scene.setFlyer(null); scene.setSpot(null); scene.cameraHome(); scene.setHand(true);
    banner.className = 'rbBanner';
    tokensEl.textContent = t('tokens', S.tokens);
    stage.classList.add('aiming');
    refreshGuide();
    cv.focus({ preventScroll: true });
  }
  function doThrow() {
    if (S.phase !== 'aiming') return;
    S.phase = 'flying';
    stage.classList.remove('aiming');
    $('#rbBand').hidden = true;
    scene.setGuide(null);
    scene.setHand(false);
    const shot = release(shotNow(), Math.random);
    const sim = simulate(shot, Math.random);
    S.flight = { sim, tt: 0, i: 0, landed: false, result: null, turns: 3 + (Math.random() < 0.5 ? 0 : 1), spin: Math.random() * 6.28, hops: 0 };
    S.tokens--;
    tokensEl.textContent = t('tokens', S.tokens);
    Sfx.rainbow.throw();
  }
  function settle(f) {
    const fin = f.sim.final;
    const res = judge(fin.x, fin.y);
    f.result = res;
    S.parked.push({ x: fin.x, y: fin.y, won: !!PRIZE_OF(res.zone), a: f.spin });
    scene.setFlyer(null);
    scene.setParked(S.parked);
    S.phase = 'judging';
    S.judgeT = 0;
    if (res.zone !== 'none') { scene.cameraClose(fin.x, fin.y); Sfx.rainbow.zoom(); }
  }
  function announce(f) {
    const res = f.result;
    const kind = describe(res);
    let text, cls = 'lose', extra = '';
    if (kind === 'win') {
      const prize = PRIZE_OF(res.zone);
      let label;
      if (prize.kind === 'coins') {
        api.setBuddy(B.rainbowCoins(api.getBuddy(), prize.coins));
        S.earned += prize.coins;
        S.wins.push({ zone: res.zone, coins: prize.coins });
        api.award?.(10); // winning earns points
        label = L(T.coins(prize.coins));
      } else {
        const p = rollPlush(prize.tier);
        const w = B.rainbowPlush(api.getBuddy(), p.species, p.variant, p.golden);
        api.setBuddy(w.b);
        api.award?.(p.golden ? 40 : 20);
        S.earned += w.value;
        S.wins.push({ zone: res.zone, coins: w.value, plush: p, isNew: w.isNew });
        const sp = Pets.speciesName(p.species);
        const nm = L(bi(sp[0], sp[1]));
        label = `${p.golden ? `${t('goldName')} ` : ''}${nm} ${L(T.coins(w.value))}`;
        extra = `<span class="rbToy">${Pets.petSvg(p.species, { state: 'happy', stage: 1 })}</span>${w.isNew ? `<small>${t('newToy')}</small>` : ''}${p.golden ? `<small>${t('gold')}</small>` : ''}`;
      }
      const zname = L(T.zone[res.zone]);
      text = `${zname}！ ${label}`;
      cls = 'win';
      Sfx.streak();
      Sfx.claw.win(res.zone === 'blue' ? 3 : res.zone === 'green' ? 2 : 1);
      updateCoins();
    } else if (kind === 'close') { text = t('close'); cls = 'close'; Sfx.rainbow.line(); }
    else if (kind === 'line') { text = t('line'); cls = 'line'; Sfx.rainbow.line(); }
    else { text = t('miss'); Sfx.rainbow.miss(); }
    banner.innerHTML = `${extra}<b>${text}</b>`;
    banner.className = `rbBanner show ${cls}`;
    S.phase = 'showing';
    S.showT = 0;
  }
  function afterShow() {
    banner.className = 'rbBanner';
    if (S.tokens > 0) { beginAim(); return; }
    endRound();
  }
  function endRound() {
    S.phase = 'summary';
    scene.cameraHome(); scene.setSpot(null);
    tokensEl.textContent = '';
    const can = canStart();
    const list = S.wins.map((w) => `<li>${w.plush ? `<span class="rbToy sm">${Pets.petSvg(w.plush.species, { state: 'happy', stage: 1 })}</span>` : ''}<span class="rbSwatch" style="background:${COL[w.zone] || '#fff'}"></span><b>${L(T.zone[w.zone] || bi('動物圈', 'Animal circle'))}</b><span>${api.CI} +${w.coins}</span></li>`).join('');
    const b = api.getBuddy();
    ov.className = 'clawOverlay show win' + (S.wins.length ? ' yes' : '');
    ov.innerHTML = `<div class="clawCard"><h2>${t('sumTitle')}</h2>
      ${S.wins.length ? `<ul class="rbSum">${list}</ul><p class="winLine">${api.CI} ${t('sumEarn', S.earned)}</p>` : `<p>${t('sumNone')}</p>`}
      <div class="crow">
        ${can ? `<button class="btn primary" data-rb="start">${api.CI} ${b.rbFree > 0 ? t('againFree') : t('again', B.RAINBOW_COST)}</button>` : ''}
        <button class="btn soft" data-rb="home">${t('done')}</button>
      </div>${can ? note() : `<p class="tiny">${daily && roundsLeft() <= 0 ? t('resting') : ''}</p>`}</div>`;
    if (S.wins.length) confetti();
    updateCoins();
  }
  function confetti() {
    const cols = ['#ff5fa2', '#ffd23f', '#3ec5c0', '#8f6bff', '#ff8a3d'];
    for (let i = 0; i < 40; i++) {
      const s = document.createElement('i');
      s.className = 'cf';
      s.style.setProperty('--x', (Math.random() * 100).toFixed(1) + '%');
      s.style.setProperty('--d', (1.6 + Math.random() * 1.6).toFixed(2) + 's');
      s.style.setProperty('--dl', (Math.random() * 0.5).toFixed(2) + 's');
      s.style.setProperty('--r', Math.round(Math.random() * 720 - 360) + 'deg');
      s.style.background = cols[i % cols.length];
      stage.appendChild(s);
      setTimeout(() => s.remove(), 3600);
    }
  }

  // ---- animating the throw ----
  function animateFlight(dt) {
    const f = S.flight, path = f.sim.path;
    f.tt += dt * SLOW;
    const tt = Math.min(f.tt, f.sim.time);
    while (f.i < path.length - 2 && path[f.i + 1][0] < tt) f.i++;
    const a = path[f.i], b = path[Math.min(path.length - 1, f.i + 1)];
    const k = b[0] > a[0] ? clamp((tt - a[0]) / (b[0] - a[0]), 0, 1) : 0;
    const x = a[1] + (b[1] - a[1]) * k, y = a[2] + (b[2] - a[2]) * k, h = Math.max(0, a[3] + (b[3] - a[3]) * k);
    const vx = b[1] - a[1], vz = b[2] - a[2];
    if (Math.hypot(vx, vz) > 1e-4) f.dirAng = Math.atan2(vz, vx);
    const landT = f.sim.land.t;
    const turn = tt < landT ? (tt / landT) * Math.PI * 2 * f.turns : 0;
    const glide = Math.hypot(vx, vz) / Math.max(1e-4, b[0] - a[0]); // speed along the glass, for a slow spin as it skates
    f.spinNow = (f.spinNow ?? f.spin) + (tt >= landT ? glide * 0.012 * dt : 0.4 * dt);
    scene.setFlyer({ x, y, h, turn, dir: (f.dirAng ?? -1.5) + Math.PI / 2, spin: f.spinNow });
    if (!f.landed && tt >= landT) { f.landed = true; Sfx.rainbow.land(clamp(f.sim.land.drop / 150, 0.3, 1)); scene.bump(); scene.cameraFollow(x, y); }
    if (f.landed && !f.slid && tt >= landT + 0.12) { f.slid = true; Sfx.rainbow.slide(); }
    if (f.landed) scene.cameraFollow(x, y);
    if (f.tt >= f.sim.time + 0.15) settle(f);
  }

  function frame(dt) {
    if (S.phase === 'flying' && S.flight) animateFlight(dt);
    if (S.phase === 'judging') { S.judgeT += dt; scene.setSpot(S.flight.sim.final && S.flight.result.zone !== 'none' ? S.parked[S.parked.length - 1] : null); if (S.judgeT > 0.9) announce(S.flight); }
    if (S.phase === 'showing') { S.showT += dt; scene.setSpot(S.flight.result.zone !== 'none' ? S.parked[S.parked.length - 1] : null); if (S.showT > (S.flight.result.zone === 'none' ? 1.1 : 2.0)) afterShow(); }
    if (S.phase === 'aiming') {
      if (S.charging) { S.p = Math.min(1, S.p + dt / 1.5); refreshGuide(); }
      scene.setHand(true);
    }
    scene.frame(dt);
  }

  // ---- input ----
  let sizeW = 0, sizeH = 0;
  function resize() {
    const r = stage.getBoundingClientRect();
    if (!r.width) return;
    const w = Math.round(r.width), h = Math.round(r.width * (r.width < 500 ? 1.3 : 1.14)); // taller on a phone, so there's room under the coin to pull
    if (w === sizeW && h === sizeH) return;
    sizeW = w; sizeH = h;
    cv.style.height = `${h}px`;
    scene.resize(w, h);
  }
  const pullMax = () => clamp(sizeH * 0.3, 110, 220);
  const band = { x0: 0, y0: 0 };
  function showBand(x1, y1) {
    const el = $('#rbBand'), line = $('#rbBandLine'), dot = $('#rbBandDot');
    const dx = x1 - band.x0, dy = y1 - band.y0, len = Math.hypot(dx, dy);
    el.hidden = false;
    dot.style.transform = `translate(${band.x0}px, ${band.y0}px)`;
    line.style.width = `${len}px`;
    line.style.transform = `translate(${band.x0}px, ${band.y0}px) rotate(${Math.atan2(dy, dx)}rad)`;
  }
  let pullFrom = null;
  function pull(e) {
    const r = stage.getBoundingClientRect();
    const x = e.clientX - r.left, y = e.clientY - r.top;
    const dx = x - pullFrom.x, dy = y - pullFrom.y;
    const d = Math.max(0, dy);
    S.pull = d;
    S.p = clamp(d / pullMax(), 0, 1);
    S.yaw = clamp((-dx / (pullMax() * 0.55)) * YAW_MAX, -YAW_MAX, YAW_MAX);
    showBand(x, y);
    refreshGuide();
  }
  cv.addEventListener('pointerdown', (e) => {
    if (S.phase !== 'aiming') return;
    cv.setPointerCapture?.(e.pointerId);
    const r = stage.getBoundingClientRect();
    pullFrom = { x: e.clientX - r.left, y: e.clientY - r.top };
    band.x0 = pullFrom.x; band.y0 = pullFrom.y;
    S.pulling = true; S.pull = 0; S.keep = { yaw: S.yaw, p: S.p };
    pull(e);
  }, { signal });
  cv.addEventListener('pointermove', (e) => { if (S.pulling && S.phase === 'aiming') pull(e); }, { signal });
  const endPull = (e, cancelled) => {
    if (!S.pulling) return;
    S.pulling = false;
    $('#rbBand').hidden = true;
    if (S.phase !== 'aiming') return;
    if (!cancelled && S.pull >= 14) { doThrow(); return; }
    Object.assign(S, S.keep || {});
    refreshGuide();
    void e;
  };
  cv.addEventListener('pointerup', (e) => endPull(e, false), { signal });
  cv.addEventListener('pointercancel', (e) => endPull(e, true), { signal });
  root.addEventListener('click', (ev) => {
    const el = ev.target.closest('[data-rb]');
    if (!el) return;
    switch (el.dataset.rb) {
      case 'back': case 'home': return api.onHome();
      case 'start': return startRound();
      default:
    }
  }, { signal });
  window.addEventListener('keydown', (e) => {
    if (S.disposed) return;
    if (e.target && /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return;
    if (S.phase === 'aiming' && e.key.startsWith('Arrow')) {
      e.preventDefault();
      if (e.key === 'ArrowUp' || e.key === 'ArrowDown') { S.p = clamp(S.p + (e.key === 'ArrowUp' ? 0.02 : -0.02), 0, 1); refreshGuide(); }
      else { S.yaw = clamp(S.yaw + (e.key === 'ArrowRight' ? 0.006 : -0.006), -YAW_MAX, YAW_MAX); refreshGuide(); }
      return;
    }
    if (e.key !== ' ' && e.key !== 'Enter') return;
    if (e.target?.closest?.('button, a')) return;
    e.preventDefault();
    if (e.repeat) return;
    if (S.phase === 'aiming') { S.charging = 1; S.p = 0.05; }
    else if (S.phase === 'ready' || S.phase === 'summary') startRound();
  }, { signal });
  window.addEventListener('keyup', (e) => {
    if (S.disposed || (e.key !== ' ' && e.key !== 'Enter') || !S.charging) return;
    S.charging = 0;
    if (S.phase === 'aiming') doThrow();
  }, { signal });

  const ro = typeof ResizeObserver === 'function' ? new ResizeObserver(resize) : null;
  ro?.observe(stage);

  let last = performance.now();
  function loop(now) {
    if (S.disposed) return;
    S.raf = requestAnimationFrame(loop);
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    frame(dt);
  }
  resize();
  renderPrizes();
  showReady();
  S.raf = requestAnimationFrame(loop);
  window.__rainbow = {
    S, judge, scene,
    set(v) { Object.assign(S, v); refreshGuide(); },
    throwNow: doThrow,
    get guide() { return S.guide; },
  };
  void powerOf;
  return {
    dispose() {
      S.disposed = true;
      cancelAnimationFrame(S.raf);
      listeners.abort();
      ro?.disconnect();
      try { scene.dispose(); } catch { /* already gone */ }
      if (window.__rainbow && window.__rainbow.S === S) delete window.__rainbow;
    },
  };
}
