import { expect, test } from "vitest";
import { palette } from "../src/sculpt";
import packs from "../../art/packs/avenue.json";

test("both appearances are valid and unknown names use Dawn", () => {
  expect(palette("lotus")).toEqual(packs.lotus);
  expect(palette(null)).toEqual(packs.dawn);
  expect(palette("unknown")).toEqual(packs.dawn);
  expect(palette("lotus").lampSides).not.toBe(palette("dawn").lampSides);
});
test.each([
  { license: "" },
  { lampSides: 0 },
  { guard: "invalid" },
  { wraps: -1 },
])("reject malformed appearance %j while retaining Dawn", (bad) => {
  const original = { ...packs.lotus };
  try {
    Object.assign(packs.lotus, bad);
    expect(() => palette("lotus")).toThrow("Invalid avenue manifest");
    expect(palette("dawn")).toEqual(packs.dawn);
  } finally {
    Object.assign(packs.lotus, original);
  }
});
