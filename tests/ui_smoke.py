"""Drives the real UI in headless Chrome on a phone sized screen.

Usage  python3 tests/ui_smoke.py [shots_dir]
Needs  playwright for Python and a Chrome binary (CHROME_PATH, default /usr/bin/google-chrome).
"""
import os, sys, subprocess, time, json
from playwright.sync_api import sync_playwright

shots = sys.argv[1] if len(sys.argv) > 1 else '/tmp/hk-shots'
os.makedirs(shots, exist_ok=True)
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
server = subprocess.Popen([sys.executable, '-m', 'http.server', '8123', '--directory', root], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
time.sleep(1)
errors, fails = [], []

def check(cond, msg):
    if not cond:
        fails.append(msg); print('FAIL', msg)

def full_form(page):
    """The front page is a quick start. The full name-and-year form sits behind one link."""
    page.wait_for_selector('.quickStart, .welcome')
    if page.locator('[data-act="set-up"]').count():
        page.click('[data-act="set-up"]')
    page.wait_for_selector('.welcome')


def start_level(page):
    """The level finder sits above the skill map."""
    if not page.query_selector('.levelCard'):
        page.click('[data-act="go-progress"]')
    page.click('.levelCard [data-act="start-placement"]')


def leave_claw(page, then='.hero'):
    """A new child lands on the claw machine as a welcome gift. Skip it, or back out if this browser has no WebGL."""
    page.wait_for_selector('.hero, [data-claw="skip"], .clawCard [data-claw="back"]')
    if page.query_selector('[data-claw="skip"]'):
        page.click('[data-claw="skip"]')
    elif page.query_selector('.clawCard [data-claw="back"]'):
        page.click('.clawCard [data-claw="back"]')
    page.wait_for_selector(then)

def check_quiz_controls(page, *actions):
    for action in actions:
        button = page.locator(f'.quizFooter [data-act="{action}"]')
        bounds = button.bounding_box()
        viewport = page.evaluate('({width: innerWidth, height: innerHeight})')
        check(bool(bounds and bounds['x'] >= 0 and bounds['y'] >= 0
                   and bounds['x'] + bounds['width'] <= viewport['width'] + 1
                   and bounds['y'] + bounds['height'] <= viewport['height'] + 1),
              f'{action} should fit in the viewport without scrolling')


def answer(page, right):
    """Answer the current question right or wrong, as a child would, with the keypad or a tap."""
    q = page.evaluate('window.__hk.q')
    if q['kind'] == 'number':
        val = str(q['answer']) if right else str(q['answer'] + 7)
        for ch in val:
            page.click(f'.key[data-k="{"−" if ch == "-" else ch}"]')
    else:
        want = [c for c in q['choices'] if c['correct'] == right]
        page.click(f'.choice[data-id="{want[0]["id"]}"]')
    page.click('[data-act="check"]')

def wait_for_advance(page):
    page.wait_for_selector('.quizContent[data-phase="answer"], .result')


SPEECH_STUB = """
window.SpeechSynthesisUtterance = class {
    constructor(text) { this.text = text; }
};
window.testSpeech = { spoken: [], cancelled: 0 };
Object.defineProperty(window, 'speechSynthesis', { value: {
    getVoices: () => [{lang: 'yue-HK'}, {lang: 'en-GB'}],
    speak: (utterance) => {
        testSpeech.spoken.push({text: utterance.text, lang: utterance.lang});
        utterance.onstart();
    },
    cancel: () => { testSpeech.cancelled++; }
} });
"""

try:
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path=os.environ.get('CHROME_PATH', '/usr/bin/google-chrome'), headless=True, args=['--no-sandbox'])
        ctx = b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, is_mobile=True, has_touch=True)
        ctx.add_init_script(SPEECH_STUB)
        page = ctx.new_page()
        page.on('console', lambda m: errors.append(m.text) if m.type == 'error' else None)
        page.on('pageerror', lambda e: errors.append(str(e)))
        page.goto('http://localhost:8123/index.html?debug')
        # Quick start, in its own context: pick a year, pick a subject, and questions appear with no form.
        qc = b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, is_mobile=True, has_touch=True)
        qc.add_init_script(SPEECH_STUB)
        qs = qc.new_page()
        qs.on('pageerror', lambda e: errors.append(str(e)))
        qs.goto('http://localhost:8123/index.html?debug')
        qs.wait_for_selector('.quickStart')
        qs.wait_for_timeout(800)
        qs.screenshot(path=f'{shots}/00-quick-start.png')
        qs.goto('http://localhost:8123/index.html?debug#year/k1')
        qs.wait_for_selector('.startCard')
        qs.wait_for_timeout(800)
        qs.screenshot(path=f'{shots}/00-year-k1.png', full_page=True)
        qs.click('[data-year="4"]')
        qs.click('.startCard[data-id="english"]')
        qs.wait_for_selector('.qcard')
        check(qs.evaluate("location.hash") == '#quiz', 'a year and a subject should open a question')
        qc.close()
        full_form(page)
        page.screenshot(path=f'{shots}/01-welcome.png')

        page.fill('#name', 'Ming')
        page.click('[data-act="grade"][data-v="4"]')
        page.set_viewport_size({'width': 320, 'height': 568})
        check(page.locator('.starterPic .pic').inner_text() == '🌱', 'a new child should start as the sprout')
        check(page.locator('.picCard').count() == 0, 'a new child should not be offered other stickers')
        page.set_viewport_size({'width': 390, 'height': 844})
        page.click('[data-act="welcome-go"]')
        leave_claw(page)
        page.screenshot(path=f'{shots}/02-home.png', full_page=True)

        # Placement. Answer right for grade 4 and below, wrong above, to exercise probing.
        page.set_viewport_size({'width': 320, 'height': 568})
        start_level(page)
        page.wait_for_selector('.qcard')
        check_quiz_controls(page, 'unsure', 'check')
        speaker = page.locator('.quizPrompt [data-act="read-question"]')
        check(speaker.count() == 1 and not speaker.inner_text().strip() and speaker.get_attribute('aria-label'),
              'the question should have an icon-only speaker with an accessible label')
        page.click('[data-act="read-question"]')
        spoken = page.evaluate('testSpeech.spoken.at(-1)')
        check(spoken and spoken['lang'] == 'yue-HK' and spoken['text'], 'Chinese questions should select a Cantonese voice')
        page.click('[data-act="read-question"]')
        check(page.evaluate('testSpeech.cancelled') == 1, 'pressing Stop reading should cancel the current question')
        page.click('[data-act="read-question"]')
        n = 0
        while True:
            q = page.evaluate('window.__hk.q')
            if not q: break
            if n == 0:
                page.screenshot(path=f'{shots}/03-placement-q1.png')
                check(page.query_selector('#tbar') is None, 'placement has no countdown')
            answer(page, right=(q['grade'] <= 4))
            if n == 0:
                check(page.evaluate('testSpeech.cancelled') == 2, 'advancing the quiz should stop reading the previous question')
            n += 1
            check(n < 25, 'placement ran too long')
            if n >= 25: break
        page.wait_for_selector('.result')
        check(8 <= n <= 16, f'placement asked {n} questions')
        page.wait_for_timeout(1500)
        page.screenshot(path=f'{shots}/04-placement-result.png')
        st = page.evaluate('window.__hk.state')
        check(st['placements']['maths']['level'] == 4, f"placement level {st['placements']['maths']['level']}, expected 4")

        # Practice. Miss the first question to see the hint, then the retry.
        page.click('[data-act="start-practice"]')
        page.wait_for_selector('.qcard')
        check(page.query_selector('#tbar') is None, 'practice questions have no countdown')
        page.wait_for_timeout(1300)
        page.screenshot(path=f'{shots}/04b-practice.png')
        answer(page, right=False)
        page.wait_for_selector('.panel.hint')
        check_quiz_controls(page, 'retry')
        check(page.query_selector('[data-act="give-up"]') is None, 'the answer is not offered after one miss')
        page.screenshot(path=f'{shots}/05-hint.png', full_page=True)
        stuck = page.evaluate('window.__hk.q.id')
        page.wait_for_timeout(4000)
        check(page.query_selector('.panel.hint') is not None and page.evaluate('window.__hk.q.id') == stuck, 'a wrong answer waits instead of moving on')
        page.click('[data-act="retry"]')
        check(page.query_selector('.keepHint') is not None, 'the hint stays in view while trying again')
        def miss(pg):
            q = pg.evaluate('window.__hk.q')
            if q['kind'] == 'number': return answer(pg, right=False)
            pg.click('.choice[data-id]:not([disabled]):not([data-id="%s"])' % next(c['id'] for c in q['choices'] if c['correct']))
            pg.click('[data-act="check"]')
        miss(page)
        page.wait_for_selector('.panel.hint')
        check_quiz_controls(page, 'give-up', 'retry')
        check(page.evaluate('window.__hk.q.id') == stuck, 'a second miss stays on the same question')
        page.screenshot(path=f'{shots}/05b-second-miss.png', full_page=True)
        page.click('[data-act="retry"]')
        check_quiz_controls(page, 'check')
        page.screenshot(path=f'{shots}/05c-third-go.png')
        answer(page, right=True)
        page.wait_for_selector('.panel.ok')
        check(page.locator('.quizFooter .actions').count() == 0, 'Next should be hidden during feedback')
        page.screenshot(path=f'{shots}/06-recovered.png')
        check(page.query_selector('.panel.ok .rw.sp') is None, 'a right answer after the hint should not earn a streak bonus')
        wait_for_advance(page)
        seen_fix = False
        seen_bonus = False
        k = 0
        while k < 20:
            if not page.evaluate('window.__hk.q'): break
            if page.query_selector('.qcard.fix'): seen_fix = True
            answer(page, right=True)
            if page.query_selector('.panel.ok .rw.sp'):
                if not seen_bonus: page.screenshot(path=f'{shots}/06b-streak-bonus.png')
                seen_bonus = True
            wait_for_advance(page)
            k += 1
        check(seen_bonus, 'a run of right answers should show a streak bonus chip')
        check(seen_fix, 'a missed question should return as a fix-it question')
        page.wait_for_selector('.result')
        check(page.query_selector('.timeList') is not None, 'the round result lists the time on each question')
        times = page.evaluate('window.__hk.state').get('times', [])
        check(len(times) > 0 and all('secs' in x and 'slow' in x for x in times), 'question times should be kept in the record')
        page.wait_for_timeout(1500)
        page.screenshot(path=f'{shots}/07-round-result.png')
        check('⚡' in page.inner_text('.result'), 'the round result should mention fast answers')

        page.set_viewport_size({'width': 390, 'height': 844})

        # Language toggle and report.
        page.click('[data-act="report"]')
        page.wait_for_selector('.report')
        page.screenshot(path=f'{shots}/08-report-zh.png', full_page=True)
        page.select_option('#langPick', 'en')
        page.screenshot(path=f'{shots}/09-report-en.png', full_page=True)
        page.click('.brand')
        page.wait_for_selector('.hero')
        page.screenshot(path=f'{shots}/10-home-en.png', full_page=True)

        # Drill a single skill by tapping its tile.
        page.click('[data-act="go-progress"]')
        page.wait_for_selector('details.stage[open] .tile')
        page.eval_on_selector('details.stage[open] .tile', "el => el.scrollIntoView({ block: 'center' })")
        page.click('details.stage[open] .tile >> nth=0', force=True)
        page.wait_for_selector('.qcard')
        check('Skill practice' in page.inner_text('.qhead'), 'drill mode label')

        # A kindergarten child (K3 is grade 0, which must not be treated as 'no grade').
        ctx2 = b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, is_mobile=True, has_touch=True)
        k = ctx2.new_page()
        k.on('console', lambda m: errors.append(m.text) if m.type == 'error' else None)
        k.on('pageerror', lambda e: errors.append(str(e)))
        k.goto('http://localhost:8123/index.html?debug')
        full_form(k)
        check(k.is_disabled('[data-act="welcome-go"]'), 'start should be disabled until a class is picked')
        k.fill('#name', 'Elena')
        k.click('[data-act="grade"][data-v="0"]')
        check(not k.is_disabled('[data-act="welcome-go"]'), 'K3 should enable the start button')
        k.screenshot(path=f'{shots}/11-welcome-k3.png', full_page=True)
        k.click('[data-act="welcome-go"]')
        leave_claw(k)
        k.screenshot(path=f'{shots}/12-home-k3.png', full_page=True)
        start_level(k)
        k.wait_for_selector('.qcard')
        n = 0
        while True:
            q = k.evaluate('window.__hk.q')
            if not q: break
            if n < 3: k.screenshot(path=f'{shots}/13-k3-q{n + 1}.png')
            answer(k, right=(q['grade'] <= -1))
            n += 1
            if n >= 25: break
        k.wait_for_selector('.result')
        check(5 <= n <= 16, f'K3 placement asked {n} questions')
        lvl = k.evaluate('window.__hk.state')['placements']['maths']['level']
        check(lvl == -1, f'K3 child who answers right up to K2 should place at K2, got {lvl}')
        k.wait_for_timeout(1200)
        k.screenshot(path=f'{shots}/14-k3-result.png')
        k.click('[data-act="start-practice"]')
        k.wait_for_selector('.qcard')
        k.screenshot(path=f'{shots}/15-k3-practice.png')
        check(k.query_selector('#tbar') is None, 'kindergarten practice has no countdown')
        # Tap the pictures to count them, if this question has any.
        if len(k.query_selector_all('.vis .v-emoji span:not(.x)')) >= 2:
            k.click('.vis .v-emoji span:not(.x) >> nth=0', force=True)
            k.click('.vis .v-emoji span:not(.x) >> nth=1', force=True)
            check(k.inner_text('.vis .v-emoji span.tapped >> nth=1') != '' and k.get_attribute('.vis .v-emoji span.tapped >> nth=1', 'data-n') == '2', 'tapping pictures should number them')
        k.screenshot(path=f'{shots}/17-k3-tapped.png')
        # A secondary school child (S5): grouped class buttons, the minus key and a parent progress report.
        ctx3 = b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, is_mobile=True, has_touch=True)
        sc = ctx3.new_page()
        sc.on('console', lambda m: errors.append(m.text) if m.type == 'error' else None)
        sc.on('pageerror', lambda e: errors.append(str(e)))
        sc.goto('http://localhost:8123/index.html?debug')
        full_form(sc)
        check(len(sc.query_selector_all('.pillgroup')) == 3, 'class buttons should be grouped into three stages')
        sc.fill('#name', 'Kit')
        sc.click('[data-act="grade"][data-v="11"]')
        sc.screenshot(path=f'{shots}/20-welcome-s5.png', full_page=True)
        sc.click('[data-act="welcome-go"]')
        leave_claw(sc)
        sc.wait_for_selector('.startGrid')
        sc.click('[data-act="go-progress"]')
        sc.wait_for_selector('details.stage')
        check(sc.query_selector('details.stage[data-stage="ms"][open]') is not None, 'the secondary stage should be open for an S5 child')
        sc.click('[data-act="home"]')
        sc.wait_for_selector('.startGrid')
        check(sc.query_selector('details.stage[data-stage="mp"][open]') is None, 'the primary stage should start closed for an S5 child')
        check(sc.query_selector('.floaters') is None, 'nothing should drift behind the page')
        sc.wait_for_timeout(1800)
        sc.screenshot(path=f'{shots}/21-home-s5.png', full_page=True)
        start_level(sc)
        sc.wait_for_selector('.qcard')
        n = 0
        while True:
            q = sc.evaluate('window.__hk.q')
            if not q: break
            if n < 3: sc.screenshot(path=f'{shots}/22-s5-q{n + 1}.png')
            answer(sc, right=(q['grade'] <= 10))
            n += 1
            if n >= 25: break
        sc.wait_for_selector('.result')
        check(8 <= n <= 16, f'S5 placement asked {n} questions')
        lvl = sc.evaluate('window.__hk.state')['placements']['maths']['level']
        check(lvl == 10, f'S5 child who answers right up to S4 should place at S4, got {lvl}')
        # Directed numbers drill, so some answers are negative and need the minus key.
        sc.click('[data-act="home"]') if sc.query_selector('[data-act="home"]') else sc.click('.brand')
        sc.wait_for_selector('.hero')
        sc.click('[data-act="go-progress"]')
        sc.wait_for_selector('.tile[data-id="s1-directed"]')
        sc.click('.tile[data-id="s1-directed"]')
        sc.wait_for_selector('.qcard')
        typed_neg = False
        for _ in range(8):
            q = sc.evaluate('window.__hk.q')
            if not q: break
            if q['kind'] == 'number' and q['answer'] < 0:
                typed_neg = True
                sc.screenshot(path=f'{shots}/23-minus-key.png')
            answer(sc, right=True)
            wait_for_advance(sc)
        check(typed_neg, 'the directed numbers drill should include a negative answer typed with the minus key')
        sc.goto('http://localhost:8123/index.html?debug#report')
        sc.wait_for_selector('.report')
        check(sc.locator('.evidenceCard').is_visible(), 'the S5 report should show progress by topic')
        sc.wait_for_timeout(1800)
        sc.screenshot(path=f'{shots}/24-report-s5.png', full_page=True)
        # Several children in one browser: add a second child, switch back and forth, progress stays separate.
        sc.goto('http://localhost:8123/index.html?debug')
        sc.wait_for_selector('.hero')
        xp_kit = sc.get_attribute('.stat b >> nth=0', 'data-to')
        check(len(sc.query_selector_all('.kid:not(.add)')) == 1, 'one child chip before adding another')
        sc.click('[data-act="add-child"]')
        full_form(sc)
        sc.click('[data-act="cancel-edit"]')
        sc.wait_for_selector('.hero')
        check(len(sc.query_selector_all('.kid:not(.add)')) == 1, 'cancelling a new child should leave one chip')
        check('Kit' in sc.inner_text('.kid.on') or 'Kit' in sc.inner_text('.kid.on'), 'cancelling should return to the first child')
        sc.click('[data-act="add-child"]')
        full_form(sc)
        sc.fill('#name', 'Elena')
        sc.click('[data-act="grade"][data-v="2"]')
        sc.click('[data-act="welcome-go"]')
        leave_claw(sc)
        check(len(sc.query_selector_all('.kid:not(.add)')) == 2, 'two child chips after adding Elena')
        check('Elena' in sc.inner_text('.kid.on'), 'the new child should be active')
        check(sc.evaluate('window.__hk.state.xp') == 0, 'the new child should start with no XP')
        sc.reload()
        sc.wait_for_selector('.hero')
        check('Elena' in sc.inner_text('.kid.on'), 'the active child should survive a reload')
        sc.click('.kid:not(.on):not(.add)')
        sc.wait_for_selector('.hero')
        check('Kit' in sc.inner_text('.kid.on'), 'tapping the other chip should switch child')
        check(sc.get_attribute('.stat b >> nth=0', 'data-to') == xp_kit and xp_kit != '0', 'the first child keeps their own XP')
        sc.click('[data-act="reset-ask"]'); sc.click('[data-act="reset-yes"]')
        sc.wait_for_selector('.hero')
        check(len(sc.query_selector_all('.kid:not(.add)')) == 1 and 'Elena' in sc.inner_text('.kid.on'), 'clearing one child should leave the other')
        sc.wait_for_timeout(1500)
        sc.screenshot(path=f'{shots}/25-kids.png')

        # Chinese and English. For each case a new child picks a grade, switches subject, runs the
        # placement and one practice round, and the report is opened for that subject.
        for tag, grade, subject, shotn in [('k1', '-2', 'chinese', 30), ('k3', '0', 'english', 32), ('p4', '4', 'english', 34), ('s5', '11', 'chinese', 36), ('s5', '11', 'english', 38), ('s2', '8', 'chinese', 40)]:
            lc = b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, is_mobile=True, has_touch=True)
            lg = lc.new_page()
            lg.on('console', lambda m: errors.append(m.text) if m.type == 'error' else None)
            lg.on('pageerror', lambda e: errors.append(str(e)))
            lg.goto('http://localhost:8123/index.html?debug')
            full_form(lg)
            lg.fill('#name', 'Lang')
            lg.click(f'[data-act="grade"][data-v="{grade}"]')
            lg.click('[data-act="welcome-go"]')
            leave_claw(lg)
            lg.click('[data-act="go-progress"]'); lg.wait_for_selector('.levelCard')
            check(lg.query_selector(f'.subj[data-id="{subject}"]') is not None, f'{tag}: subject tab for {subject} should exist')
            lg.click(f'.subj[data-id="{subject}"]')
            lg.wait_for_selector(f'.subj.on[data-id="{subject}"]')
            check(lg.query_selector(f'.subj.on[data-id="{subject}"]') is not None, f'{tag}: {subject} tab should be selected')
            lg.screenshot(path=f'{shots}/{shotn}-{tag}-home.png', full_page=True)
            start_level(lg)
            lg.wait_for_selector('.qcard')
            n = 0
            while True:
                q = lg.evaluate('window.__hk.q')
                if not q: break
                check(q['kind'] == 'choice', f'{tag}: language questions are multiple choice')
                check(len(q['choices']) >= 3, f'{tag}: needs at least three choices')
                if n < 2: lg.screenshot(path=f'{shots}/{shotn + 1}-{tag}-q{n + 1}.png')
                answer(lg, right=(q['grade'] <= int(grade)))
                n += 1
                if n > 40: break
            check(n >= 6, f'{tag}: placement should ask several questions, asked {n}')
            lg.wait_for_selector('[data-act="start-practice"]')
            st = lg.evaluate('window.__hk.state')
            check(st['placements'].get(subject) is not None, f'{tag}: placement should be saved for {subject}')
            others = [k for k in st['placements'] if k != subject]
            check(not others, f'{tag}: no placement for other subjects, found {others}')
            lg.click('[data-act="start-practice"]')
            lg.wait_for_selector('.qcard')
            lg.screenshot(path=f'{shots}/{shotn + 1}-{tag}-practice.png')
            answer(lg, right=False)
            lg.wait_for_selector('.panel.hint')
            lg.screenshot(path=f'{shots}/{shotn + 1}-{tag}-hint.png', full_page=True)
            lg.click('[data-act="retry"]')
            answer(lg, right=True)
            lg.wait_for_selector('.panel.ok')
            wait_for_advance(lg)
            for i in range(30):
                if not lg.evaluate('window.__hk.q'): break
                answer(lg, right=True)
                wait_for_advance(lg)
            lg.wait_for_selector('.result')
            lg.goto('http://localhost:8123/index.html?debug#report')
            lg.wait_for_selector('.report, .hero, .welcome, .quickStart')
            lg.wait_for_timeout(600)
            lg.screenshot(path=f'{shots}/{shotn + 1}-{tag}-report.png', full_page=True)
            lc.close()

        # The buddy. Practice earns coins, the shop spends them, and the choices stay saved.
        bc = b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, is_mobile=True, has_touch=True)
        bp = bc.new_page()
        bp.on('console', lambda m: errors.append(m.text) if m.type == 'error' else None)
        bp.on('pageerror', lambda e: errors.append(str(e)))
        bp.goto('http://localhost:8123/index.html?debug')
        full_form(bp)
        bp.fill('#name', 'Pet')
        bp.click('[data-act="grade"][data-v="3"]')
        bp.click('[data-act="welcome-go"]')
        leave_claw(bp)
        bp.wait_for_selector('.rewardsCard')
        check(bp.evaluate('window.__hk.state')['buddy']['coins'] == 0, 'a new player starts with no coins')
        bp.click('[data-act="go-progress"]'); bp.click('.levelCard [data-act="start-practice"]')
        bp.wait_for_selector('.qcard')
        answer(bp, right=True)
        bp.wait_for_selector('.panel.ok')
        check(bp.query_selector('.rw.cn') is not None, 'a right answer should show the coins earned')
        coins_now = bp.evaluate('window.__hk.state')['buddy']['coins']
        check(coins_now >= 2, f'a first try right answer earns at least 2 coins, got {coins_now}')
        wait_for_advance(bp)
        for i in range(30):
            if not bp.evaluate('window.__hk.q'): break
            answer(bp, right=True)
            wait_for_advance(bp)
        bp.wait_for_selector('.result')
        check(bp.query_selector('.coinline') is not None, 'the result screen should show coins earned')
        st = bp.evaluate('window.__hk.state')
        check(st['buddy']['coins'] >= 5 + coins_now, 'the daily bonus should be paid on the first round of the day')
        bp.click('.result [data-act="go-play"]')
        bp.wait_for_selector('.gameCard')
        check(bp.locator('.gameCard').count() == 4, 'the rewards page should offer the three games and the shop')
        check(bp.locator('.pet, .scene, .foodTile').count() == 0, 'there should be no pet room or food')
        bp.screenshot(path=f'{shots}/44-rewards.png', full_page=True)
        # An old profile that stored an animal shows a Hong Kong sticker instead.
        bp.evaluate("""() => { const k = Object.keys(localStorage).find(x => x.startsWith('hklearn.p.')); const d = JSON.parse(localStorage.getItem(k)); d.profile.avatar = '🦊'; localStorage.setItem(k, JSON.stringify(d)); }""")
        bp.reload()
        bp.wait_for_selector('.gameCard')
        check(bp.locator('.meButton .pic').inner_text() == '⛴️', 'an old animal avatar should show as the matching sticker')
        # The sticker shop: points unlock shelves and coins buy from them.
        bp.evaluate("""() => { const k = Object.keys(localStorage).find(x => x.startsWith('hklearn.p.')); const d = JSON.parse(localStorage.getItem(k)); d.xp = 50; d.buddy.coins = 45; localStorage.setItem(k, JSON.stringify(d)); location.hash = '#play/shop'; }""")
        bp.reload()
        bp.wait_for_selector('.shopPage')
        check(bp.locator('[data-v="🏔️"]').is_disabled(), 'a silver sticker should stay locked below 300 points')
        bp.click('[data-v="🧋"]')
        check(bp.locator('.meButton .pic').inner_text() == '🧋', 'a bought sticker should become the picture')
        check(bp.locator('[data-v="🥟"]').is_disabled(), 'a sticker that costs more than the coins left should not be bought')
        check(bp.locator('.vouchers .picCard').count() == 3 and bp.locator('.vouchers .picCard:enabled').count() == 0,
              'the three vouchers should show but not be claimable yet')
        bp.screenshot(path=f'{shots}/45-shop.png', full_page=True)

        bp.goto('http://localhost:8123/index.html#speak')
        bp.wait_for_selector('.speakLine')
        first_line = bp.locator('.speakLine').inner_text()
        bp.click('[data-act="s-next"]')
        check(bp.locator('.speakLine').inner_text() != first_line, 'the next speaking line should show')
        bp.screenshot(path=f'{shots}/46-speak.png', full_page=True)

        # Charts keep their real heights. A stray stylesheet rule once squashed every bar to the same thin strip.
        bp.goto('http://localhost:8123/index.html?debug')
        bp.wait_for_selector('.rewardsCard')
        heights = bp.evaluate("""async () => {
          const m = await import('./js/visuals.js');
          const host = document.createElement('div');
          host.innerHTML = m.renderVisual({ type: 'barchart', max: 400, step: 50, bars: [{ label: 'A', value: 40 }, { label: 'B', value: 360 }] }, 'en')
            + m.renderVisual({ type: 'bars', dir: 'v', items: [{ label: 'A', len: 2 }, { label: 'B', len: 8 }] }, 'en');
          document.body.appendChild(host);
          const out = [...host.querySelectorAll('rect.bar')].map(r => [Number(r.getAttribute('height')), r.getBoundingClientRect().height]);
          host.remove();
          return out;
        }""")
        for want, got in heights:
            check(0.6 < got / want < 2.0, f'a chart bar should be drawn about {want:.0f} tall (scaled), was {got:.0f}')
        bc.close()
        b.close()
finally:
    server.terminate()

print('console errors:', errors or 'none')
if errors: fails.append('console errors')
print('UI smoke test', 'FAILED' if fails else 'passed')
sys.exit(1 if fails else 0)
