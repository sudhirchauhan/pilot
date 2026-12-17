"""Run against Django's isolated local server."""
import os

from django.contrib.staticfiles.testing import StaticLiveServerTestCase
from playwright.sync_api import expect, sync_playwright


class LaunchTests(StaticLiveServerTestCase):
    """Guest journeys with fresh browser contexts."""

    def setUp(self):
        """Open the public page with keyboard focus at the beginning."""
        driver = sync_playwright().start()
        self.addCleanup(driver.stop)
        browser = driver.chromium.launch(executable_path=os.getenv("CHROMIUM_PATH"))
        self.addCleanup(browser.close)
        self.page = browser.new_page(reduced_motion="reduce")
        self.page.goto(self.live_server_url)
        self.button = self.page.locator("#launch")
        self.gate = self.page.get_by_role("heading", name="City gate")

    def test_keyboard(self):
        """Disconnect during play and require an explicit resume."""
        expect(self.page).to_have_title("Explore Ayodhya | Code Yatra · Episode 1")
        expect(self.page.locator('meta[name=description]')).to_have_count(1)
        expect(self.page.locator('link[rel=canonical]')).to_have_attribute("href", self.live_server_url + "/")
        self.page.keyboard.press("Tab")
        expect(self.button).to_be_focused()
        self.page.keyboard.press("Enter")
        expect(self.gate).to_be_visible()
        self.page.context.set_offline(True)
        expect(self.button).to_have_text("Retry")
        self.page.context.set_offline(False)
        self.button.press("Enter")
        expect(self.button).to_have_text("Resume")
        expect(self.gate).to_be_hidden()
        self.button.press("Enter")
        expect(self.gate).to_be_visible()
        self.page.get_by_text("Exit").press("Enter")
        expect(self.button).to_have_text("Start as guest")

    def test_cached_page(self):
        """An already loaded page and a replayed confirmation cannot grant access."""
        self.page.context.set_offline(True)
        self.button.click()
        expect(self.button).to_have_text("Retry")
        self.page.context.set_offline(False)
        self.page.route("**/play/check/**", lambda route: route.fulfill(
            status=204, headers={"X-Play-Nonce": "0" * 32}))
        self.button.click()
        expect(self.button).to_have_text("Retry")
        expect(self.gate).to_be_hidden()

    def test_heartbeat(self):
        """Simulate service failure while the browser remains online."""
        self.button.click()
        expect(self.gate).to_be_visible()
        self.page.route("**/play/check/**", lambda route: route.fulfill(status=503))
        expect(self.button).to_have_text("Retry", timeout=8000)
        expect(self.gate).to_be_hidden()

    def test_timeout(self):
        """A stalled service leaves the guest able to retry."""
        self.page.evaluate("""() => {
            window.fetch = (_, {signal}) => new Promise((resolve, reject) => {
                signal.addEventListener("abort", () => reject(signal.reason));
            });
        }""")
        self.button.click()
        expect(self.button).to_have_text("Retry", timeout=6000)

    def test_background(self):
        """Simulate the browser hiding and restoring the document."""
        self.button.click()
        expect(self.gate).to_be_visible()
        self.page.evaluate("""() => {
            Object.defineProperty(document, "hidden", {value: true, configurable: true});
            document.dispatchEvent(new Event("visibilitychange"));
            delete document.hidden;
            document.dispatchEvent(new Event("visibilitychange"));
        }""")
        expect(self.button).to_have_text("Retry")
        expect(self.gate).to_be_hidden()

    def test_avenue(self):
        """Walk, preview, change stock, restore and reconnect after a step."""
        def choose(name):
            """Activate a named control by keyboard."""
            self.page.get_by_role("button", name=name, exact=True).press("Enter")

        choose("Start as guest")
        choose("Inspect banner")
        choose("Greet guard")
        choose("Walk to avenue")
        choose("Inspect bed")
        choose("Preview")
        expect(self.page.get_by_text("Preview · Yellow → Red → Yellow")).to_be_visible()
        choose("Step")
        self.page.context.set_offline(True)
        expect(self.button).to_have_text("Retry")
        self.page.context.set_offline(False)
        choose("Retry")
        choose("Resume")
        expect(self.page.get_by_text("Flower bed · Yellow → Empty → Empty")).to_be_visible()
        self.page.reload()
        choose("Start as guest")
        expect(self.page.get_by_text("Baskets · Yellow 2")).to_be_visible()
        choose("Try U1")
        choose("Accept change")
        choose("Run")
        expect(self.page.get_by_text("Flower bed · Yellow → Empty → Empty")).to_be_visible()
        self.page.locator("#edit2").select_option("White")
        choose("Run")
        expect(self.page.get_by_text("Flower bed · Yellow → Red → White")).to_be_visible()
        choose("Restore plan")
        choose("Run")
        expect(self.page.get_by_text("Flower bed · Yellow → Red → Yellow")).to_be_visible()
        choose("Walk to gate")
        expect(self.page.get_by_text("Journal · City banner discovered")).to_be_visible()

    def test_skip(self):
        """Skip greeting and decline a change on a narrow viewport."""
        self.page.set_viewport_size({"width": 375, "height": 700})
        for label in ["Start as guest", "Skip greeting", "Walk to avenue", "Try U1",
                      "Keep baskets", "Yellow", "Run"]:
            self.page.get_by_role("button", name=label, exact=True).click()
        expect(self.page.get_by_text("Flower bed · Yellow → Red → Yellow")).to_be_visible()
