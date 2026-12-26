import { expect, test } from "vitest";
import { rankChunks, tokensOf } from "./searchScore.ts";

const chunks = [
  { id: 1, title: "索引", text: "SQL 索引怎么优化" },
  { id: 2, title: "面试", text: "模拟面试的流程" },
];

test("中文两个字一组，英文按单词", () => {
  expect(tokensOf("SQL 模拟面试")).toEqual(["sql", "模拟", "拟面", "面试"]);
});

test("字面命中的排在前面", () => {
  expect(rankChunks(chunks, "SQL 索引", null).map((c) => c.id)).toEqual([1]);
});
