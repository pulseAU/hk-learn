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
        b = p.chromium.launch(executable_path=os.environ.get('CHROME_PATH', '/usr/bin/google-chrome'), args=['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--ignore-gpu-blocklist'])
        pg = b.new_page(viewport={'width': 390, 'height': 844})
        pg.on('console', lambda m: errors.append(m.text) if m.type == 'error' and 'ERR_' not in m.text and 'Failed to load resource' not in m.text else None)
        pg.on('pageerror', lambda e: errors.append(str(e)))
        pg.goto('http://127.0.0.1:8133/#welcome'); pg.evaluate('localStorage.clear()')
        pg.goto('http://127.0.0.1:8133/#welcome'); pg.click('[data-act="set-up"]'); pg.wait_for_selector('[data-act="grade"]')
        pg.fill('#name', 'Mia'); pg.click('[data-act="grade"][data-v="4"]'); pg.click('[data-act="welcome-go"]')
        pg.wait_for_selector('[data-claw="insert"]', timeout=20000); pg.click('[data-claw="skip"]')
        pg.goto('http://127.0.0.1:8133/#play/rainbow')
        pg.wait_for_selector('[data-rb="start"]', timeout=30000)
        check(len(pg.query_selector_all('.playNav a')) == 5, 'five play tabs')
        check(pg.query_selector('.playNav a[href="#play/rainbow"][aria-current="page"]') is not None, 'the rainbow tab is highlighted')
        check(len(pg.query_selector_all('.rbRow')) == 5, 'prize table lists four bands and the animal circles')
        pg.wait_for_timeout(800)
        pg.screenshot(path=f'{shots}/01-ready.png')
        pg.click('[data-rb="start"]'); pg.wait_for_timeout(600)
        check(pg.evaluate('__rainbow.S.phase') == 'aiming', 'start begins aiming')
        check(pg.evaluate('__rainbow.guide !== undefined'), 'there is an aiming guide')
        check(pg.query_selector('.rbGauge') is None, 'no power or angle gauges on screen')
        # pulling further gives more power
        box = pg.locator('#rbCv').bounding_box()
        cx, cy = box['x'] + box['width'] / 2, box['y'] + box['height'] * 0.45
        pg.mouse.move(cx, cy); pg.mouse.down(); pg.mouse.move(cx, cy + 50, steps=5)
        p_small = pg.evaluate('__rainbow.S.p')
        pg.mouse.move(cx, cy + 140, steps=5)
        p_big = pg.evaluate('__rainbow.S.p')
        check(p_big > p_small + 0.2, f'a longer pull is a harder throw ({p_small:.2f} to {p_big:.2f})')
        pg.mouse.move(cx - 60, cy + 140, steps=4)
        check(pg.evaluate('__rainbow.S.yaw') > 0.03, 'pulling to the left throws to the right')
        pg.screenshot(path=f'{shots}/02-aiming.png')
        pg.mouse.move(cx, cy + 5, steps=4); pg.mouse.up()   # let go with hardly any pull
        check(pg.evaluate('__rainbow.S.phase') == 'aiming', 'a tiny pull cancels the throw')
        for i in range(1):
            pg.wait_for_function("__rainbow.S.phase === 'aiming'", timeout=30000)
            check(pg.evaluate('__rainbow.S.tokens') == 1 - i, f'token count before throw {i + 1}')
            g = pg.evaluate('__rainbow.guide.sim.final')
            pg.mouse.move(cx, cy); pg.mouse.down(); pg.mouse.move(cx, cy + 90, steps=5); pg.mouse.up()
            check(pg.evaluate('__rainbow.S.phase') == 'flying', 'letting go throws the token')
            if i == 0:
                pg.wait_for_timeout(450); pg.screenshot(path=f'{shots}/03-flight.png')
                pg.wait_for_function("__rainbow.S.phase === 'judging' || __rainbow.S.phase === 'showing'", timeout=15000)
                pg.wait_for_timeout(1700)
                pg.screenshot(path=f'{shots}/04-judged.png')
        pg.wait_for_function("__rainbow.S.phase === 'summary'", timeout=40000)
        pg.wait_for_timeout(1200)
        pg.screenshot(path=f'{shots}/05-summary.png')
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
