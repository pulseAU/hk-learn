"""Checks the Primary 3 and S1 zones, the nav order and the start of a zone paper.

Usage  python3 tests/zones_ui.py [shots_dir]
"""
import os, sys, subprocess, time
from playwright.sync_api import sync_playwright

shots = sys.argv[1] if len(sys.argv) > 1 else '/tmp/hk-zones'
os.makedirs(shots, exist_ok=True)
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
server = subprocess.Popen([sys.executable, '-m', 'http.server', '8145', '--directory', root], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
time.sleep(1)
fails, errors = [], []
def check(c, m):
    if not c: fails.append(m); print('FAIL', m)

URL = 'http://127.0.0.1:8145/?debug'
try:
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path=os.environ.get('CHROME_PATH', '/usr/bin/google-chrome'), args=['--no-sandbox'])
        pg = b.new_page(viewport={'width': 390, 'height': 844})
        pg.on('pageerror', lambda e: errors.append(str(e)))
        pg.goto(URL + '#welcome'); pg.evaluate('localStorage.clear()')
        pg.goto(URL + '#welcome'); pg.wait_for_selector('[data-act="grade"]')
        pg.fill('#name', 'Mia'); pg.click('[data-act="grade"][data-v="3"]'); pg.click('[data-act="welcome-go"]')
        pg.wait_for_selector('[data-claw="insert"]', timeout=20000); pg.click('[data-claw="skip"]')
        pg.wait_for_selector('.hero, .firstDay')
        pg.click('[data-act="explore"]') if pg.query_selector('[data-act="explore"]') else None
        pg.wait_for_selector('.topNav')
        acts = pg.eval_on_selector_all('.topNav .navBtn', 'els => els.map(e => e.dataset.act + (e.dataset.id ? ":" + e.dataset.id : ""))')
        check(acts == ['home', 'go-zone:p3', 'go-zone:s1', 'assessments', 'report', 'go-play'], f'nav order {acts}')
        for zid, grade, tsa in [('p3', 3, True), ('s1', 7, False)]:
            pg.click(f'.topNav [data-act="go-zone"][data-id="{zid}"]')
            pg.wait_for_selector(f'.zoneHero[data-zone="{zid}"]')
            check(pg.query_selector('.topNav .navBtn.on[data-id="%s"]' % zid) is not None, f'{zid} tab highlighted')
            for subj in ['english', 'chinese', 'maths']:
                pg.click(f'[data-act="zone-subject"][data-id="{subj}"]')
                pg.wait_for_selector(f'.subj.on[data-id="{subj}"]')
                n = len(pg.query_selector_all('.zoneSkill'))
                check(n >= 3, f'{zid} {subj} lists skills ({n})')
                fmt = pg.query_selector('.zoneList h2').inner_text()
                if tsa: check(len(pg.query_selector_all('.zoneList')) == 2, f'{zid} {subj} has exam task list')
            pg.screenshot(path=f'{shots}/{zid}.png', full_page=True)
            pg.click('[data-act="zone-exam"]')
            pg.wait_for_selector('[data-act="exam-review"]', timeout=10000)
            check(pg.query_selector('#examTimer') is not None, f'{zid} paper is timed')
            pg.screenshot(path=f'{shots}/{zid}_exam.png')
            pg.click('[data-act="exam-review"]'); pg.click('[data-act="exam-submit"]')
            pg.wait_for_url('**#assessments/results', timeout=10000)
            pg.wait_for_timeout(600); pg.screenshot(path=f'{shots}/{zid}_result.png'); print(zid, pg.evaluate('document.querySelector("main")?.className'), pg.url)
            check(pg.query_selector('.assessmentPage') is not None, f'{zid} result page shows')
            pg.click('.topNav [data-act="go-zone"][data-id="s1"]' if zid == 'p3' else '.topNav [data-act="home"]')
            pg.wait_for_selector('.zoneHero, .hero')
        check(not errors, f'page errors {errors}')
        b.close()
finally:
    server.terminate()
print('FAILED' if fails else 'Zone checks passed')
sys.exit(1 if fails else 0)
