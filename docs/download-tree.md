# 下载目录、多选文件和本地 ZIP

[English](download-tree.en.md) · [操作清单](batch.md)

```sh
deckflow get /项目 Reports --recursive --dry-run --json
deckflow get /项目 Reports --recursive --json
deckflow get /甲/a.pdf Reports --include /乙/a.pdf --include "/乙/总结 版.pdf" --json
deckflow get /项目 Reports.zip --zip --json
deckflow get /项目 Reports --name '*.pdf' --json
```

`--recursive` 下载可见目录树，保留空目录、空文件和各层文件名。`--include` 可重复，从不同目录选取多个对象。多选时保留共同父目录以下的相对路径。筛选时由服务端依次返回各页可见结果。只选指定文件及匹配项。用 `--dry-run` 核对 `items` 中的原路径、固定版本、相对路径和预计落点。下载仍需当前权限，可能产生流量费用。

显示名缺少扩展名时，CLI 按固定版本记录的扩展名补齐。原文件没有扩展名时保留原名。续传始终沿用原清单里的本地路径。

普通批次使用独立目录，已有同名文件或目录会让整批顺延。例如已有 `Reports` 和 `Reports 2` 时，下一批写入 `Reports 3`。执行与预检间若被占名，以实际返回的 `path` 为准。批次不能使用 `--force`。普通单文件的 `get SOURCE LOCAL-PATH --force` 保持原有覆盖选项。

`--zip` 仅在本机生成一个 ZIP，目录自动递归。先在本机私有目录暂存校验过的文件，全部就绪后写出 ZIP 并清理暂存目录。ZIP 使用 UTF-8 条目名，原样收录字节。单批最多 1 万个对象，ZIP 总大小须小于 4 GiB，含目录索引等开销。需要在工作区创建归档时使用单独的 `zip` 命令。

## 中断和恢复

若只完成部分对象，命令退出 10。检查 JSON 中的 `error.details.results` 和 `error.details.manifest_id`。保留原来源和目标参数，把返回的清单 ID 交给 `--resume`。如果原任务是 ZIP，仍传原目标文件名。

```sh
deckflow get /项目 Reports --resume "$MANIFEST_ID" --json
deckflow get /项目 Reports.zip --resume "$ZIP_MANIFEST_ID" --json
```

同一清单固定服务、身份、工作区、版本、路径和逐文件请求 ID。已完成文件校验后跳过，未成功的文件重新授权获取，续传以文件为单位。服务端按请求 ID 识别重试。已保存文件若被改动或替换为符号链接，命令报告冲突并保留本地内容。没有获准的原件会标为失败。不要在恢复命令中重新传筛选或 `--include`。

交互模式或指定 `--verbose` 时，下载开始前会在标准错误输出显示清单 ID。写入最终文件或 ZIP 前会先记录摘要。如果上次操作在文件落盘后、回执更新前中断，续传时只认领与该摘要一致的文件。

清单位于本机配置目录的 `deckflow/downloads/` 下，包含对象路径和摘要，不保存令牌或签名链接。部分成功的 ZIP 还会保留暂存文件，便于恢复。清单和暂存文件应按项目资料保护。
