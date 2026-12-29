# #153 按版本读取正文的本地验收

2026-12-29，Node.js 24.14.1，pnpm 11.21.0。CLI 和 SDK 的清单版本均为 0.5.2，基于 `e5c310a` 的本地改动。API 清单版本 0.5.1，基于 `c7085eda` 的本地改动。这些版本号无法单独标识本次构建。未发布、未创建 PR，尚未指定发布负责人。

两种安装包与隔离后端联验使用的 `dist/cli.js` 的 SHA-256 均为 `40a05b86496935015c752f48d5d693454f86254bca8d882603939909aee46901`。

## 组件与依赖

| 组件   | 本次处理                                                                                 | 验证位置                                                                                                     |
| ------ | ---------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| CLI    | 选择版本、校验引用、流式输出解析项、格式化和续页                                         | [回环用例](cat-representation.test.ts)、[命令参考](../../../docs/commands.md#按版本读取正文)                 |
| SDK    | 通过 `revision.parsed` 发起只读请求                                                      | [离线传输验证](../../sdk/test/workspace.mjs)                                                                 |
| 服务   | 复查 reader 权限和版本归属，选取已有产物，返回正文、覆盖和快照。新上传和换版时存储工作表 | 服务仓库的 `docs/api-flows/revision.parsed.md` 和 `src/domain/search/spec/integration/parsed.domain.test.ts` |
| Viewer | 依赖现有固定版本与原页码导航，正文读取无需页面渲染                                       | [#172 与 #174 的本地预览记录](financing/verification.md)                                                     |

## 本地 HTTP 联验

安装包连到隔离服务后，41 次命令调用符合预期。另在隔离数据库中执行 `parsed.domain`、`pipeline.domain`、`artifacts.domain`、`ocr.domain`、`media-status.domain` 和 `redetect-media.domain` 六套集成测试，48 项通过。所有临时服务已停止。

测试使用临时 PostgreSQL 17、pgvector、Redis、回环 Fastify 和隔离身份。文档、预置 PPTX 解析结果及 WebP 页图均为合成样本，存储和计算节点使用测试替身。工作表经过实际上传校验与换版流程。以下命令中的 ID 已替换为别名。

```sh
deckflow cat id:slides --revision R1 --page 18 --json
deckflow cat 'deckflow://ws/slides/R1/slide/18' --dry-run --json
deckflow cat id:slides --revision R1 --outline --format json --json
deckflow cat id:workbook --revision R1 --sheet '销售 Q1' --range B3:D4 --format csv
```

换至 R2 后，旧引用返回的数据摘录如下。

```json
{
  "file_id": "slides",
  "revision_id": "R1",
  "source": "parse",
  "status": "ready",
  "locator": { "page": 18 },
  "content": "R1-only-18",
  "coverage": { "total": 1, "returned": 1, "offset": 0 },
  "missing": [],
  "next_cursor": null
}
```

- 当前版第 18 页返回 `R2-only-18`。旧版整份读取共 20 页，分页大小为 7 时依次返回 7、7、6 项。预检没有传回正文。
- 用同一 R1 引用调用 `cat`、`view` 和 `open`，核对版本和原页码 18。预置图的存储序号为 0，下载后校验摘要。缺图时 `view` 返回 `PREVIEW_NOT_AVAILABLE`，正文可读。有图无正文时 `cat` 返回 `PARSE_NOT_READY` 并退出 2。
- 请求错误文件的版本、已删除的历史版或撤权后的续页均返回 HTTP 404。篡改选区、跨身份续读、同版产物更换后复用游标均被拒绝。
- 工作表 R1 和 R2 的单元格值分别核对，覆盖空位、换行、引号和逗号。移除测试旧版的工作表产物后，读取该版只报告缺失。
- 对照读取前后的处理任务、事件、产物和存储用量，未发现读取产生新任务或用量变化。OCR 与转写分别覆盖了开关、错图和半开时间区间。

## 模拟与待验

CLI 完整 CI 通过 294 项测试，两个安装包分别通过 40 项回归。服务端完整 CI 的 Jest 测试通过 2,883 项，默认跳过 1,043 项，另通过 46 项部署脚本测试。上述六套数据库集成测试单独执行。生成的 SDK 通过离线安装、类型和模块导入检查。

`pnpm ci:check` 会分别安装本地打包的两个 CLI 发行包，针对模拟 API 运行标有 `issue 153` 的回归。包含 BOM、CRLF、JSON 路径、越界或冲突定位、CSV 引用、空白页、部分缺页及快照变更。模拟 API 将复杂文档的原件和下载请求视为测试失败。

保持 [#153](https://github.com/deckflow/deckflow/issues/153) 开放。仍需获准的部署环境，使用真实解析与渲染节点核对登录后的 Viewer 落点、原件访问日志和费用，并补齐交付版本和 PR。与 [#174](../../../docs/financing-check.md) 的两组盲测分开记录。
