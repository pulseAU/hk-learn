"""Checks that every pet in the room has its own hat and growth, picked from the pet row or by tapping it.

Usage  python3 tests/pets_ui.py [shots_dir]
"""
import os, sys, subprocess, time
from playwright.sync_api import sync_playwright

shots = sys.argv[1] if len(sys.argv) > 1 else '/tmp/hk-pets'
os.makedirs(shots, exist_ok=True)
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
server = subprocess.Popen([sys.executable, '-m', 'http.server', '8139', '--directory', root], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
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
        pg.goto('http://127.0.0.1:8139/?debug#welcome'); pg.evaluate('localStorage.clear()')
        pg.goto('http://127.0.0.1:8139/?debug#welcome'); pg.wait_for_selector('[data-act="grade"]')
        pg.fill('#name', 'Mia'); pg.click('[data-act="grade"][data-v="4"]'); pg.click('[data-act="welcome-go"]')
        pg.wait_for_selector('[data-claw="insert"]', timeout=20000); pg.click('[data-claw="skip"]')
        pg.evaluate("""() => { const k = Object.keys(localStorage).find(x => x.startsWith('hklearn.p.')); const d = JSON.parse(localStorage.getItem(k));
          d.buddy.coins = 800; d.xp = 1500; d.buddy.own = ['crown', 'cap']; d.buddy.companions = ['fox', 'frog']; localStorage.setItem(k, JSON.stringify(d)); }""")
        pg.goto('http://127.0.0.1:8139/?debug#play'); pg.reload(); pg.wait_for_selector('.btabs')
        state = lambda: pg.evaluate('window.__hk.state')['buddy']
        check(len(pg.query_selector_all('.petChip')) == 3, 'one chip for each of the three pets')
        check(pg.query_selector('.petChip.on[data-id="main"]') is not None, 'the main pet is picked first')
        check(len(pg.query_selector_all('.roomMember.picked')) == 1, 'the picked pet is marked in the room')

        pg.click('[data-act="buddy-tab"][data-id="hats"]')
        check('Dressing' in pg.inner_text('.petFor') or '服飾' in pg.inner_text('.petFor'), 'the hats tab says who is being dressed')
        pg.click('[data-act="pick-pet"][data-id="fox"]')
        check(pg.query_selector('.petChip.on[data-id="fox"]') is not None and pg.query_selector('.roomMember.picked[data-room-member="fox"]') is not None, 'picking the fox marks it')
        pg.click('[data-act="hat"][data-id="crown"]')
        s = state()
        check(s['pets']['fox']['hat'] == 'crown' and s['hat'] is None, f'the crown goes on the fox only, got {s.get("pets")} {s.get("hat")}')
        check(pg.query_selector('.roomMember[data-room-member="fox"] .hatg') is not None and pg.query_selector('.roomMember[data-room-member="main"] .hatg') is None, 'only the fox shows a hat in the room')

        # tapping a pet in the room picks it
        pg.click('[data-room-member="frog"] .sceneBud'); pg.wait_for_timeout(200)
        check(pg.query_selector('.petChip.on[data-id="frog"]') is not None, 'tapping the frog in the room picks it')
        pg.click('[data-act="buddy-tab"][data-id="grow"]')
        pg.click('[data-act="grow"]'); pg.wait_for_timeout(400)
        s = state()
        check(s['pets']['frog']['stage'] == 1 and s['stage'] == 0 and s['pets']['fox']['stage'] == 0, f'only the frog grows, got {s["pets"]} main {s["stage"]}')
        check('Baby' in pg.inner_text('.bstats') or '寶寶' in pg.inner_text('.bstats') or 'Rookie' in pg.inner_text('.bstats') or '小勇士' in pg.inner_text('.bstats'), 'the stats card shows the picked pet')
        pg.click('[data-act="pick-pet"][data-id="fox"]')
        check(pg.query_selector('.stages li.now') is not None and pg.inner_text('.stages li.now').startswith(('Baby', '寶寶')), 'the fox is still a baby in the list of stages')
        pg.wait_for_timeout(1200); pg.screenshot(path=f'{shots}/pets-grow.png', full_page=True)

        # feeding goes to the pet it is dropped on
        before = state()
        pg.click('[data-act="buddy-tab"][data-id="food"]')
        pg.click('[data-act="select-food"][data-id="cake"]'); pg.click('[data-room-member="fox"] .sceneBud'); pg.wait_for_timeout(300)
        after = state()
        check(after['pets']['fox']['power'] == before['pets']['fox']['power'] + 9 and after['power'] == before['power'], 'cake power goes to the fox')

        # survives a reload
        pg.reload(); pg.wait_for_selector('.btabs')
        s = state()
        check(s['pets']['fox']['hat'] == 'crown' and s['pets']['frog']['stage'] == 1, 'hats and stages are saved')
        pg.click('[data-act="buddy-tab"][data-id="hats"]'); pg.click('[data-act="pick-pet"][data-id="fox"]'); pg.wait_for_timeout(1200)
        pg.screenshot(path=f'{shots}/pets-room.png', full_page=True)
        b.close()
finally:
    server.terminate()
check(not errors, f'no page errors, got {errors[:3]}')
print('Pets UI checks passed' if not fails else f'{len(fails)} failed')
sys.exit(1 if fails else 0)
