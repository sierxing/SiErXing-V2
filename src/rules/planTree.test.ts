import { expect, test } from "vitest";
import { buildPlanTree, progressOf } from "./planTree.ts";

const nodes = [
  { id: 1, parentId: null, title: "阶段一", sortOrder: 0, done: false },
  { id: 2, parentId: 1, title: "看教程", sortOrder: 0, done: true },
  { id: 3, parentId: 1, title: "做练习", sortOrder: 1, done: false },
];

test("子任务挂在自己的阶段下面", () => {
  const [stage] = buildPlanTree(nodes);
  expect(stage?.children.map((n) => n.title)).toEqual(["看教程", "做练习"]);
});

test("进度只数最底层的任务", () => {
  expect(progressOf(buildPlanTree(nodes)[0]!)).toBe(0.5);
});
