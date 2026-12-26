import { expect, test } from "vitest";
import { dedupeToday } from "./dedupeToday.ts";

test("同一道题只留一条，做完的优先", () => {
  const items = [
    { problemId: 1, done: false },
    { problemId: 2, done: false },
    { problemId: 1, done: true },
  ];
  expect(dedupeToday(items)).toEqual([
    { problemId: 1, done: true },
    { problemId: 2, done: false },
  ]);
});
