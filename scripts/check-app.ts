// 以后要出手机 App，和电脑用同一套网页。页面里会让两边打架的写法，先拦下
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { parseSync } from "vite";
import { type Node, walk } from "./check-interactions.ts";

// 连后台只在这一个文件里写
const API = "src/web/api.ts";
const UI = /^src\/(web\/.+\.tsx?|interactions\/.+\.tsx?|features\/.+\.tsx)$/;
const TEST = /\.test\.tsx?$/;

const CONNECT = `连后台只在 ${API} 里写。App 里后台不在同一个地址，要带上通行证`;
const PHONE = "页面不判断是不是手机，只看屏幕宽窄。手机才有的能力问 src/shell 要";
const STORE = "要存在设备上的，交给 src/shell。手机空间不够时，系统会清掉网页自己存的";
const ADDRESS = "后台的地址能换，不写死";
const PIECE = "零件不碰后台和设备，要用的由页面传进来"; // 零件引用不了 src/web 和 src/shell

const NAMES: Record<string, string> = {
  fetch: CONNECT, EventSource: CONNECT, WebSocket: CONNECT, XMLHttpRequest: CONNECT,
  localStorage: STORE, sessionStorage: STORE, indexedDB: STORE, cookieStore: STORE,
};
// 挂在 navigator、document 上的
const PARTS: Record<string, Record<string, string>> = {
  navigator: { userAgent: PHONE, userAgentData: PHONE, platform: PHONE, maxTouchPoints: PHONE, sendBeacon: CONNECT },
  document: { cookie: STORE },
};
const GLOBAL = new Set(["window", "globalThis", "self"]);
const MEMBER = new Set(["Property", "PropertyDefinition", "MethodDefinition", "TSPropertySignature", "TSMethodSignature"]);

// window.navigator 和 navigator 算同一个
const nameOf = (n: Node): string => (n.type === "MemberExpression" && GLOBAL.has(n.object.name) ? n.property.name ?? n.property.value : n.name) ?? "";

export function check(path: string, read: () => string): string[] {
  if (!UI.test(path) || TEST.test(path)) return [];
  const code = read();
  const { program, errors } = parseSync(path, code);
  if (errors.length) return [`${path}：读不懂这个文件，${errors[0]!.message}`];
  const problems: string[] = [];
  const add = (n: Node, name: string, why: string | undefined) => {
    if (!why || (why === CONNECT && path === API)) return;
    const how = why !== ADDRESS && path.startsWith("src/interactions/") ? PIECE : why;
    problems.push(`${path}:${code.slice(0, n.start).split("\n").length}：${name}，${how}`);
  };
  const look = (table: Record<string, string> | undefined, n: Node, name: string) => add(n, name, table && Object.hasOwn(table, name) ? table[name] : undefined);
  const notGlobal = new Set<Node>(); // 只是名字一样，比如 api.fetch、{ fetch: 1 }、类型里的 fetch
  walk(program, (n) => {
    if (n.type === "MemberExpression") {
      if (!n.computed) notGlobal.add(n.property);
      if (GLOBAL.has(n.object.name)) look(NAMES, n, nameOf(n));
      else look(PARTS[nameOf(n.object)], n, n.property.name ?? n.property.value ?? "");
    }
    if (n.type === "VariableDeclarator" && n.id.type === "ObjectPattern" && n.init) {
      const from = GLOBAL.has(n.init.name) ? NAMES : PARTS[nameOf(n.init)];
      for (const p of n.id.properties) if (p.key) look(from, p, p.key.name ?? p.key.value ?? "");
    }
    if (MEMBER.has(n.type) && !n.computed && !n.shorthand) notGlobal.add(n.key);
    if (n.type === "Identifier" && !notGlobal.has(n)) look(NAMES, n, n.name);
    const text = n.type === "TemplateElement" ? n.value.cooked : n.type === "Literal" && n.value;
    if (typeof text === "string" && /^(https?|wss?):\/\/(localhost|127\.0\.0\.1|\[::1\])/.test(text)) add(n, text, ADDRESS);
  });
  return [...new Set(problems)];
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  const paths = execFileSync("git", ["ls-files", "-z", "--cached", "--others", "--exclude-standard", "src"], { encoding: "utf8" }).split("\0").filter((p) => p && existsSync(p));
  const problems = paths.flatMap((p) => check(p, () => readFileSync(p, "utf8")));
  for (const p of problems) console.error(`✗ ${p}`);
  console.log(problems.length ? `有 ${problems.length} 处会和手机 App 打架` : `查了 ${paths.length} 个文件，没有会和手机 App 打架的写法`);
  process.exit(problems.length ? 1 : 0);
}
