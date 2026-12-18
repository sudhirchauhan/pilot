import { test, expect } from "@playwright/test";
test("switch appearance without resetting the visit", async ({
  page,
}, info) => {
  await page.setViewportSize({ width: 840, height: 560 });
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  const textures = new Set();
  page.on("response", (response) => {
    if (response.ok() && /\/(skin|brocade)\.png$/.test(response.url()))
      textures.add(response.url());
  });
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
  await page.screenshot({ path: info.outputPath("greeting.png") });
  await page.locator("#talk").click();
  await expect
    .poll(() =>
      page
        .locator("#speaker")
        .evaluate((el) => getComputedStyle(el, "::before").backgroundImage),
    )
    .toContain("guard-portrait.png");
  await page.screenshot({ path: info.outputPath("dialogue.png") });
  await page.keyboard.press("Escape");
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
  await expect.poll(() => textures.size, { timeout: 15000 }).toBe(2);
  await page.screenshot({ path: info.outputPath("resident.png") });
  await page.keyboard.press("c");
  await expect(page.locator("#draft")).toHaveValue('print("Namaste")');
  expect(errors).toEqual([]);
});

test("conversation and stall views from saved visits", async ({
  page,
}, info) => {
  test.setTimeout(120000);
  await page.setViewportSize({ width: 900, height: 600 });
  await page.goto("/");
  await expect(page.locator("#start")).toBeEnabled();
  for (const [name, x, z, yaw, pitch] of [
    ["jayanta", -1.8, -0.98, 0, 0.065],
    ["malati", -0.72, 7, -Math.PI / 2, 0.075],
    ["market", 0, 14.15, -0.97, 0.26],
  ]) {
    await page.evaluate(
      ({ x, z, yaw, pitch }) =>
        new Promise((resolve, reject) => {
          const req = indexedDB.open("yatra", 1);
          req.onsuccess = () => {
            const tx = req.result.transaction("guest", "readwrite");
            tx.objectStore("guest").put({ v: 1, x, z, yaw, pitch }, "v1");
            tx.oncomplete = () => resolve(true);
            tx.onabort = () => reject(tx.error);
          };
        }),
      { x, z, yaw, pitch },
    );
    await page.reload();
    await page.locator("#start").click();
    await expect(page.locator("#world")).toHaveAttribute(
      "data-rig1",
      "dawn-malati.glb",
      { timeout: 15000 },
    );
    await expect(page.locator("#guide")).toBeVisible();
    if (name === "jayanta")
      await expect(page.locator("#world")).toHaveAttribute(
        "data-rig0",
        "dawn-jayanta.glb",
        { timeout: 15000 },
      );
    await page.waitForTimeout(2500);
    await page.screenshot({ path: info.outputPath(name + ".png") });
    if (name === "malati") {
      await page.locator("#talk").click();
      await expect(page.locator("#speaker")).toHaveAttribute(
        "data-portrait",
        name,
      );
      await page.screenshot({ path: info.outputPath("malati-dialogue.png") });
      await page.keyboard.press("Escape");
      await page.keyboard.press("e");
      await expect(page.locator("#guide")).toContainText("1/4");
    }
    await page.locator("#pause").click();
  }
});
