export interface Chunk {
  id: number;
  title: string;
  text: string;
}

/** 英文按单词切，中文按两个字一组切 */
export function tokensOf(query: string): string[] {
  const words = query.toLowerCase().match(/[a-z0-9]+|[\u4e00-\u9fff]+/g) ?? [];
  const tokens = words.flatMap((w) => {
    if (!/[\u4e00-\u9fff]/.test(w) || w.length <= 2) return [w];
    return Array.from({ length: w.length - 1 }, (_, i) => w.slice(i, i + 2));
  });
  return [...new Set(tokens)];
}

/** 按字面算相关度，0 到 1 */
export function lexicalScores(chunks: Chunk[], query: string): number[] {
  const tokens = tokensOf(query);
  const scores = chunks.map((c) => {
    const text = `${c.title} ${c.text}`.toLowerCase();
    let sum = 0;
    for (const t of tokens) {
      const hits = text.split(t).length - 1;
      sum += Math.min(hits, 4) * (t.length >= 3 ? 2 : 1);
    }
    return sum;
  });
  const max = Math.max(0, ...scores);
  return max > 0 ? scores.map((s) => s / max) : scores;
}

/** 字面和语义两种分，取高的那个。semantic 是向量的余弦相似度，没配向量模型时传 null */
export function rankChunks(chunks: Chunk[], query: string, semantic: number[] | null, top = 6): Chunk[] {
  const lexical = lexicalScores(chunks, query);
  return chunks
    .map((chunk, i) => ({ chunk, score: Math.max((semantic?.[i] ?? 0) * 1.05, lexical[i] ?? 0) }))
    .filter((r) => r.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, top)
    .map((r) => r.chunk);
}
