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


def check(name, night=False, full_page=True):
    page.evaluate("document.fonts.ready")
    assert page.evaluate("""() => ['400', '700'].every(weight =>
        [...document.fonts].some(font => font.weight === weight && font.status === 'loaded'))""")
    colors = page.evaluate("""() => {
        const root = document.documentElement;
        const style = getComputedStyle(root);
        return [root.dataset.theme, style.backgroundColor, style.color,
                getComputedStyle(document.querySelector('nav')).borderBottomColor,
                document.querySelector('meta[name="theme-color"]').content];
    }""")
    black, white = "rgb(0, 0, 0)", "rgb(255, 255, 255)"
    expected = (["night", black, white, white, "#000000"] if night
                else ["day", white, black, black, "#ffffff"])
    assert colors == expected, (name, colors)
    page.evaluate("Promise.all([...document.images].map(img => img.decode()))")
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth"), name
    if width == 390 and name:
        page.screenshot(path=shots / f"{name}-390.png", full_page=full_page)


with sync_playwright() as playwright:
    browser = playwright.chromium.launch(executable_path=args.chrome)
    for width in [390, 320]:
        errors = []
        context = browser.new_context(
            viewport={"width": width, "height": 844},
            timezone_id="America/Indiana/Indianapolis", color_scheme="light",
            is_mobile=True, has_touch=True, reduced_motion="reduce",
        )
        context.route("https://docs.google.com/**", lambda route: route.abort())
        page = context.new_page()
        page.on("pageerror", lambda error: errors.append(str(error)))
        page.clock.set_fixed_time("2026-12-30T12:00:00-05:00")
        page.goto(url)
        expect(page.get_by_text("Saved data")).to_be_visible()
        expect(page.locator(".list article")).to_have_count(3)
        check("home")
        page.wait_for_function("navigator.serviceWorker.controller !== null", timeout=10000)
        single = page.locator(".list > article > .row")
        removed = page.locator(".removed-link")
        undo = page.get_by_role("button", name="Undo")
        expect(removed).to_have_count(0)
        single.evaluate("row => row.scrollIntoView({block:'center'})")
        check("remove-card", full_page=False)
        single.locator(".remove").click()
        expect(single).to_have_count(0)
        expect(removed).to_have_text("Removed (1) →")
        expect(undo).to_be_visible()
        check("remove-undo", full_page=False)
        link = removed.bounding_box()
        assert link["y"] + link["height"] <= page.locator("[role=status]").bounding_box()["y"]
        undo.click()
        expect(single).to_be_visible()
        expect(removed).to_have_count(0)
        page.locator(".group-head .remove").first.click()
        expect(removed).to_have_text("Removed (3) →")
        expect(undo).to_be_visible()
        expect(undo).to_be_hidden(timeout=7500)
        page.reload()
        expect(page.locator(".expand")).to_have_count(1)
        removed.click()
        restore = page.locator("[data-restore]")
        expect(restore).to_have_count(3)
        check("removed-list")
        for remaining in [2, 1, 0]:
            restore.first.click()
            expect(restore).to_have_count(remaining)
        page.locator(".back").click()
        expect(page.locator(".list article")).to_have_count(3)
        page.clock.set_fixed_time("2026-12-30T19:00:00-05:00")
        page.reload()
        expect(page.get_by_text("Saved data")).to_be_visible()
        check("home-night", night=True)
        page.locator(".expand").first.click()
        page.locator(".children .remove").first.click()
        expect(page.locator(".children .row")).to_have_count(2)
        expect(undo).to_be_visible()
        expect(page.locator("[role=status]")).to_have_css("background-color", "rgb(255, 255, 255)")
        expect(undo).to_have_css("color", "rgb(0, 0, 0)")
        undo.click()
        page.clock.set_fixed_time("2026-12-30T12:00:00-05:00")
        page.reload()
        expect(page.get_by_text("Saved data")).to_be_visible()
        page.locator(".expand").first.click()
        expect(page.locator(".children .row")).to_have_count(3)
        check("chair-group")
        page.locator(".children a").nth(1).click()
        expect(page.locator(".offer")).to_have_count(4)
        expect(page.get_by_text("1 check", exact=True)).to_have_count(4)
        check("detail")
        photo = page.locator(".hero img")
        bounds = photo.bounding_box()
        # Compare the image interior, excluding fractional pixels on the page edge.
        clip = {key: int(value) + (1 if key in ("x", "y") else -2)
                for key, value in bounds.items()}
        day_photo = page.screenshot(clip=clip)
        page.emulate_media(color_scheme="dark")
        expect(page.locator("html")).to_have_attribute("data-theme", "night")
        check("detail-night", night=True)
        assert page.screenshot(clip=clip) == day_photo, "Night mode changed the product photo"
        detail_url = page.url
        page.locator(".hero .remove").click()
        expect(page).to_have_url(url + "#/")
        page.goto(detail_url)
        expect(page).to_have_url(url + "#/")
        expect(page.locator(".hero")).to_have_count(0)
        undo.click()
        page.emulate_media(color_scheme="light")
        expect(page.locator("html")).to_have_attribute("data-theme", "day")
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
        context.set_offline(True)
        page.clock.set_fixed_time("2026-12-30T19:00:00-05:00")
        page.reload()
        expect(page.locator('.buy[aria-pressed=true]')).to_have_count(1)
        check(None, night=True)
        page.locator(".expand").first.click()
        expect(page.locator(".children .row")).to_have_count(3)
        page.evaluate("Promise.all([...document.images].map(img => img.decode()))")
        assert page.evaluate("[...document.images].every(img => img.complete && img.naturalWidth)")
        assert not errors, errors
        context.close()
        print(f"Passed layout, removal, bought persistence and offline checks at {width}px")
    browser.close()
