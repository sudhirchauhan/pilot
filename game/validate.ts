import assert from "node:assert/strict";
import { bake } from "../art/tools/bake";
import {
  createWorld,
  districts,
  city,
  complete,
  path,
  receivers,
} from "./src/world";
import { dispatch } from "./src/engine";
import { example } from "./src/blocks";

for (const variants of [
  city.greetings,
  city.flowers,
  city.deliveries,
  city.trees,
]) {
  assert.equal(variants.length, 3);
  assert.equal(new Set(variants.map((v) => JSON.stringify(v))).size, 3);
}
for (let seed = 0; seed < 3; seed++) {
  for (const d of districts) {
    assert(path("gate", d).length && path(d, "gate").length);
    let w = createWorld(seed);
    w.place = d;
    w.pattern = true;
    assert(w.bed.length >= 3 && w.bed.length <= 6);
    assert(city.trees[seed] >= 3 && city.trees[seed] <= 6);
    assert(city.deliveries[seed].every((o) => Object.hasOwn(receivers, o)));
    const plan = example(w);
    assert(plan.length > 0 && plan.length <= 100);
    w = dispatch(w, ["edit", plan]).world;
    for (const _ of plan) {
      const r = dispatch(w, ["step"]);
      assert(!r.reason, d + " " + r.message);
      w = r.world;
    }
    assert(
      d === "gate"
        ? w.greeting
        : d === "court"
          ? w.draft.length
          : complete(w, d) && w.programmed.includes(d),
    );
  }
}
console.log("All 12 variants and courtyard examples solved");
bake();
