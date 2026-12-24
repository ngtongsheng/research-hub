import { expect, test } from "vitest";
import { formatStars } from "./format-stars.ts";

test.each([
  [0, "0"],
  [999, "999"],
  [1234, "1.2k"],
  [223_400, "223k"],
  [999_999, "1M"],
])("shows %i stars as %s", (stars, shown) => {
  expect(formatStars(stars)).toBe(shown);
});
