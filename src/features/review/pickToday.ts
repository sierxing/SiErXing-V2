export interface Candidate {
  /** 数据库里的编号 */
  id: number;
  /** 题目上写的题号 */
  no: number;
  title: string;
  /** 有多可能已经忘了，0 到 100 */
  risk: number;
}

export interface Pick {
  problemId: number;
  reason: string;
}

export function buildPickPrompt(pool: Candidate[], count: number): string {
  return [
    `下面是可以复习的题，挑 ${count} 道今天最该复习的。`,
    ...pool.map((c) => `#${c.no} ${c.title}，遗忘风险 ${c.risk}`),
    '只返回 JSON：{"picks":[{"id":题目编号,"reason":"为什么今天该练它"}]}',
  ].join("\n");
}

/** 让 AI 挑今天复习哪几道。AI 没挑出来，就按遗忘风险从高到低排 */
export async function pickToday(pool: Candidate[], count: number, ask: (prompt: string) => Promise<string>): Promise<{ picks: Pick[]; by: "ai" | "risk" }> {
  try {
    const answer = JSON.parse(await ask(buildPickPrompt(pool, count))) as { picks?: { id: number; reason?: string }[] };
    const picks = new Map<number, Pick>();
    for (const p of answer.picks ?? []) {
      const found = pool.find((c) => c.id === Number(p.id));
      // AI 有时会编出不存在的题，跳过
      if (found) picks.set(found.id, { problemId: found.id, reason: p.reason ?? "" });
    }
    if (picks.size > 0) return { picks: [...picks.values()].slice(0, count), by: "ai" };
  } catch (err) {
    console.warn("AI 没排出今日复习，改按遗忘风险排", err);
  }
  const byRisk = pool.toSorted((a, b) => b.risk - a.risk).slice(0, count);
  return { picks: byRisk.map((c) => ({ problemId: c.id, reason: `遗忘风险 ${c.risk}` })), by: "risk" };
}
