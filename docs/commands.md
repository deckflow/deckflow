# 命令参考

[文档发现](discovery.md) · [对象能力](info.md) · [统一引用](references.md) · [查看器](open.md) · [预览](view.md) · [问答](ask.md) · [权限](permissions.md) · [复制和移动](lifecycle.md) · [标签和星标](marks.md) · [临时链接](sharing.md) · [打包与压缩](archive.md) · [批量下载](download-tree.md) · [批量整理](batch.md) · [机器命令清单](manifest.md)

**中文** | [English](commands.en.md)

单次指定服务地址可用 `--api-url` 和 `--web-url`，详见[认证与工作空间](auth-and-workspaces.md)。

界面语言可通过 `--lang en|zh|auto`、`DECKFLOW_LANG` 或 `config set lang en|zh|auto` 设置，优先级依次递减；`auto` 直接读取系统语言。配置命令支持 `lang`、`apiUrl`、`webUrl` 和 `space`。

业务和配置命令通过 `--json` 返回成功或失败对象。`help`、`--help` 和 `--version` 即使带有 `--json` 也输出纯文本。对象接受绝对工作空间路径或 `id:<id>`，本地路径可用于传输和应用输入文件。相对远端路径不受支持。

| 命令                  | 行为                                                                                 |
| --------------------- | ------------------------------------------------------------------------------------ |
| auth                  | login 通过浏览器回调登录，--with-token、--no-browser、--token-stdin；status / logout |
| ls / info             | 枚举直接成员，检查版本、权限和可用状态                                               |
| mkdir                 | 创建目录，`--parents` 允许创建父目录                                                 |
| new                   | 空文本、`--content` 文本或 `--from-stdin` 字节；自动识别 MIME                        |
| put / get             | 原始字节上传下载；`--force` 覆盖，远端覆盖追加同类型版本并保留 ID                    |
| cp                    | 复制到指定位置或在原处创建副本，目录需要 --recursive                                 |
| mv                    | 支持一次移动并改名，可预检权限变化                                                   |
| trash                 | TARGET [--recursive] / ls / restore id:ID / delete id:ID --yes / empty --yes         |
| cat                   | 按版本读取 UTF-8 原文或已保存的正文、工作表、OCR、转写和大纲                         |
| open                  | 输出固定版本的文档链接，不启动浏览器                                                 |
| view                  | 所选 revision 的已有预览；返回 artifact 获取描述；`--url` 只输出 viewer 链接         |
| find                  | 按名称、格式、大小、日期或标记查找，--inside 定位文档内的已有元素                    |
| grep / search / ask   | 字面量或 RE2、关键词和语义排序、带证据的回答                                         |
| ws                    | ls/info/use、usage/quota/balance/members、invite/remove/role、edit --name、rm、deletion-status、cancel-deletion |
| app                   | capabilities、convert --to pdf、render --to webp；指定 --output 才创建受管文件       |
| jobs                  | status/result 接受返回的 dfj1 句柄，可跨机器查询；ls/cancel 不支持                   |
| version               | token、ls、restore --to REVISION_ID。恢复创建新版本                                         |
| tag / star            | 管理空间标签与个人星标                                                               |
| grant / revoke        | 预检或更改成员与角色授权                                                             |
| recover               | 凭归档回执只读查询原任务状态和费用，不提交或重试任务 |
| zip / app create      | 打包工作区对象，解压 ZIP 或压缩 PDF 和 PPTX                                          |
| batch                 | 预检固定选择并重试失败步骤                                                           |
| capabilities / schema | 离线读取命令元数据和约束                                                             |
| share                 | 查看、创建或撤销文档临时链接                                                         |
| page                  | 管理分享页、文档、分区与排序                                                         |
| album                 | 管理工作区专辑和订阅，接口限制见下文                                                 |
| app create/list/get   | 运行应用、查询任务与领取结果                                                         |

**删除工作空间。** 仅创始人可以申请。`deckflow ws rm WORKSPACE_ID --json` 默认只读预检。核对 `can_delete`、`blockers` 和权益后，同时提供 `--confirm WORKSPACE_ID --yes` 才会提交申请。显式 `--dry-run` 始终只预检。存在余额、预付期限或自动续费时，先按[删除空间](auth-and-workspaces.md#删除空间)处理。只有 `pending_deletion` 表示已进入等待期。

**兼容说明。** 默认帮助和补全隐藏尚未实现的入口。`capabilities` 仍列出 `implemented=false`，包括 `ws new`、`ws stats`、`jobs ls`、`jobs cancel`、`pptx` 和 `docx`。直接运行占位动作返回 `NOT_IMPLEMENTED`。空间描述编辑和问答会话暂不可用。工作区 ZIP 解压使用 `app create extract`。

**旧命令迁移。** `share DOC` 只查询，`share DOC LABEL` 创建临时链接，旧 `share list` 改用 `page ls`。移除文件用 `trash` 代替根命令 `rm`。将 `ops` 和 `tool` 迁移到 `app`。详见[迁移指南](migration-v03.md)。

运行示例前，先在本地准备 `./report.pdf`、`./report.docx` 和目录 `./slides`。

```sh
deckflow ls / --ws WORKSPACE_ID --json
deckflow mkdir /Reports --parents
deckflow put ./report.pdf /Reports/report.pdf
deckflow put ./slides /Reports/ --yes
deckflow get /Reports/report.pdf ./downloaded.pdf
deckflow view /Reports/report.pdf --json
deckflow put ./report.docx /Reports/report.docx
deckflow app convert /Reports/report.docx --to pdf --output /Reports/export.pdf --yes
```

目录上传以已存在的远端目录为目标。上例会创建 `/Reports/slides/`，保留子目录结构，跳过空目录、符号链接和名称以 `.` 或 `~` 开头的文件或目录。可先用 `--dry-run` 查看清单。非交互执行需要 `--yes`。目录上传不支持 `--force`、`--if-version` 或 `--idempotency-key`。部分成功时退出码为 10，可查看 `error.details.results` 中各文件的结果。

`put` 在本地使用 DeckProbe 探测不超过 64 MiB 的 PDF、Office 和 iWork 文档，创建上传会话时一并提交文档摘要、可用的创建和修改时间及 PDF 页数。探测失败不会阻止上传。

列表默认 50 条，`--limit` 范围 1–100，使用 `--cursor` 继续。游标绑定范围与过滤条件；offset 适配不提供快照一致性，大型目录遍历会读取全部可访问元数据。

`ls` 返回 `id`、`name`、`kind`、`path`、`ref` 以及可用的 `format`、`updatedAt`。递归列表使用相同字段。通过 `info <object>` 获取完整元数据。对象输出（包括 `mkdir`、`mv`、`find` 和目录复制预演）均不输出内部 `version` 令牌。`rowVersion` 是后端并发控制字段，仍保留在完整元数据中。

运行 `deckflow version token /report.pdf --json`，将返回的 `data.version` 传给 `--if-version`。也可用 `id:FILE_ID` 指定文件。普通对象列表不显示此令牌。它同时包含对象状态和内容版本，过期后不会自动刷新重试。

`--dry-run` 不提交处理任务或写入资源。永久删除、版本恢复需要 `--yes` 或交互确认。`--timeout` 为正整数秒，默认 30；`--wait-timeout` 使用时长（例如 10m），默认 10m。

预览和产物通过返回的 SDK method/params 或 artifact ID 获取，访问仍由服务端授权；不创建公开分享。处理默认只产生后台 artifact，不自动创建受管文件。render 多产物持久化要求已有输出目录，已有路径始终冲突。

`ws members` 与 `ws usage/quota/balance` 的 API Key 兼容性取决于服务端允许列表。403 时请检查 `error.details.server_reason`，区分接口不接受 API Key 与账号权限不足；详见[认证与工作空间](auth-and-workspaces.md#api-key-与命令兼容性)。

## 历史版本读取

执行 `version restore FILE --to REVISION_ID` 时，请使用 `version ls` 返回的内容版本 ID。恢复仅检查当前内容版本，不接受 `--if-version`。`info.currentRevisionId` 和 `version ls` 返回的内容版本 ID 都不能用作对象版本令牌。

`get`、`cat`、`view`、`info`、`open` 支持 `--revision <id>`，文件可用绝对路径、`id:<id>` 或 [文档引用](references.md) 指定。引用和显式参数都未指定版本时使用当前版本。传入检索结果的 `ref` 可复用实际命中版本。请给整个参数加引号。局部引用不支持整件下载。

```sh
deckflow version ls /report.pdf --json
deckflow get /report.pdf ./report-old.pdf --revision REVISION_ID --json
deckflow cat id:FILE_ID --revision REVISION_ID --json
deckflow view /report.pdf --revision REVISION_ID --json
```

`get` 的结果包含 `revisionId`、下载审计 ID 和请求 ID；`cat/view` 包含 `revision`，预览产物的 retrieval 参数也绑定该版本。下载继续走统一下载授权、计费和审计接口。版本不属于文件、已失效或不可访问时，返回标准错误信封及 HTTP 状态，不回退到当前版本。内容响应版本不符时返回 `REVISION_MISMATCH`。`view --revision` 不支持 `--url`，返回 `UNSUPPORTED_OPERATION`；可通过产物描述读取已有预览，不触发新转换。

`view` 的分页结果包含 `requested: {from,to}`、全部请求范围的 `coverage`（已有页码）、`missing`（闭区间 `{from,to}` 数组）和 `total_pages`（仅采用已解析的文档页数或服务端截断元数据，未知为 null）。有缺页时返回 `status: partial`，部分可用仍退出 0，普通模式另向 stderr 报告缺口。`--limit` 仅划分可用页面；后续批次仍保留整个选区的覆盖和缺口，`next_cursor: null` 不表示请求完整。单页无图返回 `PREVIEW_NOT_AVAILABLE`；只有已知总页数时才报告越界。游标绑定 API、凭据、工作空间、文件、选区、版本与产物快照；当前版本切换后仍读取原版本并重新校验权限，产物替换或范围变化会拒绝游标。读取不会下载原件或发起渲染。

## 配置与连接诊断

```sh
deckflow doctor --json
deckflow doctor --ws WORKSPACE_ID --timeout 5 --json
```

诊断报告在标准成功信封的 `data` 内，`ok: true` 表示诊断执行完成；是否健康以 `data.healthy` 为准。`schema_version` 为 1，`exit_code` 为 0（健康，可有警告）或 1（存在失败或跳过项）；参数解析错误仍沿用退出码 2。

稳定检查项为 `config`、`api_url`、`credentials`、`identity_api`、`workspaces_api`、`workspace` 和 `workspace_api`。每项包含 `id`、`status`（`pass/fail/warning/skipped`）和机器码 `code`，失败或跳过项附带 `suggestion`；HTTP 错误附带 `http_status`。来源信息通过 `source` 返回，不输出配置或凭据内容。

身份接口返回 401/403/404、但空间列表可读时，标记 `IDENTITY_ROUTE_RESTRICTED` 警告，避免误判全部凭据失效；其他检查继续执行。接口不支持返回 `NOT_IMPLEMENTED`；地址错误、认证失败、权限拒绝、缺少空间及后端不可用各有独立机器码。依赖缺失的远端检查标记 `DEPENDENCY_FAILED`。探测仅调用只读 API，不修改配置、不创建认证文件、不请求下载授权，不输出 Token、签名 URL 或服务端错误正文。

`app convert/render` 的 `--pages` 与 `--idempotency-key` 仅保留兼容解析，当前不支持，传入仍返回 `UNSUPPORTED_OPERATION`。`app capabilities` 的 `supports_page_range` 和 `supports_idempotency_key` 均为 false。`view --page` 选择已有预览；`app render` 始终渲染整份文件。

## 文档临时分享

```sh
deckflow share doc_123
deckflow share --list --json
deckflow share /Reports/report.pdf "AI Weekly" --ttl 48h --feedback --download --json
url="$(deckflow share id:doc_123 Review --ttl 3h)"
deckflow share doc_123 --off --id "$LINK_ID" --json
deckflow share doc_123 --off --dry-run --json
```

`share DOC` 列出有效链接。创建时在文档后提供名称或使用 `--label`。同一创建者重复使用相同名称和策略时，返回仍有效的原链接，不延长有效期。有效期支持 `3h`、`24h`（默认）和 `48h`。`--download` 和 `--feedback` 分别允许下载原件和提交反馈。

`--off` 默认只撤销本人在 Web 和 CLI 创建的有效链接。用 `--id` 可以仅撤销一条无名链接。文档管理者显式使用 `--off --all` 才涵盖其他创建者。多条撤销需要明确确认。精确选择、预检和重试见[文档临时链接](sharing.md)。

## 分享页面

```sh
deckflow page create "AI Research" --files doc_123,doc_456
deckflow page ls
deckflow page info PAGE_ID
deckflow page add PAGE_ID DOC_ID
deckflow page remove PAGE_ID DOC_ID
deckflow page edit PAGE_ID
deckflow page edit PAGE_ID --title "AI Weekly" --description "Research" --yes
deckflow page edit PAGE_ID --input settings.json --dry-run
deckflow page publish PAGE_ID
deckflow page open PAGE_ID --url
deckflow page unpublish PAGE_ID
deckflow page delete PAGE_ID
```

创建草稿时传入标题，可通过 `--files` 批量添加文档或通过 `--input` 提交配置。批量添加中断时，检查结果中的页面 ID 与未完成条目。通过 `page ls` 获取页面 ID。添加和移除文档支持与 `share` 相同的定位方式。移除引用会保留源文档。`page open` 用浏览器打开页面，`--url` 只输出地址。

在交互式终端运行 `page edit` 可逐项修改标题和描述，回车保留原值。脚本可直接传参数，或用 `--input file.json`、`--input -` 传 JSON 对象，显式参数优先。发布状态通过 `publish` 和 `unpublish` 修改。页面和专辑写入需交互确认或传入 `--yes`，可用 `--dry-run` 预览。

```sh
deckflow page item list PAGE_ID
deckflow page item get PAGE_ID ITEM_ID
deckflow page item add PAGE_ID --type section --title "Research"
deckflow page item add PAGE_ID --type document --file /Reports/report.pdf
deckflow page item update PAGE_ID ITEM_ID --title "Results"
deckflow page item reorder PAGE_ID --input order.json
deckflow page item remove PAGE_ID ITEM_ID
```

条目 ID 来自 `page item list`。排序文件包含所有条目的有序 ID，例如 `{"itemIds":["section1","item2"]}`。提交时使用当前页面版本，发生冲突时请重新读取。

## 专辑

```sh
deckflow album create "AI Weekly" --source /research --dry-run
deckflow album ls
deckflow album publish ALBUM_ID
deckflow album subscribe ALBUM_ID
deckflow album subscribers ALBUM_ID
deckflow album unpublish ALBUM_ID
deckflow album delete ALBUM_ID
```

`--source` 接受工作区目录绝对路径或 `id:FOLDER_ID`。不支持 `./research` 等本地路径，不上传本地目录。发布和取消发布调用服务端的恢复和暂停接口。访问策略由服务端控制。`subscribe` 使用当前用户身份订阅，管理者可用 `subscribers` 查看订阅列表。

**SDK 限制。** 创建草稿目前仅支持校验和预览。当前 SDK 创建专辑会直接启用，且缺少本人退订接口。实际执行 `album create` 或 `album unsubscribe ALBUM_ID` 返回 `UNSUPPORTED_OPERATION`，不会创建已启用的专辑或代为执行管理员撤权。

## 命令补全

从公共 npm 全局安装后，按使用的 shell 选择对应命令。使用 GitHub Packages 时将 `/deckflow/dist` 改为 `/@deckflow/deckflow-cli/dist`。本地构建时改用仓库中的 `dist` 目录。

```sh
# Bash
source "$(npm root -g)/deckflow/dist/deckflow.bash"

# Zsh
fpath=("$(npm root -g)/deckflow/dist" $fpath)
autoload -Uz compinit && compinit
```

## 应用

`deckflow app --help` 列出应用及用途。`deckflow app capabilities --json` 可离线读取 `app_ids`，原有的工作空间转换和渲染能力仍在 `items` 中。用 `deckflow app capabilities <app-id> --json` 查询当前服务端的 `enabled`、输入格式、参数、批量支持和价格。

| 类型                | app-id                                                                                                |
| ------------------- | ----------------------------------------------------------------------------------------------------- |
| 文档处理            | `convert-docs`、`render-docs`、`split-docs`、`merge-docs`、`compress-docs`、`extract-docs`、`pdf-ocr` |
| 媒体处理            | `convert-media`、`compress-media`、`resize-media`、`ocr-media`、`asr-media`                           |
| Office 与 HTML 互转 | `office-to-html`、`html-to-office`                                                                    |
| 网页渲染和剪藏      | `render-web`、`clip-web`                                                                              |

`app create` 默认接收一个本地文件。合并按命令行顺序接收 2 到 30 个同格式的 PDF 或 PPTX。`html-to-office` 接收 1 到 30 个 HTML 文件或单个 ZIP 包。两个网页应用接收一个公开的 HTTP 或 HTTPS 地址，由服务端访问。通过 `--input 文件名` 或 `--input -` 传入包含 `params` 的 JSON 对象。提交任务可能扣费，可将 `--yes` 换成 `--dry-run` 预览。

```sh
deckflow app capabilities resize-media --json
printf '%s\n' '{"params":{"width":800,"height":600}}' | deckflow app create resize-media photo.jpg --input - --yes
deckflow app create merge-docs cover.pdf report.pdf --yes
deckflow app create html-to-office slides.zip --yes
deckflow app create clip-web https://example.org/article --yes
deckflow app list merge-docs --json
deckflow app get merge-docs JOB_ID
deckflow app delivery merge-docs JOB_ID --yes
deckflow app delete merge-docs JOB_ID --yes
```

`app batch <app-id> --input jobs.json --yes` 提交 2 到 30 个独立任务，适用于 `compress-docs`、`compress-media` 和 `ocr-media`。例如文档压缩可传入 `{"jobs":[{"file":"a.pdf"},{"file":"b.docx","params":{"quality":"small"}}]}`。

`list` 支持 `--cursor`。使用创建结果中的 `data.job_id` 或 `data.job_ids` 查询和领取任务。删除会清理任务及产物，排队中的任务会取消，处理中的任务暂时不能删除。`ocr-media` 和 `asr-media` 不支持删除。`app format-interest <app-id> .xyz --yes` 可反馈服务端列入 `observed` 的格式需求。

任务令牌保存在本机私有文件中。跨机器使用时，提交和后续访问均提供同一个 `DECKFLOW_JOB_TOKEN`，并使用原账号。创建、批量创建和领取均支持 `--idempotency-key`；响应不明时使用同一键和原参数重试。delivery 返回有期限的下载地址和剩余领取次数。任务令牌不会进入普通结果、JSON 或错误日志。

`ws invite <account> [--role teammate|manager]` 按用户 ID、邮箱或手机号直接添加已注册账号，默认角色为 teammate。若预览已截断，`app render` 和 `jobs result` 在保存页面前返回 `RENDER_INCOMPLETE`。

普通移入通过独立 `POST /spaces/:spaceId/trash`；旧版或未知服务不支持时提示升级并停止，不回退到文件/目录 DELETE。需配套部署 deckflow 的 `trash.add` 接口。

## 读取与保存已有内容

[`open FILE`](open.md) 始终固定版本，普通路径和 ID 也一样。查看器要求登录和访问权限。支持定位原页、源码行、JSON 路径、工作表和媒体时间。`view FILE --url` 跟随活动版本。

### 按版本读取正文

`cat` 默认只把内容写到标准输出。多个文件按输入顺序拼接，重复项保留，不添加文件名或换行。多文件仅支持 text、markdown。版本、选区、大纲、分页和正文预算只适用于单文件。对已固定版本或选区的引用，请逐条执行 `deckflow cat "$REF" --json` 并检查各自的退出码，不要移除版本限制。

多文件 JSON 在 `data.items` 中按输入顺序保留每一项。`input` 是原参数，成功项含路径、可用的固定引用、实际版本、来源、状态、覆盖与缺失项。`span` 给出 `text` 内从 0 开始、左闭右开的 UTF-16 码元区间，可用 JavaScript 的 `text.slice(start, end)` 取回对应正文。行号与空白变换后区间随输出更新。合法空内容区间长度为零。预检不返回正文或区间，原文行数须实际读取才能确认。失败项含 `status: failed` 和错误码。

**退出码迁移。** 单文件缺页仍按原规则返回部分结果。多文件有可读内容或合法空结果、但其中任一项缺页或失败时，退出 10，JSON 为 `ok: true`、`data.status: partial`、`data.partial: true`。普通模式将缺口和失败写到标准错误。全部失败改为首个错误的退出码、`ok: false`，见 `error.details.errors`。旧脚本须同时检查退出码、逐项状态和 `missing`。解析覆盖与实际返回矛盾会报 `PARSE_COVERAGE_MISMATCH`。

| 读取目标                 | 用法与边界                                                                                                                                                                                            |
| ------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| UTF-8 原文               | `--source` 只接受获准的文本原件。`--line N`、`--lines N-M` 从 1 开始，包含两端。校验完整原文后选行，保留 BOM、CRLF 和末尾换行状态。                                                                   |
| JSON 节点                | `--path '$.items[0].name'` 仅允许根、键名和从 0 开始的数组下标。仅访问实际存储的键，不执行表达式。                                                                                                    |
| PDF、PPTX、Keynote、DOCX | `--page N` 或 `--pages N-M` 使用从 1 开始的原页码，包含两端，单个区间最多 10,000 页。缺少页码映射时只能读全文。用 `--outline` 读现有书签或标题层级，缺失时不会生成大纲。                              |
| 表格                     | `--sheet '销售 Q1' --range B3:D4` 读取工作表单元格。也可用 `/slide/18#table=2&cell=B3:C4` 结尾的完整引用。图表引用 `#chart=1` 只读已有文字。                                                          |
| 图片与媒体               | 仅读取该版本已有且仍获准的 OCR 或转写。现有自动转写流程仅覆盖视频，音频须已有转写。用 `--at 12.5` 或 `--start 10 --end 15` 选取时间点或与区间相交的整句。单位为秒，最多三位小数，包含起点、不含终点。 |
| ZIP 与画板               | 不能用 `cat` 读取归档成员或画板。ZIP 目录可用 `ls` 查看。                                                                                                                                             |

`-n`、`-b`、`-s`、`-E`、`-T`、`-A` 在文本选区和拼接后处理行号与空白。`-b` 优先于 `-n`。`--format markdown` 保留正文并把大纲层级显示为标题。`--format csv` 仅接受单表或其选区，以双引号保护逗号、引号和换行。`--format json` 保留解析项结构或解析 JSON 原文。`--json` 单独控制输出信封。

`--json` 返回 `file_id`、`revision_id`、`source`、`locator`、`content`、`status`、`coverage`、`missing`、`snapshot` 和 `next_cursor`。默认自动续读。显式分页需单文件与 `--json`，传 `--limit 1` 至 `--limit 100`，保持身份、实例、版本、选区和输出格式一致，用 `--cursor TOKEN` 续读。每页都重新鉴权。逻辑项随来源为原文行、页、段落、标题、表格行或转写句。`coverage` 给出总数、返回数与偏移，默认正文的各项位置见 `locations`，选择 `--format json` 时位置与正文保存在同一项中。

`empty` 表示有效的空内容，`partial` 表示只读到了部分范围。即使没有下一页，也要检查 `missing`。无可读选区、未生成、处理中、解析失败、不支持、版本失效或无权限均非零退出。`--dry-run` 不传回正文。原文预检只验证授权和表示信息，不校验字节、行数或 JSON 节点。复杂文档需要服务端 `revision.parsed`，无需原件下载、页图或向量，不启动识别、渲染、索引或付费任务。

新上传或换版的 XLSX 在校验时保存单元格，随版本计入容量。旧版本没有保存时返回 `worksheet_not_saved`。公式只取缓存值，不重新计算。上限为 64 张表、50,000 个单元格、每个 XML 部件 4 MiB、累计 XML 12 MiB、结果 8 MiB。损坏或超限会记录提取失败。稀疏表展开超过 50,000 行或 100 万格时请缩小选区。

`view` 可保存长边不超过 1280 像素的已有 WebP 预览。--page 指定单个 .webp 文件，批量保存指定目录。仅保存本批次，按 page-0001.webp 等命名，不覆盖已有文件。检查 missing、coverage 和 next_cursor 了解缺页与续页情况。

```sh
deckflow open id:FILE_ID
deckflow open 'deckflow://ws_123/doc_456/rev_7/slide/18' --json
deckflow cat /notes.txt --lines 2-5 -n
deckflow cat id:FILE_ID --revision R1 --page 18 --json
deckflow cat 'deckflow://ws_123/doc_456/rev_7/slide/18' --dry-run --json
deckflow cat /slides.pptx --outline --format markdown
deckflow cat /sales.xlsx --sheet 'Sales Q1' --range B3:D4 --format csv
deckflow cat /interview.mp4 --start 12 --end 20 --format json --json
deckflow view /slides.pptx --revision R1 --page 2 --output ./p2.webp
deckflow view /slides.pptx --pages 1-3 --output ./pages/ --json
```

## 相关性检索

```sh
deckflow search "竞品" /Reports --limit 5
deckflow search "竞品" /Reports --mode semantic --limit 5
deckflow search "竞品" /Reports --mode hybrid --json
```

第一条默认使用 lexical 按关键词相关性排序。semantic 使用向量，hybrid 合并两路排名，按文件、证据版本和片段去重。分数仅在相同模式下可比。复用前检查 `revision_status`、`ref`、`coverage` 和 `provenance`。范围或索引变化时去掉 `--cursor` 重新查询。搜索不会启动索引或调用问答。

## 登录和创建文件

`deckflow auth login` 默认在浏览器中交互登录。用 `--with-token` 从标准输入导入已有凭据，`--token-stdin` 是兼容别名。自动化任务可使用环境变量 `DECKFLOW_TOKEN`，无需写入本机配置。旧的 `--mode apikey` 会报告弃用并拒绝调用，`--mode token` 会警告并继续浏览器登录流程。

`new` 由服务端探测 MIME 类型，显式传入 `--type` 会被拒绝。以下预检不会创建文件。

```sh
deckflow new /a.txt --dry-run --json
```

## 预检与兼容性

修改成员角色用 `ws role <member-id> --set manager`，移出成员用 `ws remove <member-id>`。邮箱可用于 `ws invite <account>`。写操作的 `--dry-run --json` 输出包含 `dry_run`、`command`、`action`、`target`、`impact`、`verified`、`unverified`、`cost.status` 和 `submitted: false`，兼容期保留 `dryRun`。仅 `free` 表示免费，`unknown` 表示无法估算。预检不提交任务。

下方前两条示例为明确不支持的用法，退出码为 2。最后一条使用已弃用的参数，在标准错误中给出警告。

```sh
deckflow auth login --mode apikey --no-input --json
deckflow new /a.txt --type text/plain --dry-run --json
deckflow auth login --mode token --dry-run --json
```
