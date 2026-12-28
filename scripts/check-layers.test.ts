// 故意放错层，看分层检查拦不拦得住；放对的不能误报
import { spawnSync } from "node:child_process";
import { copyFileSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, relative, resolve } from "node:path";
import { afterAll, beforeAll, expect, test } from "vitest";

const PI = "@earendil-works/pi-coding-agent";
const CAMERA = "@capacitor/camera";
// 谁，引用了谁，应该被哪条拦下（空的是可以这样用）
const CASES: [from: string, to: string, blockedBy?: string][] = [
  ["src/web/db.ts", "src/db/index.ts", "界面只找后台要"],
  ["src/web/count.ts", "src/rules/time.ts", "界面只找后台要"],
  ["src/features/plan/Page.tsx", "src/rules/time.ts", "界面只找后台要"],
  ["src/web/run.ts", "src/features/plan/actions.ts", "界面和命令不直接跑动作"],
  ["src/server/part.ts", "src/interactions/fold.tsx", "交互库只给界面用"],
  ["src/interactions/up.tsx", "src/web/types.ts", "交互库不往上调"],
  ["src/interactions/db.tsx", "src/db/index.ts", "界面只找后台要"],
  ["src/server/remind.ts", "src/shell/index.ts", "壳只给界面用"],
  ["src/interactions/photo.tsx", "src/shell/index.ts", "交互库不往上调"],
  ["src/shell/page.ts", "src/web/types.ts", "壳里不放页面和规则"],
  ["src/shell/rules.ts", "src/rules/time.ts", "壳里不放页面和规则"],
  ["src/web/camera.ts", CAMERA, "手机的能力只在壳里"],
  ["src/server/db.ts", "src/db/index.ts", "数据只走动作"],
  ["src/features/plan/other.ts", "src/db/index.ts", "数据只走动作"],
  ["src/agent/db.ts", "src/db/index.ts", "内置 Agent 只用动作"],
  ["src/agent/rules.ts", "src/rules/time.ts", "内置 Agent 只用动作"],
  ["src/cli/skip.ts", "src/actions/index.ts", "界面和命令不直接跑动作"],
  ["src/cli/rules.ts", "src/rules/time.ts", "命令行只走接口"],
  ["src/cli/row.ts", "type src/db/index.ts", "命令行只走接口"],
  ["src/actions/pi.ts", PI, "Pi 不到处用"],
  ["src/rules/ai.ts", "src/ai/index.ts", "规则只管算"],
  ["src/db/up.ts", "src/actions/index.ts", "数据和AI不往上调"],
  ["src/features/plan/up.ts", "src/agent/index.ts", "功能和动作不往上调"],
  ["src/web/types.ts", "type src/features/plan/actions.ts"],
  ["src/web/Today.tsx", "src/interactions/fold.tsx"],
  ["src/features/plan/Card.tsx", "src/interactions/fold.tsx"],
  ["src/web/share.ts", "src/shell/index.ts"],
  ["src/features/plan/Share.tsx", "src/shell/index.ts"],
  ["src/shell/camera.ts", CAMERA],
  ["src/cli/types.ts", "type src/features/plan/actions.ts"],
  ["src/web/count.test.ts", "src/rules/time.ts"],
  ["src/features/plan/Page.test.tsx", "src/features/plan/actions.ts"],
  ["src/actions/api.test.ts", "src/server/api.ts"],
  ["src/features/plan/actions.ts", "src/db/index.ts"],
  ["src/features/note/actions.ts", "src/rules/time.ts"],
  ["src/actions/index.ts", "src/features/plan/actions.ts"],
  ["src/server/api.ts", "src/actions/index.ts"],
  ["src/server/chat.ts", "src/agent/index.ts"],
  ["src/agent/index.ts", "src/actions/index.ts"],
  ["src/agent/pi.ts", PI],
  ["src/cli/index.ts", "src/cli/http.ts"],
];

const root = mkdtempSync(join(tmpdir(), "layers-"));
let found: Map<string, string[]>;

beforeAll(() => {
  const write = (file: string, text: string) => {
    mkdirSync(dirname(join(root, file)), { recursive: true });
    writeFileSync(join(root, file), text);
  };
  for (const file of ["src/db/index.ts", "src/ai/index.ts", "src/rules/time.ts", "src/cli/http.ts", "src/interactions/fold.tsx", "src/shell/index.ts"]) write(file, "export const x = 1;\n");
  for (const [from, target] of CASES) {
    const to = target.replace(/^type /, "");
    const path = to.startsWith("@") ? to : relative(dirname(from), to).replaceAll("\\", "/").replace(/^(?!\.)/, "./");
    write(from, to === target ? `import * as y from "${path}";\nexport const x = y;\n` : `import type { x } from "${path}";\nexport type X = typeof x;\n`);
  }
  copyFileSync("tsconfig.json", join(root, "tsconfig.json"));
  const bin = resolve("node_modules/dependency-cruiser/bin/dependency-cruiser.mjs");
  const run = spawnSync(process.execPath, [bin, "src", "--config", resolve(".dependency-cruiser.cjs"), "--output-type", "json"], { cwd: root, encoding: "utf8" });
  found = new Map();
  for (const v of JSON.parse(run.stdout).summary.violations) found.set(v.from, [...(found.get(v.from) ?? []), v.rule.name]);
}, 60_000);

afterAll(() => rmSync(root, { recursive: true, force: true }));

test.each(CASES)("%s 引用 %s", (from, _to, blockedBy) => {
  if (blockedBy) expect(found.get(from)).toContain(blockedBy);
  else expect(found.get(from)).toBeUndefined();
});
