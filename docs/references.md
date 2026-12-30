# 工作区引用 v1

**中文** | [English](references.en.md) · [命令参考](commands.md) · [认证与工作空间](auth-and-workspaces.md)

要让另一位成员复核相同的内容，请保留 JSON 结果中的 `ref` 和版本 ID。同一空间内改名或移动后，文件路径可能改变。带 `revisionId` 的引用仍指向原版本。再次读取时，服务端会检查当前身份、访问权限和版本是否仍可用。

## 在 CLI 中复用引用

先确认当前实例和工作空间。以下示例假定 API 地址是 `https://api.example.com/api`，空间是 `ws_123`。请用实际结果中的引用替换示例，始终用引号包住 URI，以免 Shell 解释其中的 `?`、`#` 或 `&`。

```sh
deckflow ls / --json
deckflow info /Reports/Deck.pptx --json

slide='deckflow://ws_123/doc_456/rev_7/slide/18?instance=https%3A%2F%2Fapi.example.com%2Fapi'
deckflow info "$slide" --json
deckflow cat "$slide" --json
deckflow view "$slide" --json
deckflow open "$slide" --json
```

如果第 18 页来自旧版，`info` 的 `data.revision_id` 可以是 `rev_7`，同时 `data.currentRevisionId` 已是新版。复核时使用前者。`view` 的 `data.pages[].retrieval` 描述如何取得页图。只拿到描述不能证明已经看过图片。

| 命令         | 可传入的引用                                       | 结果和限制                                                                                   |
| ------------ | -------------------------------------------------- | -------------------------------------------------------------------------------------------- |
| `ls`、`find` | 空间、目录或支持的文档                             | 可复用 `items[].ref`，成员另见 `parent_ref`、`enumerable` 和 `member_id`。                   |
| `info`       | 空间、目录、文件、版本及格式允许的选区             | 返回元数据，保留选区。格式校验通过仍需核实具体页、表格或单元格是否存在。                     |
| `open`       | 文件或支持的选区                                   | [固定版本的查看器链接](open.md)，访问需登录                                                  |
| `view`       | 文件、版本、单张幻灯片、单页或 `#pages=N-M`        | 读取已有预览。引用不能与 `--url` 同用。查看 `status`、`coverage` 和 `missing` 确认覆盖情况。 |
| `cat`        | 文件、版本、行、页、幻灯片、工作表、表格区域或图表 | 读取获准的原文或已有解析正文。`--outline` 读取已保存的标题结构。                             |
| `get`        | 整个文件或整个版本                                 | 需要本地目标路径，沿用下载授权、计费和审计流程。任何局部选区都会被拒绝。                     |
| `grep`       | 空间、目录、文件或支持的选区                       | 精确命中尽可能保留版本与位置。                                                               |
| `search`     | 空间、目录或文件                                   | 在 `items[]` 中查阅排序后的材料。                                                            |
| `ask`        | 空间、目录、文件、版本或支持的选区                 | 可重复传入 `--ref` 固定资料集，在 `citations[]` 中核对引用。                                 |

[`open FILE`](open.md) 始终固定版本，普通路径和 ID 也一样。查看器要求登录和访问权限。支持定位原页、源码行、JSON 路径、工作表和媒体时间。`view FILE --url` 跟随活动版本。

`view` 优先采用产物的原始页码 `locator.page`。隐藏幻灯片可能导致截图序号与原页码不同。使用演示文稿引用时，无法确认原页码就不能据截图顺序推断位置。缺页时可能返回 `partial`，即使 `next_cursor` 已为空也应检查 `missing`。

## URI 与身份校验

```text
deckflow://<spaceId>/<fileId>[/<revisionId>][/<kind>/<id>][?instance=<encodedApiBase>][#<selectors>]
deckflow://<spaceId>/@folder/<folderId>?instance=<encodedApiBase>
deckflow://<spaceId>/@root?instance=<encodedApiBase>
```

- `instance` 是可信配置中的 HTTP(S) API 基址，包含部署路径前缀。SDK 规范化协议、主机名、默认端口和末尾斜杠，再用 `encodeURIComponent` 编码。路径区分大小写。禁止携带用户凭据、查询串或片段。
- `search.find`、`search.query` 和 `search.answer` 在 `hits[].ref` 中返回不带实例的引用。例如 `deckflow://ws_123/doc_456/rev_7/slide/18` 指向原稿第 18 页，隐藏页引起的截图序号变化不影响定位。保存或转交引用时请另记来源服务。读者使用自己的授权在该服务解析。仅凭引用无法识别另一服务中的同名 ID。
- CLI 按可信配置核对显式实例，并对照命中校验空间、文件、版本和支持的位置。匹配的服务端证据引用原样保留。冲突时，规范化结果标记 `invalid_reference`。旧服务未提供引用时由 CLI 按命中构造。
- `--compact` 和 `--fields` 保留引用已有的实例绑定。为减少重复编码，`ls` 和 `find` 在精简列表项的 `ref` 中会将实例地址里的 `:` 和 `/` 写成原字符。原样传入 CLI 即可。需要比较两种写法时，用 SDK 解析再格式化。缺少 `?instance=` 的旧引用仍需先独立确认来源，精简输出不会替它指定服务。
- 空间、文件、目录和版本 ID 区分大小写，由 1–64 个英文字母、数字、下划线或连字符组成。文件名和路径只用于展示。只有 `@root` 表示整个空间，`@folder/root` 无效。
- 任意后缀、无后缀或尚未识别格式的文件都是资源。省略版本时，读取命令解析当时的活动版本。文件尚无版本时，`info` 仍可返回文件引用和 `content_status: "not_available"`。明确指定的版本失效或无权访问时，命令报错，不切到新版。

## SDK 字段与定位规则

`DocumentRef` 包含 `version: 1`、`instance`、`spaceId`、`fileId`，可加 `revisionId`、一层 `child: { kind, id }` 和 `selectors` 字符串键值对。协议版本仅在结构化对象中表示。目录使用 `ContainerReference`，含 `instance`、`spaceId` 和可选的 `folderId`。

| 服务端返回的格式                        | 子资源与选择器示例                                                         |
| --------------------------------------- | -------------------------------------------------------------------------- |
| `pptx`                                  | `/slide/18`、`/master/M1`、`/layout/L1`、`/theme/T1` 或文件级 `#pages=1-2` |
| `keynote`、`key`                        | `/slide/18` 或文件级 `#pages=1-2`                                          |
| `pdf`、`docx`                           | `/page/3` 或文件级 `#pages=1-2`                                            |
| `xlsx`                                  | `/sheet/Revenue`、`/sheet/Revenue#cell=B3`、`/sheet/Revenue#cell=B3:C4`    |
| `text`、`txt`、`md`、`markdown`、`json` | 文件级 `#lines=3` 或 `#lines=1-3`                                          |
| 其他格式，含 ZIP、未知或空格式          | 只引用文件或版本。ZIP 目录树仅供展示，成员路径不能追加到 URI。             |

页、行、表格和图表编号从 1 开始，范围包含两端。单个 `slide` 或 `page` 可附 `#table=2`、`#table=2&cell=B3` 或 `#chart=1`。表格和图表属于选择器，`/slide/18/table/2` 无效。工作表名称按单个路径段编码。单元格采用 A1 坐标，区域从左上到右下。不要重复键或混合不同选区。

```ts
import {
  formatReference,
  parseReference,
  validateReference,
} from "@deckflow/sdk/reference";

const binding = { instance: "https://api.example.com/api", spaceId: "ws_123" };
const ref = parseReference(
  "deckflow://ws_123/doc_456/rev_7/slide/18#table=2&cell=B3",
  binding,
);
validateReference(ref, "pptx");
console.log(formatReference(ref));
```

上述函数离线运行。实际调用时向 `validateReference` 传入相应版本的服务端格式，忽略格式大小写。空间和目录用 `parseContainerReference`、`formatContainerReference`。SDK 同时导出 `@deckflow/sdk/reference.schema.json` 和 `@deckflow/sdk/reference.examples.json`，供其他客户端核对结构和正反例。

## 处理缺失的证据和错误

原有的路径、`id:`、`hit` 和 `location` 保持可用。已有脚本可逐步改读 `ref`，不需要自行拼接。音视频命中的 `location.tStart` 和 `location.tEnd` 是从媒体开头计的非负秒数，精确到毫秒。起止都存在时，结束时间应大于或等于开始时间。v1 不把这些字段编码进 URI。此时原始命中的引用只定位到版本。为避免扩大选区，CLI 在规范化结果中保留原字段并返回 `unsupported_location`。

文本命中只有字符偏移 `location.span` 时，服务端返回的版本引用会标记 `ref_precision: "file"`。请保留偏移，不能当作行号。

检索和问答结果中的 `ref_status: "pinned"` 表示引用固定了命中版本。`ref_precision` 标明实际精度，`location` 保留原始位置。缺版本、缺证据、选区无法表达或标识无效时，`ref` 可能为 `null`，对应 `missing_revision`、`missing_evidence`、`unsupported_location` 或 `invalid_reference`。请逐项检查，不能把当前路径对应的最新版本当作原证据。

SDK 抛出的 `ReferenceError` 含 `code`。CLI 使用 `--json` 时检查 `error.code`。

| 错误码                                                                        | 如何处理                                                                   |
| ----------------------------------------------------------------------------- | -------------------------------------------------------------------------- |
| `INVALID_REFERENCE`                                                           | 检查路径层数、编码、选择器和编号，优先复用完整原始引用。                   |
| `REFERENCE_INSTANCE_MISMATCH`、`REFERENCE_SPACE_MISMATCH`                     | 独立核对 API 基址、路径前缀及 `--ws`。保留绑定信息。                       |
| `UNSUPPORTED_REFERENCE`                                                       | 核对版本的实际格式是否允许该选区。                                         |
| `REFERENCE_CONFLICT`、`UNSUPPORTED_OPERATION`                                 | 移除冲突的显式参数，或按上表选择能完整处理该选区的命令。                   |
| `REFERENCE_MISMATCH`、`REVISION_MISMATCH`                                     | 服务返回的对象或版本与请求不符。停止使用这次结果。                         |
| `PREVIEW_LOCATION_UNAVAILABLE`、`PREVIEW_NOT_AVAILABLE`、`TEXT_NOT_AVAILABLE` | 核实该版本的原始页码映射、页图或现成文本。缺少的材料不能作为已阅读的证据。 |

## 当前边界与验证

配套服务在换版或关闭搜索时保留该版本已有的 PDF、PPTX、DOCX 和 Keynote 解析正文及结构，继续计入空间容量。搜索专用的 OCR、语音转写、图片、视频帧和向量副本按原规则回收。永久删除版本会清理对应产物。此规则不会恢复已清理的历史数据。

- [#153](https://github.com/deckflow/deckflow/issues/153) 通过 `revision.parsed` 读取复杂文档。历史原文、解析正文、页图和向量的可用性分别判断。
- [#175](https://github.com/deckflow/deckflow/issues/175) 跟踪指定选区问答。`ask` 依赖可用向量索引，可能产生费用。索引回收后，保留的解析正文不能替代索引。

共享样例用于验证解析和格式化。真实服务、MCP 资源与登录后的 Viewer 落点需要分别联验。换版、撤权和缺图的复测步骤见[融资演示文稿自检](financing-check.md)。
