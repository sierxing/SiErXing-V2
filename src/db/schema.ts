/** 要在几台设备之间同步的表，和每张表的字段 */
export const SYNC_TABLES = {
  goals: ["id", "title", "active_plan_id", "archived_at"],
  // 同一个目标可以有几份方案，nodes 表里放的是正在用的那份
  plans: ["id", "goal_id", "title", "nodes"],
  nodes: ["id", "goal_id", "parent_id", "title", "sort_order", "done"],
  tutorials: ["id", "goal_id", "node_id", "title", "body"],
  notes: ["id", "node_id", "text", "created_at"],
  study_records: ["id", "node_id", "seconds", "studied_at"],
  chats: ["id", "goal_id", "role", "text", "created_at"],
} as const;

export type SyncTable = keyof typeof SYNC_TABLES;
