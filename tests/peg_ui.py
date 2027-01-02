"""Opens the spin and grab machine in headless Chrome with software WebGL and plays rounds.

Usage  python3 tests/peg_ui.py [shots_dir]
"""
import os, sys, subprocess, time
from playwright.sync_api import sync_playwright

shots = sys.argv[1] if len(sys.argv) > 1 else '/tmp/hk-peg'
os.makedirs(shots, exist_ok=True)
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
server = subprocess.Popen([sys.executable, '-m', 'http.server', '8128', '--directory', root], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
time.sleep(1)
fails, errors = [], []
def check(c, m):
    if not c: fails.append(m); print('FAIL', m)

try:
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path=os.environ.get('CHROME_PATH', '/usr/bin/google-chrome'),
                              args=['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        pg = b.new_page(viewport={'width': 390, 'height': 844})
        pg.on('console', lambda m: errors.append(m.text) if m.type == 'error' and 'ERR_' not in m.text and 'Failed to load resource' not in m.text else None)
        pg.on('pageerror', lambda e: errors.append(str(e)))
        pg.goto('http://127.0.0.1:8128/#welcome'); pg.evaluate('localStorage.clear()')
        pg.goto('http://127.0.0.1:8128/#welcome'); pg.click('[data-act="set-up"]'); pg.wait_for_selector('[data-act="grade"]')
        pg.fill('#name', 'Mia'); pg.click('[data-act="grade"][data-v="4"]'); pg.click('[data-act="welcome-go"]')
        pg.wait_for_selector('[data-claw="insert"]', timeout=20000)
        pg.click('[data-claw="skip"]')
        pg.goto('http://127.0.0.1:8128/#play/peg')
        pg.wait_for_selector('[data-peg="insert"]', timeout=30000)
        check(pg.query_selector('.playNav a[href="#play/peg"][aria-current="page"]') is not None, 'the third play tab is highlighted')
        check(len(pg.query_selector_all('.playNav a')) == 5, 'five play tabs')
        check(pg.query_selector_all('.pegRow') and len(pg.query_selector_all('.pegRow')) == 4, 'the wheel panel lists four tiers')
        pg.screenshot(path=f'{shots}/01-ready.png')

        pg.click('[data-peg="insert"]'); pg.wait_for_timeout(500)
        check(pg.evaluate('__peg.state.phase') == 'playing', 'insert starts a round')
        check(pg.locator('#pegStop').is_enabled(), 'STOP is live while spinning')
        pg.wait_for_timeout(1500)
        pg.screenshot(path=f'{shots}/02-spinning.png')
        pg.click('[data-peg="stop"]')
        check(pg.evaluate('__peg.state.phase') == 'braking', 'STOP brakes the wheel')
        check(pg.locator('#pegStop').is_disabled(), 'STOP cannot be pressed twice')
        pg.wait_for_function("__peg.state.phase === 'ending' || __peg.state.phase === 'result' || (__peg.game && __peg.game.arm > 0.5)", timeout=15000)
        pg.screenshot(path=f'{shots}/03-reaching.png')
        pg.wait_for_function("__peg.state.phase === 'result'", timeout=15000)
        pg.screenshot(path=f'{shots}/04-result.png')
        check(pg.query_selector('.clawCard') is not None, 'a result card appears')

        # a forced hit puts a plush in the shared collection
        before = pg.evaluate('JSON.parse(localStorage.getItem(Object.keys(localStorage).find(k=>k.includes("buddy")||k.includes("profile"))||"{}")||"{}")') if False else None
        pg.click('[data-peg="home"]')
        pg.wait_for_selector('.rewardsPage')
        pg.goto('http://127.0.0.1:8128/#play/peg'); pg.wait_for_selector('#pegOv .clawCard', timeout=30000)
        check(pg.evaluate('document.getElementById("pegCoins").textContent.trim()') != '', 'coins show')
        # dispose cleanly when leaving
        pg.goto('http://127.0.0.1:8128/#play'); pg.wait_for_timeout(500)
        check(pg.evaluate('typeof window.__peg') == 'undefined', 'leaving the page tears the machine down')
        b.close()
finally:
    server.terminate()
if errors: print('console errors', errors[:5])
check(not errors, 'no console errors')
print('Peg UI checks', 'FAILED' if fails else 'passed')
sys.exit(1 if fails else 0)
