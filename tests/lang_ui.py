"""Checks the three language settings: voices, questions that stay in Chinese, and Simplified Chinese on every page."""
import os, re, subprocess, sys, time
from playwright.sync_api import sync_playwright
URL = 'http://127.0.0.1:8151/?debug'
server = subprocess.Popen([sys.executable, '-m', 'http.server', '8151', '-d', os.path.join(os.path.dirname(__file__), '..')], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
time.sleep(1)
shots = os.environ.get('SHOTS', '/tmp/hk-shots'); os.makedirs(shots, exist_ok=True)
fails = 0; errors = []
def check(ok, msg):
    global fails
    if not ok: fails += 1; print('FAIL', msg)
SPEECH = """window.spoken = [];
  Object.defineProperty(window, 'speechSynthesis', { value: { getVoices: () => [{lang:'zh-HK'},{lang:'zh-CN'},{lang:'en-GB'}], speak: (u) => window.spoken.push({text:u.text, lang:u.lang}), cancel() {}, addEventListener() {} } });
  window.SpeechSynthesisUtterance = function (t) { this.text = t; };"""
TRAD = re.compile('[學習級語題練評獎勵選個開試數範圍讀聽說請這為會時間來對錯點關於]')
def child(pg, grade, lang):
    pg.goto(URL + '#welcome'); pg.evaluate("localStorage.clear()"); pg.reload(); pg.wait_for_selector('.quickStart')
    pg.evaluate("""async ([grade, lang]) => { const st = await import('/js/store.js'); const s = st.load(); s.profile = { name: '陳樂學', grade, avatar: '🌱' }; s.lang = lang; st.save(s); }""", [grade, lang])
    pg.reload(); pg.goto(URL + '#home'); pg.wait_for_selector('.startGrid')
def first(pg, subject):
    pg.goto(URL + '#home'); pg.wait_for_selector('.startGrid'); pg.click(f'.startCard[data-id="{subject}"]'); pg.wait_for_selector('.qcard')
    pg.click('[data-act="read-question"]'); return pg.evaluate('spoken.at(-1)')
try:
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path=os.environ.get('CHROME_PATH', '/usr/bin/google-chrome'), args=['--no-sandbox'])
        pg = b.new_page(viewport={'width': 360, 'height': 780}); pg.add_init_script(SPEECH)
        pg.on('pageerror', lambda e: errors.append(str(e)))
        for lang in ('zh', 'cn', 'en'):
            child(pg, 3, lang)
            check(pg.input_value('#langPick') == lang, f'{lang} is selected')
            for subject, want in (('putonghua', 'zh-CN'), ('chinese', 'zh-HK'), ('english', 'en-GB'), ('maths', {'zh': 'zh-HK', 'cn': 'zh-CN', 'en': 'en-GB'}[lang])):
                for _ in range(4):
                    got = first(pg, subject)
                    if subject == 'english' and re.search('[\u4e00-\u9fff]', got['text']): continue  # the instruction itself is in the menu language
                    check(got['lang'] == want, f'{lang} {subject} read in {got["lang"]}, wanted {want}: {got["text"]}')
                    if subject in ('chinese', 'putonghua'):
                        text = pg.inner_text('.qcard .qtext')
                        check(not re.search('[a-zA-Z]{4,}', text) and re.search('[\u4e00-\u9fff]', text), f'{lang} {subject} question stays Chinese: {text}')
            pg.screenshot(path=f'{shots}/lang-{lang}-quiz.png')
        child(pg, 3, 'cn')
        check('陳樂學' in pg.inner_text('.hero h1'), 'the name stays as typed')
        for page in ('home', 'year/p3', 'progress', 'assessments', 'assessments/papers', 'play', 'play/shop', 'writing', 'speak', 'me', 'report', 'zone/p3'):
            pg.evaluate('h => { location.hash = h; }', '#' + page); pg.wait_for_timeout(600)
            left = pg.evaluate("""() => { const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); const out = []; while (w.nextNode()) { const n = w.currentNode; if (!n.parentElement.closest('[data-keep],script,style,textarea')) out.push(n.data.replaceAll('陳樂學', '')); } return out.join('|'); }""")
            hit = TRAD.search(left)
            check(not hit, f'{page} still shows Traditional near {left[max(0, hit.start() - 10):hit.end() + 10] if hit else ""}')
            over = pg.evaluate('document.documentElement.scrollWidth - innerWidth'); check(over <= 0, f'{page} overflows by {over}')
            if page == 'home': pg.screenshot(path=f'{shots}/lang-cn-home.png')
        pg.select_option('#langPick', 'zh'); pg.wait_for_timeout(300)
        check('練習' in pg.inner_text('.topNav'), 'back to Traditional')
        pg.select_option('#langPick', 'en'); pg.wait_for_timeout(300)
        check('Learn' in pg.inner_text('.topNav'), 'then English')
        check(not errors, f'page errors {errors}')
        b.close()
finally:
    server.terminate()
print('FAILED' if fails else 'Language UI checks passed')
sys.exit(1 if fails else 0)
