"""Checks the Learning, Rewards and Parents flow: status bar, today's mission, progress page, weekly card.

Usage  python3 tests/flow_ui.py [shots_dir]
"""
import os, sys, subprocess, time
from playwright.sync_api import sync_playwright

shots = sys.argv[1] if len(sys.argv) > 1 else '/tmp/hk-flow'
os.makedirs(shots, exist_ok=True)
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
server = subprocess.Popen([sys.executable, '-m', 'http.server', '8141', '--directory', root], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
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

URL = 'http://127.0.0.1:8141/?debug'
try:
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path=os.environ.get('CHROME_PATH', '/usr/bin/google-chrome'), args=['--no-sandbox'])
        pg = b.new_page(viewport={'width': 390, 'height': 844})
        pg.on('console', lambda m: errors.append(m.text) if m.type == 'error' and 'ERR_' not in m.text and 'Failed to load resource' not in m.text else None)
        pg.on('pageerror', lambda e: errors.append(str(e)))
        pg.goto(URL + '#welcome'); pg.evaluate('localStorage.clear()')
        pg.goto(URL + '#welcome'); pg.wait_for_selector('[data-act="grade"]')
        pg.fill('#name', 'Mia'); pg.click('[data-act="grade"][data-v="4"]'); pg.click('[data-act="welcome-go"]')
        pg.wait_for_selector('[data-claw="insert"]', timeout=20000); pg.click('[data-claw="skip"]')
        pg.goto(URL + '#home'); pg.wait_for_selector('.firstDay')
        check(len(pg.query_selector_all('.fdSteps li')) == 3 and pg.query_selector('.mission') is None, 'a new child sees the guided first screen, not the full page')
        pg.wait_for_timeout(1200); pg.screenshot(path=f'{shots}/firstday.png', full_page=True)
        pg.click('[data-act="explore"]'); pg.wait_for_selector('.mission')
        check(pg.query_selector('.firstDay') is None, 'looking around shows the normal page')
        pg.goto(URL + '#home'); pg.wait_for_selector('.mission')

        names = pg.inner_text('.topNav')
        check('學習' in names and '獎勵' in names and '主頁' not in names and '遊樂場' not in names, f'nav is Learning and Rewards, got {names!r}')
        check(len(pg.query_selector_all('.statusBar .sbChip')) == 3, 'three status chips')
        check(len(pg.query_selector_all('.missionSteps li')) == 3 and len(pg.query_selector_all('.missionSteps li.now')) == 1, 'three steps with one next')
        check(pg.query_selector('.tile') is None and pg.query_selector('.stickers') is None, 'the skill map and stickers are not on the Learning page')
        check('0/3' in pg.inner_text('.statusBar'), 'mission starts at 0/3')
        check('<svg' not in pg.inner_text('body'), 'no raw markup shows on the Learning page')
        pg.wait_for_timeout(1500); pg.screenshot(path=f'{shots}/learning.png', full_page=True)

        # first step for a new child is finding their level
        check('程度' in pg.inner_text('.missionSteps li.now'), 'a new child starts with finding their level')
        pg.click('[data-act="mission-go"][data-id="weak"]'); pg.wait_for_selector('.qcard')
        run_round(pg)
        check('任務 1/3' in pg.inner_text('.result'), 'the result says one mission step is done')
        st = pg.evaluate('window.__hk.state')
        check(st['mission']['done']['weak'] and not st['mission']['done']['mix'], 'the level check ticks the first step')
        check(sum(v['rounds'] for v in st['log'].values()) == 1, 'the round is in the weekly log')
        pg.click('[data-act="home"]'); pg.wait_for_selector('.mission')
        check('1/3' in pg.inner_text('.statusBar') and pg.query_selector('.missionSteps li.done') is not None, 'the bar shows 1/3')
        check('弱' in pg.inner_text('.missionSteps li.now') or '溫習' in pg.inner_text('.missionSteps li.now') or '綜合' in pg.inner_text('.missionSteps li.now'), 'next step is shown')

        # the mixed round
        nxt = pg.get_attribute('.missionSteps li.now [data-act="mission-go"]', 'data-id')
        check(nxt == 'mix', f'next step after the level check is the mixed round, got {nxt}')
        pg.click('[data-act="mission-go"][data-id="mix"]'); pg.wait_for_selector('.qcard')
        run_round(pg)
        check('任務 2/3' in pg.inner_text('.result'), 'two steps done')

        # the game step, and the bonus
        pg.click('[data-act="home"]'); pg.wait_for_selector('.mission')
        coins = pg.evaluate('window.__hk.state')['buddy']['coins']
        check(pg.get_attribute('.missionSteps li.now [data-act="mission-go"]', 'data-id') == 'play', 'last step is the game')
        pg.click('[data-act="mission-go"][data-id="play"]')
        pg.wait_for_function("location.hash.startsWith('#play/')")
        pg.wait_for_timeout(2500)
        game = pg.evaluate('location.hash')
        # every game has a start button, the first play of the day is free or needs coins
        sel = {'#play/claw': '[data-claw="insert"]', '#play/peg': '[data-peg="insert"]', '#play/rainbow': '[data-rb="start"]'}[game]
        pg.wait_for_selector(sel, timeout=20000)
        pg.click(sel)
        toast = pg.wait_for_function("document.querySelector('.toast')?.innerText || false", timeout=10000).json_value()
        check('<svg' not in toast, 'no raw markup in the toast')
        check('完成' in toast, f'a toast says the mission is complete, got {toast!r}')
        st = pg.evaluate('window.__hk.state')
        check(st['mission']['paid'] and all(st['mission']['done'].values()), 'all three steps done and paid')
        check(st['buddy']['coins'] >= coins + 10 - 6, f'the bonus is paid, coins {coins} -> {st["buddy"]["coins"]}')
        pg.goto(URL + '#home'); pg.wait_for_selector('.mission.done')
        check('3/3' in pg.inner_text('.statusBar'), 'the bar shows 3/3')

        # the progress page
        pg.click('[data-act="go-progress"]'); pg.wait_for_selector('.gradeRow.mine .tile')
        check(pg.query_selector('.stickers') is not None and 'on' in (pg.get_attribute('.topNav .navBtn[data-act="home"]', 'class') or ''), 'the skill map and stickers live on the progress page, under Learning')
        pg.click('.gradeRow.mine .tile >> nth=0'); pg.wait_for_selector('.qcard'); pg.goto(URL + '#progress')

        # the parents page
        pg.goto(URL + '#report'); pg.wait_for_selector('.weekCard')
        check('1' in pg.inner_text('.weekCard .wkLine'), 'the weekly card counts the rounds')
        check(pg.query_selector('.glanceCard .gl') is not None and len(pg.query_selector_all('details.repMore[open]')) == 0, 'the report opens with three numbers and long sections are closed')
        check(pg.evaluate("document.documentElement.scrollHeight") < 3300, 'the report is short on a phone')
        pg.click('details[data-more="skills"] > summary'); check(pg.is_visible('details.stage[open] .rskill >> nth=0'), 'opening the skill list shows skills')
        pg.click('details[data-more="skills"] > summary')
        check(pg.query_selector('.planCard') is not None and 'HK$78' in pg.inner_text('.planCard') and pg.query_selector('.planCard button, .planCard a[href]') is None, 'a plan preview with no buy button')
        pg.wait_for_timeout(1500); pg.screenshot(path=f'{shots}/parents.png', full_page=True)

        # rewards page
        pg.goto(URL + '#play'); pg.wait_for_selector('.rewardNote')
        pg.wait_for_timeout(1500); pg.screenshot(path=f'{shots}/rewards.png', full_page=True)

        # English, wide
        pg.goto(URL + '#home'); pg.click('[data-act="lang"]'); pg.wait_for_selector('.mission')
        check('Learning' in pg.inner_text('.topNav') and 'Rewards' in pg.inner_text('.topNav'), 'English nav')
        pg.set_viewport_size({'width': 1280, 'height': 900}); pg.wait_for_timeout(400)
        pg.screenshot(path=f'{shots}/learning-wide.png')
        b.close()
finally:
    server.terminate()
check(not errors, f'no page errors, got {errors[:3]}')
print('Flow UI checks passed' if not fails else f'{len(fails)} failed')
sys.exit(1 if fails else 0)
