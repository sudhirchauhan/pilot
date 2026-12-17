import { test, expect, describe } from "vitest";
import {
  type World,
  city,
  createWorld,
  stock,
  complete,
  activities,
  invited,
  changed,
  required,
  destination,
  topic,
} from "../src/world";
import { dispatch, preview, type Action } from "../src/engine";
import { example } from "../src/blocks";
import { validatePack } from "../../art/tools/bake";
import sun from "../../art/packs/sun.json";

function apply(w: World, ...actions: Action[]) {
  for (const a of actions) {
    const r = dispatch(w, a);
    expect(r.reason, JSON.stringify(a) + " " + r.message).toBeUndefined();
    w = r.world;
  }
  return w;
}
function run(w: World, blocks = example(w)) {
  expect(blocks.length).toBeGreaterThan(0);
  w = apply(w, ["edit", blocks]);
  const copy = structuredClone(w);
  expect(preview(w)).toBeTruthy();
  expect(w).toEqual(copy);
  for (const _ of blocks) w = apply(w, ["step"]);
  return w;
}
function reject(w: World, input: Action, reason: string) {
  const copy = structuredClone(w);
  const r = dispatch(w, input);
  expect(r.reason).toBe(reason);
  expect(r.world).toBe(w);
  expect(w).toEqual(copy);
}
const start = (seed = 0) => apply(createWorld(seed), ["enter"]);
test("arrival, discovery, optional escort, greeting replay and gate guard context", () => {
  let w = createWorld(0);
  reject(w, ["visit", "market"], "unavailable");
  reject(w, ["step"], "empty");
  w = apply(w, ["discover"], ["escort"], ["visit", "market"]);
  expect(w.escorted).toBe(true);
  expect(topic(w, "market")).toContain("Thank you");
  w = run(apply(w, ["visit", "gate"]));
  expect(topic(w, "gate")).toContain("back");
  expect(w.programmed).toEqual([]);
  expect(apply(w, ["say", city.greetings[0]]).entered).toBe(true);
});
test("specific recoveries preserve prior work and reject forged capabilities", () => {
  let w = apply(start(), ["visit", "avenue"], ["plant", "yellow"]);
  reject(w, ["plant", "red"], "occupied");
  reject(w, ["replace", "blue"], "stock");
  reject(w, ["water"], "unavailable");
  w = apply(w, ["replace", "red"], ["pattern"]);
  expect(stock(w, "yellow")).toBe(6);
  expect(w.bed[0]).toBe("red");
  reject(w, ["edit", Array(101).fill(["plant", "red"])], "budget");
  w = apply(w, ["visit", "market"], ["load", "rice"]);
  reject(w, ["load", "silk"], "full");
  reject(w, ["go", "constructor"], "unavailable");
  w = apply(w, ["go", "pots"], ["visit", "home"], ["visit", "market"]);
  reject(w, ["deliver"], "wrong_receiver");
  expect(dispatch(w, ["deliver"]).expected).toBe("rice");
  w = apply(w, ["cancel"], ["visit", "garden"]);
  expect(w.cart).toBe("");
  reject(w, ["back"], "blocked");
  w = apply(w, ["water"]);
  reject(w, ["water"], "wet");
  w = apply(w, ["fork", "0"]);
  reject(w, ["water"], "no_tree");
});
test("optional supply survives regeneration, cancellation and replay without granting duplicate credit", () => {
  let w = apply(start(), ["visit", "avenue"], ["plant", "white"], ["supply"]);
  reject(w, ["supply"], "ordered");
  w = apply(
    w,
    ["visit", "market"],
    ["load", "flowers"],
    ["cancel"],
    ["load", "flowers"],
    ["go", "flowers"],
  );
  w = apply(structuredClone(w), ["deliver"]);
  reject(w, ["deliver"], "empty_cart");
  w = apply(w, ["variant"]);
  reject(w, ["load", "flowers"], "order");
  expect(w.completed).toEqual([]);
  expect(w.bed[0]).toBe("white");
  expect(stock(w, "blue")).toBe(6);
  expect(w.receipts).toEqual(["flowers"]);
  const local = apply(start(2), ["visit", "avenue"], ["supply"]);
  expect(local.supply).toBe("received");
});
test("greeting, direct-only and failed programs do not qualify. Early creation and explicit Finish work", () => {
  let w = run(createWorld(1));
  w = apply(w, ["visit", "court"], ["light"], ["gift"]);
  reject(w, ["meet"], "unavailable");
  for (const d of ["garden", "avenue"] as const) {
    w = apply(w, ["visit", d]);
    w = apply(w, ...example(w));
  }
  expect(invited(w)).toBe(false);
  w = apply(
    w,
    ["save"],
    ["visit", "garden"],
    ["reset"],
    ["edit", [["water"], ["back"]]],
    ["step"],
  );
  reject(w, ["step"], "blocked");
  expect(invited(w)).toBe(false);
  w = run(w);
  expect(invited(w)).toBe(true);
  w = apply(
    w,
    ["visit", "court"],
    ["meet", "skip"],
    ["import"],
    ["decorate", "red"],
  );
  expect(w.finished).toBe(false);
  expect(w.design.length).toBe(3);
  expect(w.draft.length).toBe(4);
  w = apply(w, ["gift"], ["finish"]);
  reject(w, ["finish"], "unavailable");
  expect(apply(w, ["visit", "home"]).finished).toBe(true);
});
for (const seed of [0, 1, 2])
  describe("v1 seed " + seed, () => {
    for (const d of activities) {
      test(d + " direct and blocks agree", () => {
        const w = apply(start(seed), ["visit", d]);
        const direct = apply(w, ...example(w));
        const scripted = run(w);
        expect(direct.completed).toEqual([d]);
        expect(direct.programmed).toEqual([]);
        expect(scripted.programmed).toEqual([d]);
        expect({
          ...scripted,
          programmed: [],
          revision: direct.revision,
          programs: direct.programs,
        }).toEqual(direct);
      });
      for (const level of [0, 1, 2] as const)
        test(d + " practice U" + level, () => {
          let w = apply(start(seed), ["visit", d]);
          w.settings.level = level;
          const trigger: Action[] =
            d === "market"
              ? [["accept", required(w)[0]]]
              : [["plan"], ["visit", "gate"]];
          const disabled = structuredClone(w);
          disabled.settings[city.changes[d].category as "route"] = false;
          expect(apply(disabled, ...trigger).practice.change).toBeNull();
          w = apply(w, ...trigger);
          if (level === 0) {
            expect(w.practice.counter).toBe(0);
            return;
          }
          if (level === 1) {
            expect(changed(w, d)).toBe(false);
            const declined = apply(
              w,
              ["restore"],
              ["visit", d === "market" ? "gate" : d],
              ...(d === "market" ? [["visit", "market"] as Action] : []),
              ...trigger,
            );
            expect(declined.practice.change).toBeNull();
            w = apply(w, ["confirm"]);
          }
          expect(changed(w, d)).toBe(true);
          const saved = structuredClone(w);
          if (d === "avenue") expect(stock(w, "yellow")).toBe(0);
          if (d === "garden") {
            w = apply(w, ["visit", d]);
            reject(w, ["next"], "blocked");
          }
          if (d === "market")
            expect(destination(w, required(w)[0])).toBe("moved");
          const restored = apply(saved, ["discover"], ["restore"]);
          expect(restored.discoveries).toContain(saved.place);
          expect(restored.practice.counter).toBe(1);
          reject(restored, ["restore"], "unavailable");
          if (w.place !== d) w = apply(w, ["visit", d]);
          const direct = apply(w, ...example(w));
          w = run(w);
          expect(complete(w, d) && complete(direct, d)).toBe(true);
          expect(w.practice.change).toBeNull();
          expect(w.practice.history).toHaveLength(1);
        });
    }
  });
test("packs reject incompatible anchors and profiles", () => {
  expect(() => validatePack({ ...sun, anchor: [0, 0] })).toThrow();
  expect(() => validatePack({ ...sun, profile: "other" })).toThrow();
});

for (const level of [0, 1, 2] as const)
  test("pack-independent outcomes at U" + level, () => {
    function trace(alternate: boolean) {
      let w = start();
      w.settings.level = level;
      w.settings.alternate = alternate;
      w = apply(w, ["visit", "market"], ["accept", "rice"]);
      if (level === 1) w = apply(w, ["confirm"]);
      w = run(w);
      w = run(apply(w, ["visit", "garden"]));
      w = run(apply(w, ["visit", "court"]));
      w = apply(w, ["gift"], ["meet"], ["finish"]);
      const { settings, ...world } = w;
      return world;
    }
    expect(trace(true)).toEqual(trace(false));
  });
