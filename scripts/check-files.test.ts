import { expect, test } from "vitest";
import { findProblems } from "./check-files.ts";

test.each(["release/a.exe", "a.zip", "data/x.json", "my.sqlite", ".env", "web/.env.local", "id.pem"])("拦下 %s", (path) => {
  expect(findProblems([{ path, kb: 1 }])).toHaveLength(1);
});

test("拦下超大文件", () => {
  expect(findProblems([{ path: "a.png", kb: 501 }])).toHaveLength(1);
});

test("普通文件放行", () => {
  expect(findProblems([{ path: "src/server/environment.ts", kb: 20 }, { path: "docs/database.md", kb: 500 }])).toEqual([]);
});
