// Writing check: plan, write, check, send to the teacher, then read her marks and suggestions.
import { HEAD_TEACHER } from './teacher.js';
import { CHECKLIST, LANG_NAME, taskById, tasksFor } from './writing-tasks.js';
import { L } from './i18n.js';

export const SENT_POINTS = 30;
export const READ_POINTS = 50;

// ctx: getState, persist, account, childId, shell, esc, label, go, toast, award
export function createWriting(ctx) {
  const { esc, label } = ctx;
  let server = null; // { enabled, list }
  let owner = null;
  let loading = false;
  let photo = null;
  let photoFor = '';
  let message = '';
  let busy = false;

  const store = () => {
    const S = ctx.getState();
    return S.writing || (S.writing = { drafts: {}, sent: [], read: [] });
  };
  const draft = (id) => store().drafts[id] || { plan: [], text: '' };
  const onPage = () => location.hash.startsWith('#writing');
  const mine = () => (server?.list || []).filter((x) => x.childId === ctx.childId());

  async function load() {
    const who = ctx.account.parent?.id || '';
    if (loading || (server && owner === who)) return;
    loading = true;
    try {
      const r = await fetch('api/writing', { credentials: 'same-origin' });
      if (!r.ok) throw new Error('unavailable');
      server = await r.json();
    } catch {
      server = { enabled: false, list: [] };
    }
    owner = who;
    loading = false;
    if (onPage()) render(true);
  }

  async function call(method, body) {
    const r = await fetch('api/writing', { method, credentials: 'same-origin', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    if (!r.ok) throw Object.assign(new Error('failed'), { status: r.status });
    server = null;
    return r.json();
  }

  function teacherCard() {
    const h = HEAD_TEACHER;
    const name = L({ zh: h.nameZh || h.nameEn, en: h.nameEn || h.nameZh });
    const bio = L({ zh: h.bioZh, en: h.bioEn });
    return `<section class="card teacherCard">
      ${h.photo ? `<img src="${esc(h.photo)}" alt="${esc(name)}" width="88" height="88">` : '<span class="teacherBlank" aria-hidden="true">👩‍🏫</span>'}
      <div><p class="tiny muted">${label('總教師', 'Head Teacher')}</p>
      <h2>${name ? esc(name) : label('簡介即將公布', 'Profile coming soon')}</h2>
      ${bio ? `<p>${esc(bio)}</p>` : ''}
      ${h.email ? `<p><a href="mailto:${esc(h.email)}">${esc(h.email)}</a></p>` : ''}</div></section>`;
  }

  const homeCard = () => (ctx.getState().profile.grade < 1 ? '' : `<section class="card progressLink">
    <div><h2>✍️ ${label('寫作批改', 'Writing check')}</h2><p class="muted">${label('先計劃,再寫作,然後看老師的批改和建議。', 'Plan, write, then get corrections and suggestions from a teacher.')}</p></div>
    <div class="row"><button class="btn soft" data-act="w-open">${label('開始寫作', 'Start writing')}</button></div></section>`);

  function marked(text, marks) {
    // Put a number after the first place each marked phrase appears.
    const spots = [];
    marks.forEach((m, i) => {
      const at = m.quote ? text.indexOf(m.quote) : -1;
      if (at >= 0 && !spots.some((s) => at < s.end && at + m.quote.length > s.at)) spots.push({ at, end: at + m.quote.length, n: i + 1 });
    });
    spots.sort((a, b) => a.at - b.at);
    let out = '', last = 0;
    for (const s of spots) {
      out += `${esc(text.slice(last, s.at))}<mark>${esc(text.slice(s.at, s.end))}</mark><sup>${s.n}</sup>`;
      last = s.end;
    }
    return out + esc(text.slice(last));
  }

  function sentItem(x) {
    const f = x.feedback;
    const read = store().read.includes(x.id);
    return `<article class="card sentItem">
      <h3>${esc(x.taskTitle)}</h3>
      <p class="tiny muted">${new Date(x.createdAt).toLocaleDateString('en-HK')} · ${f ? label('老師已批改', 'Marked') : label('等待批改', 'Waiting for the teacher')}</p>
      ${x.body ? `<div class="writingText">${marked(x.body, f?.marks || [])}</div>` : ''}
      ${x.photo ? `<img class="writingPhoto" src="${esc(x.photo)}" alt="${label('手寫作品', 'Handwritten work')}">` : ''}
      ${f ? `
        ${f.marks.length ? `<ol class="marks">${f.marks.map((m) => `<li>${m.quote ? `<s>${esc(m.quote)}</s> ` : ''}${m.fix ? `<b>${esc(m.fix)}</b> ` : ''}<span>${esc(m.note)}</span></li>`).join('')}</ol>` : ''}
        ${f.good ? `<p><b>${label('做得好', 'What you did well')}</b><br>${esc(f.good)}</p>` : ''}
        ${f.improve ? `<p><b>${label('可以改進', 'What to work on')}</b><br>${esc(f.improve)}</p>` : ''}
        ${f.next ? `<p><b>${label('下一步', 'Next step')}</b><br>${esc(f.next)}</p>` : ''}
        ${read ? '' : `<button class="btn primary" data-act="w-read" data-id="${esc(x.id)}">${label(`我看完了 +${READ_POINTS} 分`, `I've read this +${READ_POINTS} points`)}</button>`}` : ''}
      <button class="linkbtn danger" data-act="w-delete" data-id="${esc(x.id)}">${label('刪除', 'Delete')}</button>
    </article>`;
  }

  function list() {
    const grade = ctx.getState().profile.grade;
    const tasks = tasksFor(grade);
    const sent = mine();
    return `
      <section class="card"><h1>✍️ ${label('寫作批改', 'Writing check')}</h1>
        <p class="muted">${label('第一步計劃,第二步寫作,第三步看批改。', 'Step one, plan. Step two, write. Step three, read the marking.')}</p>
        ${server && !server.enabled ? `<p class="notice">${label('老師批改服務尚未開放。現在可以先練習,並自行檢查或列印。', "Teacher marking isn't open yet. You can still practise, check your work and print it.")}</p>` : ''}
      </section>
      ${tasks.length ? `<div class="taskGrid">${tasks.map((t) => `<button class="card taskCard" data-act="w-task" data-id="${t.id}">
        <span class="tiny muted">${L(LANG_NAME[t.lang])}${store().sent.includes(t.id) ? ' · ✅' : draft(t.id).text ? ` · ${label('草稿', 'Draft')}` : ''}</span>
        <b lang="${t.lang === 'zh' ? 'zh-Hant-HK' : 'en'}">${esc(t.title)}</b></button>`).join('')}</div>`
      : `<section class="card"><p>${label('寫作批改由小一開始。', 'The writing check starts from Primary 1.')}</p></section>`}
      ${sent.length ? `<h2>${label('已提交的作品', 'Sent work')}</h2>${sent.map(sentItem).join('')}` : ''}
      ${teacherCard()}`;
  }

  function sendBox() {
    if (!server) return `<p class="muted">${label('載入中……', 'Loading…')}</p>`;
    if (!server.enabled) return `<p class="notice">${label('老師批改服務尚未開放。', "Teacher marking isn't open yet.")}</p>`;
    if (!ctx.account.parent) return `<p>${label('請家長登入後提交給老師。', 'A parent needs to sign in to send this to the teacher.')}</p><button class="btn soft" data-act="account">${label('家長登入', 'Parent sign in')}</button>`;
    return `<label class="consent"><input type="checkbox" id="wConsent"> <span>${label('我是家長,同意把這份作品和小朋友的暱稱傳給老師批改。', "I'm the parent and agree to send this work and my child's nickname to the teacher.")} <a href="privacy.html" target="_blank" rel="noopener">${label('私隱說明', 'Privacy notice')}</a></span></label>
      <button class="btn primary" data-act="w-send" ${busy ? 'disabled' : ''}>${label('提交給老師', 'Send to the teacher')}</button>`;
  }

  function page(t) {
    const d = draft(t.id);
    const lang = t.lang === 'zh' ? 'zh-Hant-HK' : 'en';
    return `
      <section class="card writeCard">
        <button class="linkbtn noprint" data-act="w-open">${label('← 返回', '← Back')}</button>
        <h1 lang="${lang}">${esc(t.title)}</h1><p lang="${lang}">${esc(t.prompt)}</p>
        <h2>${label('第一步:計劃', 'Step 1: Plan')}</h2>
        ${t.plan.map((q, i) => `<label class="planRow"><span lang="${lang}">${esc(q)}</span><input type="text" maxlength="200" data-plan="${i}" data-task="${t.id}" lang="${lang}" value="${esc(d.plan[i] || '')}"></label>`).join('')}
        <h2>${label('第二步:寫作', 'Step 2: Write')}</h2>
        <textarea id="wText" rows="10" maxlength="6000" data-task="${t.id}" lang="${lang}" spellcheck="false">${esc(d.text)}</textarea>
        <label class="photoRow noprint">📷 ${label('或上載手寫作品的照片', 'Or add a photo of handwriting')}<input type="file" id="wPhoto" accept="image/*"></label>
        ${photo && photoFor === t.id ? `<img class="writingPhoto" src="${photo}" alt="">` : ''}
        <h2>${label('提交前檢查', 'Check before sending')}</h2>
        <ul class="checks">${CHECKLIST[t.lang].map((c) => `<li><label><input type="checkbox"> <span lang="${lang}">${esc(c)}</span></label></li>`).join('')}</ul>
        <div class="noprint">${sendBox()}
          <p role="alert" class="notice" ${message ? '' : 'hidden'}>${esc(message)}</p>
          <button class="linkbtn" data-act="w-print">${label('列印', 'Print')}</button></div>
      </section>`;
  }

  function render(keepScroll = false) {
    const t = taskById(location.hash.split('/')[1]);
    ctx.shell(t ? page(t) : list(), 'writingPage', keepScroll);
    load();
  }

  function shrink(file) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      const url = URL.createObjectURL(file);
      img.onload = () => {
        const k = Math.min(1, 1400 / Math.max(img.width, img.height));
        const c = document.createElement('canvas');
        c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        URL.revokeObjectURL(url);
        let q = 0.75, out = c.toDataURL('image/jpeg', q);
        while (out.length > 880000 && q > 0.35) { q -= 0.1; out = c.toDataURL('image/jpeg', q); }
        if (out.length > 880000) reject(new Error('large')); else resolve(out);
      };
      img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('unreadable')); };
      img.src = url;
    });
  }

  function input(el) {
    const id = el.dataset.task;
    if (!id) return;
    const d = { plan: [...draft(id).plan], text: draft(id).text };
    if (el.id === 'wText') d.text = el.value; else d.plan[Number(el.dataset.plan)] = el.value;
    store().drafts[id] = d;
    ctx.persist();
  }

  async function change(el) {
    if (el.id !== 'wPhoto' || !el.files?.[0]) return;
    const id = location.hash.split('/')[1];
    message = '';
    try { photo = await shrink(el.files[0]); photoFor = id; }
    catch { photo = null; message = L({ zh: '未能讀取這張照片,請再拍一次。', en: "That photo couldn't be read. Try taking it again." }); }
    if (onPage()) render(true);
  }

  async function send() {
    const t = taskById(location.hash.split('/')[1]);
    if (!t || busy) return;
    const d = draft(t.id);
    const picture = photoFor === t.id ? photo : null;
    const S = ctx.getState();
    if (!d.text.trim() && !picture) message = L({ zh: '請先寫作或加上照片。', en: 'Write something or add a photo first.' });
    else if (!document.getElementById('wConsent')?.checked) message = L({ zh: '請家長先勾選同意。', en: 'A parent needs to tick the box first.' });
    else message = '';
    if (message) return render(true);
    busy = true;
    try {
      await call('POST', { childId: ctx.childId(), childName: S.profile.name || '', grade: S.profile.grade, taskId: t.id, taskTitle: t.title,
        plan: t.plan.map((q, i) => `${q} ${d.plan[i] || ''}`).join('\n'), text: d.text, photo: picture, consent: true });
      const first = !store().sent.includes(t.id);
      if (first) store().sent.push(t.id);
      delete store().drafts[t.id];
      photo = null;
      if (first) ctx.award(SENT_POINTS);
      ctx.persist();
      ctx.toast(L({ zh: '已提交給老師。', en: 'Sent to the teacher.' }));
      busy = false;
      return ctx.go('#writing');
    } catch (error) {
      message = error.status === 429 ? L({ zh: '這星期提交次數已滿,下星期再來。', en: "You've reached this week's limit. Try again next week." })
        : L({ zh: '提交失敗,草稿仍然保留。', en: "That didn't send. Your draft is still here." });
    }
    busy = false;
    render(true);
  }

  async function click(act, id) {
    if (act === 'w-open') return ctx.go('#writing');
    if (act === 'w-task') { message = ''; return ctx.go(`#writing/${id}`); }
    if (act === 'w-print') return window.print();
    if (act === 'w-send') return send();
    if (act === 'w-read') {
      if (!store().read.includes(id)) { store().read.push(id); ctx.award(READ_POINTS); ctx.persist(); }
      return render(true);
    }
    if (act === 'w-delete') {
      if (!window.confirm(L({ zh: '刪除這份作品和批改?', en: 'Delete this work and its marking?' }))) return null;
      try { await call('DELETE', { id }); } catch { ctx.toast(L({ zh: '未能刪除,請再試。', en: "Couldn't delete it. Try again." })); }
      return render(true);
    }
    return null;
  }

  return { render, homeCard, click, input, change, refresh: () => { server = null; } };
}
