// 故意在页面里自己写交互，看拦不拦得住；从库里拿的不能误报
import { expect, test } from "vitest";
import { INTERACTIONS } from "../src/interactions/catalog.ts";
import { check } from "./check-interactions.ts";

const PAGE = "src/features/plan/Page.tsx";
const jsx = (code: string) => `export const A = () => ${code};`;

const BAD: [what: string, path: string, code: string][] = [
  ["自己写按钮", PAGE, jsx(`<button onClick={go}>删掉</button>`)],
  ["自己写输入框", PAGE, jsx(`<input value={x} />`)],
  ["给普通的字加点击", PAGE, jsx(`<div onClick={go}>打开</div>`)],
  ["自己写拖动", PAGE, jsx(`<li draggable onDragStart={go} />`)],
  ["用系统自带的展开", PAGE, jsx(`<details><summary>为什么</summary></details>`)],
  ["样式类里带动画", PAGE, jsx(`<div className={on ? "p-4 hover:transition-all" : "p-4"} />`)],
  ["拼出来的样式类", PAGE, "export const c = (x: string) => `flex duration-200 ${x}`;"],
  ["行内写过渡", PAGE, jsx(`<div style={{ transition: "all 1s" }} />`)],
  ["先存成变量再用", PAGE, `export const s = { animationDuration: "1s" };`],
  ["直接调动画", "src/web/move.ts", `export const f = (el: Element) => el.animate([], 200);`],
  ["一帧一帧自己动", "src/web/move.ts", `requestAnimationFrame(() => {});`],
  ["自己听鼠标", "src/web/move.ts", `document.addEventListener("pointermove", () => {});`],
  ["自己听窗口变大变小", "src/web/move.ts", `window.addEventListener("resize", () => {});`],
  ["自己量大小", "src/web/move.ts", `new ResizeObserver(() => {}).observe(document.body);`],
  ["从 window 上拿来量大小", "src/web/move.ts", `new window.ResizeObserver(() => {}).observe(document.body);`],
  ["用代码改过渡", "src/web/move.ts", `export const f = (el: HTMLElement) => { el.style.transition = "all 1s"; };`],
  ["用代码接键盘", "src/web/move.ts", `window.onkeydown = () => {};`],
  ["平滑滚动", "src/web/move.ts", `window.scrollTo({ top: 0, behavior: "smooth" });`],
  ["页面里用动画库", PAGE, `import { motion } from "motion/react"; export default motion;`],
  ["页面里用拖动库", PAGE, `import { useDrag } from "@dnd-kit/core"; export default useDrag;`],
  ["把动画库转手导出", "src/web/move.ts", `export { motion } from "motion/react";`],
  ["样式文件里写过渡", "src/web/app.css", `.a {\n  color: red;\n  transition: opacity 1s;\n}`],
  ["样式文件里写动画", "src/web/app.css", `@keyframes in { from { opacity: 0 } }`],
  ["样式文件里套动画类", "src/web/app.css", `.a { @apply p-4 transition-all; }`],
  ["库里加了没登记的", "src/interactions/wiggle.tsx", ""],
];

const GOOD: [what: string, path: string, code: string][] = [
  ["从库里拿的零件", PAGE, `import { Fold } from "../../interactions/fold.tsx"; ${jsx(`<Fold title="为什么" onChange={go}><p>三条理由</p></Fold>`)}`],
  ["普通的字和图", PAGE, jsx(`<section className="flex gap-4"><h2>今天</h2><img src={x} onError={go} alt="" /></section>`)],
  ["整张表提交", PAGE, jsx(`<form onSubmit={go} />`)],
  ["名字像、其实不是", PAGE, `export const a = { release: 1, delayed: "delay", text: "Please release the easel" };`],
  ["拿来一个叫 transition 的值", PAGE, `export function A({ animation }: P) { const { transition } = useX(); return transition ?? animation; }`],
  ["样式文件里没有动画", "src/web/app.css", `/* transition: all */\n.transition-note { color: red; }`],
  ["库里面随便写", "src/interactions/fold.tsx", jsx(`<button onClick={go} className="transition-all" />`)],
  ["后台不归它管", "src/server/app.ts", `queue.addEventListener("change", () => {});`],
  ["测试不归它管", "src/web/a.test.tsx", jsx(`<button />`)],
];

test.each(BAD)("拦下：%s", (_what, path, code) => expect(check(path, () => code)).not.toEqual([]));
test.each(GOOD)("放行：%s", (_what, path, code) => expect(check(path, () => code)).toEqual([]));

test("报的行号对得上", () => expect(check(PAGE, () => `\n\nexport const A = () => <button />;`)[0]).toContain(`${PAGE}:3：`));

test("目录里没有重名，也没有两种写着同一句", () => {
  const all = Object.values(INTERACTIONS);
  expect(new Set(all.map((x) => x.name)).size).toBe(all.length);
  expect(new Set(all.map((x) => x.when)).size).toBe(all.length);
});
