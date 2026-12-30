// The teacher's page: sign in, read a child's writing, mark mistakes and give suggestions.
const desk = document.getElementById('desk');
const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
let list = [];
let open = null;
let picked = '';

async function request(path, method = 'GET', body) {
  const r = await fetch(path, { method, credentials: 'same-origin', headers: body ? { 'Content-Type': 'application/json' } : {}, body: body && JSON.stringify(body) });
  if (!r.ok) throw Object.assign(new Error('failed'), { status: r.status });
  return r.json();
}

async function start() {
  try {
    const { googleClientId } = await request('api/config');
    const writing = await request('api/writing');
    if (!googleClientId || !writing.enabled) {
      desk.innerHTML = '<section class="card"><h1>Teacher desk</h1><p>Marking isn\'t switched on yet. The site owner needs to add your Google address to TEACHER_EMAILS.</p></section>';
      return;
    }
    const { parent } = await request('api/session');
    if (!parent) return signIn(googleClientId);
    list = (await request('api/writing?teacher=1')).list;
    draw();
  } catch (error) {
    desk.innerHTML = error.status === 403
      ? '<section class="card"><h1>Teacher desk</h1><p>This Google account isn\'t listed as a teacher.</p><button class="btn soft" data-do="out">Sign out</button></section>'
      : '<section class="card"><p>Couldn\'t load. Please refresh the page.</p></section>';
  }
}

function signIn(clientId) {
  desk.innerHTML = '<section class="card"><h1>Teacher desk</h1><p>Sign in with your teacher Google account.</p><div id="g"></div></section>';
  const script = document.createElement('script');
  script.src = 'https://accounts.google.com/gsi/client';
  script.onload = () => {
    window.google.accounts.id.initialize({ client_id: clientId, callback: ({ credential }) => request('api/session', 'POST', { credential }).then(start) });
    window.google.accounts.id.renderButton(document.getElementById('g'), { theme: 'outline', size: 'large' });
  };
  document.head.appendChild(script);
}

const cls = (g) => (g <= 6 ? `P${g}` : `S${g - 6}`);
const markRow = (m = {}) => `<div class="mark"><input type="text" data-f="quote" placeholder="Words from the writing" value="${esc(m.quote)}">
  <input type="text" data-f="fix" placeholder="Correction" value="${esc(m.fix)}">
  <input type="text" data-f="note" placeholder="Why, or a suggestion" value="${esc(m.note)}">
  <button class="linkbtn danger" data-do="drop">Remove</button></div>`;

function draw() {
  if (!open) {
    desk.innerHTML = `<h1>Teacher desk</h1>${list.length ? list.map((x) => `<section class="card">
      <h2>${esc(x.taskTitle)}</h2><p class="muted">${esc(x.childName || 'No name')} · ${cls(x.grade)} · ${new Date(x.createdAt).toLocaleDateString('en-HK')} · ${x.reviewedAt ? 'Marked' : '<b>To mark</b>'}</p>
      <button class="btn soft" data-do="open" data-id="${esc(x.id)}">${x.reviewedAt ? 'View or edit' : 'Mark'}</button></section>`).join('') : '<p>Nothing to mark yet.</p>'}
      <button class="linkbtn" data-do="out">Sign out</button>`;
    return;
  }
  const f = open.feedback || { good: '', improve: '', next: '', marks: [] };
  desk.innerHTML = `<button class="linkbtn" data-do="back">← All work</button>
    <section class="card"><h1>${esc(open.taskTitle)}</h1><p class="muted">${esc(open.childName || 'No name')} · ${cls(open.grade)}</p>
      <details><summary>Plan</summary><p style="white-space:pre-wrap">${esc(open.plan)}</p></details>
      ${open.body ? `<div class="writingText" id="work">${esc(open.body)}</div>` : ''}
      ${open.photo ? `<img class="writingPhoto" src="${esc(open.photo)}" alt="Handwritten work">` : ''}</section>
    <section class="card"><h2>Mistakes</h2><p class="muted">Highlight words in the writing, then press Add mark.</p>
      <button class="btn soft" data-do="add">Add mark</button><div id="marks">${f.marks.map(markRow).join('')}</div></section>
    <section class="card"><h2>Feedback</h2>
      <label>What was done well<textarea id="good" rows="3">${esc(f.good)}</textarea></label>
      <label>What to work on<textarea id="improve" rows="3">${esc(f.improve)}</textarea></label>
      <label>Next step<input type="text" id="next" value="${esc(f.next)}"></label>
      <p id="status" role="alert"></p><button class="btn primary" data-do="save">Send feedback</button></section>`;
}

document.addEventListener('selectionchange', () => {
  const s = window.getSelection();
  const work = document.getElementById('work');
  if (work && s.rangeCount && !s.isCollapsed && work.contains(s.anchorNode) && work.contains(s.focusNode)) picked = s.toString().trim();
});

desk.addEventListener('click', async (ev) => {
  const el = ev.target.closest('[data-do]');
  if (!el) return;
  const what = el.dataset.do;
  if (what === 'open') { open = list.find((x) => x.id === el.dataset.id); picked = ''; draw(); }
  if (what === 'back') { open = null; draw(); }
  if (what === 'add') { document.getElementById('marks').insertAdjacentHTML('beforeend', markRow({ quote: picked })); picked = ''; }
  if (what === 'drop') el.closest('.mark').remove();
  if (what === 'out') { await request('api/session', 'DELETE'); location.reload(); }
  if (what === 'save') {
    const value = (id) => document.getElementById(id).value;
    const feedback = {
      good: value('good'), improve: value('improve'), next: value('next'),
      marks: [...document.querySelectorAll('#marks .mark')].map((row) => Object.fromEntries([...row.querySelectorAll('[data-f]')].map((i) => [i.dataset.f, i.value]))),
    };
    el.disabled = true;
    try {
      await request('api/writing', 'PUT', { id: open.id, feedback });
      open = null;
      await start();
    } catch (error) {
      el.disabled = false;
      document.getElementById('status').textContent = error.status === 400 ? 'Add some feedback first.' : "That didn't send. Please try again.";
    }
  }
});

start();
