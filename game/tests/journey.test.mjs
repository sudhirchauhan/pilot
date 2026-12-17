import test from "node:test";
import assert from "node:assert/strict";
import { begin, transition as act } from "../src/journey.js";

const start = begin();
const avenue = act(act(start, "skip"), "walk");

test("gate and preview leave committed state alone", () => {
  assert.equal(act(start, "walk"), start);
  const preview = act(avenue, "preview");
  assert.deepEqual(preview.preview, act(avenue, "run").bed);
  assert.deepEqual(preview.bed, []);
  assert.equal(preview.stock.Yellow, 3);
});

test("steps, direct placements and run agree", () => {
  const run = act(avenue, "run");
  assert.deepEqual(avenue.plan.reduce(s => act(s, "step"), avenue), run);
  assert.deepEqual(avenue.plan.reduce((s,c) => act(s, "place", null, c), avenue), run);
});

test("stock changes preserve earlier placements and restore the draft", () => {
  const before = act(avenue, "step");
  const offered = act(before, "offer");
  assert.deepEqual(act(offered, "decline").stock, before.stock);
  const changed = act(offered, "accept");
  assert.deepEqual(act(changed, "run").bed, before.bed);
  const edited = act(changed, "edit", 2, "White");
  const restored = act(act(edited, "run"), "restore");
  for (const field of ["plan", "bed", "stock"]) assert.deepEqual(restored[field], before[field]);
});
