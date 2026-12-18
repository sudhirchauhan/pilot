import { test, expect } from "@playwright/test";
test("switch appearance without resetting the visit", async ({
  page,
}, info) => {
  await page.setViewportSize({ width: 840, height: 560 });
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("/?profile");
  await expect(page.locator("#intro")).toHaveCSS(
    "background-image",
    /arrival.png/,
  );
  await page.screenshot({ path: info.outputPath("arrival.png") });
  await page.locator("#start").click();
  await expect(page.locator("#guide")).toBeVisible();
  await expect(page.locator("#world")).toHaveAttribute(
    "data-rig0",
    "dawn-jayanta.glb",
  );
  await expect(page.locator("#world")).toHaveAttribute(
    "data-rig1",
    "dawn-malati.glb",
  );
  await page.screenshot({ path: info.outputPath("gate.png") });
  await page.keyboard.down("w");
  await expect(page.locator("#caption")).toContainText("Jayanta", {
    timeout: 18000,
  });
  await page.keyboard.up("w");
  await expect(page.locator("#world")).toHaveAttribute(
    "data-fps",
    /^[0-9]+[.][0-9]$/,
  );
  console.log(
    "Gate sample",
    await page.locator("#world").evaluate((node) => ({ ...node.dataset })),
  );
  await page.keyboard.down("ArrowLeft");
  await page.waitForTimeout(430);
  await page.keyboard.up("ArrowLeft");
  await page.keyboard.press("c");
  await page.locator("#draft").fill('print("Namaste")');
  await page.keyboard.press("Escape");
  await page.locator("#pause").click();
  await page.goto("/?pack=lotus");
  await page.locator("#start").click();
  await expect(page.locator("#caption")).toContainText("Jayanta");
  await expect(page.locator("#world")).toHaveAttribute(
    "data-rig0",
    "lotus-jayanta.glb",
  );
  await page.screenshot({ path: info.outputPath("resident.png") });
  await page.keyboard.press("c");
  await expect(page.locator("#draft")).toHaveValue('print("Namaste")');
  expect(errors).toEqual([]);
});
