// The rainbow toss page. Aim, wait for the ring to shrink, throw. The rules live in game.js.
// A 2D canvas is enough here because the board is flat and we look straight down at it.

import { BOARD, CIRCLES, CIRCLE_R, COIN_R, LINE, RAINBOWS, ROUND_TOKENS, ZONES, START, BREATH, describe, judge, PRIZE_OF, rollPlush, sigmaAt, throwToken } from './game.js';
import * as B from '../buddy.js';
import * as Pets from '../pets.js';
import * as Sfx from '../sfx.js';
import { L } from '../i18n.js';
import { bi } from '../util.js';

const T = {
  title: bi('掟彩虹', 'Rainbow toss'),
  back: bi('返回', 'Back'),
  start: (n) => bi(`開始 (${n} 金幣)`, `Start (${n} coins)`),
  startFree: bi('免費開始', 'Start free'),
  free: bi('免費玩一轉', 'One free round'),
  again: (n) => bi(`再玩 (${n} 金幣)`, `Play again (${n})`),
  againFree: bi('再玩', 'Play again'),
  done: bi('完成', 'Done'),
  practise: bi('去做練習', 'Practise to earn'),
  needCoins: (n) => bi(`要 ${n} 金幣先玩到。做練習賺金幣啦！`, `You need ${n} coins to play. Practise to earn some!`),
  resting: bi('今日已玩晒，明天再來！', 'All of today’s rounds are used. Come back tomorrow!'),
  roundsLeft: (n, m) => bi(`今日尚餘 ${n} / ${m} 轉`, `${n} of ${m} rounds left today`),
  throwBtn: bi('擲！', 'THROW'),
  how: bi('每轉 5 個代幣。代幣要完全落在顏色帶內，唔可以掂到黑線。圈圈最細嗰一刻擲最準。', 'Each round has 5 tokens. A token must land fully inside a colour band and not touch the black line. The ring is smallest when your throw is most accurate.'),
  tokens: (n) => bi(`代幣 ${n}`, `Tokens ${n}`),
  zone: { red: bi('紅色', 'Red'), yellow: bi('黃色', 'Yellow'), green: bi('綠色', 'Green'), blue: bi('藍色', 'Blue'), circle: bi('動物圈', 'Animal circle') },
  coins: (n) => bi(`+${n} 金幣`, `+${n} coins`),
  win: (z, p) => bi(`中咗${z}！${p}`, `${z}! ${p}`),
  close: bi('壓住黑線，差少少！', 'On the black line. So close!'),
  line: bi('掂到黑線，唔計', 'Touched the black line'),
  miss: bi('落咗空位', 'Missed the rainbows'),
  newToy: bi('新公仔！', 'New plush!'),
  gold: bi('金色稀有公仔！', 'Rare golden plush!'),
  goldName: bi('金色', 'Golden'),
  sumTitle: bi('今轉結果', 'Round result'),
  sumNone: bi('今轉冇中。下一轉擲遲少少，等圈圈縮到最細先擲。', 'No wins this round. Next time, wait for the ring to shrink before you throw.'),
  sumEarn: (n) => bi(`共 ${n} 金幣`, `${n} coins in total`),
  throws: (w, n) => bi(`擲中 ${w} / ${n}`, `${w} of ${n} tokens won`),
  prizeTitle: bi('獎品', 'Prizes'),
  prizeSub: bi('顏色帶愈窄，愈難中，獎品愈好。', 'The narrower the band, the harder it is and the better the prize.'),
  hard: { red: bi('容易', 'Easier'), yellow: bi('一般', 'Medium'), green: bi('困難', 'Hard'), blue: bi('極難', 'Very hard'), circle: bi('困難', 'Hard') },
  prize: { red: bi('+2 金幣', '+2 coins'), yellow: bi('+4 金幣', '+4 coins'), green: bi('普通公仔', 'Common plush'), blue: bi('稀有公仔，有機會金色', 'Rare plush, sometimes golden'), circle: bi('+4 金幣', '+4 coins') },
  rule: bi('掂到黑線即輸', 'Touching the black line loses'),
  loading: bi('準備緊…', 'Getting ready…'),
};
const t = (k, ...a) => L(typeof T[k] === 'function' ? T[k](...a) : T[k]);
const COL = { red: '#e63946', yellow: '#ffcf33', green: '#2fa866', blue: '#3b82f6' };
const FACE = { panda: '🐼', fox: '🦊', rabbit: '🐰', tiger: '🐯', octopus: '🐙', unicorn: '🦄' };
const FACE_BG = ['#ffd6e7', '#d9ecff', '#e1f5d8', '#fff0c2', '#e8dcff'];
const VIEW = { x0: -1, y0: -2.5, w: BOARD.w + 2, h: BOARD.h + 15 };
const ease = (x) => x * x * (3 - 2 * x);

export async function mountRainbow(root, api) {
  const daily = api.daily !== false;
  const today = B.dayKey();
  const S = { phase: 'ready', disposed: false, tokens: ROUND_TOKENS, wins: [], earned: 0, aim: { x: BOARD.w / 2, y: 19 }, clock: 0, raf: 0, flight: null, parked: [], zoom: { cx: VIEW.x0 + VIEW.w / 2, cy: VIEW.y0 + VIEW.h / 2, z: 1 }, banner: null, round: 0 };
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
        <div class="rbBanner" id="rbBanner" role="status" aria-live="polite"></div>
        <div class="clawOverlay show" id="rbOv"><p class="tiny">${t('loading')}</p></div>
      </div>
      <div class="clawPad" id="rbPad">
        <button disabled class="dropBtn stopBtn rbThrow" id="rbThrow" data-rb="throw">${t('throwBtn')}</button>
      </div>
      <section class="card clawCollection" id="rbPrizes"></section>
    </section>`;
  const $ = (s) => root.querySelector(s);
  const cv = $('#rbCv'), ov = $('#rbOv'), banner = $('#rbBanner'), tokensEl = $('#rbTokens'), throwBtn = $('#rbThrow');
  const ctx = cv.getContext('2d');
  const listeners = new AbortController();
  const { signal } = listeners;

  const roundsLeft = () => (daily ? B.rainbowRoundsLeft(api.getBuddy(), today) : Infinity);
  const canStart = () => { const b = api.getBuddy(); return roundsLeft() > 0 && (b.rbFree > 0 || b.coins >= B.RAINBOW_COST); };
  const note = () => (daily ? `<p class="tiny muted">${t('roundsLeft', roundsLeft(), B.RAINBOW_DAILY)}</p>` : '');
  const updateCoins = () => { const e = $('#rbCoins'); if (e) e.innerHTML = `${api.CI} ${api.getBuddy().coins}`; };
  const setPad = (on) => { throwBtn.disabled = !on; $('#rbPad').classList.toggle('off', !on); };

  // ---- the prize table under the board ----
  function renderPrizes() {
    const rows = [...ZONES].reverse().map((z) => `<div class="pegRow rbRow">
      <span class="rbSwatch" style="background:${COL[z.id]}"></span><b>${L(T.zone[z.id])}</b><span class="pegN">${L(T.hard[z.id])}</span><span class="pyrVal">${L(T.prize[z.id])}</span></div>`).join('')
      + `<div class="pegRow rbRow"><span class="rbSwatch rbDot"></span><b>${L(T.zone.circle)}</b><span class="pegN">${L(T.hard.circle)}</span><span class="pyrVal">${L(T.prize.circle)}</span></div>`;
    $('#rbPrizes').innerHTML = `<h3>${t('prizeTitle')}</h3><p class="tiny muted">${t('prizeSub')}</p><div class="pegList">${rows}</div><p class="tiny muted">${t('rule')}</p>`;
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
    setPad(false);
  }
  function startRound() {
    if (S.phase !== 'ready' && S.phase !== 'summary') return;
    const r = daily ? B.rainbowTry(api.getBuddy(), today) : B.rainbowTry(api.getBuddy(), `lab-${Math.random()}`);
    if (!r.ok) { showReady(); return; }
    api.setBuddy(r.b);
    updateCoins();
    Sfx.coin();
    Object.assign(S, { tokens: ROUND_TOKENS, wins: [], earned: 0, parked: [], flight: null, banner: null, round: S.round + 1 });
    ov.className = 'clawOverlay'; ov.innerHTML = '';
    beginAim();
  }
  function beginAim() {
    S.phase = 'aiming';
    S.zoomGoal = { cx: VIEW.x0 + VIEW.w / 2, cy: VIEW.y0 + VIEW.h / 2, z: 1 };
    banner.className = 'rbBanner';
    tokensEl.textContent = t('tokens', S.tokens);
    setPad(true);
    cv.focus({ preventScroll: true });
  }
  function doThrow() {
    if (S.phase !== 'aiming') return;
    S.phase = 'flying';
    setPad(false);
    const sigma = sigmaAt(S.clock);
    const shot = throwToken(S.aim, sigma);
    S.flight = { t: 0, shot, from: { ...START }, sigma, result: null };
    S.tokens--;
    tokensEl.textContent = t('tokens', S.tokens);
    Sfx.rainbow.throw();
  }
  function settle(f) {
    const res = judge(f.shot.final.x, f.shot.final.y);
    f.result = res;
    S.parked.push({ x: f.shot.final.x, y: f.shot.final.y, won: !!PRIZE_OF(res.zone) });
    S.phase = 'judging';
    S.judgeT = 0;
    S.zoomGoal = { cx: f.shot.final.x, cy: f.shot.final.y, z: res.zone === 'none' ? 1.2 : 4.2 };
    if (res.zone !== 'none') Sfx.rainbow.zoom();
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
        label = L(T.coins(prize.coins));
      } else {
        const p = rollPlush(prize.tier);
        const w = B.rainbowPlush(api.getBuddy(), p.species, p.variant, p.golden);
        api.setBuddy(w.b);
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
    S.zoomGoal = { cx: VIEW.x0 + VIEW.w / 2, cy: VIEW.y0 + VIEW.h / 2, z: 1 };
    setPad(false);
    tokensEl.textContent = '';
    const can = canStart();
    const list = S.wins.map((w) => `<li>${w.plush ? `<span class="rbToy sm">${Pets.petSvg(w.plush.species, { state: 'happy', stage: 1 })}</span>` : ''}<span class="rbSwatch" style="background:${COL[w.zone] || '#fff'}"></span><b>${L(T.zone[w.zone] || bi('動物圈', 'Animal circle'))}</b><span>${api.CI} +${w.coins}</span></li>`).join('');
    const b = api.getBuddy();
    ov.className = 'clawOverlay show win' + (S.wins.length ? ' yes' : '');
    ov.innerHTML = `<div class="clawCard"><h2>${t('sumTitle')}</h2>
      <p class="tiny">${t('throws', S.wins.length, ROUND_TOKENS)}</p>
      ${S.wins.length ? `<ul class="rbSum">${list}</ul><p class="winLine">${api.CI} ${t('sumEarn', S.earned)}</p>` : `<p>${t('sumNone')}</p>`}
      <div class="crow">
        ${can ? `<button class="btn primary" data-rb="start">${api.CI} ${b.rbFree > 0 ? t('againFree') : t('again', B.RAINBOW_COST)}</button>` : ''}
        <button class="btn soft" data-rb="home">${t('done')}</button>
      </div>${can ? note() : `<p class="tiny">${daily && roundsLeft() <= 0 ? t('resting') : ''}</p>`}</div>`;
    if (S.wins.length) confetti();
    updateCoins();
  }
  function confetti() {
    const st = $('#rbStage');
    const cols = ['#ff5fa2', '#ffd23f', '#3ec5c0', '#8f6bff', '#ff8a3d'];
    for (let i = 0; i < 40; i++) {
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

  // ---- drawing ----
  let W = 0, H = 0, dpr = 1;
  function resize() {
    const r = cv.getBoundingClientRect();
    if (!r.width) return;
    dpr = Math.min(window.devicePixelRatio || 1, 2.5);
    W = Math.round(r.width * dpr); H = Math.round(r.width * (VIEW.h / VIEW.w) * dpr);
    cv.width = W; cv.height = H;
    cv.style.height = `${H / dpr}px`;
  }
  const scale = () => (W / VIEW.w) * S.zoom.z;
  const sx = (x) => (x - S.zoom.cx) * scale() + W / 2;
  const sy = (y) => (y - S.zoom.cy) * scale() + H / 2;
  const toWorld = (px, py) => ({ x: (px * dpr - W / 2) / scale() + S.zoom.cx, y: (py * dpr - H / 2) / scale() + S.zoom.cy });

  function drawBoard() {
    const k = scale();
    // the playing surface under a sheet of glass
    ctx.fillStyle = '#c9a3c8'; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#fff4f8';
    ctx.beginPath(); ctx.roundRect(sx(0), sy(0), BOARD.w * k, BOARD.h * k, 1.2 * k); ctx.fill();
    ctx.lineWidth = 0.55 * k; ctx.strokeStyle = '#8a8f99'; ctx.stroke();
    // rubber strip along the front, where tokens stop dead
    ctx.fillStyle = '#9aa0ab'; ctx.fillRect(sx(-0.6), sy(BOARD.h + 0.2), (BOARD.w + 1.2) * k, 1.4 * k);
    for (const r of RAINBOWS) {
      for (const z of [...ZONES].reverse()) {
        ctx.beginPath(); ctx.arc(sx(r.x), sy(r.y), z.outer * k, Math.PI, 0); ctx.closePath();
        ctx.fillStyle = COL[z.id]; ctx.fill();
        ctx.lineWidth = LINE * 2 * k; ctx.strokeStyle = '#111'; ctx.stroke();
      }
      ctx.beginPath(); ctx.moveTo(sx(r.x - ZONES[3].outer), sy(r.y)); ctx.lineTo(sx(r.x + ZONES[3].outer), sy(r.y));
      ctx.lineWidth = LINE * 2 * k; ctx.stroke();
    }
    for (const c of CIRCLES) {
      ctx.beginPath(); ctx.arc(sx(c.x), sy(c.y), CIRCLE_R * k, 0, 7);
      ctx.fillStyle = FACE_BG[(c.x * 3 | 0) % FACE_BG.length]; ctx.fill();
      ctx.lineWidth = LINE * 2 * k; ctx.strokeStyle = '#111'; ctx.stroke();
      if (k > 5) { ctx.font = `${CIRCLE_R * 1.25 * k}px system-ui, "Apple Color Emoji", "Noto Color Emoji", sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#000'; ctx.fillText(FACE[c.face], sx(c.x), sy(c.y) + 0.08 * k); }
    }
    // the warning that is printed on the real boards
    ctx.fillStyle = '#5b4a64'; ctx.font = `700 ${1.45 * k}px "PingFang HK","Noto Sans HK",system-ui,sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(`${L(T.rule)}  ·  ${S.round ? '' : ''}`.trim(), sx(BOARD.w / 2), sy(BOARD.h + 3.3));
  }
  function drawCoin(x, y, h = 0, tint = 1, glow = false) {
    const k = scale(), rr = COIN_R * k * (1 + h * 0.8);
    if (h > 0) { ctx.beginPath(); ctx.ellipse(sx(x), sy(y), COIN_R * k * 0.95, COIN_R * k * 0.95, 0, 0, 7); ctx.fillStyle = 'rgba(0,0,0,.18)'; ctx.fill(); }
    const px = sx(x), py = sy(y) - h * 5 * k;
    const g = ctx.createRadialGradient(px - rr * 0.35, py - rr * 0.35, rr * 0.1, px, py, rr);
    g.addColorStop(0, '#fffbe2'); g.addColorStop(0.6, '#f3d26b'); g.addColorStop(1, '#c79a2a');
    ctx.beginPath(); ctx.arc(px, py, rr, 0, 7); ctx.fillStyle = g; ctx.globalAlpha = tint; ctx.fill();
    ctx.lineWidth = Math.max(1, rr * 0.12); ctx.strokeStyle = '#9a7418'; ctx.stroke();
    ctx.beginPath(); ctx.arc(px, py, rr * 0.68, 0, 7); ctx.lineWidth = Math.max(1, rr * 0.07); ctx.strokeStyle = 'rgba(122,88,12,.55)'; ctx.stroke();
    ctx.globalAlpha = 1;
    if (glow) { ctx.beginPath(); ctx.arc(px, py, rr + 0.35 * k, 0, 7); ctx.lineWidth = 0.3 * k; ctx.strokeStyle = '#fff'; ctx.stroke(); }
  }
  function frame(dt) {
    S.clock += dt;
    // camera glides toward its goal
    const g = S.zoomGoal;
    if (g) {
      const f = 1 - Math.pow(0.0009, dt);
      S.zoom.cx += (g.cx - S.zoom.cx) * f; S.zoom.cy += (g.cy - S.zoom.cy) * f; S.zoom.z += (g.z - S.zoom.z) * f;
    }
    const fl = S.flight;
    if (fl && S.phase === 'flying') {
      fl.t += dt;
      const air = 0.8;
      if (fl.t >= air && !fl.landed) { fl.landed = true; Sfx.rainbow.land(1); Sfx.rainbow.slide(); }
      if (fl.t >= air + 0.5) { settle(fl); }
    }
    if (S.phase === 'judging') { S.judgeT += dt; if (S.judgeT > 0.75) announce(S.flight); }
    if (S.phase === 'showing') { S.showT += dt; if (S.showT > (S.flight.result.zone === 'none' ? 1.0 : 1.9)) afterShow(); }
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, W, H);
    drawBoard();
    for (const c of S.parked) drawCoin(c.x, c.y, 0, c.won ? 1 : 0.92, c.won);
    if (fl && S.phase === 'flying') {
      const air = 0.8;
      if (fl.t < air) {
        const k = fl.t / air, e = 1 - Math.pow(1 - k, 1.6);
        const x = fl.from.x + (fl.shot.land.x - fl.from.x) * e, y = fl.from.y + (fl.shot.land.y - fl.from.y) * e;
        drawCoin(x, y, Math.sin(Math.PI * k) * 1.15 + 0.05);
      } else {
        const k = Math.min(1, (fl.t - air) / 0.5), e = 1 - Math.pow(1 - k, 3);
        const x = fl.shot.land.x + (fl.shot.final.x - fl.shot.land.x) * e, y = fl.shot.land.y + (fl.shot.final.y - fl.shot.land.y) * e;
        drawCoin(x, y, Math.max(0, 0.22 * Math.sin(Math.PI * Math.min(1, k * 2.2)) * (1 - k)));
      }
    }
    if (fl && (S.phase === 'judging' || S.phase === 'showing')) drawCoin(fl.shot.final.x, fl.shot.final.y, 0, 1, false);
    if (S.phase === 'aiming') {
      const k = scale(), s = sigmaAt(S.clock), ring = Math.max(0.5, s * 2) * k;
      const px = sx(S.aim.x), py = sy(S.aim.y);
      ctx.save();
      ctx.beginPath(); ctx.arc(px, py, ring, 0, 7);
      const tight = 1 - (s - 0.42) / (2.6 - 0.42);
      ctx.lineWidth = Math.max(2, 0.35 * k); ctx.strokeStyle = tight > 0.8 ? '#16a34a' : tight > 0.45 ? '#f59e0b' : '#e11d48';
      ctx.setLineDash([0.9 * k, 0.6 * k]); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle = 'rgba(255,255,255,.18)'; ctx.fill();
      ctx.lineWidth = Math.max(1.5, 0.18 * k); ctx.strokeStyle = '#111';
      ctx.beginPath(); ctx.moveTo(px - 1.1 * k, py); ctx.lineTo(px + 1.1 * k, py); ctx.moveTo(px, py - 1.1 * k); ctx.lineTo(px, py + 1.1 * k); ctx.stroke();
      ctx.restore();
      // the token waiting at the player's end
      drawCoin(START.x, START.y - 2, 0.35);
    }
    if (S.phase === 'judging' && S.flight.result.zone !== 'none') {
      const k = scale(); const f = S.flight.shot.final;
      ctx.beginPath(); ctx.arc(sx(f.x), sy(f.y), (COIN_R + 0.45) * k, 0, 7); ctx.lineWidth = 0.12 * k; ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.stroke();
    }
  }

  // ---- input ----
  const pointer = (e) => {
    if (S.phase !== 'aiming') return;
    const r = cv.getBoundingClientRect();
    const w = toWorld(e.clientX - r.left, e.clientY - r.top);
    S.aim = { x: Math.max(1, Math.min(BOARD.w - 1, w.x)), y: Math.max(1, Math.min(BOARD.h - 1, w.y)) };
  };
  let down = false;
  cv.addEventListener('pointerdown', (e) => { down = true; cv.setPointerCapture?.(e.pointerId); pointer(e); }, { signal });
  cv.addEventListener('pointermove', (e) => { if (down) pointer(e); }, { signal });
  cv.addEventListener('pointerup', () => { down = false; }, { signal });
  cv.addEventListener('pointercancel', () => { down = false; }, { signal });
  root.addEventListener('click', (ev) => {
    const el = ev.target.closest('[data-rb]');
    if (!el) return;
    switch (el.dataset.rb) {
      case 'back': case 'home': return api.onHome();
      case 'start': return startRound();
      case 'throw': return doThrow();
      default:
    }
  }, { signal });
  window.addEventListener('keydown', (e) => {
    if (S.disposed) return;
    if (e.target && /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return;
    if (S.phase === 'aiming' && e.key.startsWith('Arrow')) {
      e.preventDefault();
      const d = { ArrowLeft: [-0.6, 0], ArrowRight: [0.6, 0], ArrowUp: [0, -0.6], ArrowDown: [0, 0.6] }[e.key];
      S.aim = { x: Math.max(1, Math.min(BOARD.w - 1, S.aim.x + d[0])), y: Math.max(1, Math.min(BOARD.h - 1, S.aim.y + d[1])) };
      return;
    }
    if (e.key !== ' ' && e.key !== 'Enter') return;
    if (e.target?.closest?.('button, a')) return;
    e.preventDefault();
    if (e.repeat) return;
    if (S.phase === 'aiming') doThrow();
    else if (S.phase === 'ready' || S.phase === 'summary') startRound();
  }, { signal });
  const ro = typeof ResizeObserver === 'function' ? new ResizeObserver(resize) : null;
  ro?.observe(cv.parentElement);

  let last = performance.now();
  function loop(now) {
    if (S.disposed) return;
    S.raf = requestAnimationFrame(loop);
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    frame(dt);
  }
  resize();
  S.zoomGoal = { ...S.zoom };
  renderPrizes();
  showReady();
  S.raf = requestAnimationFrame(loop);
  window.__rainbow = { S, judge, get aim() { return S.aim; }, set aim(v) { S.aim = v; } };
  void BREATH;
  return {
    dispose() {
      S.disposed = true;
      cancelAnimationFrame(S.raf);
      listeners.abort();
      ro?.disconnect();
      if (window.__rainbow && window.__rainbow.S === S) delete window.__rainbow;
    },
  };
}
