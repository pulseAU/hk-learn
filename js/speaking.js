// Speaking practice. The child listens, says it aloud, and can record and play back to compare.
// Nothing is scored, saved or sent anywhere: the recording stays in this page until it is left.

const SETS = [
  { id: 'k', zh: '幼稚園（跟着說）', en: 'Kindergarten (listen and repeat)', from: -2, to: 0, lines: ['你好！', '老師早上好。', '謝謝你。', '我喜歡蘋果。', '這是小狗。', '我今年五歲。', '請坐下。', '再見，明天見。'] },
  { id: 'p13', zh: '小一至小三', en: 'P1 to P3', from: 1, to: 3, lines: ['請問洗手間在哪裏？', '我每天坐公共汽車上學。', '放學以後，我先做功課。', '你叫甚麼名字？請回答。', '週末你喜歡做甚麼？請回答。', '情境：你忘了帶鉛筆，向同學借。', '情境：你在商店買一瓶水。', '情境：邀請同學一起去公園。'] },
  { id: 'p46', zh: '小四至小六', en: 'P4 to P6', from: 4, to: 6, lines: ['只要堅持練習，就一定會進步。', '我們應該珍惜每一滴水。', '請介紹一個你喜歡的地方，說兩個原因。', '你認為小學生應該用手機嗎？為甚麼？', '情境：向遊客介紹怎樣去天星碼頭。', '情境：同學比賽輸了，安慰他。', '情境：打電話給老師請病假。', '講述一件最近令你高興的事。'] },
];

export function createSpeaking(ctx) {
  const { label, esc } = ctx;
  let set = null, at = 0, recorder = null, clip = '', note = '';

  const forGrade = (g) => SETS.find((s) => g >= s.from && g <= s.to) || SETS[2];
  const drop = () => {
    if (recorder) { recorder.onstop = null; recorder.stream.getTracks().forEach((t) => t.stop()); recorder = null; }
    if (clip) URL.revokeObjectURL(clip);
    clip = '';
  };
  const onPage = () => location.hash === '#speak';

  function render() {
    set ||= forGrade(ctx.getState().profile.grade);
    const line = set.lines[at % set.lines.length];
    ctx.shell(`<section class="card"><h2>🎤 ${label('普通話口語練習', 'Putonghua speaking practice')}</h2>
      <p class="muted">${label('聽一聽，大聲說一次，再錄音自己聽。不評分，錄音不會上載或儲存。最好有大人陪同。', 'Listen, say it aloud, then record yourself and play it back. It isn’t scored, and recordings aren’t uploaded or saved. Best done with a grown-up.')}</p>
      <div class="paperButtons">${SETS.map((s) => `<button class="btn ${s === set ? 'primary' : 'soft'}" data-act="s-set" data-id="${s.id}">${label(s.zh, s.en)}</button>`).join('')}</div>
      <p class="speakLine" lang="zh-Hant">${esc(line)}</p>
      <div class="paperButtons">
        <button class="btn" data-act="s-hear">🔊 ${label('聽示範', 'Hear it')}</button>
        <button class="btn" data-act="s-record">${recorder ? `⏹️ ${label('停止', 'Stop')}` : `⏺️ ${label('錄音', 'Record')}`}</button>
        <button class="btn primary" data-act="s-next">${label('下一句', 'Next')}</button>
      </div>
      ${clip ? `<audio controls src="${clip}"></audio>` : ''}
      ${note ? `<p>${note}</p>` : ''}</section>`, 'speakPage', true);
  }

  async function record() {
    if (recorder) { recorder.stop(); return; }
    note = '';
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (!onPage()) return stream.getTracks().forEach((t) => t.stop());
      drop();
      const chunks = [];
      const rec = new MediaRecorder(stream);
      rec.ondataavailable = (e) => chunks.push(e.data);
      rec.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        recorder = null;
        clip = URL.createObjectURL(new Blob(chunks, { type: rec.mimeType }));
        if (onPage()) render();
      };
      rec.start();
      recorder = rec;
    } catch {
      note = label('未能使用咪高峰。仍可聽示範後大聲讀出。', 'The microphone isn’t available. You can still listen and say it aloud.');
    }
    render();
  }

  window.addEventListener('hashchange', () => { if (!onPage()) { drop(); set = null; at = 0; note = ''; } });

  return {
    render,
    homeCard: () => (ctx.getState().profile.grade <= 6
      ? `<section class="card"><h2>🎤 ${label('普通話口語', 'Speak Putonghua')}</h2><p class="muted">${label('跟着說和情境對話練習。', 'Listen, repeat and role-play.')}</p><a class="btn soft" href="#speak">${label('開始練習', 'Start')}</a></section>` : ''),
    click(act, id) {
      if (act === 's-record') return record();
      if (act === 's-hear') return ctx.say(set.lines[at % set.lines.length]);
      drop(); note = '';
      if (act === 's-set') { set = SETS.find((s) => s.id === id) || set; at = 0; }
      if (act === 's-next') at++;
      render();
    },
  };
}
