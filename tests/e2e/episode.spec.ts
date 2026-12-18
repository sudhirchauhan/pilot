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

test("M2 hybrid, explicit repair and line-preserving mode switches", async ({
  page,
}) => {
  await click(
    page,
    "Skip greeting",
    "Walk to avenue",
    "Program",
    "Plant yellow",
    "Move forward",
    "Plant red",
  );
  await page.getByRole("switch").click();
  await page.getByLabel("Block 1 value").selectOption("white");
  await expect(page.locator(".listing")).toContainText('place_flower("white")');
  const before = await save(page);
  await click(page, "Forgiving");
  const input = page.getByRole("textbox");
  await expect(input).toHaveValue("plant white\nmove forward\nplant red");
  await input.fill("plant yellow\nmove forward\nPlant red # keep");
  await expect(page.locator("#feedback")).toContainText("Line 3");
  await expect(
    page.getByRole("button", { name: "Run", exact: true }),
  ).toBeDisabled();
  await click(page, "Use “plant red”", "Preview");
  await expect(page.locator("dialog")).toContainText(
    "Space 2 has a red flower",
  );
  expect(await save(page)).toEqual(before);
  await click(page, "Close", "Step", "Python");
  await expect(input).toHaveValue(
    'place_flower("yellow")\nmove_forward()\nplace_flower("red")',
  );
  await input.press("ArrowLeft");
  await click(page, "Forgiving");
  await expect(input).toHaveValue(
    "plant yellow\nmove forward\nplant red # keep",
  );
  await click(page, "Run");
  await expect(page.getByText("Close editor")).toBeVisible();
  const saved = await save(page);
  expect(saved.bed).toEqual(["yellow", "red", "", ""]);
  expect(saved.x).toBe(before.x);
  expect(saved.revision).toBe(before.revision + 3);
});
test("M2 Python safe syntax, phone controls, disconnect, draft reload and reset", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await click(
    page,
    "Skip greeting",
    "Walk to avenue",
    "Marketplace",
    "Program",
    "Python",
  );
  const initial = await save(page);
  const input = page.locator("#source"),
    feedback = page.locator("#feedback");
  const sent: string[] = [];
  page.on("request", (req) => sent.push(req.url() + (req.postData() || "")));
  for (const bad of [
    'fetch("private-draft")',
    "<img src=private-draft>",
    "import os",
    'go_to("grain_stall"',
  ]) {
    await input.fill('pick_up("rice")\n' + bad);
    await expect(feedback).toContainText("Line 2");
    await expect(
      page.getByRole("button", { name: "Run", exact: true }),
    ).toBeDisabled();
    expect(await save(page)).toEqual(initial);
  }
  expect(sent.join(" ")).not.toContain("private-draft");
  await page.reload();
  await click(page, "Start as guest", "Program");
  await expect(input).toHaveValue('pick_up("rice")\ngo_to("grain_stall"');
  await input.fill('pick_up("rice")\ngo_to("grain_stall")\ndeliver()');
  await click(page, "Collapse", "Step");
  await expect(feedback).toContainText("line 2");
  await page.context().setOffline(true);
  await expect(page.locator("#launch")).toHaveText("Retry");
  await page.context().setOffline(false);
  await click(page, "Retry", "Resume");
  await expect(feedback).toContainText("line 2");
  await page.waitForTimeout(1100);
  expect((await save(page)).cart).toBe("rice");
  await click(page, "Run");
  await expect(feedback).toContainText("line 1");
  expect((await save(page)).receipts).toEqual(["0-rice"]);
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(390);
  await page.locator("aside summary").filter({ hasText: "More" }).click();
  await click(page, "Reset activity", "Continue", "Program");
  await expect(page.locator("ol.sequence li")).toHaveCount(0);
  expect((await save(page)).receipts).toEqual(["0-rice"]);
});
test("M2 changed garden, saved prefix, detour and loops", async ({ page }) => {
  await click(
    page,
    "Skip greeting",
    "Walk to avenue",
    "Mango garden",
    "Settings",
    "U2 Surprise",
    "Close",
    "Plan route",
    "Royal avenue",
    "Mango garden",
    "Program",
    "Python",
  );
  const input = page.locator("#source");
  await input.fill(
    "water_tree()\nmove_forward()\nwater_tree()\nmove_forward()\nwater_tree()",
  );
  await click(page, "Run");
  await expect(page.locator("#feedback")).toContainText(
    "Line 2 · The path is closed",
  );
  expect((await save(page)).watered).toEqual([1]);
  await click(page, "Show detour", "Use detour");
  await expect(input).toHaveValue(/via_well\(\)\nto_tree\(2\)/);
  await click(page, "Run");
  await expect(page.getByText("Close editor")).toBeVisible({ timeout: 8000 });
  expect((await save(page)).watered).toEqual([1, 2, 3]);
  await click(
    page,
    "Close editor",
    "Map",
    "Royal courtyard",
    "Program",
    "Python",
  );
  const loop = "# four lamps\nfor i in range(4):\n    light_next_lamp()";
  await input.fill(loop);
  await click(page, "Blocks");
  await expect(page.locator("ol.sequence li")).toHaveCount(4);
  await click(page, "Python");
  await expect(input).toHaveValue(loop);
  await click(page, "Run");
  await expect(page.locator("#feedback")).toContainText("repeat 2");
  await click(page, "Stop");
  expect((await save(page)).draft).toEqual(["lamp"]);
  await click(page, "Run");
  await expect(page.getByText("Close editor")).toBeVisible();
  expect((await save(page)).draft).toEqual(Array(4).fill("lamp"));
});

test("M2 loads an M1 checkpoint mid-run and rejects a stale editor save", async ({
  page,
}) => {
  const world = createWorld(0);
  world.entered = true;
  world.place = "avenue";
  world.bed[0] = "yellow";
  world.revision = 7;
  world.programs.avenue = {
    pc: 1,
    advanced: true,
    blocks: [["plant", "yellow"], ["next"], ["plant", "red"]],
  };
  await page.evaluate(async (w) => {
    await new Promise<void>((resolve, reject) => {
      const open = indexedDB.open("ayodhya");
      open.onsuccess = () => {
        const tx = open.result.transaction("checkpoint", "readwrite");
        tx.objectStore("checkpoint").put(w, "guest");
        tx.oncomplete = () => resolve();
        tx.onabort = () => reject(tx.error);
      };
    });
  }, world);
  await page.reload();
  await click(page, "Start as guest", "Program", "Python");
  const input = page.locator("#source");
  await expect(page.locator("#feedback")).toContainText("line 2");
  await input.fill(
    'place_flower("red")\nmove_forward()\nplace_flower("white")',
  );
  await expect(page.locator("#feedback")).toContainText(
    "Some steps already ran",
  );
  await click(page, "Edit remaining steps");
  await expect(input).toHaveValue(
    'place_flower("yellow")\nmove_forward()\nplace_flower("white")',
  );
  await click(page, "Step");
  await expect(page.locator("#feedback")).toContainText("line 3");
  const before = await save(page);
  expect(before.bed).toEqual(["yellow", "", "", ""]);
  expect(before.cell).toBe(1);
  expect(before.revision).toBe(8);
  // Model the conflicting draft write without backgrounding the active page.
  await page.evaluate(
    () =>
      new Promise<void>((resolve) => {
        const open = indexedDB.open("ayodhya");
        open.onsuccess = () => {
          const tx = open.result.transaction("checkpoint", "readwrite"),
            store = tx.objectStore("checkpoint");
          const get = store.get("editor:avenue");
          get.onsuccess = () =>
            store.put(
              { ...get.result, revision: get.result.revision + 1 },
              "editor:avenue",
            );
          tx.oncomplete = () => resolve();
        };
      }),
  );
  await input.fill("move_forward()");
  await expect(page.locator("#status")).toContainText("Could not save");
  expect(await save(page)).toEqual(before);
  await click(page, "Retry", "Resume");
  await expect(input).toHaveValue(
    'place_flower("yellow")\nmove_forward()\nplace_flower("white")',
  );
});

test("M2 isolated checker timeout cannot run the previous valid draft", async ({
  page,
}) => {
  await click(page, "Program", "Python", "Use example");
  const run = page.getByRole("button", { name: "Run", exact: true });
  await expect(run).toBeEnabled();
  const before = await save(page);
  await page.evaluate(() => {
    const real = window.Worker;
    window.Worker = class extends real {
      override postMessage() {
        /* Simulate a stalled check after worker startup. */
      }
    };
  });
  await page.locator("#source").fill('print("Hello, travellers!")');
  await expect(page.locator("#feedback")).toContainText("check stopped");
  await expect(run).toBeDisabled();
  expect(await save(page)).toEqual(before);
});

test.describe("M2 touch controls", () => {
  test.use({ hasTouch: true, viewport: { width: 768, height: 960 } });
  test("tablet keeps the original loop when switching or declining a conversion", async ({
    page,
  }) => {
    await click(
      page,
      "Skip greeting",
      "Walk to avenue",
      "Royal courtyard",
      "Program",
      "Forgiving",
    );
    const input = page.locator("#source");
    const original = "repeat 4:\n  light lamp # festival";
    await input.fill(original);
    const tap = async (name: string) =>
      page.getByRole("button", { name, exact: true }).first().tap();
    await tap("Blocks");
    await tap("Remove 4");
    await tap("Forgiving");
    await tap("Open saved text");
    await expect(input).toHaveValue(original);
    await tap("Collapse");
    await tap("Expand");
    await expect(input).toHaveValue(original);
    await tap("Step");
    await expect(page.locator("#feedback")).toContainText("repeat 2");
    await tap("Menu");
    await expect(page.getByRole("dialog")).toContainText("Settings");
  });
});

test("M2 changed earlier steps require a deliberate restart, with no replay", async ({
  page,
}) => {
  await click(page, "Skip greeting", "Walk to avenue", "Program", "Forgiving");
  const input = page.locator("#source");
  await input.fill("plant red\nmove sideways");
  await click(page, "move forward", "Step");
  await expect(page.locator("#feedback")).toContainText("line 2");
  await input.fill("replace with white");
  await click(page, "Start new program");
  await expect(page.locator("#feedback")).toContainText("line 1");
  expect((await save(page)).bed[0]).toBe("red");
  await click(page, "Step");
  await expect(page.locator("#status")).toContainText("white flower");
  expect((await save(page)).bed[0]).toBe("white");
});
