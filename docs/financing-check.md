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

## 本地隔离联验 / Isolated local check

在 macOS 上将 CLI、`deckbase`、`platform-slave` 作为同级源码目录，分别安装开发依赖。需已安装 WebUI 测试用的 Chromium。将 `CANDIDATE` 指向待测 CLI 安装包的绝对路径。以下第一段生成合成样本，在本机调用演示文稿解析器，并用 Quick Look 渲染每份文件的一张目标页。为取缩略图，脚本只调整临时副本的页序，实际上传的是原始合成文件。

```sh
CHECK="$(mktemp -d)"
node packages/cli/tests/financing/prepare-domain.mjs "$CHECK/input"
npm install --prefix "$CHECK" --offline --ignore-scripts --no-save --no-audit --no-fund "${CANDIDATE:?}"
export DECKFLOW_TEST_BINARY="$CHECK/node_modules/deckflow/dist/cli.js"
export DECKFLOW_FINANCING_FIXTURE="$CHECK/input"
export DECKFLOW_FINANCING_BROWSER=yes
```

**下段测试会重置数据库，严禁使用已有服务或数据。** 在干净环境中启动本次专用、空白、仅回环可达的 PostgreSQL 17（含 `vector`、`pg_trgm`）和 Redis。显式设置 `DECKBASE_TEST_PG_PORT`、`DECKBASE_TEST_DB_USER`、`DECKBASE_TEST_DB_NAME`（以 `_integration` 结尾）、`DECKBASE_PG_TEST_URL`、`DECKBASE_TEST_REDIS_PORT`，以及 `REDIS_HOST=127.0.0.1`。核对端口、实例进程、数据目录和测试库名全部属于本次临时环境后，才可在同一终端运行。

```sh
(
  : "${DECKBASE_TEST_PG_PORT:?}" "${DECKBASE_TEST_DB_USER:?}" "${DECKBASE_TEST_DB_NAME:?}"
  : "${DECKBASE_PG_TEST_URL:?}" "${DECKBASE_TEST_REDIS_PORT:?}"
  case "$DECKBASE_TEST_DB_NAME" in *_integration) ;; *) exit 1 ;; esac
  export REDIS_HOST=127.0.0.1 DECKBASE_TEST_PG_HOST=127.0.0.1
  cd ../deckbase || exit 1
  DECKBASE_INTEGRATION=yes node node_modules/jest/bin/jest.js \
    --selectProjects=cli --runInBand --runTestsByPath \
    src/domain/search/spec/integration/financing-cli.domain.test.ts
)
```

测试走真实本机 HTTP、授权、检索、文件存储和登录后 Viewer。夹具提供本地解析器输出和带原页码的单张页图。主站保存正文、建立文本索引，再由已安装的 CLI 直接复用目录检索返回的引用。核对 A、B 两组均实际运行，随后停止临时服务、清除本次测试目录。完整盲测与正式渲染仍按下节复测。本机复测记录保存在源码仓库的 `docs/verification/2026-12-30-financing-local.md`。

On macOS, use sibling checkouts of the CLI, `deckbase` and `platform-slave` with development dependencies and WebUI's Chromium installed. Set `CANDIDATE` to the absolute archive path. The first block prepares six synthetic decks, parses them locally and renders one page per deck using Quick Look. Only disposable copies are reordered. **The second block resets the database.** Use fresh, disposable loopback-only PostgreSQL 17 with `vector` and `pg_trgm`, plus a dedicated Redis. Set all test variables listed above explicitly, including a database name ending in `_integration`. Confirm both processes, ports and data directories belong to the current run. Never use existing services. Check both cases actually ran. Stop and discard the temporary instances afterwards. The local server stores and indexes the supplied parser output. The installed CLI reuses the reference from a folder search to verify the same page in Chromium. Production conversion and independent Agent runs require separate verification. The local results are in `docs/verification/2026-12-30-financing-local.md` in the source repository.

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
