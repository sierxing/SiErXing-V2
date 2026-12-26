import { expect, test } from "vitest";
import { checkPr, countAdded } from "./check-pr.ts";

const ok = "## 解决什么\n计划排不下时没有提醒\n\n## 改了什么\n加了提醒\n";

test("说清了、改得小，放行", () => {
  expect(checkPr(ok, 400)).toEqual([]);
});

test("没说解决什么，或者只留着模板里的提示，都拦下", () => {
  expect(checkPr("", 1)).toHaveLength(1);
  expect(checkPr("## 解决什么\n<!-- 一句话说清 -->\n\n## 改了什么\n很多\n", 1)).toHaveLength(1);
});

test("超过 400 行要写原因，写了就放行", () => {
  expect(checkPr(`${ok}\n为什么这么大：\n`, 401)).toHaveLength(1);
  expect(checkPr(`${ok}\n为什么这么大：第一次建表\n`, 401)).toEqual([]);
});

test("超过 1000 行，写了原因也要拆", () => {
  expect(checkPr(`${ok}\n为什么这么大：懒得拆\n`, 1001)).toHaveLength(1);
});

test("自动生成的文件、原型和图片不算行数", () => {
  expect(countAdded("10\t2\tsrc/a.ts\n900\t0\tpackage-lock.json\n3000\t0\tdesign/today/index.html\n-\t-\ta.png\n5\t0\tsrc/design/b.ts\n")).toBe(15);
});
