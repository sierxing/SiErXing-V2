// 界面上的交互，都要从交互库 src/interactions 里拿。页面自己写按钮、写动画的，拦下
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { parseSync } from "vite";
import { INTERACTIONS } from "../src/interactions/catalog.ts";

const LIB = "src/interactions/";
const PAGE = /^src\/(web\/.+\.tsx?|features\/.+\.tsx)$/;
const TEST = /\.test\.tsx?$/;

const TAKE = "从交互库里拿，是哪一种看 src/interactions/catalog.ts";
const NO_MOTION = "页面不写怎么动，动法都在交互库里";
// 能点、能填、能拖的原生标签
const TAGS = new Set(["a", "button", "input", "textarea", "select", "details", "summary", "dialog"]);
const PROPS = /^(on(?!Submit$|Load$|Error$)[A-Z]\w*|contentEditable|draggable)$/;
const STYLES = /^((Webkit|Moz)?(transition|animation)([A-Z]\w*)?|viewTransitionName|scrollBehavior)$/;
const CLASSES = /(^|\s)([^\s:]+:)*!?(transition(-[^\s]+)?|(animate|duration|ease|delay)-[^\s]+|scroll-smooth)(?=\s|$)/;
const CALLS = new Set(["animate", "startViewTransition", "requestAnimationFrame"]);
const EVENTS = /^(click|dblclick|contextmenu|pointer|mouse|touch|key|wheel|scroll|drag|drop|input|change|resize)/;
const PACKAGES = /^(motion|framer-motion|gsap|animejs|lottie-[\w-]+|@react-spring\/.+|react-transition-group|@formkit\/auto-animate|@radix-ui\/.+|radix-ui|@headlessui\/.+|@base-ui-components\/.+|@dnd-kit\/.+|react-aria(-components)?|vaul|sonner|cmdk)(\/|$)/;

// 语法树每种节点的字段都不一样，不一个个写类型，所以用 any
export type Node = { type: string; start: number; [key: string]: any };

export function walk(node: unknown, visit: (n: Node) => void): void {
  if (Array.isArray(node)) return node.forEach((n) => walk(n, visit));
  if (!node || typeof node !== "object") return;
  if (typeof (node as Node).type === "string") visit(node as Node);
  for (const value of Object.values(node)) if (value && typeof value === "object") walk(value, visit);
}

export function checkPage(path: string, code: string): string[] {
  const { program, errors } = parseSync(path, code);
  if (errors.length) return [`${path}：读不懂这个文件，${errors[0]!.message}`];
  const problems: string[] = [];
  const add = (n: Node, text: string) => problems.push(`${path}:${code.slice(0, n.start).split("\n").length}：${text}`);
  const text = (n: Node, value: string) => {
    const hit = value.match(CLASSES);
    if (hit) add(n, `样式 ${hit[0].trim()}，${NO_MOTION}`);
  };
  walk(program, (n) => {
    if (n.type === "JSXOpeningElement" && n.name.type === "JSXIdentifier" && /^[a-z]/.test(n.name.name)) {
      if (TAGS.has(n.name.name)) add(n, `<${n.name.name}> 要${TAKE}`);
      else for (const a of n.attributes) if (a.type === "JSXAttribute" && PROPS.test(a.name.name)) add(a, `<${n.name.name}> 上的 ${a.name.name} 要${TAKE}`);
    }
    // 只看写出来的对象。从别处拿一个叫 transition 的值，不算自己写
    if (n.type === "ObjectExpression") for (const p of n.properties) {
      const name = p.key?.name ?? p.key?.value ?? "";
      if (STYLES.test(name)) add(p, `${name}，${NO_MOTION}`);
      if (name === "behavior" && p.value.value === "smooth") add(p, `behavior: "smooth"，${NO_MOTION}`);
    }
    if (n.type === "Literal" && typeof n.value === "string") text(n, n.value);
    if (n.type === "TemplateElement") text(n, n.value.cooked ?? "");
    if (n.type === "CallExpression") {
      const name = n.callee.property?.name ?? n.callee.name;
      if (CALLS.has(name)) add(n, `${name}()，${NO_MOTION}`);
      if (name === "addEventListener" && EVENTS.test(n.arguments[0]?.value ?? "")) add(n, `自己听 ${n.arguments[0].value}，要${TAKE}`);
    }
    if (n.type === "NewExpression" && (n.callee.property?.name ?? n.callee.name) === "ResizeObserver") add(n, `ResizeObserver，要${TAKE}`);
    if (n.type === "AssignmentExpression" && n.left.type === "MemberExpression") {
      const name = n.left.property.name ?? n.left.property.value ?? "";
      if (STYLES.test(name)) add(n, `${name}，${NO_MOTION}`);
      if (/^on/.test(name) && EVENTS.test(name.slice(2))) add(n, `自己听 ${name}，要${TAKE}`);
    }
    // 引进来的、转手导出的，都带 source
    if (n.source && PACKAGES.test(n.source.value ?? "")) add(n, `${n.source.value} 只能在交互库里用`);
  });
  return problems;
}

export function checkCss(path: string, code: string): string[] {
  const text = code.replace(/\/\*[\s\S]*?\*\//g, (c) => c.replace(/[^\n]/g, " "));
  return [...text.matchAll(/@keyframes\b|@view-transition\b|(?<=[{;\s])(-webkit-)?(transition|animation)(-[a-z-]+)?(?=\s*:)|(?<=[{;\s])scroll-behavior(?=\s*:\s*smooth)|(?<=[{;\s])view-transition-name(?=\s*:)|(?<=@apply[^;]*\s)(transition|animate|duration|ease)(-[^\s;]+)?(?=[\s;])/g)]
    .map((m) => `${path}:${text.slice(0, m.index).split("\n").length}：${m[0]}，${NO_MOTION}`);
}

// 库里的每个零件，都要先在目录里登记
export function checkPart(path: string): string[] {
  const name = path.slice(LIB.length).match(/^(.+)\.tsx$/)?.[1];
  return name === undefined || Object.hasOwn(INTERACTIONS, name) ? [] : [`${path}：目录里没有「${name}」。先做样例给用户看，点头了再登记`];
}

export function check(path: string, read: () => string): string[] {
  if (!path.startsWith("src/") || TEST.test(path)) return [];
  if (path.startsWith(LIB)) return checkPart(path);
  if (path.endsWith(".css")) return checkCss(path, read());
  return PAGE.test(path) ? checkPage(path, read()) : [];
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  const paths = execFileSync("git", ["ls-files", "-z", "--cached", "--others", "--exclude-standard", "src"], { encoding: "utf8" }).split("\0").filter((p) => p && existsSync(p));
  const problems = paths.flatMap((p) => check(p, () => readFileSync(p, "utf8")));
  for (const p of problems) console.error(`✗ ${p}`);
  console.log(problems.length ? `有 ${problems.length} 处没从交互库里拿` : `查了 ${paths.length} 个文件，交互都是从库里拿的`);
  process.exit(problems.length ? 1 : 0);
}
