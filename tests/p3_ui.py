"""Checks the Primary 3 TSA style skills show properly in a practice round.

Usage  python3 tests/p3_ui.py [shots_dir]
"""
import os, sys, subprocess, time
from playwright.sync_api import sync_playwright

shots = sys.argv[1] if len(sys.argv) > 1 else '/tmp/hk-p3'
os.makedirs(shots, exist_ok=True)
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
server = subprocess.Popen([sys.executable, '-m', 'http.server', '8144', '--directory', root], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
time.sleep(1)
fails, errors = [], []
def check(c, m):
    if not c: fails.append(m); print('FAIL', m)

URL = 'http://127.0.0.1:8144/?debug'
try:
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path=os.environ.get('CHROME_PATH', '/usr/bin/google-chrome'), args=['--no-sandbox'])
        pg = b.new_page(viewport={'width': 390, 'height': 844})
        pg.on('pageerror', lambda e: errors.append(str(e)))
        pg.goto(URL + '#welcome'); pg.evaluate('localStorage.clear()')
        pg.goto(URL + '#welcome'); pg.click('[data-act="set-up"]'); pg.wait_for_selector('[data-act="grade"]')
        pg.fill('#name', 'Mia'); pg.click('[data-act="grade"][data-v="3"]'); pg.click('[data-act="welcome-go"]')
        pg.wait_for_selector('[data-claw="insert"]', timeout=20000); pg.click('[data-claw="skip"]')
        pg.wait_for_selector('.hero, .firstDay')
        for sid in ['en-p3-listen', 'cn-p3-listen', 'cn-p3-order', 'en-p3-card', 'en-p3-refers', 'p3-digit-clues', 'p3-fraction-same', 'p3-shape-facts']:
            pg.evaluate("sid => { const b = document.createElement('button'); b.dataset.act = 'drill'; b.dataset.id = sid; b.id = 'tmpdrill'; b.style.cssText = 'position:fixed;top:0;left:0;z-index:99'; document.getElementById('app').appendChild(b); }", sid)
            pg.click('#tmpdrill')
            pg.wait_for_selector('.quizContent[data-phase="answer"]', timeout=15000)
            q = pg.evaluate('window.__hk.q')
            check(q['skillId'] == sid, f'{sid} started, got {q["skillId"]}')
            has_passage = pg.query_selector('.passage:not(.listenCue)') is not None
            cue = pg.query_selector('.listenCue') is not None
            if sid.endswith('listen'):
                can = pg.evaluate("typeof window.SpeechSynthesisUtterance === 'function' && !!window.speechSynthesis")
                check(cue == can and has_passage == (not can), f'{sid} hides the script only when it can be read aloud (can={can} cue={cue} passage={has_passage})')
            elif sid.startswith(('en-', 'cn-')):
                check(has_passage and not cue, f'{sid} shows its passage')
            pg.screenshot(path=f'{shots}/{sid}.png')
            pg.evaluate("window.__hk.state && 0")
            pg.goto(URL + '#home'); pg.wait_for_selector('.hero, .firstDay')
        check(not errors, f'page errors {errors}')
        b.close()
finally:
    server.terminate()
print('FAILED' if fails else 'P3 UI checks passed')
sys.exit(1 if fails else 0)
