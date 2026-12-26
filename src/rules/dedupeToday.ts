export interface TodayItem {
  problemId: number;
  done: boolean;
}

/** 今日清单里同一道题只留一条，做完的优先留，顺序按第一次出现的来 */
export function dedupeToday(items: TodayItem[]): TodayItem[] {
  const byProblem = new Map<number, TodayItem>();
  for (const item of items) {
    const kept = byProblem.get(item.problemId);
    if (!kept || (item.done && !kept.done)) byProblem.set(item.problemId, item);
  }
  return [...byProblem.values()];
}
