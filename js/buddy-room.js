// Side-on sprites use jointed limbs so a paw can stay on the ground during a step.
const ANIMALS = {
  panda: { coat: 'pgPandaW', leg: 'pgPandaB', muzzle: 'pgPandaW', eye: 'dark', back: 43, chest: 24, stride: 24, speed: 37, reach: 10 },
  fox: { coat: 'pgFox', leg: 'pgDark', muzzle: 'pgFoxW', eye: 'amber', back: 37, chest: 21, stride: 31, speed: 53, reach: 13 },
  tiger: { coat: 'pgTiger', leg: 'pgTiger', muzzle: 'pgCream', eye: 'amber', back: 41, chest: 23, stride: 32, speed: 46, reach: 13 },
  rabbit: { coat: 'pgRabbit', leg: 'pgRabbit', muzzle: 'pgRabbit', eye: 'brown', back: 40, chest: 25, stride: 31, speed: 43, reach: 11 },
  octopus: { coat: 'pgOcto', leg: 'pgOctoL', muzzle: 'pgOcto', eye: 'violet', stride: 22, speed: 30, reach: 8 },
  unicorn: { coat: 'pgUni', leg: 'pgUni', muzzle: 'pgPink', eye: 'violet', back: 35, chest: 19, stride: 33, speed: 50, reach: 12 },
};
const paint = (id) => `url(#${id})`;

export function roomAnimal(id, { hat, scarf, sleepy }) {
  const a = ANIMALS[id];
  const octopus = id === 'octopus', rabbit = id === 'rabbit', panda = id === 'panda';
  const tiger = id === 'tiger', fox = id === 'fox', unicorn = id === 'unicorn';
  const fur = paint(a.coat), muzzle = paint(a.muzzle);
  const hooves = unicorn ? '#82749d' : a.leg === 'pgDark' || panda ? '#293039' : paint(a.leg);
  const lx = octopus ? 108 : unicorn ? 141 : 133;
  const ly = octopus ? 69 : unicorn ? 57 : rabbit ? 66 : 70;
  const head = octopus ? '' : `<path d="M${lx - 22},${ly + 8} Q${lx - 4},${ly - 4} ${lx + 8},${ly + 7} L${lx + (fox ? 38 : 32)},${ly + 15} Q${lx + 33},${ly + 24} ${lx + 24},${ly + 26} Q${lx + 3},${ly + 33} ${lx - 15},${ly + 18}Z" fill="${muzzle}"/>`;
  const tail = ({
    panda: '<ellipse cx="46" cy="96" rx="14" ry="10" fill="url(#pgPandaW)"/>',
    fox: '<path d="M61 94C45 91 40 122 9 110C19 132 48 137 64 109Z" fill="url(#pgFox)"/><path d="M29 113Q18 114 9 110Q14 126 30 130Q23 121 29 113Z" fill="url(#pgFoxW)"/>',
    tiger: '<path d="M59 103C29 118 16 103 13 83" fill="none" stroke="#d87a1d" stroke-width="12" stroke-linecap="round"/><path d="M59 103C29 118 16 103 13 83" fill="none" stroke="#53311e" stroke-width="11" stroke-dasharray="4 8"/>',
    rabbit: '<circle cx="47" cy="104" r="13" fill="url(#pgRabbit)"/>',
    unicorn: '<path d="M58 93C38 91 43 118 15 130C46 135 56 113 61 102Z" fill="url(#pgMane)"/>',
    octopus: '',
  })[id];
  const ears = octopus ? '' : rabbit
    ? '<g class="roomEar"><ellipse cx="-18" cy="-26" rx="8" ry="26" transform="rotate(-27 -18 -26)" fill="url(#pgRabbit)"/><ellipse cx="-6" cy="-27" rx="8" ry="30" transform="rotate(-17 -6 -27)" fill="url(#pgRabbit)"/><ellipse cx="-6" cy="-28" rx="4" ry="21" transform="rotate(-17 -6 -27)" fill="url(#pgPink)"/></g>'
    : fox || unicorn
      ? `<g class="roomEar"><path d="M-25 -8L-26 -34Q-10 -25 -5 -12ZM-12 -7L-10 -40Q6 -29 10 -10Z" fill="${fur}"/><path d="M-7 -16L-7 -32Q3 -24 6 -14Z" fill="#795058"/></g>`
      : `<g class="roomEar"><circle cx="-24" cy="-14" r="10" fill="${paint(a.leg)}"/><circle cx="-9" cy="-20" r="12" fill="${paint(a.leg)}"/><circle cx="-9" cy="-20" r="6" fill="${panda ? '#343841' : '#f6d5aa'}"/></g>`;
  const legs = (far) => (far ? [0, 1] : [2, 3]).map((i) => `<g data-room-leg="${i}" opacity="${far ? '.72' : '1'}">
    <path data-room-upper fill="none" stroke="${paint(a.leg)}" stroke-width="${panda ? 19 : unicorn ? 12 : 15}" stroke-linecap="round"/>
    <path data-room-lower fill="none" stroke="${paint(a.leg)}" stroke-width="${unicorn ? 8 : 10}" stroke-linecap="round"/>
    <ellipse data-room-foot rx="${panda ? 10 : unicorn ? 6 : 8}" ry="5" fill="${hooves}"/>
  </g>`).join('');
  return `<svg class="roomAnimal${sleepy ? ' roomSleepy' : ''}" viewBox="0 0 200 170" aria-hidden="true">
    <g data-room-turn>
      <g data-room-tail>${tail}</g>
      ${octopus ? Array.from({ length: 8 }, (_, i) => `<g data-room-arm="${i}"><path stroke="${i % 2 ? '#8550ba' : '#a66cce'}" stroke-width="10" fill="none" stroke-linecap="round"/><path stroke="#f6cee8" stroke-opacity=".7" stroke-width="2.6" stroke-dasharray="0 6" fill="none" stroke-linecap="round"/></g>`).join('') : legs(true)}
      <g data-room-body>
        ${octopus ? '' : `<ellipse cx="92" cy="102" rx="${a.back}" ry="${a.chest}" fill="${fur}"/>
        <path d="M59 111Q93 125 124 107Q119 123 94 124Q66 122 59 111Z" fill="${muzzle}" opacity=".72"/>
        <path d="M120 111Q108 94 117 76Q125 67 141 75L145 93Q137 105 120 111Z" fill="${panda ? 'url(#pgPandaB)' : fur}"/>
        ${rabbit ? '<ellipse cx="69" cy="108" rx="23" ry="18" fill="url(#pgRabbit)"/>' : ''}
        ${tiger ? '<path d="M65 85l9 17-2-20M86 81l9 16-2-17M104 83l8 13-1-12M55 97l15 11-13-3M107 110l13 8-7-10" fill="#50301f"/>' : ''}
        ${scarf ? '<path d="M117 84Q128 94 145 87L143 97Q126 103 116 93Z M118 92L106 115L119 111L126 97Z" fill="url(#pgRed)"/>' : ''}
        <path d="M66 91q19-7 37-3m-37 5q16-5 28-4" fill="none" stroke="#fff" stroke-opacity=".21" stroke-width="1.2" stroke-linecap="round"/>`}
        ${head}
        <g transform="translate(${lx} ${ly})">
          ${ears}
          <ellipse cx="-2" cy="0" rx="${octopus ? 33 : panda ? 28 : 23}" ry="${octopus ? 39 : panda ? 25 : 21}" fill="${fur}"/>
          ${octopus ? '<path d="M-27 21Q0 41 27 21Q19 37 0 38Q-20 36-27 21" fill="#8140b4" opacity=".55"/><path d="M-20 -17q7-14 19-16" fill="none" stroke="#f3caff" stroke-width="5" stroke-linecap="round" opacity=".48"/>' : ''}
          ${!octopus ? `<path d="M-9 5Q8 5 17 10L${fox ? 37 : 31} 15Q30 28 13 26Q-1 23-9 14Z" fill="${muzzle}"/>` : ''}
          ${panda ? '<ellipse cx="10" cy="0" rx="10" ry="13" transform="rotate(-21 10 0)" fill="url(#pgPandaB)"/>' : ''}
          ${tiger ? '<path d="M-18 -14l11 8-5-13M-4 -18l10 10-2-12M-20 1l14 2-14 4" fill="#50301f"/>' : ''}
          ${unicorn ? '<path d="M-19 -15Q-29 -17 -34 22Q-20 19 -16 8Q-4 -5 3 -14Z" fill="url(#pgMane)"/><path d="M6 -15L21 -44L18 -13Z" fill="url(#pgHorn)"/>' : ''}
          <g class="roomEye" style="transform-origin:12px 0px"><ellipse cx="12" cy="0" rx="${octopus ? 8 : 5.2}" ry="${octopus ? 10 : 6}" fill="url(#ir-${a.eye})"/><ellipse cx="13" cy="1" rx="2.6" ry="${octopus ? 5 : 3.8}" fill="#15151d"/><circle cx="11" cy="-2" r="1.5" fill="#fff"/></g>
          <path class="roomClosedEye" d="M7 1q5 4 10 0" fill="none" stroke="${panda ? '#d9dce6' : '#583b3e'}" stroke-width="1.5" stroke-linecap="round"/>
          ${octopus ? '<path data-room-mouth d="M8 15q8 6 15 0" fill="none" stroke="#4e245f" stroke-width="2" stroke-linecap="round"/>' : `<ellipse cx="${fox ? 34 : 29}" cy="14" rx="4.3" ry="3" fill="${rabbit ? '#af7482' : '#342832'}"/><path data-room-mouth d="M19 21q7 3 12-1" fill="none" stroke="#63424a" stroke-width="1.4" stroke-linecap="round"/>`}
          ${hat || ''}
        </g>
      </g>
      ${octopus ? '' : legs(false)}
    </g>
  </svg>`;
}

const clamp = (x, min, max) => Math.min(max, Math.max(min, x));
const mix = (a, b, t) => a + (b - a) * t;

export function mountBuddyRoom(scene, previous) {
  const actor = scene.querySelector('.roomActor');
  const pet = actor.querySelector('.roomAnimal');
  const shadow = scene.querySelector('.roomShadow');
  const toggle = scene.querySelector('.roomPause');
  const turn = pet.querySelector('[data-room-turn]');
  const body = pet.querySelector('[data-room-body]');
  const tail = pet.querySelector('[data-room-tail]');
  const legs = [...pet.querySelectorAll('[data-room-leg]')].map((leg) => [...leg.children]);
  const arms = [...pet.querySelectorAll('[data-room-arm]')].map((arm) => [...arm.children]);
  const id = scene.dataset.roomAnimal, a = ANIMALS[id];
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const sleepy = pet.classList.contains('roomSleepy');
  let { x, depth, facing, paused } = previous || { x: 0.53, depth: 0.60, facing: 1, paused: false };
  let target = null, resting = sleepy ? 1.4 : 0.65, stride = 0, facingScale = facing;
  let hold = 0, last = 0, frame = 0, width = 0, height = 0, elapsed = 0;
  let visible = true;
  const listeners = new AbortController();
  const resize = new ResizeObserver(() => {
    width = scene.clientWidth;
    height = scene.clientHeight;
    draw();
  });
  const visibility = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; sync(); });
  const random = (min, max) => mix(min, max, Math.random());

  function draw() {
    if (!width || !height) return;
    const floorScale = Math.max(width / 320, height / 200);
    const floor = mix(5, 23, depth) * floorScale;
    const perspective = mix(1, 0.81, depth);
    actor.style.left = `${x * 100}%`;
    actor.style.bottom = `${floor}px`;
    actor.style.setProperty('--room-depth', perspective);
    shadow.style.left = actor.style.left;
    shadow.style.bottom = actor.style.bottom;
    shadow.style.setProperty('--room-depth', perspective);
    const moving = !!target && Math.abs(facingScale - facing) < 0.05;
    pet.classList.toggle('roomWalking', moving);
    const cycle = stride / a.stride;
    const rabbit = id === 'rabbit';
    const bounce = moving ? (rabbit ? Math.max(0, Math.sin(cycle * Math.PI * 2)) * 14 : Math.abs(Math.sin(cycle * Math.PI * 2)) * 2.5) : 0;
    turn.setAttribute('transform', `translate(100 0) scale(${facingScale} 1) translate(-100 0)`);
    const breath = moving ? 1 : 1 + Math.sin(elapsed * 2.1) * 0.014;
    body.setAttribute('transform', `translate(0 ${110 - bounce}) scale(1 ${breath}) translate(0 -110)`);
    tail.setAttribute('transform', `rotate(${moving ? Math.sin(cycle * Math.PI * 2) * 7 : 0} 57 99) translate(0 ${-bounce})`);
    for (let i = 0; i < legs.length; i++) {
      const [upper, lower, foot] = legs[i];
      const hind = i % 2 === 0;
      const hip = hind ? 66 : 121;
      const top = (hind ? 110 : 104) - bounce;
      const phase = (cycle + (rabbit ? (hind ? 0.05 : 0.40) : [0.54, 0.28, 0, 0.76][i])) % 1;
      const swing = phase > 0.62 ? (phase - 0.62) / 0.38 : 0;
      const dx = !moving ? 0 : phase <= 0.62 ? mix(a.reach, -a.reach, phase / 0.62) : mix(-a.reach, a.reach, swing);
      const lift = moving ? Math.sin(swing * Math.PI) * (rabbit ? 15 : 10) + Math.max(0, bounce) * 0.58 : 0;
      const toe = hip + dx + (i < 2 ? -6 : 4);
      const base = (i < 2 ? 150 : 158) - lift;
      const knee = mix(hip, toe, 0.47) + (hind ? 7 : -4);
      upper.setAttribute('d', `M${hip} ${top} Q${hip} ${top + 9} ${knee} ${mix(top, base, 0.48)}`);
      lower.setAttribute('d', `M${knee} ${mix(top, base, 0.48)} L${toe} ${base}`);
      foot.setAttribute('cx', toe + 2);
      foot.setAttribute('cy', base);
    }
    for (let i = 0; i < arms.length; i++) {
      const base = 78 + i * 7, spread = (i - 3.5) * 11;
      const wave = moving ? Math.sin(cycle * Math.PI * 2 + i * 0.7) : 0;
      const end = 104 + spread + wave * 7;
      const d = `M${base} 94 Q${base} 119 ${end} ${147 - Math.max(0, wave) * 9} q${i < 4 ? -9 : 9} 13 ${i < 4 ? -15 : 15} 3`;
      arms[i][0].setAttribute('d', d);
      arms[i][1].setAttribute('d', d);
    }
  }

  function tick(now) {
    frame = 0;
    const dt = last ? Math.min((now - last) / 1000, 0.05) : 0;
    last = now;
    elapsed += dt;
    if (hold) hold = Math.max(0, hold - dt);
    if (!actor.querySelector(':focus-visible') && !hold && width) {
      if (!target && (resting -= dt) <= 0) {
        const direction = x < 0.35 ? 1 : x > 0.65 ? -1 : Math.random() < 0.5 ? -1 : 1;
        target = { x: clamp(x + direction * random(0.21, 0.47), 0.22, 0.78), depth: random(0.12, 0.91) };
        facing = direction;
      }
      if (target) {
        facingScale += Math.sign(facing - facingScale) * Math.min(Math.abs(facing - facingScale), dt * 10);
        if (Math.abs(facingScale - facing) < 0.05) {
          const delta = target.x - x;
          const distance = Math.min(Math.abs(delta) * width, a.speed * (sleepy ? 0.66 : 1) * dt);
          const fraction = Math.abs(delta) > 0.0001 ? distance / (Math.abs(delta) * width) : 1;
          x = mix(x, target.x, fraction);
          depth = mix(depth, target.depth, fraction);
          stride += distance * 1.65;
          if (fraction >= 1) { target = null; resting = sleepy ? random(2.4, 4.0) : random(0.7, 2.0); }
        }
      }
    }
    draw();
    sync();
  }

  function sync() {
    toggle.hidden = motion.matches;
    toggle.setAttribute('aria-pressed', String(paused));
    if (paused || motion.matches || !visible || document.hidden) {
      cancelAnimationFrame(frame);
      frame = 0;
      last = 0;
    } else if (!frame) {
      frame = requestAnimationFrame(tick);
    }
  }

  toggle.addEventListener('click', () => {
    paused = !paused;
    if (paused) { target = null; facingScale = facing; draw(); }
    sync();
  }, { signal: listeners.signal });
  motion.addEventListener('change', () => {
    if (motion.matches) { target = null; facingScale = facing; draw(); }
    sync();
  }, { signal: listeners.signal });
  document.addEventListener('visibilitychange', sync, { signal: listeners.signal });
  resize.observe(scene);
  visibility.observe(scene);
  sync();

  return {
    hold(ms) { hold = ms / 1000; target = null; facingScale = facing; resting = 0.7; draw(); },
    position() { return { x, depth, facing, paused }; },
    dispose() { cancelAnimationFrame(frame); resize.disconnect(); visibility.disconnect(); listeners.abort(); },
  };
}
