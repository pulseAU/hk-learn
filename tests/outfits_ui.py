"""Checks outfits and badges in the Rewards shop.

Usage  python3 tests/outfits_ui.py [shots_dir]
"""
import os, sys, subprocess, time
from playwright.sync_api import sync_playwright

shots = sys.argv[1] if len(sys.argv) > 1 else '/tmp/hk-outfits'
os.makedirs(shots, exist_ok=True)
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
server = subprocess.Popen([sys.executable, '-m', 'http.server', '8143', '--directory', root], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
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

URL = 'http://127.0.0.1:8143/?debug'
try:
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path=os.environ.get('CHROME_PATH', '/usr/bin/google-chrome'), args=['--no-sandbox'])
        pg = b.new_page(viewport={'width': 390, 'height': 844})
        pg.on('pageerror', lambda e: errors.append(str(e)))
        pg.goto(URL + '#welcome'); pg.evaluate('localStorage.clear()')
        pg.goto(URL + '#welcome'); pg.wait_for_selector('[data-act="grade"]')
        pg.fill('#name', 'Mia'); pg.click('[data-act="grade"][data-v="3"]'); pg.click('[data-act="welcome-go"]')
        pg.wait_for_selector('[data-claw="insert"]', timeout=20000); pg.click('[data-claw="skip"]')
        pg.evaluate("window.__hk.state.buddy.coins = 400")
        pg.goto(URL + '#play'); pg.wait_for_selector('.btabs')
        pg.click('.btabs [data-id="outfits"]'); pg.wait_for_selector('[data-act="outfit"]')
        check(len(pg.query_selector_all('[data-act="outfit"]')) == 6, 'six outfits are for sale')
        pg.wait_for_timeout(600); pg.screenshot(path=f'{shots}/outfits.png', full_page=True)
        before = pg.evaluate('window.__hk.state.buddy.coins')
        pg.click('[data-act="outfit"][data-id="bowtie"]'); pg.wait_for_selector('[data-act="outfit"][data-id="bowtie"].on')
        st = pg.evaluate('window.__hk.state.buddy')
        check(st['outfit'] == 'bowtie' and st['coins'] < before, 'buying wears it and costs coins')
        for oid in ['bell', 'bandana', 'medal', 'lei', 'wings']:
            pg.click(f'[data-act="outfit"][data-id="{oid}"]'); pg.wait_for_selector(f'[data-act="outfit"][data-id="{oid}"].on')
            pg.wait_for_timeout(200)
            pg.screenshot(path=f'{shots}/wear-{oid}.png', clip={'x': 0, 'y': 150, 'width': 390, 'height': 360})
        pg.click('[data-act="outfit"][data-id="wings"]')
        check(pg.evaluate('window.__hk.state.buddy.outfit') is None, 'tapping again takes it off')
        pg.click('[data-act="outfit"][data-id="bowtie"]')
        check(pg.evaluate('window.__hk.state.buddy.outfit') == 'bowtie', 'an owned outfit goes back on for free')
        pg.click('.btabs [data-id="badges"]'); pg.wait_for_selector('[data-act="badge"]')
        pg.click('[data-act="badge"][data-id="rocket"]'); pg.wait_for_selector('[data-act="badge"][data-id="rocket"].on')
        check(pg.evaluate('window.__hk.state.buddy.badge') == 'rocket', 'the badge is picked')
        pg.screenshot(path=f'{shots}/badges.png', full_page=True)
        pg.goto(URL + '#home'); pg.wait_for_selector('.kid.on')
        check('🚀' in pg.inner_text('.kid.on'), 'the badge shows beside the name')
        pg.goto(URL + '#play'); pg.wait_for_selector('.btabs'); pg.reload(); pg.wait_for_selector('.kid.on, .btabs')
        check(pg.evaluate('window.__hk.state.buddy.outfit') == 'bowtie', 'the outfit is saved')
        b.close()
finally:
    server.terminate()
check(not errors, f'no page errors, got {errors[:3]}')
print('Outfit UI checks passed' if not fails else f'{len(fails)} failed')
sys.exit(1 if fails else 0)
