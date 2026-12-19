// Move the existing Buddy portraits across the room floor.
const GAIT = {
  panda: { speed: 37, stride: 24, rise: 3 },
  fox: { speed: 53, stride: 25, rise: 3 },
  tiger: { speed: 46, stride: 27, rise: 3 },
  rabbit: { speed: 43, stride: 25, rise: 10 },
  octopus: { speed: 30, stride: 24, rise: 2 },
  unicorn: { speed: 50, stride: 29, rise: 4 },
  cat: { speed: 48, stride: 24, rise: 3 },
  dog: { speed: 52, stride: 26, rise: 4 },
  penguin: { speed: 30, stride: 20, rise: 4 },
  dragon: { speed: 40, stride: 26, rise: 3 },
  owl: { speed: 36, stride: 22, rise: 5 },
  frog: { speed: 44, stride: 28, rise: 12 },
};

const clamp = (x, min, max) => Math.min(max, Math.max(min, x));
const mix = (a, b, t) => a + (b - a) * t;

const random = (min, max) => mix(min, max, Math.random());

export function mountBuddyRoom(scene, previous) {
  const elements = [...scene.querySelectorAll('[data-room-member]')];
  const count = elements.length;
  const columns = count <= 3 ? count : Math.ceil(count / 2);
  const members = elements.map((member, i) => {
    const actor = member.querySelector('.roomActor');
    const column = i % columns;
    const minX = count === 1 ? 0.22 : (column + 0.26) / columns;
    const maxX = count === 1 ? 0.78 : (column + 0.74) / columns;
    const depthBand = i < columns ? [0.12, count > columns ? 0.41 : 0.86] : [0.60, 0.91];
    const id = member.dataset.roomMember;
    const saved = previous?.count === count ? previous.members[id] : null;
    return {
      id, member, actor, shadow: member.querySelector('.roomShadow'), pet: actor.querySelector('.bud'),
      gait: GAIT[member.dataset.roomSpecies], minX, maxX, depthBand,
      sleepy: id === 'main' && scene.classList.contains('mood-sleepy'),
      x: saved?.x ?? (count === 1 ? 0.53 : mix(minX, maxX, 0.5)),
      depth: saved?.depth ?? (count === 1 ? 0.60 : mix(...depthBand, 0.55)),
      facing: saved?.facing ?? (i % 2 ? -1 : 1),
      target: null, resting: 0.65 + i * 0.11, stride: 0, hold: 0,
    };
  });

  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let last = 0, frame = 0, width = 0, height = 0;
  let visible = true, frozen = false;
  const listeners = new AbortController();
  const resize = new ResizeObserver(() => {
    width = scene.clientWidth;
    height = scene.clientHeight;
    draw();
  });
  const visibility = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; sync(); });

  function draw() {
    if (!width || !height) return;
    const floorScale = Math.max(width / 320, height / 200);
    for (const m of members) {
      const floor = mix(5, count > columns ? 33 : 23, m.depth) * floorScale;
      const perspective = mix(1.02, 0.86, m.depth);
      m.member.style.zIndex = String(1 + Math.round((1 - m.depth) * 100));
      m.actor.style.left = `${m.x * 100}%`;
      m.actor.style.bottom = `${floor}px`;
      m.actor.style.setProperty('--room-depth', perspective);
      m.shadow.style.left = m.actor.style.left;
      m.shadow.style.bottom = m.actor.style.bottom;
      m.shadow.style.setProperty('--room-depth', perspective);
      const cycle = m.stride / m.gait.stride * Math.PI * 2;
      const walking = !frozen && !!m.target && !m.actor.querySelector(':focus-visible');
      const rise = walking ? Math.max(0, Math.sin(cycle)) * m.gait.rise : 0;
      m.pet.classList.toggle('roomWalking', walking);
      m.actor.style.setProperty('--room-step', `${-rise}px`);
      m.actor.style.setProperty('--room-lean', `${walking ? m.facing * (1.6 + Math.sin(cycle) * 0.8) : 0}deg`);
    }
  }

  function tick(now) {
    const dt = last ? Math.min((now - last) / 1000, 0.05) : 0;
    last = now;
    for (const m of members) {
      m.hold = Math.max(0, m.hold - dt);
      if (frozen || m.hold || !width || m.actor.querySelector(':focus-visible')) continue;
      if (!m.target && (m.resting -= dt) <= 0) {
        const pos = (m.x - m.minX) / (m.maxX - m.minX);
        m.facing = pos < 0.28 ? 1 : pos > 0.72 ? -1 : Math.random() < 0.5 ? -1 : 1;
        const x = m.x + m.facing * (m.maxX - m.minX) * random(0.44, 0.84);
        m.target = { x: clamp(x, m.minX, m.maxX), depth: random(...m.depthBand) };
      }
      if (!m.target) continue;
      const remaining = Math.abs(m.target.x - m.x) * width;
      const speed = m.gait.speed * (m.sleepy ? 0.66 : count > 4 ? 0.68 : 1);
      const distance = Math.min(remaining, Math.min(speed, 20 + remaining * 2) * dt);
      const fraction = remaining > 0.01 ? distance / remaining : 1;
      m.x = mix(m.x, m.target.x, fraction);
      m.depth = mix(m.depth, m.target.depth, fraction);
      m.stride += distance;
      if (fraction >= 1) {
        m.target = null;
        m.resting = m.sleepy ? random(2.4, 4.0) : random(0.7, 2.0);
      }
    }
    draw();
    frame = requestAnimationFrame(tick);
  }

  function sync() {
    if (motion.matches || !visible || document.hidden) {
      cancelAnimationFrame(frame);
      frame = 0;
      last = 0;
    } else if (!frame) {
      frame = requestAnimationFrame(tick);
    }
  }

  motion.addEventListener('change', () => {
    if (motion.matches) { members.forEach((m) => { m.target = null; }); draw(); }
    sync();
  }, { signal: listeners.signal });
  document.addEventListener('visibilitychange', sync, { signal: listeners.signal });
  resize.observe(scene);
  visibility.observe(scene);
  sync();

  return {
    freeze(value) { frozen = value; draw(); },
    hold(ms, id = 'main') {
      const m = members.find((member) => member.id === id);
      if (!m) return;
      m.hold = ms / 1000;
      m.target = null;
      m.resting = 0.7;
      draw();
    },
    position() {
      return { count, members: Object.fromEntries(members.map(({ id, x, depth, facing }) => [id, { x, depth, facing }])) };
    },
    dispose() { cancelAnimationFrame(frame); resize.disconnect(); visibility.disconnect(); listeners.abort(); },
  };
}
