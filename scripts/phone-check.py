import argparse
from pathlib import Path

from playwright.sync_api import expect, sync_playwright

parser = argparse.ArgumentParser()
parser.add_argument("--port", type=int, default=4173)
parser.add_argument("--chrome", help="Path to local Chrome")
parser.add_argument("--screenshots", type=Path, default=Path("docs/screenshots"))
args = parser.parse_args()
url = f"http://127.0.0.1:{args.port}/wishlist/"
shots = args.screenshots
shots.mkdir(parents=True, exist_ok=True)


def check(name):
    page.evaluate("Promise.all([...document.images].map(img => img.decode()))")
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth"), name
    if width == 390:
        page.screenshot(path=shots / f"{name}-390.png", full_page=True)


with sync_playwright() as playwright:
    browser = playwright.chromium.launch(executable_path=args.chrome)
    for width in [390, 320]:
        errors = []
        context = browser.new_context(
            viewport={"width": width, "height": 844},
            is_mobile=True, has_touch=True, reduced_motion="reduce",
        )
        context.route("https://docs.google.com/**", lambda route: route.abort())
        page = context.new_page()
        page.on("pageerror", lambda error: errors.append(str(error)))
        page.goto(url)
        expect(page.get_by_text("Showing saved data")).to_be_visible()
        expect(page.locator(".list article")).to_have_count(3)
        check("home")
        page.locator(".expand").first.click()
        expect(page.locator(".children .row")).to_have_count(3)
        check("chair-group")
        page.locator(".children a").nth(1).click()
        expect(page.locator(".offer")).to_have_count(4)
        expect(page.get_by_text("1 check", exact=True)).to_have_count(4)
        check("detail")
        page.locator('nav a[href="#/deals"]').click()
        expect(page.get_by_text("No active deals right now")).to_be_visible()
        check("deals")
        page.locator('nav a[href="#/coupons"]').click()
        expect(page.get_by_text("No coupons right now")).to_be_visible()
        check("coupons")
        page.locator('nav a[href="#/"]').click()
        page.locator(".expand").nth(1).click()
        expect(page.get_by_text("Price unverified")).to_be_visible()
        page.locator(".expand").nth(1).click()
        page.locator(".list > article > .row .buy").click()
        page.get_by_role("switch").check()
        expect(page.locator(".list article")).to_have_count(2)
        check("bought-filter")
        page.evaluate("navigator.serviceWorker.ready")
        page.wait_for_function("navigator.serviceWorker.controller !== null")
        context.set_offline(True)
        page.reload()
        expect(page.locator('.buy[aria-pressed=true]')).to_have_count(1)
        page.locator(".expand").first.click()
        expect(page.locator(".children .row")).to_have_count(3)
        page.evaluate("Promise.all([...document.images].map(img => img.decode()))")
        assert page.evaluate("[...document.images].every(img => img.complete && img.naturalWidth)")
        assert not errors, errors
        context.close()
        print(f"Passed layout, bought persistence and offline checks at {width}px")
    browser.close()
