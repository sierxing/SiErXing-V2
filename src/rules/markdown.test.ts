import { expect, test } from "vitest";
import { parseBlocks } from "./markdown.ts";

test("标题、正文、代码各成一块", () => {
  expect(parseBlocks("## 第一步\n先装好 Node\n\n```bash\nnode -v\n```")).toEqual([
    { type: "heading", level: 2, text: "第一步" },
    { type: "paragraph", text: "先装好 Node" },
    { type: "code", lang: "bash", text: "node -v" },
  ]);
});
