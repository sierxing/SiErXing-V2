export interface Db {
  query<T = unknown>(sql: string, params?: unknown[]): Promise<T[]>;
  /** 里面任何一步出错，全部退回 */
  transaction<T>(run: (tx: Db) => Promise<T>): Promise<T>;
}
