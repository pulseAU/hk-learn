"""Drives the real UI in headless Chrome on a phone sized screen.

Usage  python3 tests/ui_smoke.py [shots_dir]
Needs  playwright for Python and a Chrome binary (CHROME_PATH, default /usr/bin/google-chrome).
"""
import os, sys, subprocess, time, json
from playwright.sync_api import sync_playwright

shots = sys.argv[1] if len(sys.argv) > 1 else '/tmp/hk-shots'
os.makedirs(shots, exist_ok=True)
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
server = subprocess.Popen([sys.executable, '-m', 'http.server', '8123', '--directory', root], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
time.sleep(1)
errors, fails = [], []

def check(cond, msg):
    if not cond:
        fails.append(msg); print('FAIL', msg)

def answer(page, right):
    """Answer the current question right or wrong, as a child would, with the keypad or a tap."""
    q = page.evaluate('window.__hk.q')
    if q['kind'] == 'number':
        val = str(q['answer']) if right else str(q['answer'] + 7)
        for ch in val:
            page.click(f'.key[data-k="{ch}"]')
    else:
        want = [c for c in q['choices'] if c['correct'] == right]
        page.click(f'.choice[data-id="{want[0]["id"]}"]')
    page.click('[data-act="check"]')

try:
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path=os.environ.get('CHROME_PATH', '/usr/bin/google-chrome'), headless=True, args=['--no-sandbox'])
        ctx = b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, is_mobile=True, has_touch=True)
        page = ctx.new_page()
        page.on('console', lambda m: errors.append(m.text) if m.type == 'error' else None)
        page.on('pageerror', lambda e: errors.append(str(e)))
        page.goto('http://localhost:8123/index.html?debug')
        page.wait_for_selector('.welcome')
        page.screenshot(path=f'{shots}/01-welcome.png')

        page.fill('#name', 'Ming')
        page.click('[data-act="grade"][data-v="4"]')
        page.click('[data-act="welcome-go"]')
        page.wait_for_selector('.hero')
        page.screenshot(path=f'{shots}/02-home.png', full_page=True)

        # Placement. Answer right for grade 4 and below, wrong above, to exercise probing.
        page.click('[data-act="start-placement"]')
        page.wait_for_selector('.qcard')
        n = 0
        while True:
            q = page.evaluate('window.__hk.q')
            if not q: break
            if n == 0: page.screenshot(path=f'{shots}/03-placement-q1.png')
            answer(page, right=(q['grade'] <= 4))
            n += 1
            check(n < 25, 'placement ran too long')
            if n >= 25: break
        page.wait_for_selector('.result')
        check(8 <= n <= 16, f'placement asked {n} questions')
        page.wait_for_timeout(1500)
        page.screenshot(path=f'{shots}/04-placement-result.png')
        st = page.evaluate('window.__hk.state')
        check(st['placement']['level'] == 4, f"placement level {st['placement']['level']}, expected 4")

        # Practice. Miss the first question to see the hint, then the retry.
        page.click('[data-act="start-practice"]')
        page.wait_for_selector('.qcard')
        answer(page, right=False)
        page.wait_for_selector('.panel.hint')
        page.screenshot(path=f'{shots}/05-hint.png', full_page=True)
        page.click('[data-act="retry"]')
        answer(page, right=True)
        page.wait_for_selector('.panel.ok')
        page.screenshot(path=f'{shots}/06-recovered.png')
        page.click('[data-act="next"]')
        seen_fix = False
        k = 0
        while k < 20:
            if not page.evaluate('window.__hk.q'): break
            if page.query_selector('.qcard.fix'): seen_fix = True
            answer(page, right=True)
            nxt = page.query_selector('[data-act="next"]')
            if nxt: nxt.click()
            k += 1
        check(seen_fix, 'a missed question should return as a fix-it question')
        page.wait_for_selector('.result')
        page.wait_for_timeout(1500)
        page.screenshot(path=f'{shots}/07-round-result.png')

        # Language toggle and report.
        page.click('[data-act="report"]')
        page.wait_for_selector('.report')
        page.screenshot(path=f'{shots}/08-report-zh.png', full_page=True)
        page.click('[data-act="lang"]')
        page.screenshot(path=f'{shots}/09-report-en.png', full_page=True)
        page.click('.brand')
        page.wait_for_selector('.hero')
        page.screenshot(path=f'{shots}/10-home-en.png', full_page=True)

        # Drill a single skill by tapping its tile.
        page.click('.tile >> nth=0')
        page.wait_for_selector('.qcard')
        check('Skill practice' in page.inner_text('.qhead'), 'drill mode label')
        b.close()
finally:
    server.terminate()

print('console errors:', errors or 'none')
if errors: fails.append('console errors')
print('UI smoke test', 'FAILED' if fails else 'passed')
sys.exit(1 if fails else 0)
