# 保存已有预览和概览

[English](view.en.md) · [查询能力](info.md) · [打开查看器](open.md)

```sh
deckflow view id:file1 --revision R1 --page 18 --output p18.webp --json
deckflow view id:file1 --revision R1 --pages 1-3 --output pages/ --json
deckflow view id:file1 --revision R1 --pages 1-16 --grid 4x4 --output contact.webp --json
deckflow view /演示.mp4 --start 30s --end 60s --interval 10s --output frames/ --json
deckflow view /说明.xlsx --sheet Q1 --range B2:D9 --output cells.webp --json
```

页码从 1 开始，两端均计入。不传 `--output` 时只返回已有预览的获取描述。单图目标为 WebP 文件，多图目标为目录，分页图组的名称形如 `page-0018.webp`。CLI 会核对版本、产物身份、字节数、SHA-256 摘要和图像尺寸，不覆盖同名目标。全部缺失时返回错误，部分缺失时查看 `coverage` 和 `missing`。中断后，可在已完成列表中找到已保存项。

使用 `--output` 时，CLI 在写入前还会解码 WebP 并核对像素尺寸。无法解码时返回 `PREVIEW_DECODE_FAILED`，保留已有文件。若前几页已保存，返回 `PARTIAL_SAVE` 和退出码 10。检查 `error.details` 中的失败页码与已完成路径。

仅显式指定 `--grid 列数x行数` 时，本地生成带原页码的衍生图。须同时提供 `--pages` 和 `--output FILE.webp`。缺页留在原格位，以交叉线标记。检查 `overview.cells` 中从 1 开始的行、列和源页，`overview.source_bytes` 统计输入图片字节。列、行各 1 至 10，单次不超过 `--limit` 和网格容量。输入为长边不超过 1280 像素的已有 WebP，每张最多 8 MiB，拼图输入合计最多 64 MiB。画布长边最多 1280 像素，逐张解码。概览不接受游标，请先缩小页码范围。

图组每批默认最多 50 张，`--limit` 可设为 1 至 100。将 `next_cursor` 原样传给 `--cursor`，保留相同的服务、登录身份、工作区、对象和选区。每批只保存本批次图片，旧版仍然固定。产物被替换或撤权后续页会失败。

`--json` 返回的 `ref` 固定版本，并保留可编码的页码、行号或工作表选区。时间点、JSON 路径等无法精确表示的位置返回 `ref: null`，可查看各项的 `locator`。省略 `--revision` 时读取当前版本，空的 `--revision=` 会报错。

`--at` 选择单帧。视频区间包含起点，不含终点，需提供正的 `--interval`。上例取 30、40、50 秒，缺帧不会用邻帧替代。音频区间仅返回匹配起止时间的已有波形。行、工作表、JSON 路径、画板和角度只匹配已登记文件族和已有定位元数据。缺少对应标记时无法得到局部画面。ZIP 条目只由 `ls` 枚举。

服务端 `file.previews` 的版本详情提供预览及校验字段，旧分页服务可使用 `conversion.list` 和 `conversion.content`。若已有预览不匹配，不下载源文件补图，不启动新的转换。浏览器查看请使用 `deckflow open FILE`。
