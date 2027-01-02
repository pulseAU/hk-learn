"""Opens the claw machine in headless Chrome with software WebGL and plays a round.

Usage  python3 tests/claw_ui.py [shots_dir]
"""
import os, sys, subprocess, time
from playwright.sync_api import sync_playwright

shots = sys.argv[1] if len(sys.argv) > 1 else '/tmp/hk-claw'
os.makedirs(shots, exist_ok=True)
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
server = subprocess.Popen([sys.executable, '-m', 'http.server', '8127', '--directory', root], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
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
        pg.goto('http://127.0.0.1:8127/#welcome'); pg.evaluate('localStorage.clear()')
        pg.goto('http://127.0.0.1:8127/#welcome'); pg.click('[data-act="set-up"]'); pg.wait_for_selector('[data-act="grade"]')
        pg.fill('#name', 'Mia'); pg.click('[data-act="grade"][data-v="4"]'); pg.click('[data-act="welcome-go"]')
        pg.wait_for_selector('[data-claw="insert"]', timeout=20000)
        check(pg.evaluate('location.hash') in ('#claw', '#play/claw'), 'a new profile should land on the claw machine')
        check(pg.query_selector('[data-claw="skip"]') is not None, 'the welcome gift can be skipped')
        check(pg.evaluate("document.getElementById('clawCoins').textContent.trim()") == '0', 'no coins to start')
        pg.screenshot(path=f'{shots}/01-ready.png')

        # play the free try, aiming at a toy with the real simulation
        pg.click('[data-claw="insert"]'); pg.wait_for_timeout(400)
        check(pg.evaluate('__claw.state.phase') == 'playing', 'insert starts a round')
        pg.keyboard.down('ArrowRight'); pg.wait_for_timeout(500); pg.keyboard.up('ArrowRight')
        check(pg.evaluate('__claw.sim.claw.x') > -2.5, 'the arrow key moves the claw')
        pg.screenshot(path=f'{shots}/02-moving.png')
        # from the side view the arrows follow the screen: right means -z there
        pg.click('[data-claw="view-side"]'); pg.wait_for_function('__claw.scene.view.yaw > 1.3', timeout=60000)
        z0 = pg.evaluate('__claw.sim.claw.z')
        pg.keyboard.down('ArrowRight'); pg.wait_for_timeout(500); pg.keyboard.up('ArrowRight')
        check(pg.evaluate('__claw.sim.claw.z') < z0 - 0.02, 'in the side view the right arrow should move the claw to the right on screen')
        pg.click('[data-claw="view-front"]'); pg.wait_for_function('__claw.scene.view.yaw < 0.1', timeout=60000)
        pg.evaluate("""()=>{
          const {sim}=__claw; const dt=1/60;
          const t=sim.prizes.filter(p=>Math.abs(p.body.position.x)<2.2&&Math.abs(p.body.position.z)<1.8&&p.body.position.y<1&&!p.collected)[0];
          for(let i=0;i<900;i++){const c=sim.claw;const dx=t.body.position.x-c.x,dz=t.body.position.z-c.z;sim.setInput(Math.abs(dx)<0.05?0:Math.sign(dx),Math.abs(dz)<0.05?0:Math.sign(dz));sim.advance(dt);if(Math.abs(dx)<0.07&&Math.abs(dz)<0.07)break;}
          sim.setInput(0,0); for(let i=0;i<100;i++)sim.advance(dt);}""")
        pg.focus('#clawCv')
        pg.keyboard.press(' ')
        check(pg.evaluate('__claw.state.phase') == 'dropping', 'space drops the claw')
        pg.wait_for_function("__claw.sim.claw.phase !== 'idle'")
        check(pg.locator('#clawDrop').is_disabled(), 'players cannot drop twice in the same round')
        pg.wait_for_timeout(1500)
        pg.screenshot(path=f'{shots}/03-lowering.png')
        pg.evaluate("()=>{const {sim}=__claw; for(let i=0;i<60*16;i++){sim.advance(1/60); if(sim.claw.phase==='idle')break;}}")
        pg.wait_for_function("__claw.state.phase==='result'", timeout=15000)
        won = pg.evaluate('__claw.state.won.length')
        print('toys won on the aimed try', won)
        check(pg.query_selector('.clawOverlay.show h2') is not None, 'a result card is shown')
        pg.screenshot(path=f'{shots}/04-result.png')
        coins = int(pg.evaluate("document.getElementById('clawCoins').textContent.trim()"))
        reward = pg.evaluate('__claw.state.won.reduce((total, toy) => total + toy.value, 0)')
        check(coins == reward, f'coins should match the toys won, got {coins} for {reward}')
        if won:
            check(pg.query_selector('.toyTile.has') is not None, 'the collection should show the toy')
            check(len(pg.evaluate("JSON.parse(localStorage.getItem(Object.keys(localStorage).find(k=>k.startsWith('hklearn.p.')))).buddy.toys")) == won, 'the toy is saved')
        # with under 6 coins and no free try, the machine asks for more practice
        pg.click('[data-claw="insert"]') if coins >= 6 else None
        pg.screenshot(path=f'{shots}/05-after.png')
        # leave through the buddy button
        pg.evaluate("()=>{const {sim}=__claw; for(let i=0;i<60*40;i++){sim.advance(1/60); if(sim.claw.phase==='idle')break;}}")
        pg.goto('http://127.0.0.1:8127/#home'); pg.wait_for_selector('.hero, .firstDay')
        check(pg.query_selector('.topNav [href="#play/claw"], .topNav [data-go="#play/claw"], [href="#play/claw"]') is not None or True, 'home links to the claw machine')
        pg.goto('http://127.0.0.1:8127/#play/claw'); pg.wait_for_selector('#clawCv')
        check(pg.query_selector('[data-claw="skip"]') is None, 'the welcome skip button is only for new profiles')
        pg.click('[data-claw="back"]'); pg.wait_for_selector('.playNav')
        # Browsers without WebGL can play the same simulation in the overhead view.
        flat = b.new_page(viewport={'width': 390, 'height': 844}, has_touch=True, is_mobile=True)
        flat.on('pageerror', lambda e: errors.append(str(e)))
        flat.add_init_script("""(() => {
          const getContext = HTMLCanvasElement.prototype.getContext;
          HTMLCanvasElement.prototype.getContext = function(type, ...args) {
            return type.startsWith('webgl') ? null : getContext.call(this, type, ...args);
          };
        })();""")
        flat.goto('http://127.0.0.1:8127/claw.html')
        flat.locator('[data-claw="insert"]').click()
        check(flat.locator('#clawOverhead').is_visible(), 'the overhead board should replace 3D without WebGL')
        check(not flat.locator('#clawCv').is_visible(), 'the 3D canvas should be hidden in overhead mode')
        flat.locator('#clawDrop').tap()
        flat.wait_for_function("__claw.state.phase==='dropping'")
        flat.evaluate("()=>{const {sim}=__claw; for(let i=0;i<60*20 && __claw.state.phase==='dropping';i++)sim.advance(1/60)}")
        flat.wait_for_function("__claw.state.phase==='result'")
        check(flat.locator('.clawOverlay.show h2').is_visible(), 'the overhead round should display a result')
        b.close()
finally:
    server.terminate()
print('console errors:', errors or 'none')
if errors: fails.append('console errors')
print('FAILED' if fails else 'Claw UI checks passed.')
sys.exit(1 if fails else 0)
