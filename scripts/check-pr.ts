// 看一次改动说没说清、大不大。只数新增的行，删代码不设限
import { execFileSync } from "node:child_process";
import { pathToFileURL } from "node:url";

const EXPLAIN_OVER = 400;
const SPLIT_OVER = 1000;
// 自动生成的，还有只拿来看的原型
const NOT_COUNTED = /(^|\/)package-lock\.json$|\.snap$|(^|\/)drizzle\/|^design\//;

export function countAdded(numstat: string): number {
  return numstat.split("\n").reduce((sum, line) => {
    const [added = "", , path = ""] = line.split("\t");
    return NOT_COUNTED.test(path) ? sum : sum + (Number(added) || 0);
  }, 0);
}

export function checkPr(body: string, added: number): string[] {
  const text = body.replace(/<!--[\s\S]*?-->/g, "").replace(/\r/g, "");
  const problems: string[] = [];
  const goal = text.match(/^## 解决什么[^\n]*\n([\s\S]*?)(?=^## |$(?![\s\S]))/m)?.[1]?.trim();
  if (!goal) problems.push("「解决什么」没写。一句话说清就行");
  if (added > SPLIT_OVER) problems.push(`新增了 ${added} 行，超过 ${SPLIT_OVER} 行，要拆成几次`);
  else if (added > EXPLAIN_OVER && !/为什么这么大：[ \t]*\S/.test(text))
    problems.push(`新增了 ${added} 行，超过 ${EXPLAIN_OVER} 行，要在「为什么这么大：」后面写明原因`);
  return problems;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  const { BASE_SHA, HEAD_SHA, PR_BODY = "" } = process.env;
  if (!BASE_SHA || !HEAD_SHA) throw new Error("缺 BASE_SHA 或 HEAD_SHA");
  const added = countAdded(execFileSync("git", ["-c", "core.quotepath=false", "diff", "--numstat", `${BASE_SHA}...${HEAD_SHA}`], { encoding: "utf8" }));
  const problems = checkPr(PR_BODY, added);
  for (const p of problems) console.log(`::error::${p}`);
  console.log(`新增 ${added} 行（自动生成的和原型不算）${problems.length ? "" : "，可以"}`);
  process.exit(problems.length ? 1 : 0);
}
