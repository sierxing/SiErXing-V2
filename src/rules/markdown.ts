export type Block =
  | { type: "heading"; level: number; text: string }
  | { type: "code"; lang: string; text: string }
  | { type: "paragraph"; text: string };

/** 把教程正文切成一块一块，界面按块来画 */
export function parseBlocks(source: string): Block[] {
  const lines = source.replaceAll("\r\n", "\n").split("\n");
  const blocks: Block[] = [];
  let i = 0;
  while (i < lines.length) {
    const line = lines[i]!;
    if (line.trim() === "") {
      i++;
      continue;
    }
    const heading = /^(#{1,6})\s+(.+)$/.exec(line);
    if (heading) {
      blocks.push({ type: "heading", level: heading[1]!.length, text: heading[2]!.trim() });
      i++;
      continue;
    }
    if (line.startsWith("```")) {
      const code: string[] = [];
      i++;
      while (i < lines.length && !lines[i]!.startsWith("```")) code.push(lines[i++]!);
      i++;
      blocks.push({ type: "code", lang: line.slice(3).trim(), text: code.join("\n") });
      continue;
    }
    const text: string[] = [];
    while (i < lines.length && lines[i]!.trim() !== "" && !/^(#|```)/.test(lines[i]!)) text.push(lines[i++]!);
    blocks.push({ type: "paragraph", text: text.join("\n") });
  }
  return blocks;
}
