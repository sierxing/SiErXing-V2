# 思而行 V2

把一个大目标，变成一份走得下去的计划。从零重写，现在只有骨架，功能还没开始写。

旧版在 [SiErXing](https://github.com/sierxing/SiErXing)。

## 在本机跑

需要 Node.js 24 或更新。

```bash
npm install
npm run dev:server   # 后台，http://127.0.0.1:3220
npm run dev:web      # 网页，另开一个窗口
npm run check        # 合并前的自动检查，和 GitHub 上跑的一样
```

## 代码放哪

只能从上往下调用，放错了会被自动检查拦下。

| 文件夹 | 放什么 |
|---|---|
| `src/web` | 界面，只管显示和操作 |
| `src/server` | 后台 |
| `src/features` | 功能，一个功能一个文件夹（还没有） |
| `src/rules` | 规则，只管算，不碰界面、数据库和 AI（还没有） |
| `src/ai` `src/db` | 调用 AI、读写数据（还没有） |

## 改动怎么进来

不能直接往 `main` 传。开一个分支，提合并申请，过三关：

1. 机器查：类型、分层、测试、打包，有没有密钥和安装包，说明写了没有，新增有没有超过 1000 行。
2. AI 审：规则在 `.opencodereview/rule.json`。
3. 自己点一遍：好用，才合并。

AI 的意见先核实：有道理的改，没道理的可以不管，不挡合并。
