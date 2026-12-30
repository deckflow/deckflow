# 离线能力与命令契约

[English](manifest.en.md) · [工作区归档](archive.md) · [问答](ask.md)

查找文件时每页能取多少条？运行 `deckflow find --help`，在 `--limit` 行查看范围 1–100、默认值 50。脚本可用 `deckflow schema find --compact --json` 获取参数、规则与返回字段。

## 按需查询

已知命令时直接查询该命令。只想知道有哪些入口时，用 `deckflow capabilities --compact --json`。以下命令均可离线运行。

```sh
deckflow schema find --compact --json
deckflow schema cat --compact --json
deckflow capabilities --compact --json
deckflow capabilities app --compact --json
```

两条命令都支持 `--compact --json`。未指定命令或选中分组时，`data.compact` 为 `index`，只列下一层。指定分组时也包含分组本身。目录条目用于选择命令，执行前按需查询叶命令。单命令结果标为 `command`，保留权限、潜在收费和参数限制。`schema` 还保留条件规则、输出通道、结果和退出码。离线结果不代表已获授权。

精简选项省略内部 `key`。缺省时 `required` 和 `variadic` 为 false，`supported` 为 true，`conflicts` 为空，`value_required` 对布尔项为 false、其余为 true。通用错误结构、外层信封与预检结构请去掉 `--compact` 查询。旧版不支持时也可去掉此选项，保留命令名。

## 完整查询

```sh
deckflow capabilities --json
deckflow capabilities app --json
deckflow schema --json
deckflow schema find --json
deckflow schema app create --json
deckflow schema page.item.add --json
```

两条命令都从当前安装包的命令树生成结果。无需登录、联网或选择工作区，也不会初始化身份、提交任务或扣费。推荐脚本始终传 `--json`。成功时从 `data` 读取下列字段。切换 `--lang en` 和 `--lang zh` 不改变机器字段。每次请求的 `meta.request_id` 会变化。

| 字段             | 含义                                                           |
| ---------------- | -------------------------------------------------------------- |
| `schema_version` | 当前契约为 1，独立于安装包版本 `cli_version`                   |
| `commands`       | 命令与分组列表。选择叶命令时只有一项，选择分组时还包括全部后代 |
| `commands[].id`  | 点分命令名。查询时 `app.create` 与 `app create` 等价           |
| `global_options` | 全局选项。命令自己的选项在 `commands[].options`                |
| `envelopes`      | `schema` 给出的成功与错误 JSON 外层结构                        |
| `exit_codes` | `schema` 给出的进程退出码。各命令的同名字段列出正常完成及该命令特有的状态 |
| `preflight` | `schema` 给出的通用预检结果结构，适用于返回 `dry_run=true` 的计划 |

## 能力

先看 `kind`。分组需要继续选择子命令。叶命令的 `implemented` 表明该版本客户端是否实现了处理逻辑。比如 `pptx.info` 尚未实现，`pptx.capabilities` 能报告这一状态。工作区解包使用 `app create extract`，旧的 `app.extract` 是未实现的占位命令。已移除的命令不在清单中，按未知 ID 查询会得到 `INVALID_ARGUMENT`。

`availability` 和 `authorization` 分别表示服务可用性与当前授权。离线无法确认时为 `unknown`，本地功能或占位项为 `not_applicable`。`permissions`、`input_formats` 和 `output_formats` 列出运行条件及主要数据类型。`may_charge` 为 true 时应先核对费用类别 `charge_types`，null 表示未判定，不能视为免费。实际格式、访问权限与价格需要结合指定资源和服务端预检确认。应用自有参数请继续查看 `app capabilities <app-id>`，部分应用需要访问服务。

## 参数与结果

`schema` 用 `arguments` 顺序描述位置参数。`options[].name` 包含前导连字符。`required` 表示必须提供，`value_required` 表示传入该选项时必须附值。检查 `type`、`enum`、`default`、`minimum`、`maximum`、`conflicts`、`repeatable` 以及 `supported`。例如 `find --limit` 是 1–100 的整数，默认为 50。`share --off` 不能同时传 `--ttl`，可以通过名称限定撤销范围。

`rules` 补充条件约束。使用位置参数名或选项全名匹配显式输入。`if_any`、`if_equal` 和 `if_in` 指定触发条件，`unless` 和 `unless_in` 指定例外。`require`、`require_any`、`forbid`、`together`、`exactly_one` 分别要求全部、至少一项、禁止、成组、恰好一项。默认值只在显式参数冲突检查后应用。

`result` 描述成功时的 `data`，`error` 描述失败时的 `error`。结构允许附加字段，空结构 `{}` 表示对该服务结果尚未施加字段约束。预检与正式执行的结果可以不同。命令树以外的动态业务校验仍由具体处理器和服务完成。

`channels` 区分成功与失败输出。JSON 成功写 stdout，JSON 失败通常也写 stdout，`share` 失败写 stderr。纯文本错误写 stderr。脚本应检查退出状态、`ok` 及 `error.code`、`error.details`、`error.retryable`，避免解析本地化提示。

## 判读诊断和批量操作

先用 `deckflow schema doctor --json` 读取 `data.exit_codes`。它列出通用的[进程退出码](automation.md)。选中单个命令时，`data.commands[0].exit_codes` 列出该命令可返回的特殊状态。进程码、输出通道和业务结果要分别核对。

| 操作结果 | 进程码 | JSON 关键字段 |
| --- | --- | --- |
| 诊断完成，环境健康 | 0 | `ok=true`，`data.healthy=true`，允许有警告 |
| 诊断完成，有检查失败或跳过 | 1 | `ok=true`，`data.healthy=false`，按 `data.checks[].id`、`status` 和 `code` 定位 |
| 批量预检 | 0 | `data.dry_run=true`，`submitted=false`。显式 `--dry-run` 不保存可执行计划 |
| 批量执行成功 | 0 | `data.batch=true`，逐项检查 `data.results` |
| 批量部分成功 | 10 | `ok=false`，`error.code=BATCH_FAILED`，用 `error.details.results` 核对已完成和失败步骤 |

`doctor` 报告里的 `exit_code` 等于进程码。内部错误也可能退出 1，此时检查错误信封。多文件 `cat` 存在失败输入时也会退出 10，已读内容和 `errors` 仍在成功信封的 `data` 内。

分页时，`next_cursor` 只表示能否继续取下一批。判断是否覆盖全部资料时，还要看 `partial` 和 `coverage`。目录可返回覆盖状态字符串，正文可返回总数、偏移与本次数量，检索可返回实际搜索范围，`view` 返回本批位置列表。缺失的统计字段表示未知。
