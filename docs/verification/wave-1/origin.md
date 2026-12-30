# R2 精简引用的跨实例复验

2026-12-30 在 Node 24.14.1 和临时 HOME 下，以两个独立的本机 HTTP 服务验证。源代码基于 `765166f`，本次隔离构建仅更改 [projection.ts](../../../packages/cli/src/projection.ts)。[原始数据](origin.json)保存基线入口、R2 单项构建入口和源文件的 SHA-256，整批集成包需单独核对。未连接云端，费用字段来自合成响应。

## 结果

两个已授权服务上的空间、文件、版本 ID 相同，文件分别名为 Doc000.txt 和 Other.txt。完整输出、`--compact` 和 `--fields name` 在长短 ID 下各运行 5 次。用列表首项的 `ref` 执行 `info`。**30/30 在原服务读取了 Doc000.txt，30/30 在另一服务本地拒绝，退出 2、`REFERENCE_INSTANCE_MISMATCH`、零请求。** [原包](../qa-765166f/performance.md)的后两种模式曾返回 Other.txt。

单项构建通过 TypeScript 检查和下方 4 套 69 项回归。原包在新断言中复现了目录与历史幻灯片引用丢失来源。列表项仅把实例参数中的斜杠和冒号写为原字符，SDK 解析再格式化后与规范引用相同。另测目录、工作表名含中文和特殊字符、单元格范围、历史页码、跨部署路径前缀和未绑定的旧引用。检索和问答保留已有的服务端证据引用。

## 输出体积

使用 js-tiktoken 1.0.21 的 o200k_base 计算完整 stdout，包括换行、请求 ID 与游标。下表为各组 5 次测量的中位数。字段选择在属性及目录中取名称，检索中取片段。

| ID 与输出      | 单项属性 | 目录首 20 项 | 10 条短证据 |
| -------------- | -------: | -----------: | ----------: |
| 短 ID 完整     |      458 |        2,327 |       2,582 |
| 短 ID 精简     |      142 |          988 |       1,247 |
| 短 ID 字段选择 |      109 |          905 |       1,038 |
| 长 ID 完整     |      527 |        3,104 |       3,971 |
| 长 ID 精简     |      197 |        1,761 |       1,885 |
| 长 ID 字段选择 |      165 |        1,683 |       1,675 |

另用 50 个独立回环端口，每次启动新进程取短 ID 精简列表，逐项比较 20 个 ID 和顺序，确认有续页。50/50 均未超过 1,000 tokens，最小 980、中位 986、P95 为 992、最大 995。端口、请求 ID 和服务地址长度均可能改变结果。

相对[上次短 ID 精简中位数](../qa-765166f/performance.md)，属性、列表与短证据分别增加约 27%、44% 和 29%。原因是每条可交接的引用都要保留原服务。列表使用 SDK 已支持的查询值写法，减少重复的百分号编码。长 ID 列表仍超出 1,000 tokens，后续需要单独评估精简方式，避免以丢失来源或少给条目达标。

## 复跑方法

从仓库根目录运行，`BIN` 指向待测安装包的绝对入口路径。测试需要工作区已有依赖和本机回环监听。

```sh
BIN="$PWD/packages/cli/dist/cli.js"
shasum -a 256 "$BIN"
node docs/verification/qa-765166f/check-origin.mjs "$BIN"
DECKFLOW_TEST_BINARY="$BIN" pnpm --dir packages/cli exec vitest run tests/projection.test.ts tests/search-references.test.ts tests/evidence.test.ts tests/ask.test.ts
```

要复测表格和随机端口下的分布，使用[列表与短证据用例](../../../packages/cli/tests/projection.test.ts)中的 205 项输入和 [objectCLI](../../../packages/cli/tests/object-cli.ts)，保持输入的文件名、空间 ws、位置、警告、覆盖和游标不变。

1. 短 ID 取 `f0`、`r0`、`hit0` 等。长 ID 对文件、版本和命中 ID 各取原字符串 UTF-8 字节的 SHA-256 十六进制前 24 位。服务 B 用相同 ID 提供首个文件及其版本的详情，仅将名称改为 Other.txt。
2. 每组 5 轮，每轮新建两服务。依次以完整、精简和字段选择运行 `info id:ID`、`ls / --limit 20`、`search 利润 / --limit 10`，均带 `--json --no-input`。记录三条命令的 token 数。对每次列表结果用两个服务分别执行 `info REF`，核对文件名、错误码和发出的请求数。
3. 独立再测 50 轮。每轮新建服务，仅运行短 ID 的 `ls / --limit 20 --compact --json --no-input`。记录 `tokenizer.encode(stdout).length`，升序第 48 项为 P95。每轮结束关闭服务和临时 HOME。
