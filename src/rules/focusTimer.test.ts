import { expect, test } from "vitest";
import { comeBack, FOCUS_MS, leave, pause, remainMs, start } from "./focusTimer.ts";

test("暂停以后剩余时间不再变", () => {
  const paused = pause(start("focus", 0), 60_000);
  expect(remainMs(paused, 999_999)).toBe(FOCUS_MS - 60_000);
});

test("切走转成休息，切回来接着专注", () => {
  const away = leave(start("focus", 0), 0);
  expect(away?.timer.phase).toBe("break");
  const timer = comeBack(away!.savedMs, 0);
  expect(timer.phase).toBe("focus");
  expect(remainMs(timer, 0)).toBe(FOCUS_MS);
});
