import { test, expect } from "@playwright/test";
test("local dialogue in both languages with no remote requests", async ({
  page,
}) => {
  test.setTimeout(90000);
  await page.setViewportSize({ width: 800, height: 570 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  const turns = [];
  page.on("request", (r) => {
    if (r.url().includes("/turn/")) turns.push(r.url());
  });
  await page.addInitScript(() => {
    window.played = [];
    document.addEventListener(
      "playing",
      (e) => window.played.push(e.target.currentSrc),
      true,
    );
    const Original = window.Audio;
    window.Audio = class extends Original {
      constructor() {
        super();
        this.onplaying = () => window.played.push(this.currentSrc);
      }
    };
  });
  await page.goto("/");
  await page.locator("#start").click();
  await expect(page.locator("#guide")).toBeVisible();
  await page.keyboard.down("w");
  await expect(page.locator("#caption")).toContainText("Jayanta", {
    timeout: 25000,
  });
  await page.keyboard.up("w");
  for (const lang of ["en", "hi"]) {
    if (lang === "hi") await page.locator("#language").click();
    await page.locator("#talk").click();
    await expect(page.locator("#speaker")).toHaveAttribute(
      "data-portrait",
      "jayanta",
    );
    await expect(page.locator("#remote")).toBeHidden();
    await page.locator("#progress").click();
    await expect(page.locator("#reply")).toContainText(
      lang === "hi" ? "फूल" : "flowers",
    );
    await page.locator("#listen").click();
    await expect
      .poll(() => page.evaluate(() => window.played.join(" ")), {
        timeout: 10000,
      })
      .toContain(lang + "-progress.mp3");
    await page.locator("#silence").click();
    await page.keyboard.press("Escape");
  }
  expect(turns).toEqual([]);
});

test("consented speech draft is reviewed before classification", async ({
  page,
}) => {
  test.setTimeout(90000);
  await page.setViewportSize({ width: 800, height: 570 });
  // Use a synthetic silent track. Never activate a real microphone or provider.
  await page.addInitScript(() => {
    window.captures = 0;
    navigator.mediaDevices.getUserMedia = async () => {
      window.captures++;
      window.context = new AudioContext();
      window.recording = window.context.createMediaStreamDestination().stream;
      return window.recording;
    };
  });
  await page.route("**/turn/", async (route) => {
    const clip = route.request().postDataBuffer().includes('name="clip"');
    await route.fulfill({
      json: clip ? { draft: "How am I doing?" } : { intent: "progress" },
    });
  });
  await page.goto("/");
  await page.locator("#start").click();
  await expect(page.locator("#guide")).toBeVisible();
  await page.keyboard.down("w");
  await expect(page.locator("#caption")).toContainText("Jayanta", {
    timeout: 25000,
  });
  await page.keyboard.up("w");
  await page
    .locator("#conversation")
    .evaluate((el) => (el.dataset.enabled = "yes"));
  await page.locator("#talk").click();
  await expect(page.locator("#speaker")).toHaveAttribute(
    "data-portrait",
    "jayanta",
  );
  await expect(page.locator("#record")).toBeDisabled();
  expect(await page.evaluate(() => window.captures)).toBe(0);
  await page.locator("#consent").check();
  await page.locator("#record").click();
  await expect(page.locator("#record")).toContainText("Stop");
  await page.locator("#record").click();
  await expect(page.locator("#question")).toHaveValue("How am I doing?");
  expect(await page.evaluate(() => window.recording.active)).toBe(false);
  await page.locator("#send").click();
  await expect(page.locator("#reply")).toContainText("flowers");
  await page.locator("#record").click();
  await expect(page.locator("#record")).toContainText("Stop");
  await page.keyboard.press("Escape");
  await expect
    .poll(() => page.evaluate(() => window.recording.active))
    .toBe(false);
});
