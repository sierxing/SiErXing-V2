import { expect, test } from "vitest";
import { archiveGoal, restoreGoal } from "./archiveGoal.ts";
import type { Db } from "./client.ts";

function fakeDb(rows: unknown[]) {
  const calls: { sql: string; params?: unknown[] }[] = [];
  const db: Db = {
    query: async <T>(sql: string, params?: unknown[]) => {
      calls.push({ sql, params });
      return rows as T[];
    },
    transaction: (run) => run(db),
  };
  return { db, calls };
}

test("收起只改标记，不删东西", async () => {
  const { db, calls } = fakeDb([{ id: 7 }]);
  expect(await archiveGoal(db, 7)).toBe(true);
  expect(calls).toHaveLength(1);
  expect(calls[0]?.sql).toMatch(/^UPDATE goals SET archived_at = now\(\)/);
  expect(calls[0]?.params).toEqual([7]);
});

test("没有可恢复的就返回 false", async () => {
  expect(await restoreGoal(fakeDb([]).db, 7)).toBe(false);
});
