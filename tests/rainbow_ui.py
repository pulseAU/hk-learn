"""Plays a round of the rainbow toss in headless Chrome.

Usage  python3 tests/rainbow_ui.py [shots_dir]
"""
import os, sys, subprocess, time
from playwright.sync_api import sync_playwright

shots = sys.argv[1] if len(sys.argv) > 1 else '/tmp/hk-rainbow'
os.makedirs(shots, exist_ok=True)
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
server = subprocess.Popen([sys.executable, '-m', 'http.server', '8133', '--directory', root], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
time.sleep(1)
fails, errors = [], []
def check(c, m):
    if not c: fails.append(m); print('FAIL', m)

try:
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path=os.environ.get('CHROME_PATH', '/usr/bin/google-chrome'), args=['--no-sandbox'])
        pg = b.new_page(viewport={'width': 390, 'height': 844})
        pg.on('console', lambda m: errors.append(m.text) if m.type == 'error' and 'ERR_' not in m.text and 'Failed to load resource' not in m.text else None)
        pg.on('pageerror', lambda e: errors.append(str(e)))
        pg.goto('http://127.0.0.1:8133/#welcome'); pg.evaluate('localStorage.clear()')
        pg.goto('http://127.0.0.1:8133/#welcome'); pg.wait_for_selector('[data-act="grade"]')
        pg.fill('#name', 'Mia'); pg.click('[data-act="grade"][data-v="4"]'); pg.click('[data-act="welcome-go"]')
        pg.wait_for_selector('[data-claw="insert"]', timeout=20000); pg.click('[data-claw="skip"]')
        pg.goto('http://127.0.0.1:8133/#play/rainbow')
        pg.wait_for_selector('[data-rb="start"]', timeout=20000)
        check(len(pg.query_selector_all('.playNav a')) == 4, 'four play tabs')
        check(pg.query_selector('.playNav a[href="#play/rainbow"][aria-current="page"]') is not None, 'the rainbow tab is highlighted')
        check(len(pg.query_selector_all('.rbRow')) == 5, 'prize table lists four bands and the animal circles')
        pg.screenshot(path=f'{shots}/01-ready.png')
        pg.click('[data-rb="start"]'); pg.wait_for_timeout(400)
        check(pg.evaluate('__rainbow.S.phase') == 'aiming', 'start begins aiming')
        check(pg.locator('#rbThrow').is_enabled(), 'THROW is live')
        # aim at the middle of the first red band, then throw
        box = pg.locator('#rbCv').bounding_box()
        def tap_world(x, y):
            vw, vh, x0, y0 = 52, 61, -1, -2.5
            pg.mouse.click(box['x'] + (x - x0) / vw * box['width'], box['y'] + (y - y0) / vh * box['width'] * vh / vw)
        tap_world(11.9, 13.6 - 9.55)
        a = pg.evaluate('__rainbow.aim')
        check(abs(a['x'] - 11.9) < 1.0 and abs(a['y'] - 4.05) < 1.0, f'tapping the board moves the aim {a}')
        pg.screenshot(path=f'{shots}/02-aiming.png')
        for i in range(5):
            pg.wait_for_function("__rainbow.S.phase === 'aiming'", timeout=20000)
            check(pg.evaluate('__rainbow.S.tokens') == 5 - i, f'token count before throw {i + 1}')
            pg.click('#rbThrow')
            check(pg.evaluate('__rainbow.S.phase') == 'flying', 'throwing starts the flight')
            if i == 0:
                pg.wait_for_function("__rainbow.S.phase === 'judging' || __rainbow.S.phase === 'showing'", timeout=10000)
                pg.wait_for_timeout(900)
                pg.screenshot(path=f'{shots}/03-judged.png')
        pg.wait_for_selector('.clawOverlay.show .rbSum, .clawOverlay.show .clawCard h2', timeout=30000)
        pg.wait_for_function("__rainbow.S.phase === 'summary'", timeout=10000)
        pg.wait_for_timeout(1500)
        pg.screenshot(path=f'{shots}/04-summary.png')
        check(pg.query_selector('#rbOv .clawCard') is not None, 'a round summary appears')
        pg.goto('http://127.0.0.1:8133/#play'); pg.wait_for_timeout(500)
        check(pg.evaluate('typeof window.__rainbow') == 'undefined', 'leaving tears the game down')
        b.close()
finally:
    server.terminate()
if errors: print('console errors', errors[:5])
check(not errors, 'no console errors')
print('Rainbow UI checks', 'FAILED' if fails else 'passed')
sys.exit(1 if fails else 0)
