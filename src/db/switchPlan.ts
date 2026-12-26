import type { Db } from "./client.ts";

interface NodeRow {
  id: number;
  parent_id: number | null;
  title: string;
  sort_order: number;
  done: boolean;
}

/** 换成同一个目标下的另一份方案。先把正在用的存回去，再换上新的 */
export async function switchPlan(db: Db, goalId: number, planId: number): Promise<void> {
  await db.transaction(async (tx) => {
    const [goal] = await tx.query<{ active_plan_id: number }>("SELECT active_plan_id FROM goals WHERE id = $1 FOR UPDATE", [goalId]);
    if (!goal) throw new Error("目标不存在");
    if (goal.active_plan_id === planId) return;

    const [target] = await tx.query<{ nodes: NodeRow[] }>("SELECT nodes FROM plans WHERE id = $1 AND goal_id = $2", [planId, goalId]);
    if (!target) throw new Error("方案不存在");

    const current = await tx.query<NodeRow>(
      "SELECT id, parent_id, title, sort_order, done FROM nodes WHERE goal_id = $1 ORDER BY sort_order, id",
      [goalId],
    );
    await tx.query("UPDATE plans SET nodes = $1 WHERE id = $2", [JSON.stringify(current), goal.active_plan_id]);

    await tx.query("DELETE FROM nodes WHERE goal_id = $1", [goalId]);
    await insertUnder(tx, goalId, target.nodes, null, null);
    await tx.query("UPDATE goals SET active_plan_id = $1 WHERE id = $2", [planId, goalId]);
  });
}

/** 从上往下一层层插，孩子要用爸爸的新编号 */
async function insertUnder(tx: Db, goalId: number, nodes: NodeRow[], oldParent: number | null, newParent: number | null): Promise<void> {
  for (const n of nodes.filter((x) => x.parent_id === oldParent)) {
    const [row] = await tx.query<{ id: number }>(
      "INSERT INTO nodes (goal_id, parent_id, title, sort_order, done) VALUES ($1, $2, $3, $4, $5) RETURNING id",
      [goalId, newParent, n.title, n.sort_order, n.done],
    );
    await insertUnder(tx, goalId, nodes, n.id, row!.id);
  }
}
