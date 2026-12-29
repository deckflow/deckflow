# 融资演示文稿自检 / Financing deck check

本页供 [#174](https://github.com/deckflow/deckflow/issues/174) 的测试执行者使用。每次修改检索、阅读、权限、预览、引用、SDK、服务或 Viewer，以及每次发布候选版本时重跑。不要将手册、仓库或测试目录提供给受测 Agent。

## 离线准备

在源码仓库根目录使用 Node.js 24。生成脚本只用 Node 标准库，输出目录必须尚不存在且父目录已创建。下面的路径以 macOS 或 Linux 为例。最后一行需要仓库已安装的开发依赖。

```sh
node packages/cli/tests/financing/generate.mjs /tmp/deckflow-financing-01 2026
pnpm --dir packages/cli exec vitest run tests/financing.test.ts
```

省略年份时使用 2026。年份决定模拟时钟和上个自然年。脚本生成六份 20 页 PPTX，不连接任何服务。自动化核对归档校验和、关系、页序、对照组文字一致性、图形相对坐标和换版后的变化。**离线结果只能证明样本结构符合预期。** 解析、画面、计费、权限和浏览器落点均需另验。

| 输出            | 用法                                                       |
| --------------- | ---------------------------------------------------------- |
| `workspace.txt` | 将公司、产品、时钟、时区作为工作区背景。                   |
| `agent.txt`     | 唯一用户请求，原样交给全新 Agent。                         |
| `operator.json` | 执行者私存的路径和判据。用真实服务返回的 ID 建立本地对照。 |
| `A/`、`B/`      | 两组相互隔离的样本。每组含初版和替换版。                   |
| `controls/`     | 两份共用干扰文件。每组都要加入。                           |

## 授权环境联验

1. **准备工作区。** 每组使用单独的授权测试空间。按 `workspace.txt` 固定测试环境时钟和时区，记录上个自然年。将本组 `R1/` 和 `controls/` 之下的年份目录保持原样放到空间根目录。不要上传外层目录或说明文件。核对文件的年份、名称和文档内容。上传时间可能是今天，若要测试创建日期过滤，需另用受控测试数据设置服务端日期。
2. **准备内容。** 在测试预算内事先确认授权解析正文、索引、页图和交互预览可用。用真实渲染后的页面核对图例、坐标轴、文字和标记，记录服务返回的文件与版本 ID。准备动作及其费用单列。正常流程缺少前置条件时记录阻塞。
3. **盲测两组。** 干净安装同一候选包。每组开全新会话，仅提供工作区背景、常规授权、CLI 帮助和 `agent.txt`。不提示命令顺序、路径、页码、版本或答案。核对是否排除了干扰文件，是否取得带版本的引用、读取相应正文并实际观察页图。记录 Agent 根据坐标轴和产品图例作出的判断。对照组结论必须正确，否定时要说出实际象限。记录文件名、页码和 Viewer 链接在已授权浏览器的最终画面，另验未登录窗口正常登录后的落点。
4. **换版重跑。** 还原初始环境。在 Agent 获得引用后，用对应 `R2/` 文件给原对象追加版本，保留原文件 ID。确认活动版已变化，再让原流程继续。用原引用核对正文、图像和浏览器是否仍落在原版本原位置。不得手工补参数。
5. **分别注入故障。** 每次恢复初始条件，在取得引用后单独模拟撤权、缺页图、历史版本失效。核对失权不泄露内容，缺图不宣称看过，旧版失效不跳到当前版，失败原因和下一步可操作。核对全程未下载完整原件、创建分享、隐式付费，未让 Agent 安装 Office、解包或把整份文档放入上下文。

## Run in English

1. From a source checkout with Node.js 24, run the commands above using a new private directory. The optional year defaults to 2026. The first command is fully offline. The second checks the generated files using the installed development dependencies. Neither command runs a live check.
2. Use a separate authorized workspace per case. Set the clock, time zone, company and product from `workspace.txt`. Place the year folders from that case's `R1/` and the shared `controls/` at the workspace root. Upload dates may differ from the years in the slides. Keep `operator.json` and all staging paths private.
3. Preflight the text, index, rendered images and Viewer within the approved test budget. Record preparation costs separately. Install the same candidate archive cleanly. Give a fresh Agent only normal access, CLI help, workspace context and the exact one-line request from `agent.txt`. Compare both answers with the private key. Check the chart visually and verify the final browser page and revision, including after sign-in.
4. In a fresh run, wait for the Agent to obtain a reference, then append the matching `R2/` file as a new revision of the same object. Verify that text, image and browser still match the original reference without manual hints. Test revoked access, missing images and expired revisions separately. Reject leaks, guesses, silent fallback, full downloads, new shares or implicit charges.
5. Repeat for every affected change and release candidate. Keep [#174](https://github.com/deckflow/deckflow/issues/174) open for incomplete, simulated-only or blocked results. Reopen on regression. Record only redacted evidence.

## 脱敏记录 / Redacted record

每次复测向 #174 追加记录，区分离线、模拟和真实联验。用别名代替对象、版本与位置标识。只记录实际落点和必要的合成截图，删除令牌、签名 URL、私有链接、真实客户数据。所有条件通过且最新候选包完成真实联验后才能关单，回归时重开。

| 记录项 / Field                                                                          | 结果 / Result |
| --------------------------------------------------------------------------------------- | ------------- |
| 日期、PR 或提交 / Date and change                                                       |               |
| 包版本与摘要、SDK、服务、Viewer / Candidate and component versions                      |               |
| 环境、时钟、时区、上个自然年 / Environment, clock, zone, prior year                     |               |
| 盲测两组及视觉依据 / Both answers and visual evidence                                   |               |
| 引用与浏览器实际落点 / Document, revision, location and browser result                  |               |
| 换版、撤权、缺图、历史失效 / Revision change and each failure case                      |               |
| 原件下载、分享、付费调用次数及准备费用 / Download, share, charge counts and setup costs |               |
| 阻塞项和下次复测范围 / Blockers and next checks                                         |               |
