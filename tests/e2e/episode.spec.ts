import { test, expect, type Page } from "@playwright/test";
import { createWorld, type World } from "../../game/src/world";

async function save(page: Page) {
  return page.evaluate(
    () =>
      new Promise<World>((resolve) => {
        const request = indexedDB.open("ayodhya");
        request.onsuccess = () => {
          const read = request.result
            .transaction("checkpoint")
            .objectStore("checkpoint")
            .get("guest");
          read.onsuccess = () => resolve(read.result);
        };
      }),
  );
}
async function click(page: Page, ...names: string[]) {
  for (const name of names) {
    const root = (await page.locator("dialog[open]").count())
      ? page.locator("dialog")
      : page;
    await root
      .getByRole("button", { name, exact: true })
      .first()
      .click({ timeout: 10000 });
  }
}
async function program(page: Page) {
  await click(page, "Program", "Use example", "Run");
  await expect(page.getByRole("button", { name: "Close editor" })).toBeVisible({
    timeout: 16000,
  });
  await click(page, "Close editor");
}
async function finish(page: Page) {
  await click(page, "Finish");
  await expect(page.locator("dialog")).toContainText("Episode complete");
  await click(page, "Keep exploring");
  await page.reload();
  await click(page, "Start as guest");
  await expect(page.locator("aside")).toContainText("Episode complete");
  expect((await save(page)).finished).toBe(true);
}
test.beforeEach(async ({ page }) => {
  await page.goto("/");
  const seed = createWorld(0);
  seed.settings.reduced = true;
  await page.evaluate(
    (w) =>
      new Promise<void>((resolve) => {
        const req = indexedDB.open("ayodhya", 1);
        req.onupgradeneeded = () => req.result.createObjectStore("checkpoint");
        req.onsuccess = () => {
          const tx = req.result.transaction("checkpoint", "readwrite");
          tx.objectStore("checkpoint").put(w, "guest");
          tx.oncomplete = () => resolve();
        };
      }),
    seed,
  );
  await click(page, "Start as guest");
  await expect(page.locator("aside")).toContainText("City gate");
  await expect(page.locator("canvas")).toHaveAttribute("data-scene", "gate", {
    timeout: 15000,
  });
  await expect
    .poll(() =>
      page
        .locator("canvas")
        .evaluate(
          (el: HTMLCanvasElement) =>
            el.getContext("2d")!.getImageData(100, 100, 1, 1).data[1],
        ),
    )
    .toBeGreaterThan(0);
});
test("B08 explorer, quiet meeting and home", async ({ page }) => {
  await click(
    page,
    "Silk banner",
    "Skip greeting",
    "Walk to avenue",
    "Mango garden",
    "Water tree",
    "To tree 2",
    "Water tree",
    "To tree 3",
    "Water tree",
    "Fallen mango",
    "Home nook",
    "Return to Mango garden",
    "Royal avenue",
  );
  await program(page);
  await click(
    page,
    "Royal courtyard",
    "Light lamp",
    "Save contribution",
    "Skip dialogue",
  );
  await finish(page);
});
test("B08 builder, reload with loaded cart and linked receipt", async ({
  page,
}) => {
  await click(
    page,
    "Settings",
    "Lotus art pack · Off",
    "Close",
    "Greet guard",
    "Guide trader to market",
    "Walk to avenue",
    "yellow · 6",
    "Request blue flowers",
    "Marketplace",
  );
  await program(page);
  await click(page, "Return cart", "Load flowers");
  await expect(page.locator("aside")).toContainText("In transit");
  await page.reload();
  await click(page, "Start as guest", "Go to Royal avenue", "Deliver");
  await expect(page.locator("aside")).toContainText(
    "flowers → Royal avenue Optional · Delivered",
  );
  await page.context().setOffline(true);
  await expect(page.locator("#launch")).toHaveText("Retry");
  await page.context().setOffline(false);
  await click(
    page,
    "Retry",
    "Resume",
    "Royal avenue",
    "2 Empty",
    "blue · 6",
    "3 Empty",
    "white · 6",
    "4 Empty",
    "red · 6",
    "Save design",
    "Royal courtyard",
    "Import avenue design",
    "Save contribution",
    "Meet Rama",
    "Show my creation",
    "Close",
  );
  const w = await save(page);
  expect(w.escorted).toBe(true);
  expect(w.gift).toEqual(["yellow", "blue", "white", "red"]);
  expect(w.receipts.filter((id) => id === "flowers")).toHaveLength(1);
  await finish(page);
});
test("B08 debugger, wrong receiver, blocked path, alternate topic", async ({
  page,
}) => {
  await program(page);
  await click(
    page,
    "Ask Guard",
    "Directions",
    "Marketplace",
    "Program",
    "Load rice",
    "Go to Garden shed",
    "Deliver",
    "Run",
  );
  await expect(page.locator("dialog")).toContainText("Grain stall");
  await click(
    page,
    "Close",
    "Use example",
    "Run",
    "Close editor",
    "Map",
    "Mango garden",
    "Program",
    "Move back",
    "Run",
  );
  await expect(page.locator("dialog")).toContainText("path stops");
  await click(page, "Close", "Use example", "Run");
  await expect(page.getByText("Close editor")).toBeVisible({ timeout: 8000 });
  await click(
    page,
    "Close editor",
    "Map",
    "Royal courtyard",
    "Meet Rama",
    "Share Marketplace",
    "Close",
  );
  await program(page);
  await click(page, "Save contribution");
  await finish(page);
});
test("U2 survives reload. Interrupted program resumes only on demand", async ({
  page,
}) => {
  await click(
    page,
    "Skip greeting",
    "Walk to avenue",
    "Settings",
    "U2 Surprise",
    "Close",
    "Save plan",
    "Mango garden",
  );
  await expect(page.locator("#changes")).toContainText("yellow basket");
  await page.reload();
  await click(page, "Start as guest", "Plan route", "Royal avenue");
  await expect(page.locator("aside")).toContainText("yellow · 0");
  await click(page, "Restore original", "Program", "Use example", "Run");
  await expect(page.locator("li.current")).toContainText("Move forward");
  await page.context().setOffline(true);
  await expect(page.locator("#launch")).toHaveText("Retry");
  await page.context().setOffline(false);
  await click(page, "Retry", "Resume");
  await expect(page.locator("li.current")).toContainText("Move forward");
  await page.waitForTimeout(1000);
  const w = await save(page);
  expect(w.practice.counter).toBe(1);
  expect(w.programs.avenue.pc).toBe(1);
  expect(w.bed).toEqual(["yellow", "", "", ""]);
});

test("NET-04 disconnect at delivery and Finish write boundaries", async ({
  page,
}) => {
  async function disconnectAtWrite() {
    await page.evaluate(() => {
      const original = IDBObjectStore.prototype.put;
      IDBObjectStore.prototype.put = function (
        ...args: Parameters<typeof original>
      ) {
        const pending = original.apply(this, args);
        IDBObjectStore.prototype.put = original;
        window.dispatchEvent(new Event("offline"));
        return pending;
      };
    });
  }
  await click(
    page,
    "Skip greeting",
    "Walk to avenue",
    "Request blue flowers",
    "Marketplace",
    "Load flowers",
    "Go to Royal avenue",
  );
  await expect(page.locator("aside")).toContainText("flowers at Royal avenue");
  await disconnectAtWrite();
  await click(page, "Deliver");
  await expect(page.locator("#launch")).toHaveText("Retry");
  const before = await save(page);
  expect(before.cart).toBe("flowers");
  expect(before.supply).toBe("ordered");
  await click(page, "Retry", "Resume", "Deliver", "Return cart");
  await program(page);
  await click(
    page,
    "Map",
    "Mango garden",
    "Water tree",
    "To tree 2",
    "Water tree",
    "To tree 3",
    "Water tree",
    "Map",
    "Royal courtyard",
    "Skip dialogue",
    "Light lamp",
    "Save contribution",
  );
  await expect(page.getByRole("button", { name: "Finish" })).toBeVisible();
  await disconnectAtWrite();
  await click(page, "Finish");
  await expect(page.locator("#launch")).toHaveText("Retry");
  const saved = await save(page);
  expect(saved.finished).toBe(false);
  expect(saved.gift).toEqual(["lamp"]);
  expect(saved.receipts).toEqual(["flowers", "0-rice"]);
  await click(page, "Retry", "Resume");
  await finish(page);
});
