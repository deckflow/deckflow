# 在浏览器打开指定版本

[English](open.en.md) · [命令参考](commands.md) · [文档引用](references.md)

`deckflow open FILE` 输出一行工作区链接并换行。使用绝对路径、`id:` 或 `deckflow://` 引用，省略版本时会固定本次解析到的活动版本。即使有人稍后上传新版，原链接仍指向此前的版本。

```sh
deckflow open '/融资材料/计划 #1 & 2.pptx' --page 18
deckflow open id:FILE_ID --revision R1 --page 18 --json
deckflow open 'deckflow://ws_123/doc_456/R1/slide/18'
deckflow open '/说明.md' --lines 40-60
deckflow open '/数据.json' --path '$.items[0]'
deckflow open '/预测.xlsx' --sheet '销售 #1 & 计划' --range B3:D4
deckflow open '/访谈.mp4' --start 30s --end 120s
```

## 选择位置

| 参数                                         | 查看器行为                                                                                     |
| -------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| `--page 18`                                  | PDF、PPTX、DOCX、Keynote 的原始页码，从 1 开始。指定页需要已有且可定位的预览。                 |
| `--line 42`、`--lines 40-60`                 | 原文行号从 1 开始，含区间两端。空行占一行。                                                    |
| `--path '$.items[0]'`                        | JSON 根节点、键或从 0 开始的数组下标。                                                         |
| `--sheet NAME`、`--sheet NAME --range B3:D4` | 指定 XLSX 工作表或含两端的矩形区域。已有工作表可独立于截图读取。使用 `--range B3` 定位单元格。 |
| `--at 35s`、`--start 30s --end 120s`         | 在浏览器支持的媒体中按秒定位。区间包含起点，首次播放到终点时暂停。                             |

一次只选一个位置。引用与显式参数冲突时会拒绝请求。多页区间、ZIP 内部条目、画板及未登记的视角无法通过该入口定位。查看器遇到越界、缺失的选区或已删除版本会显示错误。生成 URL 不证明对应画面已加载。需要部署支持上述参数的查看器。

## 登录、权限和迁移

将链接交给浏览器。未登录时先登录，回跳和刷新会保留版本及选区。浏览器按自己的登录账号重新鉴权。命令不会拉起浏览器、传递 CLI 凭据、创建分享、下载原件或触发渲染。撤权后新的请求会被拒绝，已交付的副本及已签发的对象存储链接仍遵循原有规则。

`--json` 在成功信封的 `data` 中返回 `url`、`document_id`、`revision_id`、`locator` 和 `ref`。没有选区时 `locator` 为 `null`。共享引用无法准确表达位置时，例如媒体时间或表名含 `#`，`ref` 为 `null`，请使用 `url`。

将 `deckflow view FILE --url` 迁至 `deckflow open FILE`。旧入口仅保留跟随当前版本的文档级链接。读取正文、取已有预览、查看元数据和下载原件请分别使用 `cat`、`view`、`info` 和 `get`。
