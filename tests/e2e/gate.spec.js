import { test, expect } from "@playwright/test";
test("gate, preview, connection interruption and draft recovery", async ({
  page,
  context,
}) => {
  page.on("pageerror", (error) => console.log(error.message));
  await page.goto("/");
  await expect(page).toHaveTitle(/Ayodhya/);
  const start = page.locator("#start");
  await start.click();
  await expect(page.locator("#guide")).toBeVisible();
  await page.keyboard.down("w");
  await expect(page.locator("#caption")).toContainText("Malati ·", {
    timeout: 20000,
  });
  await page.keyboard.up("w");
  await page.keyboard.press("c");
  await page.locator("#draft").fill('place_flower("red")');
  await page.getByText("Preview", { exact: true }).click();
  await expect(page.locator("#result")).toContainText("red");
  await expect(page.locator("#guide")).toContainText("0/4");
  await page.getByText("Step", { exact: true }).click();
  await expect(page.locator("#guide")).toContainText("1/4");
  await context.setOffline(true);
  await expect(start).toHaveText("Retry");
  await context.setOffline(false);
  await start.click();
  await expect(start).toHaveText("Resume");
  await start.click();
  await page.reload();
  await start.click();
  await expect(page.locator("#guide")).toContainText("1/4");
  await page.keyboard.press("c");
  await expect(page.locator("#draft")).toHaveValue('place_flower("red")');
});
test("reject stale service, then launch in Hindi", async ({ page }) => {
  await page.goto("/");
  await page.route("**/connection/**", (route) =>
    route.fulfill({ json: { nonce: "stale" } }),
  );
  await page.locator("#language").click();
  await page.locator("#start").click();
  await expect(page.locator("#status")).toContainText("कनेक्शन");
  await expect(page.locator("#guide")).toBeHidden();
});
