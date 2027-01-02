"""The parent account in a real browser, as two devices. Google's button is replaced by a stand-in.

    TEST_DATABASE_URL=postgres://... node tests/account_server.mjs 8400 &
    python3 tests/account_ui.py http://127.0.0.1:8400 [screenshot-folder]
"""
import sys
from playwright.sync_api import sync_playwright

BASE = sys.argv[1]
SHOTS = sys.argv[2] if len(sys.argv) > 2 else None
FAKE_GOOGLE = """
window.google = { accounts: { id: {
  initialize(o) { this.cb = o.callback; },
  renderButton(el) {
    const b = document.createElement('button'); b.textContent = 'Sign in with Google'; b.id = 'fakeGoogle';
    b.onclick = async () => this.cb({ credential: await (await fetch('/test-token?who=mum')).text() });
    el.appendChild(b);
  },
} } };
"""


def open_device(browser, errors):
    context = browser.new_context(viewport={"width": 390, "height": 844})
    context.route("https://accounts.google.com/gsi/client", lambda r: r.fulfill(body=FAKE_GOOGLE, content_type="text/javascript"))
    page = context.new_page()
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.on("console", lambda m: m.type == "error" and errors.append(m.text))
    page.goto(BASE + "/?debug&accounts")
    return context, page


def shot(page, name):
    if SHOTS:
        page.wait_for_timeout(1500)  # let the entrance animation finish
        page.screenshot(path=f"{SHOTS}/{name}.png", full_page=True)


with sync_playwright() as p:
    browser = p.chromium.launch()
    errors = []

    # Device one: set a child up first, then sign in.
    _, one = open_device(browser, errors)
    one.click('[data-act="set-up"]')
    one.fill("#name", "Ming")
    one.click('[data-act="grade"][data-v="2"]')
    one.click('[data-act="welcome-go"]')
    one.goto(BASE + "/?debug&accounts#home")
    shot(one, "1-first-day")
    one.click('[data-act="account"]')
    one.wait_for_selector("#fakeGoogle")
    shot(one, "2-signed-out")
    one.click("#fakeGoogle")
    one.wait_for_selector("text=mum@example.com")
    one.wait_for_function("document.querySelector('[data-save-state]').textContent.length > 0 && !document.querySelector('[data-save-state]').textContent.includes('……')")
    shot(one, "3-signed-in")

    # Device two: nothing on it. Signing in from the welcome screen brings the child across.
    _, two = open_device(browser, errors)
    two.click('[data-act="account"]')
    two.wait_for_selector("#fakeGoogle")
    two.click("#fakeGoogle")
    two.wait_for_function("window.__hk && window.__hk.state.profile && window.__hk.state.profile.name === 'Ming'")
    two.wait_for_selector("text=mum@example.com")
    two.click('[data-act="account-back"]')
    shot(two, "4-second-device")

    # A change on device two reaches device one after a reload.
    two.evaluate("location.hash = '#home'")
    two.select_option('#langPick', 'en')
    two.wait_for_timeout(3500)
    one.reload()
    one.wait_for_function("window.__hk.state.lang === 'en'")

    # Still signed in after a reload, then sign out, sign in again and delete the account.
    one.evaluate("location.hash = '#account'")
    one.wait_for_selector("text=mum@example.com")
    one.click('[data-act="sign-out"]')
    one.wait_for_selector("#fakeGoogle")
    assert one.evaluate("window.__hk.state.profile.name") == "Ming"
    one.click("#fakeGoogle")
    one.wait_for_selector("text=mum@example.com")
    one.click('[data-act="account-delete-ask"]')
    shot(one, "5-delete-confirm")
    one.click('[data-act="account-delete-yes"]')
    one.wait_for_selector("text=Your account has been deleted")
    one.wait_for_selector("#fakeGoogle")
    assert one.evaluate("window.__hk.state.profile.name") == "Ming"

    one.goto(BASE + "/privacy.html")
    shot(one, "6-privacy")

    unexpected = [e for e in errors if "401" not in e]
    assert not unexpected, unexpected
    browser.close()
    print("Account browser checks passed.")
