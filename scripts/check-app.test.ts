// 故意写会和手机 App 打架的，看拦不拦得住；没问题的不能误报
import { expect, test } from "vitest";
import { check } from "./check-app.ts";

const PAGE = "src/features/plan/Page.tsx";
const BAD: [what: string, path: string, code: string][] = [
  ["页面自己连后台", PAGE, `export const f = () => fetch("/api/today");`],
  ["换个写法连后台", "src/web/load.ts", `export const f = () => window.fetch("/api/today");`],
  ["起个别的名字再连", "src/web/load.ts", `export const f = fetch;`],
  ["从 window 里拆出来连", "src/web/load.ts", `const { fetch: f } = window; export default f;`],
  ["自己开长连接", PAGE, `export const s = new EventSource("/api/chat");`],
  ["离开时偷偷发", "src/web/load.ts", `navigator.sendBeacon("/api/log");`],
  ["看是不是手机", PAGE, `export const phone = /iPhone/.test(navigator.userAgent);`],
  ["拆出来看是不是手机", PAGE, `const { userAgent } = window.navigator; export default userAgent;`],
  ["数能碰几个手指", "src/web/phone.ts", `export const phone = navigator.maxTouchPoints > 0;`],
  ["存在网页里", PAGE, `localStorage.setItem("draft", "x");`],
  ["存在 cookie 里", "src/web/login.ts", `document.cookie = "pass=1";`],
  ["零件里存东西", "src/interactions/fold.tsx", `export const open = sessionStorage.getItem("open");`],
  ["写死后台地址", "src/web/api.ts", `export const f = () => fetch("http://127.0.0.1:3220/api/today");`],
  ["拼出来的地址", "src/web/api.ts", "export const f = (p: string) => fetch(`http://localhost:3220${p}`);"],
];
const GOOD: [what: string, path: string, code: string][] = [
  ["在一个地方连后台", "src/web/api.ts", `export const call = (base: string, p: string) => fetch(base + p);`],
  ["页面用它来拿", PAGE, `import { call } from "../../web/api.ts"; export const f = () => call("/today");`],
  ["只是名字一样", PAGE, `export const f = (q: Q) => q.fetch({ fetch: 1, platform: "ios" }).platform;`],
  ["类型和方法里名字一样", PAGE, `interface A { fetch(): void; localStorage: string } type B = { fetch: A }; export class C { fetch() {} }`],
  ["看屏幕宽窄", "src/web/wide.ts", `export const wide = window.matchMedia("(min-width: 960px)").matches;`],
  ["别人的网址", PAGE, `export const a = "https://example.com/job";`],
  ["壳里存东西", "src/shell/store.ts", `export const save = (k: string, v: string) => localStorage.setItem(k, v);`],
  ["后台自己连别处", "src/ai/index.ts", `export const f = () => fetch("https://example.com");`],
  ["测试里随便用", "src/web/load.test.ts", `fetch("http://127.0.0.1:3220");`],
];

test.each(BAD)("拦下：%s", (_what, path, code) => expect(check(path, () => code)).not.toEqual([]));
test.each(GOOD)("放行：%s", (_what, path, code) => expect(check(path, () => code)).toEqual([]));

test("零件里拦下时，不让它去问壳要", () => {
  const [problem] = check("src/interactions/fold.tsx", () => `localStorage.setItem("open", "1");`);
  expect(problem).toContain("由页面传进来");
});
test("同一处只说一遍", () => expect(check(PAGE, () => `const { fetch } = window;`)).toHaveLength(1));
