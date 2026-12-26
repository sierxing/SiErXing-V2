import { expect, test } from "vitest";
import { formatMinutes } from "./formatMinutes.ts";

test.each([
  [0, "0 分"],
  [45, "45 分"],
  [59.6, "1 小时"],
  [60, "1 小时"],
  [80, "1 小时 20 分"],
  [-5, "0 分"],
])("%s 分钟写成 %s", (minutes, text) => {
  expect(formatMinutes(minutes)).toBe(text);
});
