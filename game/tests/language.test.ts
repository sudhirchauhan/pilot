import { describe, it, expect } from "vitest";
import { compile, sourceFor, fromBlocks, type Mode } from "../src/language";
import { example, palette } from "../src/blocks";
import { dispatch, preview, type Action } from "../src/engine";
import {
  activities,
  districts,
  createWorld,
  required,
  type World,
  type Block,
  complete,
} from "../src/world";

function act(w: World, ...actions: Action[]) {
  for (const a of actions) {
    const r = dispatch(w, a);
    expect(r.reason, r.message).toBeUndefined();
    w = r.world;
  }
  return w;
}

/** Compare the entire event stream and checkpoint, including program evidence. */
function trace(w: World, mode: Mode, blocks = example(w)) {
  if (w.place === "home") throw Error("No editor at Home");
  const plan =
    mode === "Blocks"
      ? fromBlocks(blocks)
      : compile(sourceFor(blocks, mode), w.place, mode);
  expect(plan.issue).toBeUndefined();
  expect(plan.blocks).toEqual(blocks);
  w = act(w, ["edit", plan.blocks]);
  const before = structuredClone(w);
  const prediction = preview(w);
  expect(w).toEqual(before);
  const events = blocks.map(() => {
    const step = dispatch(w, ["step"]);
    expect(step.reason, step.message).toBeUndefined();
    w = step.world;
    return step.event;
  });
  return { events, w, prediction };
}

for (const seed of [0, 1, 2])
  describe("Edition 1 · seed " + seed, () => {
    for (const d of districts)
      it(d + " commands and examples round-trip", () => {
        const w = createWorld(seed);
        w.place = d;
        w.supply = "ordered";
        for (const canvas of ["lamps", "flowers"] as const) {
          w.canvas = canvas;
          for (const m of ["Forgiving", "Python"] as const) {
            const all = palette(w);
            expect(compile(sourceFor(all, m), d, m)).toEqual(fromBlocks(all));
            expect(trace(w, m)).toEqual(trace(w, "Blocks"));
          }
        }
      });
    for (const d of activities)
      for (const level of [0, 1, 2] as const)
        for (const mode of ["Blocks", "Forgiving", "Python"] as const)
          it(
            d + " U" + level + " " + mode + " direct recovery and parity",
            () => {
              let w = act(createWorld(seed), ["enter"], ["visit", d]);
              w.settings.level = level;
              w =
                d === "market"
                  ? act(w, ["accept", required(w)[0]])
                  : act(w, ["plan"], ["visit", "gate"], ["visit", d]);
              expect(w.practice.change?.status).toBe(
                [undefined, "offer", "active"][level],
              );
              if (level) {
                const restored = act(structuredClone(w), ["restore"]);
                expect(complete(trace(restored, mode).w, d)).toBe(true);
                if (level === 1) {
                  expect(dispatch(w, example(w)[0]).reason).toBe("practice");
                  w = act(w, ["confirm"]);
                }
                expect(w.practice.history.length).toBe(1);
              }
              const result = trace(structuredClone(w), mode);
              expect(result).toEqual(trace(w, "Blocks"));
              const direct = act(w, ...example(w));
              expect({
                ...result.w,
                programmed: [],
                programs: direct.programs,
                revision: direct.revision,
              }).toEqual(direct);
              expect(result.w.practice.change).toBeNull();
              expect(complete(result.w, d)).toBe(true);
            },
          );
  });
it("keeps exact source lines across comments, counted moves and loops", () => {
  const py = compile(
    "# walk\nfor i in range(2):\n    water_tree()\n    move_forward()\nwater_tree()",
    "garden",
    "Python",
  );
  expect(py.blocks).toEqual([
    ["water"],
    ["next"],
    ["water"],
    ["next"],
    ["water"],
  ]);
  expect(py.lines).toEqual([3, 4, 3, 4, 5]);
  expect(py.iterations).toEqual([1, 1, 2, 2, 0]);
  expect(
    compile(
      "\nrepeat 2:\n  water tree\n  move forward\nwater tree",
      "garden",
      "Forgiving",
    ),
  ).toEqual(py);
  expect(compile("move forward 2", "avenue", "Forgiving")).toEqual(
    compile("move_forward(2)", "avenue", "Python"),
  );
});
it("offers explicit repairs and does not guess", () => {
  expect(compile("Plant red", "avenue", "Forgiving").issue?.fix).toBe(
    "plant red",
  );
  expect(compile("print Namaste Ayodhya", "gate", "Forgiving").issue?.fix).toBe(
    "print Namaste, Ayodhya!",
  );
  expect(
    compile('Print("Hello, travellers!")', "gate", "Forgiving").issue?.fix,
  ).toBe('print("Hello, travellers!")');
  expect(
    compile("move sideways", "garden", "Forgiving").issue?.fix,
  ).toBeUndefined();
  expect(compile("move sideways", "garden", "Forgiving").blocks).toEqual([]);
  expect(compile("print Hello", "gate", "Python").issue).toBeTruthy();
  expect(
    compile("print('Hello, travellers!')", "gate", "Python").blocks,
  ).toEqual([["say", "Hello, travellers!"]]);
});
it("rejects unsupported syntax, host access and malformed values before any step", () => {
  for (const text of [
    "import os",
    "open('x')",
    "__import__('os')",
    "while True:",
    "fetch('x')",
    "eval('1')",
    "exec('x')",
    "window.location",
    "water_tree.__class__",
    "water_tree() or 1",
    "water_tree(1)",
    "move_forward(-1)",
    "move_forward(0)",
    "move_forward(1.1)",
    "move_forward(1+1)",
    "water_tree(",
    "deliver()",
    "water_tree();water_tree()",
    "<img src=x>",
    "for i in range(2):\n    for i in range(2):\n        water_tree()",
    "for i in range(2):",
  ]) {
    const plan = compile("water_tree()\n" + text, "garden", "Python");
    expect(plan.issue, text).toBeTruthy();
    expect(plan.blocks).toEqual([]);
  }
  expect(
    compile('go_to("constructor")', "market", "Python").issue,
  ).toBeDefined();
});
it("caps source bytes, actions and total loop work before expansion", () => {
  const loop = "for i in range(50):\n    move_forward(2)";
  expect(compile(loop, "avenue", "Python").blocks).toHaveLength(100);
  expect(compile("move_forward(100)", "garden", "Python").blocks).toHaveLength(
    100,
  );
  for (const s of [
    loop + "\nmove_forward()",
    loop + "\n" + loop,
    "move_forward(101)",
    "move_forward(" + "9".repeat(4000) + ")",
    "for i in range(51):\n  move_forward()",
    "#" + "é".repeat(4096),
  ])
    expect(compile(s, "avenue", "Python").issue).toBeDefined();
  expect(compile("#".repeat(8192), "avenue", "Python").issue).toBeUndefined();
});

it("compares failure events and state for wrong deliveries and blocked moves", () => {
  for (const [d, blocks] of [
    ["market", [["load", "rice"], ["go", "pots"], ["deliver"]]],
    ["garden", [["water"], ["back"]]],
    [
      "avenue",
      [
        ["plant", "white"],
        ["plant", "red"],
      ],
    ],
  ] as const) {
    const w = act(createWorld(0), ["enter"], ["visit", d]);
    const plan = blocks.map((b) => [...b] as Block);
    const compare = (actions: Block[]) => {
      let state = act(w, ["edit", actions]);
      const results = [];
      for (const _ of actions) {
        const r = dispatch(state, ["step"]);
        results.push(r);
        if (r.reason) {
          expect(r.world).toBe(state);
          break;
        }
        state = r.world;
      }
      expect(results.at(-1)?.reason).toBeTruthy();
      return results;
    };
    for (const mode of ["Forgiving", "Python"] as const) {
      expect(compare(compile(sourceFor(plan, mode), d, mode).blocks)).toEqual(
        compare(plan),
      );
    }
  }
});
it("never repairs ambiguous directions without a choice", () => {
  const p = compile("water tree\nmove sideways", "garden", "Forgiving");
  expect(p.issue?.choices).toEqual(["move forward", "move back"]);
  expect(p.blocks).toHaveLength(0);
});
