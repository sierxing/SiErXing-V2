// 分层：照架构图来，只能从上往下调用。网页、CLI、内置 Agent → 动作 → 规则、数据；要用 AI 都走 src/ai
const rule = (name, comment, from, to) => ({ name, comment, severity: "error", from, to });
const UI = "^src/(web/|interactions/|features/.+\\.tsx$)";
const ACTION = "^src/(actions/|features/[^/]+/actions\\.ts$)";
const TEST = "\\.test\\.tsx?$"; // 测试可以用别的层

module.exports = {
  forbidden: [
    rule("界面只找后台要", "数据和算好的数都由动作给，界面只管显示和操作，不自己算", { path: UI, pathNot: TEST }, { path: "^src/(server|db|ai|rules|agent|cli)/" }),
    rule("交互库只给界面用", "交互库里是界面的零件，后台、动作和规则用不着", { path: "^src/", pathNot: [UI, TEST] }, { path: "^src/interactions/" }),
    rule("交互库不往上调", "零件不认识具体的页面和功能，这样哪都能用", { path: "^src/interactions/", pathNot: TEST }, { path: "^src/", pathNot: "^src/interactions/" }),
    rule("壳只给界面用", "App 的壳装在手机里，后台、动作和 CLI 用不着", { path: "^src/", pathNot: [UI, "^src/shell/", TEST] }, { path: "^src/shell/" }),
    rule("壳不往上调", "壳只管手机才有的能力。页面和规则不放进来，要用别的由页面传给它", { path: "^src/shell/", pathNot: TEST }, { path: "^src/", pathNot: "^src/shell/" }),
    rule("手机的能力只在壳里", "提醒、相机、分享，页面只管问壳要，电脑上没有的由壳换成电脑的做法", { path: "^src/", pathNot: "^src/shell/" }, { path: "(^|/)(@capacitor|@capawesome|capacitor-|cordova-)" }),
    rule("界面和命令不直接跑动作", "要从接口调。只引用类型可以", { path: [UI, "^src/cli/"], pathNot: TEST }, { path: ACTION, dependencyTypesNot: ["type-only"] }),
    rule("数据只走动作", "只有动作能碰数据库，这样网页看得到的，Agent 也一定看得到", { path: "^src/", pathNot: ["^src/db/", ACTION, TEST] }, { path: "^src/db/" }),
    rule("内置 Agent 只用动作", "给它的工具只能是动作", { path: "^src/agent/", pathNot: TEST }, { path: "^src/", pathNot: "^src/(agent|actions|ai)/" }),
    rule("命令行只走接口", "CLI 和网页一样，从后台的接口进", { path: "^src/cli/", pathNot: TEST }, { path: "^src/", pathNot: ["^src/cli/", ACTION] }),
    rule("Pi 不到处用", "只放在内置 Agent 和调用 AI 里，以后换别的 Agent 才不用重做", { path: "^src/", pathNot: "^src/(agent|ai)/" }, { path: "@earendil-works/" }),
    rule("规则只管算", "规则不碰界面、后台、数据库和 AI", { path: "^src/rules/", pathNot: TEST }, { pathNot: "^src/rules/" }),
    rule("数据和AI不往上调", "下层不能反过来用上层", { path: "^src/(db|ai)/", pathNot: TEST }, { path: "^src/(web|server|features|actions|agent|cli)/" }),
    rule("功能和动作不往上调", "不能反过来用界面、后台的外壳和 Agent", { path: "^src/(features|actions)/", pathNot: TEST }, { path: "^src/(web|server|agent|cli)/" }),
    rule("代码不用原型", "design 里的原型只拿来看", { path: "^src" }, { path: "^design" }),
    rule("不能绕圈", "两个文件互相引用，改一个就牵动另一个", {}, { circular: true }),
  ],
  options: {
    doNotFollow: { path: "node_modules" },
    tsPreCompilationDeps: true,
    tsConfig: { fileName: "tsconfig.json" },
  },
};
