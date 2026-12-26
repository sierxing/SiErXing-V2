import type { Db } from "./client.ts";
import { SYNC_TABLES, type SyncTable } from "./schema.ts";

export interface Snapshot {
  format: string;
  data: Partial<Record<SyncTable, Record<string, unknown>[]>>;
}

/** 自动同步时，云端比本机新，就用云端的内容换掉本机的 */
export async function importSnapshot(db: Db, snap: Snapshot, backup: () => Promise<void>): Promise<void> {
  if (snap.format !== "sierxing-sync") throw new Error("不是有效的同步快照");

  // 云端是空的或者被误删过，就不要导进来
  const [row] = await db.query<{ count: number }>("SELECT count(*)::int AS count FROM goals");
  const local = row?.count ?? 0;
  const remote = snap.data.goals?.length ?? 0;
  if (remote < local) throw new Error(`已拒绝导入：云端只有 ${remote} 个目标，本机有 ${local} 个`);

  await backup();
  await db.transaction(async (tx) => {
    for (const [table, columns] of Object.entries(SYNC_TABLES)) {
      await tx.query(`DELETE FROM ${table}`);
      const marks = columns.map((_, i) => `$${i + 1}`).join(", ");
      for (const item of snap.data[table as SyncTable] ?? []) {
        await tx.query(
          `INSERT INTO ${table} (${columns.join(", ")}) VALUES (${marks})`,
          columns.map((c) => item[c] ?? null),
        );
      }
    }
  });
}
