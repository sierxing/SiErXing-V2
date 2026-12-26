// 仓库里不该有的文件：安装包、压缩包、数据库、密钥文件、超大文件
import { execFileSync } from "node:child_process";
import { existsSync, statSync } from "node:fs";
import { pathToFileURL } from "node:url";

const MAX_KB = 500;
const BANNED: [RegExp, string][] = [
  [/\.(exe|msi|dmg|pkg|deb|rpm|appimage|apk|sxar)$/i, "安装包放到发布页，不进仓库"],
  [/\.(zip|7z|rar|tar|gz|tgz)$/i, "压缩包不进仓库"],
  [/\.(db|sqlite3?|dump|bak)$/i, "数据库和备份不进仓库"],
  [/(^|\/)\.env(\.|$)/i, "密钥文件不进仓库"],
  [/\.(pem|key|p12|pfx)$/i, "密钥文件不进仓库"],
  [/(^|\/)(node_modules|dist|data)\//, "自动生成的东西不进仓库"],
];

export function findProblems(files: { path: string; kb: number }[]): string[] {
  return files.flatMap(({ path, kb }) => {
    const banned = BANNED.find(([re]) => re.test(path));
    if (banned) return [`${path}：${banned[1]}`];
    if (kb > MAX_KB) return [`${path}：${Math.round(kb)} KB，超过 ${MAX_KB} KB`];
    return [];
  });
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  const paths = execFileSync("git", ["ls-files", "-z"], { encoding: "utf8" }).split("\0").filter(Boolean);
  const files = paths.filter((p) => existsSync(p)).map((path) => ({ path, kb: statSync(path).size / 1024 }));
  const problems = findProblems(files);
  for (const p of problems) console.error(`✗ ${p}`);
  console.log(problems.length ? `有 ${problems.length} 个文件不该进仓库` : `查了 ${files.length} 个文件，都可以进仓库`);
  process.exit(problems.length ? 1 : 0);
}
