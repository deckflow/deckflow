# deckflow-mcp 使用说明

首次使用请直接连接[托管 MCP](https://docs.deckflow.com/platform/mcp/overview)，无需安装 npm 包。以下命令连接演示文稿工具。

```sh
claude mcp add --transport http deckflow-pptx https://mcp.deckflow.com/v1/pptx
```

完成授权后先调用 `tools/list`，检查工具集。文件处理可能上传内容并产生费用。本地 stdio 适配器也会请求远程服务。仅需离线探测可用 [DeckProbe MCP](https://github.com/deckflow/deckprobe/tree/main/packages/mcp)。

Deckflow MCP 现在走“精品工具 + 多端点”路线：MCP tools 只暴露秒级到 2 分钟内可闭环的原子能力；生成演示文稿、换新、翻译这类分钟级 workflow 不再作为 tool 注册，后续应由 Agent Skill 或脚本编排。

## 构建

```bash
cd packages/mcp
npm ci
npm run build
```

## stdio 模式

```json
{
  "mcpServers": {
    "deckflow": {
      "command": "node",
      "args": ["/绝对路径/deckflow/packages/mcp/dist/entry/stdio.js"],
      "env": {
        "DECKFLOW_API_KEY": "<你的 API key>"
      }
    }
  }
}
```

常用环境变量：

| 变量 | 说明 |
|---|---|
| `DECKFLOW_API_KEY` | Deckflow API key |
| `DECKFLOW_SPACE_ID` | 可选；不传时自动选择第一个已激活空间 |
| `DECKFLOW_TOOLSET` | 可选：`html2pptx`、`pptx`、`tools`、`all`，或逗号组合；不传为全部 12+2 |
| `DECKFLOW_API_BASE` | 可选，默认 `https://pw.shuibo.com/v1` |

stdio 模式下，`file` 参数支持本地绝对路径或 `http(s)` URL。

## Streamable HTTP 模式

生产建议按能力域接入：

| Endpoint | 工具域 |
|---|---|
| `/v1/html2pptx` | HTML→PPTX 生产线 |
| `/v1/pptx` | PPTX 文件处理 |
| `/v1/tools` | 通用文件小工具 |
| `/mcp` | 兼容端点：全部精品工具 |

鉴权方式：

| 方式 | 说明 |
|---|---|
| OAuth | 推荐；客户端通过 protected-resource metadata 发现并完成 PKCE 授权 |
| `Authorization: Bearer <API key>` | API key 直连 |
| `X-Auth-Token: <user_...>` | Deckflow 用户 token 直连 |
| `?API_KEY=<key>` | 不支持自定义 header 的客户端兼容方式 |

HTTP 模式不接受服务器本地路径；请使用 `http(s)` URL。

## 工具总览

所有创建类工具都有 `waitSeconds`，默认 **120 秒**。完成时直接返回 `download` / `result`；超时不是失败，会返回 `taskId`、当前状态和下一步提示，可继续用 `get_task` 等待。

### `/v1/html2pptx`

| 工具 | 说明 |
|---|---|
| `html_to_pptx` | HTML → 可编辑 PPTX；参数含 `html/file`、`needEmbedFonts`、`platform`、`lang`、`width`、`height` |
| `html_to_image` | HTML → png 截图；参数含 `html/file`、`scale`、`fullPage`、`width`、`height` |
| `markdown_to_image` | Markdown → png 图片；参数含 `markdown/file`、`theme`、`scale`、`pageWidth` |
| `build_html_player` | 多页内联 HTML 打包为播放器 |
| `get_task` / `download_task_result` | 支撑工具 |

### `/v1/pptx`

| 工具 | 说明 |
|---|---|
| `split_pptx` | 拆分 PPTX |
| `merge_pptx` | 合并多个 PPTX |
| `embed_pptx_fonts` | 将指定字体嵌入 PPTX |
| `inspect_pptx` | 提取字体信息或文本形状结构 |
| `get_task` / `download_task_result` | 支撑工具 |

### `/v1/tools`

| 工具 | 说明 |
|---|---|
| `convert_file` | .ppt/.pptx→image/pdf/pptx/video；.pdf→image；.key→image/html/pdf；.doc/.docx→pdf |
| `ocr_image` | 图片 OCR |
| `transform_image` | 图片缩放或转 WebP |
| `compress_file` | 文件压缩；视频扩展名走 video.compress |
| `get_task` / `download_task_result` | 支撑工具 |

## 支撑工具

### `get_task`

| 参数 | 说明 |
|---|---|
| `taskId` | 任务 ID |
| `wait` | 可选；true 时阻塞等待终态，并发送 MCP progress notification |
| `timeoutSeconds` | 可选，默认 120，上限 600 |

### `download_task_result`

| 参数 | 说明 |
|---|---|
| `taskId` | 已完成任务 ID |
| `resultType` | 可选：`html` / `pptx` / `image` |
| `savePath` | 可选；仅 stdio 模式且单文件产物时保存到本地 |

## 测试

```bash
npm test
npm run typecheck
npm run build

DECKFLOW_API_KEY=... DECKFLOW_SPACE_ID=... npm run test:integration
DECKFLOW_API_KEY=... DECKFLOW_SPACE_ID=... npm run smoke -- html-to-pptx
```
