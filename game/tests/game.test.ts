import { test, expect } from "vitest";
import { fresh, act, commands, invited, parse } from "../src/game";
test("only meaningful committed code counts", () => {
  const s = fresh();
  act(s, 0, commands[0], true);
  for (let i = 0; i < 4; i++) act(s, 1, commands[1], false);
  expect(() => act(s, 1, commands[1], true)).toThrow();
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
