import type { Db } from "./client.ts";

/** 收起目标。只做标记，计划、教程和记录都还在，随时能恢复 */
export async function archiveGoal(db: Db, goalId: number): Promise<boolean> {
  const rows = await db.query("UPDATE goals SET archived_at = now() WHERE id = $1 AND archived_at IS NULL RETURNING id", [goalId]);
  return rows.length > 0;
}

export async function restoreGoal(db: Db, goalId: number): Promise<boolean> {
  const rows = await db.query("UPDATE goals SET archived_at = NULL WHERE id = $1 AND archived_at IS NOT NULL RETURNING id", [goalId]);
  return rows.length > 0;
}
