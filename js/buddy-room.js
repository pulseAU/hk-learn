// Move the existing Buddy portraits across the room floor.
const GAIT = {
  panda: { speed: 37, stride: 24, rise: 3 },
  fox: { speed: 53, stride: 25, rise: 3 },
  tiger: { speed: 46, stride: 27, rise: 3 },
  rabbit: { speed: 43, stride: 25, rise: 10 },
  octopus: { speed: 30, stride: 24, rise: 2 },
  unicorn: { speed: 50, stride: 29, rise: 4 },
};

const clamp = (x, min, max) => Math.min(max, Math.max(min, x));
const mix = (a, b, t) => a + (b - a) * t;

export function mountBuddyRoom(scene, previous) {
  const actor = scene.querySelector('.roomActor');
  const pet = actor.querySelector('.bud');
  const shadow = scene.querySelector('.roomShadow');
  const toggle = scene.querySelector('.roomPause');
  const gait = GAIT[scene.dataset.roomAnimal];
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const sleepy = scene.classList.contains('mood-sleepy');
  let { x, depth, facing, paused } = previous || { x: 0.53, depth: 0.60, facing: 1, paused: false };
  let target = null, resting = sleepy ? 1.4 : 0.65, stride = 0;
  let hold = 0, last = 0, frame = 0, width = 0, height = 0;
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
    const perspective = mix(1.02, 0.86, depth);
    actor.style.left = `${x * 100}%`;
    actor.style.bottom = `${floor}px`;
    actor.style.setProperty('--room-depth', perspective);
    shadow.style.left = actor.style.left;
    shadow.style.bottom = actor.style.bottom;
    shadow.style.setProperty('--room-depth', perspective);
    const cycle = stride / gait.stride * Math.PI * 2;
    const walking = !!target && !actor.querySelector(':focus-visible');
    const rise = walking ? Math.max(0, Math.sin(cycle)) * gait.rise : 0;
    pet.classList.toggle('roomWalking', walking);
    actor.style.setProperty('--room-step', `${-rise}px`);
    actor.style.setProperty('--room-lean', `${walking ? facing * (1.6 + Math.sin(cycle) * 0.8) : 0}deg`);
  }

  function tick(now) {
    frame = 0;
    const dt = last ? Math.min((now - last) / 1000, 0.05) : 0;
    last = now;
    if (hold) hold = Math.max(0, hold - dt);
    if (!actor.querySelector(':focus-visible') && !hold && width) {
      if (!target && (resting -= dt) <= 0) {
        const direction = x < 0.35 ? 1 : x > 0.65 ? -1 : Math.random() < 0.5 ? -1 : 1;
        target = { x: clamp(x + direction * random(0.21, 0.47), 0.22, 0.78), depth: random(0.12, 0.91) };
        facing = direction;
      }
      if (target) {
        const delta = target.x - x;
        const remaining = Math.abs(delta) * width;
        const speed = gait.speed * (sleepy ? 0.66 : 1);
        const distance = Math.min(remaining, Math.min(speed, 20 + remaining * 2) * dt);
        const fraction = remaining > 0.01 ? distance / remaining : 1;
        x = mix(x, target.x, fraction);
        depth = mix(depth, target.depth, fraction);
        stride += distance;
        if (fraction >= 1) { target = null; resting = sleepy ? random(2.4, 4.0) : random(0.7, 2.0); }
      }
    }
    draw();
    frame = requestAnimationFrame(tick);
  }

  function sync() {
    toggle.hidden = motion.matches;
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
    toggle.setAttribute('aria-pressed', String(paused));
    if (paused) { target = null; draw(); }
    sync();
  }, { signal: listeners.signal });
  motion.addEventListener('change', () => {
    if (motion.matches) { target = null; draw(); }
    sync();
  }, { signal: listeners.signal });
  document.addEventListener('visibilitychange', sync, { signal: listeners.signal });
  toggle.setAttribute('aria-pressed', String(paused));
  resize.observe(scene);
  visibility.observe(scene);
  sync();

  return {
    hold(ms) { hold = ms / 1000; target = null; resting = 0.7; draw(); },
    position() { return { x, depth, facing, paused }; },
    dispose() { cancelAnimationFrame(frame); resize.disconnect(); visibility.disconnect(); listeners.abort(); },
  };
}
