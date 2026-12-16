// Pointer capture makes the same food tray work with a finger, a pen or a mouse.
export function mountBuddyFeeding(scene, tray, { feed, holdRoom, invite }) {
  const listeners = new AbortController();
  const options = { signal: listeners.signal };
  let selected = null, pointer = null, ghost = null, target = null, dragged = false;

  function select(button) {
    selected = button;
    scene.classList.toggle('feedingReady', !!button);
    for (const tile of tray.querySelectorAll('[data-act="select-food"]')) {
      tile.setAttribute('aria-pressed', String(tile === button));
    }
    holdRoom(!!button);
    invite(!!button);
  }

  function hover(member) {
    target?.classList.remove('foodOver');
    target = member;
    target?.classList.add('foodOver');
  }

  function memberAt(event) {
    const member = document.elementFromPoint(event.clientX, event.clientY)?.closest('[data-room-member]');
    return scene.contains(member) ? member : null;
  }

  tray.addEventListener('pointerdown', (event) => {
    const button = event.target.closest('[data-act="select-food"]:enabled');
    if (!button || pointer || event.button !== 0 || !event.isPrimary) return;
    dragged = false;
    pointer = { id: event.pointerId, x: event.clientX, y: event.clientY, button };
    button.setPointerCapture(event.pointerId);
  }, options);

  tray.addEventListener('pointermove', (event) => {
    if (event.pointerId !== pointer?.id) return;
    if (!ghost && Math.hypot(event.clientX - pointer.x, event.clientY - pointer.y) >= 8) {
      dragged = true;
      select(pointer.button);
      ghost = pointer.button.querySelector('.ie').cloneNode(true);
      ghost.className = 'foodDragGhost';
      ghost.setAttribute('aria-hidden', 'true');
      document.body.append(ghost);
    }
    if (!ghost) return;
    ghost.style.transform = `translate(${event.clientX}px, ${event.clientY}px) translate(-50%, -68%)`;
    hover(memberAt(event));
  }, options);

  function finish(event, drop) {
    if (event.pointerId !== pointer?.id) return;
    const wasDragging = !!ghost;
    const member = wasDragging && drop ? memberAt(event) : null;
    const button = pointer.button;
    pointer = null;
    ghost?.remove();
    ghost = null;
    hover(null);
    if (!wasDragging) return;
    select(null);
    if (member) feed(button.dataset.id, member);
  }

  tray.addEventListener('pointerup', (event) => finish(event, true), options);
  tray.addEventListener('pointercancel', (event) => finish(event, false), options);
  tray.addEventListener('lostpointercapture', (event) => finish(event, false), options);
  document.addEventListener('keydown', (event) => { if (event.key === 'Escape' && selected) select(null); }, options);

  return {
    choose(button, clicks) {
      if (dragged && clicks) { dragged = false; return; }
      dragged = false;
      select(selected === button ? null : button);
    },
    giveTo(member) {
      if (!selected || !member) return false;
      const food = selected.dataset.id;
      select(null);
      feed(food, member);
      return true;
    },
    dispose() {
      listeners.abort();
      ghost?.remove();
      holdRoom(false);
    },
  };
}
