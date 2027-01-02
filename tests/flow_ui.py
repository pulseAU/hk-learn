"""Checks the Learning, Rewards and Parents flow: status bar, progress page, weekly card.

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
        pg.goto(URL + '#welcome'); pg.click('[data-act="set-up"]'); pg.wait_for_selector('[data-act="grade"]')
        pg.fill('#name', 'Mia'); pg.click('[data-act="grade"][data-v="4"]'); pg.click('[data-act="welcome-go"]')
        pg.wait_for_selector('[data-claw="insert"]', timeout=20000); pg.click('[data-claw="skip"]')
        pg.goto(URL + '#home'); pg.wait_for_selector('.startGrid')
        check(pg.query_selector('.mission, .firstDay') is None, 'the front page opens on the subjects')
        check(len(pg.query_selector_all('.hero .startCard')) == 6, 'six subjects to start')
        check(pg.inner_text('.homeYears .pill.on') == '小四', 'the year starts at the child\'s own')
        check(pg.eval_on_selector('.homeYears', 'e => e.getBoundingClientRect().bottom') < pg.eval_on_selector('.startGrid', 'e => e.getBoundingClientRect().top'), 'the year comes before the subjects')
        pg.click('[data-pick="s"]'); check(len(pg.query_selector_all('.hero .startCard')) == 3, 'secondary years have three subjects')
        pg.click('[data-pick="p"]'); pg.click('.homeYears [data-pick="2"]')
        pg.click('.hero .startCard[data-id="maths"]'); pg.wait_for_selector('.qcard')
        check('小二' in pg.inner_text('.qhead .mode'), 'the subject starts at the chosen year')
        pg.goto(URL + '#home'); pg.wait_for_selector('.startGrid')
        check(pg.inner_text('.homeYears .pill.on') in ('小二', '小四'), 'a year is still selected')

        names = pg.inner_text('.topNav')
        check('學習' in names and '獎勵' in names and '主頁' not in names and '遊樂場' not in names, f'nav is Learning and Rewards, got {names!r}')
        check(len(pg.query_selector_all('.statusBar .sbChip')) == 2, 'two status chips')
        check(pg.query_selector('.tile') is None and pg.query_selector('.stickers') is None, 'the skill map and stickers are not on the Learning page')
        check('<svg' not in pg.inner_text('body'), 'no raw markup shows on the Learning page')
        pg.wait_for_timeout(1500); pg.screenshot(path=f'{shots}/learning.png', full_page=True)

        # one tap starts the questions
        pg.click('.hero .startCard[data-id="english"]'); pg.wait_for_selector('.qcard')
        run_round(pg)
        st = pg.evaluate('window.__hk.state')
        check(sum(v['rounds'] for v in st['log'].values()) == 1, 'the round is in the weekly log')
        pg.click('[data-act="home"]'); pg.wait_for_selector('.startGrid')

        # the progress page
        pg.click('[data-act="go-progress"]'); pg.wait_for_selector('.gradeRow.mine .tile')
        check('on' in (pg.get_attribute('.topNav .navBtn[data-act="home"]', 'class') or ''), 'the skill map lives on the progress page, under Learning')
        pg.click('.gradeRow.mine .tile >> nth=0'); pg.wait_for_selector('.qcard'); pg.goto(URL + '#progress')

        # the parents page
        pg.goto(URL + '#report'); pg.wait_for_selector('.weekCard')
        check('1' in pg.inner_text('.weekCard .wkLine'), 'the weekly card counts the rounds')
        check(pg.query_selector('.glanceCard .gl') is not None and len(pg.query_selector_all('details.repMore[open]')) == 0, 'the report opens with three numbers and long sections are closed')
        check(pg.evaluate("document.documentElement.scrollHeight") < 3300, 'the report is short on a phone')
        pg.click('details[data-more="skills"] > summary'); check(pg.is_visible('details.stage[open] .rskill >> nth=0'), 'opening the skill list shows skills')
        pg.click('details[data-more="skills"] > summary')
        check(pg.query_selector('.planCard') is None, 'no price preview')
        pg.wait_for_timeout(1500); pg.screenshot(path=f'{shots}/parents.png', full_page=True)

        # rewards page
        pg.goto(URL + '#play'); pg.wait_for_selector('.rewardNote')
        pg.wait_for_timeout(1500); pg.screenshot(path=f'{shots}/rewards.png', full_page=True)

        # English, wide
        pg.goto(URL + '#home'); pg.select_option('#langPick', 'en'); pg.wait_for_selector('.startGrid')
        check('Learn' in pg.inner_text('.topNav') and 'Rewards' in pg.inner_text('.topNav'), 'English nav')
        pg.set_viewport_size({'width': 1280, 'height': 900}); pg.wait_for_timeout(400)
        pg.screenshot(path=f'{shots}/learning-wide.png')
        b.close()
finally:
    server.terminate()
check(not errors, f'no page errors, got {errors[:3]}')
print('Flow UI checks passed' if not fails else f'{len(fails)} failed')
sys.exit(1 if fails else 0)
