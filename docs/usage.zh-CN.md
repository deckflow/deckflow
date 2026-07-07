# deckflow-mcp 使用说明

Deckflow 的 MCP 服务：AI 生成演示文稿、文档翻译、旧稿换新，以及 PPTX 处理 / 格式转换 / OCR 等 20 余种文件工具。

## 构建

```bash
npm install
npm run build        # 产出 dist/entry/stdio.js 与 dist/entry/http.js
```

## 一、stdio 模式（本地，推荐）

Claude Desktop / Claude Code / Cursor 等客户端配置：

```json
{
  "mcpServers": {
    "deckflow": {
      "command": "node",
      "args": ["/绝对路径/deckflow-mcp/dist/entry/stdio.js"],
      "env": {
        "DECKFLOW_API_KEY": "<你的 API key>"
      }
    }
  }
}
```

发布到 npm 后可改为 `"command": "npx", "args": ["-y", "deckflow-mcp"]`。

Claude Code 添加方式：

```bash
claude mcp add deckflow \
  -e DECKFLOW_API_KEY=<key> \
  -- node /绝对路径/deckflow-mcp/dist/entry/stdio.js
```

如需固定使用某个空间，追加 `DECKFLOW_SPACE_ID=<spaceId>`；不传则自动使用账号下第一个已激活（memberStatus=activated）的空间。

stdio 模式下，工具的 `file` 参数支持三种形式：**本地绝对路径**、**http(s) URL**、**fileId:<已上传文件id>**。

## 二、Streamable HTTP 模式（托管）

生产接入地址：**`https://mcp.deckflow.com/mcp/v1/`**，四种鉴权方式：

**1. OAuth（推荐，Claude Code / Manus 等支持远程授权的客户端）**——只填 URL 不带凭证，客户端自动发现 OAuth 元数据并打开 Deckflow 前端授权页：

```bash
claude mcp add --transport http deckflow https://mcp.deckflow.com/mcp/v1/
# 然后在 Claude Code 里执行 /mcp，按提示完成浏览器授权
```

Manus：Connect Your Tools → 按 URL 添加 MCP 服务 `https://mcp.deckflow.com/mcp/v1/` → 完成 Deckflow 授权页。服务端实现了完整的 MCP 授权规范（资源元数据发现、动态客户端注册、PKCE）；Deckflow 前端回调携带 `user_...` token，MCP 服务端会将其加密封装进自己的访问令牌。该 OAuth 链路调用上游 Deckflow API 时使用 `X-Auth-Token`。

**2. 直连 Bearer 头**：`Authorization: Bearer <API key>`（可选 `X-Space-Id`）。

**3. 直连用户 token**：`X-Auth-Token: <user_... token>`（可选 `X-Space-Id`）。

**4. URL query（不支持自定义头/OAuth 的客户端）**：`https://mcp.deckflow.com/mcp/v1/?API_KEY=<key>`。

自行部署：

```bash
DECKFLOW_HTTP_PORT=3900 DECKFLOW_OAUTH_SECRET=<随机 hex> node dist/entry/http.js
```

托管相关环境变量：`DECKFLOW_PUBLIC_ORIGIN`（OAuth 元数据中的对外源）、`DECKFLOW_PUBLIC_MCP_PATH`（反代改写路径时的对外 MCP 路径，如 /mcp/v1）、`DECKFLOW_OAUTH_SECRET`（令牌密封密钥，必须固定，否则重启后已发令牌全部失效）、`DECKFLOW_CLI_AUTH_URL`（可选，前端授权页地址，默认 `https://app.deckflow.com/cli/auth`）。

- 端点：`POST /mcp`（无状态），健康检查 `GET /healthz`
- 凭证按请求提供：`Authorization: Bearer <API key>`、`X-Auth-Token: <user_... token>` 或 `?API_KEY=` query；HTTP 未提供凭证时回落环境变量。`X-Space-Id: <spaceId>`（或 `?spaceId=`）可选——不传时每个请求会先调 `GET /my/spaces` 自动解析（无状态模式无法跨请求缓存），建议显式传入以省一次往返
- 该模式下 `file` 参数不接受本地路径，请用 URL 或 fileId

## 环境变量

| 变量 | 必填 | 说明 |
|---|---|---|
| `DECKFLOW_API_KEY` | stdio 必填 | Deckflow API key（HTTP 模式可由请求头提供） |
| `DECKFLOW_SPACE_ID` | 否 | 空间 ID；不传时自动取 `GET /my/spaces` 中第一个 `memberStatus=activated` 的空间 |
| `DECKFLOW_API_BASE` | 否 | 默认 `https://pw.shuibo.com/v1` |
| `DECKFLOW_HTTP_PORT` | 否 | HTTP 模式端口，默认 3900 |
| `DECKFLOW_DOWNLOAD_MAX_BYTES` | 否 | URL 文件下载上限，默认 200MB |
| `DECKFLOW_DOWNLOAD_TIMEOUT_MS` | 否 | URL 文件下载超时，默认 120s |

## 工具参考（19 个）

### 通用约定

- **`file` / `files` 参数**统一接受三种形式：本地绝对路径（仅 stdio 模式）、`http(s)` URL（服务端下载后转传）、`fileId:<已上传文件id>`。同一次调用中 fileId 与 路径/URL 不能混用。
- **`waitSeconds`**（0–600）：创建后原地等待完成的秒数。文件小工具类默认 **60**（多数几秒内完成，直接返回结果和产物地址）；`generate_presentation` / `translate_document` / `revamp_presentation` 耗时分钟级，默认 **0**（立即返回 taskId，用 `get_task` 轮询）。
- **创建类返回**：`{ taskId, type, status, name, credits, sparks, preview?, result?, download?, next? }`。`status=completed` 时附带 `download`（产物地址）；未完成时 `next` 字段给出下一步提示；等待超时会带 `timedOut: true`（不算失败，可继续用 `get_task` 等）。
- **长任务典型流程**：

```
generate_presentation { inputText: "..." }        → 返回 taskId
get_task { taskId, wait: true, timeoutSeconds: 600 } → 阻塞至完成（期间推送 MCP 进度通知）
download_task_result { taskId, resultType: "pptx" }  → 拿到下载地址
```

> 注意：MCP 客户端默认请求超时约 60s，`wait: true` 的长等待需要客户端调大 `timeout` 并开启 `resetTimeoutOnProgress`（本服务等待期间持续发进度通知即为此保活），参考 `scripts/smoke.ts`。

### 创建类工具（14 个）

#### 1. `generate_presentation` — AI 生成演示文稿/文档

| 参数 | 类型 | 必填 | 说明 |
|---|---|---|---|
| `inputText` | string ≤5200 | 与 files 至少其一 | 主题/描述文本 |
| `files` | string[] ≤10 | 与 inputText 至少其一 | 参考资料文件 |
| `enableSearch` | boolean | 否 | 是否联网搜索补充内容 |
| `advancedModel` | boolean | 否 | 是否使用高级模型 |
| `fastMode` | boolean | 否 | 是否快速模式 |
| `intent` | string ≤100 | 否 | 演示意图/场景，如 inform、persuade |
| `audience` | string ≤100 | 否 | 受众，如 General、Executives |
| `pageCount` | integer | 否 | 预期页数 |
| `author` | string | 否 | 作者署名 |
| `waitSeconds` | 0–600 | 否 | 默认 0 |

#### 2. `revamp_presentation` — 演示文稿换新/美化

| 参数 | 类型 | 必填 | 说明 |
|---|---|---|---|
| `file` | string | 是 | 要换新的演示文稿（pptx/pdf 等） |
| `lang` | string | 否 | 输出语言显示名，如 简体中文、English（缺省自动检测） |
| `waitSeconds` | 0–600 | 否 | 默认 0 |

#### 3. `translate_document` — 文档翻译

| 参数 | 类型 | 必填 | 说明 |
|---|---|---|---|
| `file` | string | 是 | 要翻译的文档（pptx/pdf/docx 等） |
| `from` / `to` | enum | 是 | 语言码：en, zh, zh-hant, ja, ko, es, pt-br, fr, de, it, nl, ru, ar, tr, pl, th, vi, sv, da, fi, el, cs, ro, hu, uk, he |
| `model` | `Standard` \| `Pro` | 否 | 默认 Standard |
| `useGlossary` | boolean | 否 | 是否使用术语库，默认 false |
| `imageTranslate` | boolean | 否 | 是否翻译文档内图片，默认 false |
| `waitSeconds` | 0–600 | 否 | 默认 0 |

#### 4. `convert_file` — 文件格式转换

| 参数 | 类型 | 必填 | 说明 |
|---|---|---|---|
| `file` | string | 是 | 源文件，按扩展名识别类型 |
| `targetFormat` | `image` \| `pdf` \| `pptx` \| `html` \| `video` | 是 | 目标格式 |
| `resolution` | 1080 \| 1920 \| 2560 | 否 | 图片分辨率，默认 1920（仅 ppt→image） |
| `imageFormat` | `png` \| `jpg` | 否 | 默认 png（仅 ppt→image） |
| `waitSeconds` | 0–600 | 否 | 默认 60 |

合法组合：`.ppt/.pptx` → image/pdf/pptx/video；`.pdf` → image；`.key` → image/html/pdf；`.doc/.docx` → pdf。其他组合直接报错。

#### 5. `render_html` — HTML 渲染为图片或 PPTX

| 参数 | 类型 | 必填 | 说明 |
|---|---|---|---|
| `html` | string | 与 file 二选一 | 内联 HTML 内容 |
| `file` | string | 与 html 二选一 | HTML 文件 |
| `target` | `png` \| `pptx` | 是 | 目标产物 |
| `scale` | number | 否 | 缩放比例，默认 1（仅 png） |
| `fullPage` | boolean | 否 | 是否整页截图，默认 true（仅 png） |
| `width` / `height` | number | 否 | 视口/页面尺寸 |
| `needEmbedFonts` | boolean | 否 | 是否嵌入字体，默认 false（仅 pptx） |
| `platform` | `mac` \| `win` | 否 | 目标平台（仅 pptx） |
| `lang` | `latin` \| `sc` \| `tc` \| `jp` \| `kr` \| `ar` \| `he` | 否 | 文字语言，影响字体映射（仅 pptx） |
| `waitSeconds` | 0–600 | 否 | 默认 60 |

#### 6. `render_markdown` — Markdown 渲染为图片

| 参数 | 类型 | 必填 | 说明 |
|---|---|---|---|
| `markdown` | string | 与 file 二选一 | 内联 Markdown 内容 |
| `file` | string | 与 markdown 二选一 | .md 文件 |
| `theme` | `light` \| `dark` | 否 | 主题 |
| `scale` | number | 否 | 缩放比例，默认 1 |
| `pageWidth` | number | 否 | 页面宽度 |
| `waitSeconds` | 0–600 | 否 | 默认 60 |

#### 7. `build_html_player` — 多页 HTML 打包为播放器

| 参数 | 类型 | 必填 | 说明 |
|---|---|---|---|
| `contents` | `{ html: string }[]` ≥1 | 是 | 页面列表（按顺序，每项内联 HTML） |
| `pageWidth` / `pageHeight` | number | 是 | 页面尺寸（px） |
| `title` / `description` | string | 是 | 标题 / 描述 |
| `brandMarkPosition` | `none` \| `leftTop` \| `leftBottom` \| `rightTop` \| `rightBottom` | 是 | 品牌标志位置 |
| `waitSeconds` | 0–600 | 否 | 默认 60 |

#### 8. `split_pptx` — 拆分 PPTX

| 参数 | 类型 | 必填 | 说明 |
|---|---|---|---|
| `file` | string | 是 | PPTX 文件 |
| `indexes` | integer[] | 否 | 要拆出的页索引（0 起，缺省全部单页拆分） |
| `allowSize` | number | 否 | 单文件允许的最大尺寸 |
| `waitSeconds` | 0–600 | 否 | 默认 60 |

#### 9. `merge_pptx` — 合并 PPTX

| 参数 | 类型 | 必填 | 说明 |
|---|---|---|---|
| `files` | string[] ≥2 | 是 | 要合并的 PPTX（顺序敏感） |
| `hiddens` | boolean[] | 否 | 与 files 对齐：对应文件页面是否隐藏 |
| `autoResize` | boolean | 否 | 是否自动统一页面尺寸 |
| `waitSeconds` | 0–600 | 否 | 默认 60 |

#### 10. `embed_pptx_fonts` — PPTX 嵌入字体

| 参数 | 类型 | 必填 | 说明 |
|---|---|---|---|
| `file` | string | 是 | PPTX 文件 |
| `usedFonts` | string[] ≥1 | 是 | 要嵌入的字体名称列表 |
| `waitSeconds` | 0–600 | 否 | 默认 60 |

#### 11. `inspect_pptx` — 提取 PPTX 信息

| 参数 | 类型 | 必填 | 说明 |
|---|---|---|---|
| `file` | string | 是 | PPTX 文件 |
| `aspect` | `fonts` \| `texts` | 是 | fonts=字体信息；texts=文本形状结构 |
| `pickPages` | integer[] | 否 | 仅提取指定页（texts） |
| `includeLayout` / `includeMaster` / `includeNotes` | boolean | 否 | 是否包含布局/母版/备注（texts） |
| `ignoreEmptyText` | boolean | 否 | 是否忽略空文本（texts） |
| `onlyBrief` | boolean | 否 | 是否只返回简要信息（texts） |
| `imageFilter` | number 0–1 | 否 | 图片过滤，面积占比（texts） |
| `hasChildren` | boolean | 否 | 是否包含子形状（texts） |
| `waitSeconds` | 0–600 | 否 | 默认 60 |

#### 12. `ocr_image` — 图片 OCR 文字识别

| 参数 | 类型 | 必填 | 说明 |
|---|---|---|---|
| `file` | string | 是 | 图片文件 |
| `language` | enum | 是 | 图片文字语言：ar, bg, cs, da, de, el, en, es, et, fi, fr, hu, id, it, ja, ko, lt, lv, nb, nl, pl, pt, ro, ru, sk, sl, sv, tr, uk, zh-hans, zh-hant |
| `waitSeconds` | 0–600 | 否 | 默认 60 |

#### 13. `transform_image` — 图片处理（缩放/转 WebP）

| 参数 | 类型 | 必填 | 说明 |
|---|---|---|---|
| `file` | string | 是 | 图片文件 |
| `action` | `resize` \| `to_webp` | 是 | 处理动作 |
| `maxWidth` / `maxHeight` | integer | resize 至少其一 | 等比缩放的最大宽/高 |
| `waitSeconds` | 0–600 | 否 | 默认 60 |

#### 14. `compress_file` — 压缩文件

| 参数 | 类型 | 必填 | 说明 |
|---|---|---|---|
| `file` | string | 是 | 要压缩的文件；视频扩展名（mp4/mov/avi/mkv/webm/m4v/flv/wmv）走视频压缩，其余走通用压缩 |
| `waitSeconds` | 0–600 | 否 | 默认 60 |

### 管理类工具（5 个）

#### 15. `get_task` — 查询任务状态

| 参数 | 类型 | 必填 | 说明 |
|---|---|---|---|
| `taskId` | string | 是 | 任务 ID |
| `wait` | boolean | 否 | 默认 false（只取状态快照）；true 时阻塞至终态或超时，期间推送 MCP 进度通知 |
| `timeoutSeconds` | 1–600 | 否 | 等待超时秒数，默认 120 |

#### 16. `download_task_result` — 获取任务产物

| 参数 | 类型 | 必填 | 说明 |
|---|---|---|---|
| `taskId` | string | 是 | 任务 ID（须已完成） |
| `resultType` | `html` \| `pptx` \| `image` | 否 | 产物形态，默认 html（仅生成/换新任务有意义） |
| `savePath` | string | 否 | 保存到本地的文件路径（仅 stdio 模式，且产物为单文件时） |

返回 OSS 预签名下载地址（有时效）；小工具类任务返回结果对象（内部 key 已替换为可访问 URL）。

#### 17. `list_tasks` — 列出任务

| 参数 | 类型 | 必填 | 说明 |
|---|---|---|---|
| `startIndex` | integer ≥0 | 否 | 起始偏移，默认 0 |
| `maxResults` | 1–100 | 否 | 返回条数，默认 20 |

返回 `{ total, tasks[] }`，每项含 `id / type / name / status / createdAt / updatedAt`。

#### 18. `delete_task` — 删除任务

| 参数 | 类型 | 必填 | 说明 |
|---|---|---|---|
| `taskId` | string | 是 | 任务 ID（连同关联文件一并删除，不可恢复） |

#### 19. `start_task` — 触发/重试任务

| 参数 | 类型 | 必填 | 说明 |
|---|---|---|---|
| `taskId` | string | 是 | 任务 ID（仅对小工具类任务有意义；生成/翻译/换新在创建时已自动启动） |

## 测试

```bash
npm test                                        # 单元测试（mock，无网络）
DECKFLOW_API_KEY=... DECKFLOW_SPACE_ID=... \
  npm run test:integration                      # L0 集成测试（真实 API，会创建并清理任务）
npm run build && DECKFLOW_API_KEY=... DECKFLOW_SPACE_ID=... \
  npm run smoke                                 # stdio 连通性冒烟
npm run smoke -- gen "主题"                      # 生成 PPT 全流程（耗积分，分钟级）
npm run smoke -- translate <文件> zh en          # 翻译全流程（耗积分）
```
