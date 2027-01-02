"""A wrong answer in practice gives another go on the same question, in every kind of question."""
import os, subprocess, sys, time
from playwright.sync_api import sync_playwright
URL = 'http://127.0.0.1:8153/?debug'
server = subprocess.Popen([sys.executable, '-m', 'http.server', '8153', '-d', os.path.join(os.path.dirname(__file__), '..')], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1)
shots = os.environ.get('SHOTS', '/tmp/hk-shots'); os.makedirs(shots, exist_ok=True)
fails = 0; errors = []; kinds = set()
def check(ok, msg):
    global fails
    if not ok: fails += 1; print('FAIL', msg)
def put(pg, right):
    q = pg.evaluate('window.__hk.q'); kind = q['kind']
    if kind == 'number':
        for ch in str(q['answer'] if right else q['answer'] + 7): pg.click(f'.key[data-k="{"−" if ch == "-" else ch}"]')
    elif kind == 'choice':
        good = next(c['id'] for c in q['choices'] if c['correct'])
        pg.click(f'.choice[data-id="{good}"]' if right else f'.choice[data-id]:not([disabled]):not([data-id="{good}"])')
    else:
        want = q['answer'].split(',')
        if kind == 'order':
            seq = want if right else want[::-1]
            for i in seq: pg.click(f'.arrange [data-item="{i}"]')
        else:
            bins = len(q['bins'])
            for i, b in enumerate(want): pg.click(f'.arrange [data-item="{i}"][data-bin="{b if right else (int(b) + 1) % bins}"]')
    pg.click('[data-act="check"]'); return kind
try:
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path=os.environ.get('CHROME_PATH', '/usr/bin/google-chrome'), args=['--no-sandbox'])
        pg = b.new_page(viewport={'width': 375, 'height': 667}); pg.on('pageerror', lambda e: errors.append(str(e)))
        for subject in ('maths', 'putonghua', 'science', 'english') * 3:
            pg.goto(URL + '#year/p3'); pg.click(f'.startCard[data-id="{subject}"]'); pg.wait_for_selector('.qcard')
            for _ in range(3):
                before = pg.evaluate('window.__hk.q.id')
                kind = put(pg, False); pg.wait_for_selector('.panel.hint'); pg.click('[data-act="retry"]')
                if kind != 'choice' or pg.locator('.choice[data-id]:not([disabled])').count() > 1:
                    put(pg, False); pg.wait_for_selector('.panel.hint')
                    check(pg.evaluate('window.__hk.q.id') == before, f'{kind} stays after two misses')
                    if kind not in kinds: pg.screenshot(path=f'{shots}/retry-{kind}-hint.png')
                    if kind in kinds: # second time round, ask for the answer
                        pg.click('[data-act="give-up"]'); pg.wait_for_selector('.panel.final'); pg.wait_for_timeout(3500)
                        check(pg.query_selector('.panel.final') is not None, 'the answer stays until Next')
                        pg.screenshot(path=f'{shots}/retry-{kind}-answer.png')
                        pg.click('[data-act="next-question"]'); pg.wait_for_selector('.quizContent[data-phase="answer"]'); continue
                    pg.click('[data-act="retry"]'); pg.screenshot(path=f'{shots}/retry-{kind}-again.png')
                kinds.add(kind)
                xp = pg.evaluate('window.__hk.state.xp'); put(pg, True); pg.wait_for_selector('.panel.ok')
                check(0 < pg.evaluate('window.__hk.state.xp') - xp <= 5, 'a later right answer earns a little')
                pg.wait_for_selector('.quizContent[data-phase="answer"], .result')
        check(len(kinds) >= 3, f'kinds seen {kinds}'); check(not errors, f'page errors {errors}')
        print(kinds); b.close()
finally: server.terminate()
print('FAILED' if fails else 'Retry checks passed'); sys.exit(1 if fails else 0)
