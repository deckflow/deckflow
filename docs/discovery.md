# 从目录到文档内的证据

[English](discovery.en.md) · [引用](references.md) · [能力与权限](info.md) · [标签和星标](marks.md) · [问答](ask.md)

已知对象时用 `ls` 枚举直接成员。按属性找对象用 `find`，核对原文用 `grep`，按相关性找材料用 `search`。这些命令不生成回答，也不会启动新的解析、索引或渲染任务。

```sh
deckflow ls /Reports --name '*.pdf' --type document --limit 1 --json
deckflow ls /Reports --recursive --tag Finance --color red --starred --json
deckflow ls id:file1 --revision R1 --limit 10 --json
deckflow ls id:file1 --subset references --json
deckflow find /Reports --type PPTX --size '>100MB' --modified-after 2025-01-01 --json
deckflow find id:file1 --inside --revision R1 --type chart --page 18 --json
deckflow find /sales.xlsx --inside --sheet "Sales Q1" --type table --json
deckflow grep 'A.B' /Reports --literal --ignore-case --json
deckflow grep 'Q[1-4]' id:file1 --revision R1 --page 18 --regex --json
deckflow search 'cash flow' /Reports --mode hybrid --tag Finance --shared --json
```

## 最近更新的五份文件

```sh
deckflow find / --sort updatedAt --limit 5 --json
deckflow find /Reports --sort updatedAt --limit 5 --json
deckflow ls /Reports --sort updatedAt --limit 5 --json
```

已配置默认空间时，第一条命令只发送一次查询。查看 `meta.workspace_id` 可核实实际空间。用 `--ws` 可切换空间。仅返回有权查看的文件，按 `updatedAt` 降序，同一时刻按文件 ID 升序。这里使用文件的更新时间，改名等元数据操作也可能改变排序。

`find` 检查指定目录及后代，`ls` 默认只查该层，追加 `--recursive` 可包含下层。可以叠加名称等文件条件。续页要保留空间、范围、排序和筛选条件。旧服务缺少这项排序能力时，命令返回不支持的错误。

## 逐页列目录

```sh
deckflow ls / --limit 1 --json
deckflow ls / --limit 1 --cursor "$NEXT_CURSOR" --json
deckflow ls / --recursive --limit 50 --json
```

把上页的 `next_cursor` 原样传给同一个命令，返回 `null` 表示已读完。可改变 `--limit`，范围是 1 到 100。无筛选时同级按名称、ID 升序，递归时先列出目录及其后代，再继续同级下一项。每页重新检查身份和权限。成员增减、改名、移动、版本变化或可见范围变化时，请去掉游标从头重查。不要把不同快照的结果拼接起来。

已知空间的根目录每页只请求一次只读查询，响应最多包含请求的条数。使用路径时还会先定位目录。较早服务不支持此排序时，首次查询可回退到本地排序并读取完整目录。已经开始的服务端分页不会在续页失败时改用本地结果。

## 对象和子集

空间和目录的默认子集是 `children`。`--recursive` 只向下遍历目录。显式列举文档时，PPTX 与 Keynote 列出幻灯片，PDF 列出页，XLSX 列出工作表和已知范围，ZIP 列出归档树的路径。普通文本没有默认子集。`info` 的 `subsets`、`default_subset` 和成员能力说明可选范围及其可用性。

`--subset references` 列出文档引用的来源。先按当前权限核验两端。按创建时间倒序、关系 ID 升序排列，保留指向同一来源的不同条目。首期逻辑集合仅含文档引用。成员的 `member_id` 和目标文件 ID 分开记录。`parent_ref` 指向父对象，`ref` 指向成员或可以核实的位置。以下是精简的单页结果。

```json
{
  "subset": "slides",
  "items": [
    {
      "kind": "slide",
      "ordinal": 18,
      "member_id": "R1/slide/18/18",
      "parent_ref": "deckflow://ws/file1/R1",
      "ref": "deckflow://ws/file1/R1/slide/18",
      "enumerable": false
    }
  ]
}
```

将原样返回的引用传给 `info`、`cat`、`view` 或 `open`。页、工作表和归档条目是叶节点。图表与表格使用页内序号，图片最多定位到所在页。仅返回已有结构中可确认的内部对象。新上传或换版的 XLSX 可按工作表筛选，表格引用包含单元格范围，图表与图片引用定位到工作表并另给成员 ID。旧版没有对象清单时明确报告不可用。

可把幻灯片、页面或工作表引用直接交给 `find --inside` 来限定范围。普通 ZIP 没有预览入口时，新上传文件使用校验时保存的条目清单。旧版本缺少清单时返回不可用。

## 筛选和翻页

`ls`、`find`、`grep`、`search` 和 `ask` 共同支持星标、标签、标签颜色、有效分享、格式和创建日期筛选。条件取交集。重复 `--tag` 要求所有标签都存在。另加 `--color` 时，每个指定标签都须符合颜色，单独用时只需一个匹配标签。星标只查本人，分享筛选仅核对有权查看的有效临时链接。成员授权不算临时链接。

使用这些条件时，每次调用都会读取一次 `search.capabilities`，核对 `filters.collection` 是否包含全部所选字段。旧服务缺少声明时，命令返回 `UNSUPPORTED_OPERATION`，停止查询，`ask` 也不会提交计费请求。关闭搜索不影响服务声明集合筛选能力，目录列举和文件内匹配仍可使用。

`--name` 用 `*` 和 `?` 匹配名称。文件类型接受已知格式、类别或完整 MIME。格式和扩展名忽略大小写及开头的点。`--size` 支持 `< <= = >= >`，默认等于。无单位按字节，MB 是 1,000,000 字节，MiB 是 1,048,576 字节。创建时间用 `--after` 与 `--before`，修改时间用 `--modified-after` 与 `--modified-before`。开始包含，结束不包含。仅日期按 UTC 零点，时间戳须带时区。

名称通配符区分大小写，可匹配显示标题或补上原件扩展名的标题。路径仍精确匹配标题，同名时用文件 ID。

按名称或完整 MIME 类型（如 `--type application/pdf`）查找时，首页先用 `search.capabilities` 确认主站支持分页，再由主站核对原件后缀和 MIME。两项条件可以同时使用。返回的 `discovery: "paged"` 表示按目录深度优先遍历，各层按名称的 UTF-16 码元和 ID 排序。续页沿用原条件，权限、目录或版本变化导致游标失效时，去掉 `--cursor` 重新查询。

旧主站未声明该能力时，`discovery: "legacy"` 表示 CLI 可能逐项读取版本元数据，不下载原件。此时请检查 `partial` 和 `unavailable_items`。主站拒绝访问或已声明的分页接口失败时，CLI 直接报告错误。

按原命令和条件传回 `--cursor`。范围、账号、版本、权限或数据变化后，丢弃旧游标重查。零命中要结合 `coverage` 和 `partial` 判断。

## 核对原文和相关性

`grep` 默认使用区分大小写的 RE2。`--regex` 和 `--literal` 互斥。文件和固定位置按已保存的正文或原始文本核对。空间与目录使用授权检索范围。单文件扫描有 64 MiB 正文预算，匹配最多收集 10,000 项，达到时间预算后返回不完整标识。

`search` 默认使用 `lexical` 关键词排序，`semantic` 使用向量，`hybrid` 用倒数排名融合并按版本内片段去重。分数只在同一模式内比较。检查 `source`、`score_type`、`revision_status`、`coverage` 和 `provenance`。索引过期时依照命中的固定版本复核。需要回答和引用时使用单独的 `ask`，先预检费用和证据范围。

支持批量补全的服务在同一次响应中返回本页有权读取的文件路径和当前版本。父目录不可见时 `path` 为 null、`path_status` 为 `unavailable`。版本变化时仍保留命中的原版本。旧服务缺少该字段时，每个不同文件最多查询一次详情，深层路径可能另需查询父目录。拒绝访问或元数据不匹配时停止。

当 `$REF` 是整份文件的固定引用时，`deckflow find "$REF" --name "*.pptx" --json` 按现名匹配，`ref` 和 `revision_id` 保留原版本，`metadata_scope: "current"` 表示文件属性取自当前记录。单页选区不能作为文件名搜索范围。仅能枚举已有预览时，`ls` 可返回 `source: "preview"` 和 `partial: true`。缺页或标题为空不能证明正文不存在。

## 精简输出

`ls`、`find`、`info`、`grep`、`search`、`ask` 支持 `--compact --json`。例如 `deckflow ls / --limit 20 --compact --json`。用 `--fields name,updatedAt` 自选字段，参见对应命令 schema 中的 `allowed_fields`。仅返回有值的所选字段及必要的对象标识、定位、范围、覆盖、续页、警告和费用信息。权限查询使用完整输出，预检不会因精简而省略风险。

只需把引用交给下一条命令时，用 `deckflow ls / --limit 20 --refs-only --json` 或 `deckflow find / --name '*.pdf' --refs-only --json`。检查 `partial`、`coverage`、`next_cursor` 和每项的 `ref`。绑定实例的目录和固定版本文件会省略引用中重复的 `id`。没有固定版本时保留 ID，文件级引用指向当前内容。若 `ref` 为空，先核对该项状态。此模式不能与 `--compact` 或 `--fields` 混用。

精简结果保留[引用已有的实例绑定](references.md#uri-与身份校验)。缺少 `?instance=` 的引用只在确认过的原服务使用，交接时另记服务地址。检索结果按命中 ID 关联证据，没有服务端 ID 时使用页内序号。问答中 `citations` 和 `verification` 以 ID 指向 `evidence`。按需选择 `diagnostics` 只保留允许的诊断字段。省略精简选项保留原始完整契约，分享前须脱敏。

固定样本见 `tests/projection.test.ts`。用 js-tiktoken 1.0.21 的 o200k_base 计完整标准输出，包含请求 ID、游标和换行。保留实例后，短 ID 回环样本五次测量的中位数为单文件 142、20 项列表 988、10 条短证据 1,247 tokens。改用 24 位十六进制 ID 后，列表为 1,761 tokens。实例地址、请求 ID 和内容长度会影响结果。

### 单次正文预算

`deckflow cat id:f1 --max-chars 500 --json`、`deckflow grep 毛利 --max-bytes 1024 --json` 和 `deckflow search 计划 --max-tokens 800 --json` 均可使用三种上限之一。正整数预算在本次全部正文或证据间共享，独立于 `--limit`。字符按 Unicode 码点计，字节按 UTF-8 计。估算器 `utf8-byte-upper-v1` 按每字节一个 token 保守计算正文，不代表特定模型的实测分词或费用。标识、位置和 JSON 封装不计入预算。服务端读取量另计。

保持查询和条数相同，用 `--cursor` 传回 `next_cursor` 直到为 null。预算模式下拼接单文件 `text` 或按命中顺序续接 `snippet`，不返回重复正文。支持 text、markdown 或 csv，不能同时变换行、取 JSON 节点或使用结构化格式。指定证据字段时须含 snippet。解析分页的换行随下一页返回。每个 fragment 的 from/to 是本页正文或本条证据内从零开始、右端不含的码点位置，complete 表示读到该片段所属正文末尾。coverage 保留来源的覆盖范围。budget 报告实用量，truncated 和 truncation 表示截断及原因，条数分页也可能产生游标。下一个完整字符装不下可加大预算重试。续读会重新鉴权、重新读取当前页并核对快照，条件或内容改变时需重新开始。

### 固定版本的 grep 续页

逐页复核权限、版本和内容摘要。新游标记录首个未返回的匹配位置、选区内码点及行号，不包含正文或下载地址。默认 JSON 保留原有字段，使用 `--compact` 去掉嵌套重复命中，使用正文预算可只取一部分证据。检查 `coverage.reason` 和 `partial`，扫描预算用尽不能解释为无命中。

首次读取仍直连存储并校验全文。有服务端摘要且不超过 1 MiB 的原文需要翻页时，本机配置目录只保留一个加密的 `grep-cache.json`，最多复用 5 分钟，下一份覆盖，可手动删除。大文件在未限制行范围时按字节请求剩余部分，保留匹配前的短上下文，核对 Content-Range、长度和首次校验所得的剩余部分摘要。服务忽略 Range 返回 200 时按全文校验。无摘要、选行、缓存未命中或需要文件开头时可能重新下载全文。

解析文档分批读取。得到指定数量的匹配后，CLI 再找到一条就停止。若正好读完一批，会先取一条记录确认是否还有命中。命中稀疏或没有命中时可能读完剩余记录。续页核对版本、快照、覆盖、偏移和首条待返回记录的摘要，可重读该记录所在的分片。已读完的分片无需重新获取。快照或权限变化时应重新查询。

字面量和 RE2 都在一条解析记录内匹配，可以跨该记录内的换行。不同页、表格行或段落不会拼接成一条证据。查看 `coverage.scan` 的 `offset`、`fetched`、`inspected` 和 `bytes`，分别了解本次读取的起始记录序号（从 0 开始）、取回条数、检查条数和文本字节数。未取完结果时用 `next_cursor` 继续。
