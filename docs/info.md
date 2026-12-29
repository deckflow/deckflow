# 查询版本能力与权限

[English](info.en.md)

使用 `deckflow info` 先了解当前身份能读取哪些内容、能执行哪些操作。也可以直接运行 `cat`、`view`、`open` 或 `get`。每次执行都会重新鉴权。

```sh
deckflow info /融资/材料.pptx --json
deckflow info id:file1 --revision R1 --json
deckflow info /融资 --json
deckflow info id:file1 --permissions --json
```

第一个命令固定首次解析的活动版本。第二个命令始终查询 R1。返回的 `currentRevisionId` 是发现文件时的活动版，`revision_id` 才是本次查询版本。直接将返回的 `ref` 传给 `deckflow cat "$ref" --page 18`、`deckflow view "$ref" --page 18` 或 [open](open.md)，可继续读取同一版本。不要把引用当作分享链接。文件尚无版本时返回 `content_status=not_available`。

`capabilities` 分别描述 `cat`、`view`、`open`、`get`、`search`、`members`。读取前检查 `supported`、`access`、`state` 和 `selectors`。已解析的文档可在未索引时读取。部分预览的 `state` 为 `partial`，单页仍须按实际结果确认。统计未知为 `null`，已知零值为 0。

`subsets` 和 `default_subset` 描述 `ls` 可列举的内容。目录默认列出子项，PPTX 和 Keynote 列幻灯片，PDF 列页面，XLSX 列工作表，ZIP 列归档树。文件还可列 `references`。未登记的格式没有默认内部成员。

`actions` 分别给出改名、移动、复制、打包、星标、标签、分享、下载、权限管理和移入废纸篓的判断。遇到 `requires_target` 时须补充目标目录再检查。普通 reader 可以下载普通原件。只读 API Key 或仅限预览的转换产物分别显示 `read_only_key`、`preview_only`。查询授权成员需额外使用 `--permissions` 并具备管理权限。

此命令依赖 SDK 的 `file.capabilities` 和服务端 `GET /spaces/:spaceId/resource-capabilities`。不下载原件、正文或图片，不签发链接，不启动处理或扣费。旧服务返回 `service_unsupported`，临时故障返回 `metadata_unavailable`，对应项报告 `unknown`。对象失权、版本不属于该文件或已失效时，命令失败。
