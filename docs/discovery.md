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

按原命令和条件传回 `--cursor`。范围、账号、版本、权限或数据变化后，丢弃旧游标重查。零命中要结合 `coverage` 和 `partial` 判断。

## 核对原文和相关性

`grep` 默认使用区分大小写的 RE2。`--regex` 和 `--literal` 互斥。文件和固定位置按已保存的正文或原始文本核对。空间与目录使用授权检索范围。单文件扫描有 64 MiB 正文预算，匹配最多收集 10,000 项，达到时间预算后返回不完整标识。

`search` 默认使用 `lexical` 关键词排序，`semantic` 使用向量，`hybrid` 用倒数排名融合并按版本内片段去重。分数只在同一模式内比较。检查 `source`、`score_type`、`revision_status`、`coverage` 和 `provenance`。索引过期时依照命中的固定版本复核。需要回答和引用时使用单独的 `ask`，先预检费用和证据范围。

当 `$REF` 是整份文件的固定引用时，`deckflow find "$REF" --name "*.pptx" --json` 按现名匹配，`ref` 和 `revision_id` 保留原版本，`metadata_scope: "current"` 表示文件属性取自当前记录。单页选区不能作为文件名搜索范围。仅能枚举已有预览时，`ls` 可返回 `source: "preview"` 和 `partial: true`。缺页或标题为空不能证明正文不存在。
