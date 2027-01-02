"""Checks streak milestones and freezes.

Usage  python3 tests/streak_ui.py [shots_dir]
"""
import os, sys, subprocess, time
from playwright.sync_api import sync_playwright

shots = sys.argv[1] if len(sys.argv) > 1 else '/tmp/hk-streak'
os.makedirs(shots, exist_ok=True)
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
server = subprocess.Popen([sys.executable, '-m', 'http.server', '8142', '--directory', root], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
time.sleep(1)
fails, errors = [], []
def check(c, m):
    if not c: fails.append(m); print('FAIL', m)

def answer(page, right=True):
    q = page.evaluate('window.__hk.q')
    if q['kind'] == 'number':
        val = str(q['answer']) if right else str(q['answer'] + 7)
        for ch in val:
            page.click(f'.key[data-k="{"−" if ch == "-" else ch}"]')
    else:
        want = [c for c in q['choices'] if c['correct'] == right]
        page.click(f'.choice[data-id="{want[0]["id"]}"]')
    page.click('[data-act="check"]')

def run_round(page):
    n = 0
    while page.evaluate('window.__hk.q'):
        answer(page); n += 1
        page.wait_for_timeout(60)
        if n > 40: break
        # the quiz moves on by itself after a right answer, wait for the next question or the result
        page.wait_for_selector('.quizContent[data-phase="answer"], .result', timeout=15000)
    page.wait_for_selector('.result', timeout=15000)

URL = 'http://127.0.0.1:8142/?debug'
KEYS = """(n) => { const d = new Date(); d.setDate(d.getDate() - n); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }"""

def one_round(page):
    if not page.query_selector('[data-act="start-practice"]'): page.evaluate("location.hash = '#progress'")
    page.click('[data-act="start-practice"]')
    page.wait_for_selector('.qcard')
    run_round(page)

def fresh_child(pg, name):
    pg.goto(URL + '#welcome'); pg.evaluate('localStorage.clear()')
    pg.goto(URL + '#welcome'); pg.reload(); pg.click('[data-act="set-up"]'); pg.wait_for_selector('[data-act="grade"]')
    pg.fill('#name', name); pg.click('[data-act="grade"][data-v="3"]'); pg.click('[data-act="welcome-go"]')
    pg.wait_for_selector('[data-claw="insert"]', timeout=20000); pg.click('[data-claw="skip"]')
    pg.goto(URL + '#home'); pg.wait_for_selector('.startGrid')
    pg.wait_for_selector('.startGrid')

try:
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path=os.environ.get('CHROME_PATH', '/usr/bin/google-chrome'), args=['--no-sandbox'])
        pg = b.new_page(viewport={'width': 390, 'height': 844})
        pg.on('pageerror', lambda e: errors.append(str(e)))

        # Day one, no milestone yet.
        fresh_child(pg, 'Mia')
        st = pg.evaluate('window.__hk.state')
        check(st['streakBank']['freezes'] == 1 and st['streakBank']['claimed'] == [], 'a new child has one freeze and no milestones')
        one_round(pg)
        check(pg.query_selector('.streakLine') is not None and pg.query_selector('.streakWin') is None, 'day one shows the streak and no milestone')

        # Two days in a row, then today makes three.
        fresh_child(pg, 'Ken')
        pg.evaluate("(f) => { const s = window.__hk.state; const y = eval(f)(1); s.days = { count: 2, last: y }; }", KEYS)
        c0 = pg.evaluate('window.__hk.state.buddy.coins')
        one_round(pg)
        check(pg.query_selector('.streakWin') is not None, 'the third day shows a milestone')
        st = pg.evaluate('window.__hk.state')
        check(st['days']['count'] == 3 and 3 in st['streakBank']['claimed'], 'three days is claimed')
        check(st['buddy']['coins'] >= c0 + 15, f'the milestone pays 10 plus the daily 5, coins {c0} -> {st["buddy"]["coins"]}')
        pg.screenshot(path=f'{shots}/result.png', full_page=True)
        one_round(pg)
        check(pg.query_selector('.streakLine') is None, 'a second round the same day does not repeat the streak')

        # A missed day with a freeze waiting keeps a 6 day streak, and day seven pays.
        fresh_child(pg, 'Jo')
        pg.evaluate("(f) => { const s = window.__hk.state; const d = eval(f)(2); s.days = { count: 6, last: d }; s.streakBank = { freezes: 1, claimed: [3] }; }", KEYS)
        pg.evaluate("location.hash = '#progress'"); pg.wait_for_selector('.streakCard'); pg.evaluate("location.hash = '#home'"); pg.wait_for_selector('.startGrid')
        check('6' in pg.inner_text('.statusBar .sbChip'), 'the bar still shows the streak while a freeze can save it')
        one_round(pg)
        check(pg.query_selector('.streakFroze') is not None, 'the result says a freeze was used')
        st = pg.evaluate('window.__hk.state')
        check(st['days']['count'] == 7 and 7 in st['streakBank']['claimed'], 'day seven is reached and claimed')
        check(st['streakBank']['freezes'] == 1, f'one used and one earned, got {st["streakBank"]["freezes"]}')

        # Without a freeze the streak restarts.
        fresh_child(pg, 'Li')
        pg.evaluate("(f) => { const s = window.__hk.state; const d = eval(f)(2); s.days = { count: 6, last: d }; s.streakBank = { freezes: 0, claimed: [3] }; }", KEYS)
        pg.evaluate("location.hash = '#progress'"); pg.wait_for_selector('.streakCard'); pg.evaluate("location.hash = '#home'"); pg.wait_for_selector('.startGrid')
        check(pg.inner_text('.statusBar .sbChip').strip().startswith('🔥') and '6' not in pg.inner_text('.statusBar .sbChip'), 'the bar shows no streak once it is gone')
        one_round(pg)
        st = pg.evaluate('window.__hk.state')
        check(st['days']['count'] == 1 and st['streakBank']['claimed'] == [], 'a broken streak starts again and can earn milestones again')

        # The Progress page.
        pg.goto(URL + '#progress'); pg.wait_for_selector('.streakCard')
        check(len(pg.query_selector_all('.streakCard .miles li')) == 4, 'four milestones are listed')
        pg.screenshot(path=f'{shots}/progress.png', full_page=True)
        b.close()
finally:
    server.terminate()
check(not errors, f'no page errors, got {errors[:3]}')
print('Streak UI checks passed' if not fails else f'{len(fails)} failed')
sys.exit(1 if fails else 0)
