import { expect, test } from "vitest";
import { pickToday } from "./pickToday.ts";

const pool = [
  { id: 1, no: 1, title: "两数之和", risk: 20 },
  { id: 2, no: 2, title: "两数相加", risk: 80 },
];

test("用 AI 挑的题", async () => {
  const result = await pickToday(pool, 1, async () => '{"picks":[{"id":1,"reason":"上次没做对"}]}');
  expect(result).toEqual({ picks: [{ problemId: 1, reason: "上次没做对" }], by: "ai" });
});

test("AI 没给出能用的，就按遗忘风险排", async () => {
  const result = await pickToday(pool, 1, async () => "今天别练了");
  expect(result).toEqual({ picks: [{ problemId: 2, reason: "遗忘风险 80" }], by: "risk" });
});
