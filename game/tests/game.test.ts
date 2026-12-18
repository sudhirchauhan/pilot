import { test, expect } from "vitest";
import {
  fresh,
  act,
  commands,
  encounter,
  resolve,
  invited,
  parse,
} from "../src/game";
test("only meaningful committed code counts", () => {
  const s = fresh();
  act(s, 0, commands[0], true);
  for (let i = 0; i < 4; i++) act(s, 1, commands[1], false);
  expect(() => act(s, 1, commands[1], false)).toThrow();
  act(s, 2, commands[4], true);
  expect(invited(s)).toBe(false);
  act(s, 3, commands[5], false);
  expect(invited(s)).toBe(true);
  expect(() => act(s, 3, commands[5], true)).toThrow();
  expect(() => act(s, 8, "", false)).toThrow();
  for (const n of [7, 6, 8]) act(s, n, commands[7], false);
  expect(s.finished).toBe(true);
});
test("only allowlisted programs", () => {
  expect(parse("water tree", true)).toEqual(["water_tree()"]);
  expect(() => parse("import os")).toThrow();
  expect(() => parse("water_tree()\n".repeat(101))).toThrow();
});
test("opt-in changes are bounded, recoverable and preserve inventory", () => {
  const s = fresh();
  expect(encounter(s, 1)).toBe(false);
  s.level = 1;
  expect(encounter(s, 1)).toBe(true);
  expect(s.changed).toEqual([]);
  resolve(s, true);
  expect(() => act(s, 1, commands[1], true)).toThrow();
  resolve(s, false);
  act(s, 1, commands[1], true);
  expect(encounter(s, 1)).toBe(false);
  s.level = 2;
  act(s, 2, commands[4], false);
  encounter(s, 3);
  expect(encounter(s, 4)).toBe(false);
  resolve(s, true);
  expect(() => act(s, 3, commands[5], false)).toThrow();
  expect(s.rice).toBe(1);
  s.x = 1;
  act(s, 3, commands[5], false);
  encounter(s, 4);
  resolve(s, false);
  act(s, 4, commands[6], false);
  expect(s.water).toBe(1);
});
test("manual completion can earn evidence on a new design without erasing the prior design", () => {
  const s = fresh();
  for (let i = 0; i < 4; i++) act(s, 1, commands[1], false);
  for (let i = 0; i < 3; i++) act(s, 4, commands[6], false);
  for (let i = 0; i < 3; i++) act(s, 1, commands[2], true);
  expect(s.bed).toEqual(Array(4).fill("yellow"));
  expect(invited(s)).toBe(false);
  act(s, 1, commands[2], true);
  expect(invited(s)).toBe(true);
});
import { goal, order } from "../src/game";
test.each([0, 1, 2])(
  "visit %i has a reachable invitation and distinct deliveries",
  (visit) => {
    const s = fresh(visit);
    expect(goal(s).gate.every(Boolean)).toBe(true);
    for (let i = 0; i < goal(s).flowers; i++) act(s, 1, commands[1], true);
    for (const item of goal(s).orders) {
      expect(order(s)).toBe(item);
      act(s, 2, commands[item === "rice" ? 4 : 8], false);
      const receiver = item === "rice" ? 3 : 6;
      expect(() => act(s, receiver === 3 ? 6 : 3, commands[5], true)).toThrow();
      act(s, receiver, commands[5], false);
      expect(() => act(s, receiver, commands[5], true)).toThrow();
    }
    expect(invited(s)).toBe(true);
    for (let i = 0; i < goal(s).trees; i++) act(s, 4, commands[6], false);
    expect(() => act(s, 4, commands[6], false)).toThrow();
  },
);
