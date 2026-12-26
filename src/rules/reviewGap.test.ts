import { expect, test } from "vitest";
import { nextReviewDay } from "./reviewGap.ts";

test("通过次数越多，隔得越久", () => {
  expect(nextReviewDay("2026-12-01", 0)).toBe("2026-12-02");
  expect(nextReviewDay("2026-12-01", 2)).toBe("2026-12-08");
});

test("跨月、跨年都对", () => {
  expect(nextReviewDay("2026-12-31", 0)).toBe("2027-01-01");
  expect(nextReviewDay("2028-02-26", 1)).toBe("2028-02-29");
});

test("超过最后一档就按 30 天", () => {
  expect(nextReviewDay("2026-01-01", 99)).toBe("2026-01-31");
});
