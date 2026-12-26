// 分层：只能从上往下调用。界面 / 后台 → 功能 → 规则、AI、数据
const rule = (name, comment, from, to) => ({ name, comment, severity: "error", from, to });

module.exports = {
  forbidden: [
    rule("界面不碰数据库和AI", "界面只负责显示和操作，要数据就找后台要", { path: "^src/web" }, { path: "^src/(server|db|ai)" }),
    rule("功能的界面不碰数据库和AI", "功能文件夹里的界面文件也一样", { path: "^src/features/.+\\.tsx$" }, { path: "^src/(server|db|ai)" }),
    rule("规则只管算", "规则不碰界面、后台、数据库和 AI", { path: "^src/rules", pathNot: "\\.test\\.ts$" }, { pathNot: "^src/rules" }),
    rule("数据和AI不往上调", "下层不能反过来用上层", { path: "^src/(db|ai)" }, { path: "^src/(web|server|features)" }),
    rule("功能不往上调", "功能不能反过来用界面和后台的外壳", { path: "^src/features" }, { path: "^src/(web|server)" }),
    rule("代码不用原型", "design 里的原型只拿来看", { path: "^src" }, { path: "^design" }),
    rule("不能绕圈", "两个文件互相引用，改一个就牵动另一个", {}, { circular: true }),
  ],
  options: {
    doNotFollow: { path: "node_modules" },
    tsPreCompilationDeps: true,
    tsConfig: { fileName: "tsconfig.json" },
  },
};
