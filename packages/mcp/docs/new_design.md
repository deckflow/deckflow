# Deckflow MCP 2.0 设计：精品工具 + 多端点 + Skills

> 本文档是对现有 deckflow-mcp（v0.3.0，19 工具单端点）的重构设计。核心变化：砍掉不适合做 MCP tool 的重 workflow（改为 Agent Skills），保留原子小工具走精品路线，并在**单进程**内按能力域拆分多个 MCP 端点地址。

---

## 1. 问题诊断

现状 19 个工具全部注册在同一个端点（`/mcp`），存在三类问题：

### 1.1 重 workflow 被硬塞进了 tool

`generate_presentation` / `revamp_presentation` / `translate_document` 三个工具封装的是**分钟级、多阶段、需要人参与决策**的流程：

- 耗时 2–10 分钟，tool 默认不等待、返回 taskId，LLM 需要自己"发明"轮询循环（get_task → 等 → 再 get_task），每个客户端表现不一致，经常轮询几次就放弃或幻觉出结果；
- 参数是"软"的：`intent`、`audience`、`pageCount`、翻译语言对、是否用高级模型……这些本该和用户对话确认，而不是让 LLM 一次性猜完塞进 schema；
- 失败/超时/积分不足的处理需要策略（换参数重试、降级、询问用户），tool 的"一次调用一个结果"语义装不下这些分支。

MCP tool 的正确颗粒度是**原子能力**；流程编排知识应该放在 prompt 侧——也就是 Skill。

### 1.2 工具数量大，稀释核心能力

19 个 tool 的 schema 会全量进入每次对话的 context。对一个只想用 html2pptx 的 agent 来说，OCR、视频压缩、任务管理等 15 个无关工具既浪费 token，又增加 LLM 选错工具的概率。

### 1.3 单端点无法按场景订阅

ChatGPT Apps、垂直 agent 等集成方往往只需要一条能力线（比如 HTML→PPTX 生产线），但现在接入就是"全家桶"。MCP 协议本身没有 tool 分组/命名空间机制（`tools/list` 是平的），**URL 是唯一自然的分组边界**。

---

## 2. Tool vs Skill 判别标准

| 维度 | 适合做 MCP tool | 适合做 Skill |
|---|---|---|
| 耗时 | 秒级～2 分钟内可同步返回 | 分钟级以上 |
| 交互 | 无需用户中途决策 | 需要澄清/确认（主题、大纲、积分消耗） |
| 调用形态 | 一次调用 → 一个确定产物 | 多接口编排 + 条件分支 + 轮询 |
| 参数 | 扁平、静态可校验 | 软性、上下文相关 |
| 失败处理 | 直接返错即可 | 需要策略（重试/降级/改参数/问用户） |

一句话：**tool 提供能力（capability），skill 提供流程知识（process）**。

---

## 3. 精品工具清单（19 → 12 + 2）

### 3.1 保留：12 个领域工具，按三个能力域分组

**A. HTML→PPTX 生产线**（王牌能力：agent 自己写 HTML，一步得到 PPT/图片）

| # | 工具 | 上游 type | 变化 |
|---|---|---|---|
| 1 | `html_to_pptx` | convertor.html2pptx | 从 `render_html` 拆出，升为一等公民；参数：html/file、needEmbedFonts、platform、lang、width、height |
| 2 | `html_to_image` | convertor.html2png | 从 `render_html` 拆出；参数：html/file、scale、fullPage、width、height |
| 3 | `markdown_to_image` | convertor.markdown2png | 原 `render_markdown` 更名（动宾统一为 x_to_y） |
| 4 | `build_html_player` | html.buildPlayer | 不变 |

> 拆分 `render_html` 的理由：png 和 pptx 两个 target 的可选参数完全不相交（scale/fullPage vs needEmbedFonts/platform/lang），合并导致 schema 里一半参数对任一次调用都是噪音。精品路线下每个工具单一职责、schema 零废参。

**B. PPTX 文件处理**

| # | 工具 | 上游 type | 变化 |
|---|---|---|---|
| 5 | `split_pptx` | pptx.split | 不变 |
| 6 | `merge_pptx` | pptx.join | 不变 |
| 7 | `embed_pptx_fonts` | pptx.embedFonts | 不变 |
| 8 | `inspect_pptx` | pptx.getFontInfo / getTextShapes | 不变 |

**C. 通用文件小工具**

| # | 工具 | 上游 type | 变化 |
|---|---|---|---|
| 9 | `convert_file` | convertor.{ppt2*, pdf2image, keynote2*, doc2pdf} | 不变（扩展名 × targetFormat 推断保留） |
| 10 | `ocr_image` | image.ocr | 不变 |
| 11 | `transform_image` | image.resize / convertWebp | 不变 |
| 12 | `compress_file` | file.compress / video.compress | 不变 |

**支撑工具（2 个，注册进每个端点）**

| # | 工具 | 定位 |
|---|---|---|
| 13 | `get_task` | 兜底：同步等待超时后继续查询/等待 |
| 14 | `download_task_result` | 兜底 + 重新获取产物 URL（OSS 预签名有时效） |

每个端点最终暴露 **4–6 个工具**，schema 总量比现在下降约 2/3。

### 3.2 删除：5 个工具

| 工具 | 去向 | 理由 |
|---|---|---|
| `generate_presentation` | → Skill `deckflow-create-deck` | §1.1；且 agent 原生路线（自写 HTML + `html_to_pptx`）体验更好 |
| `revamp_presentation` | → Skill `deckflow-revamp` | §1.1 |
| `translate_document` | → Skill `deckflow-translate` | §1.1 |
| `list_tasks` | 删除 | 管理台需求不是 agent 需求，网页端更合适；LLM 几乎不会主动翻任务列表 |
| `start_task` | 删除 | 只对小工具类任务的重跑有意义，而小工具改为默认同步完成（§3.3），重跑=重新调用工具 |
| `delete_task` | 删除 | 破坏性工具徒增确认负担，agent 场景无真实需求 |

> 上游能力没有丢：三个 workflow 由 skill 走 REST 直连（§4），任务管理由网页端承担。

### 3.3 同步化改造：让"任务管理"退出主流程

现在小工具类 `waitSeconds` 默认 60，超时后用户要自己接力 `get_task`。改为：

- 小工具/转换类任务**默认同步等待 120s**（上游实际耗时秒级，120s 覆盖 P99），等待期间持续发 MCP progress notification 保活（`shared.ts` 的 `progressReporter` 已具备）；
- 完成后**直接在工具结果里返回 downloadUrl / result**，一次调用闭环；
- 只有超时才降级返回 `{ taskId, status, next: "用 get_task 继续等待" }`——`get_task` / `download_task_result` 从主流程退化为兜底。

这样 90% 以上的调用一步完成，LLM 不需要理解"任务"这个中间概念。

---

## 4. 重 workflow → Agent Skills

### 4.1 形态

仓库新增 `skills/` 目录，按 [Agent Skills](https://code.claude.com/docs/en/skills) 规范提供三个 skill（SKILL.md + 附属脚本），可通过 plugin/marketplace 分发，也可直接拷入用户的 `.claude/skills/`：

```
skills/
├─ deckflow-create-deck/
│  ├─ SKILL.md                 # 交互流程：收集主题/受众/页数 → 大纲确认 → 生成
│  ├─ scripts/deckflow-task.sh # create / poll / download 三个子命令的 REST 封装
│  └─ references/html-deck.md  # agent 原生路线的 HTML 模板与版式规范
├─ deckflow-revamp/
│  └─ SKILL.md (+ scripts 复用)
└─ deckflow-translate/
   └─ SKILL.md (+ scripts 复用)
```

### 4.2 deckflow-create-deck 的两条路线

**路线 1（推荐，agent 原生）**：skill 指导模型逐页写 HTML（版式规范在 references/），调用保留的 `html_to_pptx` 工具合成 PPT。

- 优点：交互天然发生在对话里（大纲确认、逐页修改、局部重做），不依赖上游 generation 管线，不额外消耗生成类积分；
- 这正是精品工具路线的意义——**上游只需提供确定性的渲染原语，创意环节留给 agent**。

**路线 2（上游管线）**：用户明确要 Deckflow 的生成效果时，skill 调 `scripts/deckflow-task.sh` 直连 REST（`POST /tools/tasks` type=generation → 轮询 → download）。

- 轮询循环放在脚本里跑（`--wait` 参数内部消费 SSE），**不占对话轮次、不烧 token**——这是脚本优于"LLM 反复调 get_task"的根本原因；
- 交互决策（intent/audience/pageCount、积分确认、失败后改参重试）由 SKILL.md 指导模型在调用前后与用户完成。

revamp / translate 只有路线 2（上游管线是唯一实现）。

### 4.3 为什么 skill + 薄脚本，而不是 skill + 保留 workflow tool

`ttask.add` 这种"type + 动态 params"入口对 LLM 不友好的根因是**知识不在 schema 里**。Skill 恰好是放知识的地方：SKILL.md 里写清楚每种任务的参数含义、取值建议、失败分支，配一个通用脚本就够了。若保留 workflow tool，等于同一份流程知识要在 tool description 和 skill 里维护两份，还占所有会话的 context。

---

## 5. 多端点单进程架构

### 5.1 结论：一个 server 进程完全够，不需要多个 server

从 MCP 客户端视角，三个 URL 是三个独立的逻辑 MCP server（各自的 initialize / 工具列表 / instructions）；物理上是**同一个 express 应用、同一个容器、同一个端口**。

可行性依据：现有 HTTP 入口就是无状态 Streamable HTTP——`httpApp.ts` 里每个 POST 请求都会新建 `McpServer` + transport（`src/entry/httpApp.ts:110-117`）。"注册哪些工具"本来就是每请求执行的，把它参数化成"按路由选工具集"即可，架构上没有任何新增约束。

```
                     https://mcp.deckflow.com
                              │ nginx
                              ▼
┌───────────────────────────────────────────────────────────┐
│ deckflow-mcp（单进程，端口 6092）                            │
│                                                           │
│  POST /v1/html2pptx ─→ McpServer "deckflow-html2pptx"     │
│                         html_to_pptx / html_to_image /    │
│                         markdown_to_image /               │
│                         build_html_player (+2 支撑)        │
│                                                           │
│  POST /v1/pptx      ─→ McpServer "deckflow-pptx"          │
│                         split / merge / embed_fonts /     │
│                         inspect (+2 支撑)                  │
│                                                           │
│  POST /v1/tools     ─→ McpServer "deckflow-tools"         │
│                         convert_file / ocr_image /        │
│                         transform_image / compress_file   │
│                         (+2 支撑)                          │
│                                                           │
│  共享一份：OAuth 授权服务器（/authorize /token /register）、  │
│  凭证解析、api client、core、healthz                        │
└───────────────────────────────────────────────────────────┘
                              ▼
                 powy-api /tools/tasks*（不变）
```

### 5.2 实现：端点注册表

```ts
// src/endpoints.ts（新增）
export interface EndpointDef {
  path: string;          // "/v1/html2pptx"
  serverName: string;    // "deckflow-html2pptx"（客户端以此区分，须唯一）
  instructions: string;  // 端点级使用说明，initialize 时下发给客户端
  register: (server: McpServer, ctx: ToolContext) => void;
}

export const ENDPOINTS: EndpointDef[] = [
  { path: "/v1/html2pptx", serverName: "deckflow-html2pptx",
    instructions: HTML2PPTX_GUIDE, register: registerHtmlTools },
  { path: "/v1/pptx",      serverName: "deckflow-pptx",
    instructions: PPTX_GUIDE,      register: registerPptxTools },
  { path: "/v1/tools",     serverName: "deckflow-tools",
    instructions: TOOLS_GUIDE,     register: registerFileTools },
];
```

改造点（都是小改）：

1. **`server.ts`**：`buildServer(config, endpoint)`——server name 与工具注册来自 `EndpointDef`，`register` 之后统一追加两个支撑工具；
2. **`httpApp.ts`**：把现在写死的 `app.post("/mcp", …)` 换成 `for (const ep of ENDPOINTS) app.post(ep.path, mcpHandler(ep))`，handler 体（凭证解析、错误处理）完全复用；
3. **每端点一份 instructions**：`new McpServer({ name, version }, { instructions })`，把该能力域的用法要点（如 html2pptx 的字体/尺寸约定）放在这里，替代原来靠 19 个 description 分摊的做法。

### 5.3 OAuth：授权服务器共享，资源元数据按端点

MCP 授权规范（RFC 9728 protected resource metadata）本身就是 path-aware 的，多资源共享一个授权服务器是标准形态：

- `/authorize`、`/token`、`/register`、`/.well-known/oauth-authorization-server` 全局一份（现有 `mcpAuthRouter` 不动）；
- 每个端点各出一份资源元数据：`/.well-known/oauth-protected-resource/v1/html2pptx` 等，`resource` 字段填各自完整 URL——现有代码已经在为 `mcpPath` 做同样的别名（`httpApp.ts:73-80`），改成对 `ENDPOINTS` 循环注册即可；
- 401 的 `WWW-Authenticate` 指向**各自端点**的 resource_metadata URL；
- OAuth token 对三个端点通用（同一授权服务器签发，audience 校验按需放宽到同 origin）。

### 5.4 stdio 模式

单进程只能挂一个 server，用环境变量选工具集，复用同一注册表：

```
DECKFLOW_TOOLSET=html2pptx          # 只挂一条能力线
DECKFLOW_TOOLSET=html2pptx,pptx     # 组合
# 缺省 = 全部 12+2（本地个人用户一个 entry 拿到全部精品工具）
```

### 5.5 方案对比

| 方案 | 说明 | 结论 |
|---|---|---|
| 1. 单端点全量工具（现状） | 所有集成方看到全部 19 个 tool | 工具膨胀，无法按场景订阅 |
| 2. 每类一个进程/容器 | 运维成本 ×3：部署、配置、OAuth、监控全部重复 | 没有任何收益，纯开销 |
| 3. **单进程多挂载（选定）** | 一份代码/部署/鉴权，N 个逻辑端点 | 增量成本≈一个注册表 |

补充说明两点：

- 客户端同时接多个 deckflow 端点时，重名的支撑工具（get_task）由客户端按 server name 命名空间区分，不冲突；
- ChatGPT Apps 一个 app 绑一个 MCP endpoint，`/v1/html2pptx` 正好可以作为独立 app 上架，不夹带无关工具。

### 5.6 nginx 与兼容

```nginx
# mcp.deckflow.com
location /v1/       { proxy_pass http://127.0.0.1:6092; ... }   # 新端点，路径原样透传
location /mcp       { proxy_pass http://127.0.0.1:6092/mcp; }   # 旧端点，保留一个版本周期
location /.well-known/ { proxy_pass http://127.0.0.1:6092; }
location /oauth/    { proxy_pass http://127.0.0.1:6092; }
```

容器内路径与公开路径保持一致（去掉现在 `/mcp/v1 → /mcp` 的 rewrite），`publicMcpPath` 配置随之简化。旧 `/mcp` 在过渡期继续注册全量精品工具（12+2），response 的 instructions 中提示迁移地址；下一个大版本移除。

---

## 6. 项目结构（目标态）

```
src/
├─ endpoints.ts          # 新增：端点注册表
├─ server.ts             # 改：buildServer(config, endpoint)
├─ entry/
│  ├─ httpApp.ts         # 改：循环挂载端点 + 按端点资源元数据
│  └─ stdio.ts           # 改：DECKFLOW_TOOLSET
├─ tools/
│  ├─ html.ts            # 新：html_to_pptx / html_to_image / markdown_to_image / build_html_player
│  ├─ pptx.ts            # 不变
│  ├─ files.ts           # 新：convert_file / ocr_image / transform_image / compress_file（合并原 media.ts + convert.ts 的 convert_file）
│  ├─ support.ts         # 新：get_task / download_task_result（原 manage.ts 裁剪）
│  └─ shared.ts          # 不变
│  （删除：generation.ts、convert.ts、media.ts、manage.ts）
├─ core/ api/ auth/      # 全部不变
skills/                  # 新增，见 §4.1
```

api/core 层零改动——被删工具对应的 API 封装（generation/translation/revamp 的 params 类型）保留在 `api/types.ts`，skill 的脚本和未来可能的 opt-in 端点都用得上。

---

## 7. 迁移计划

| 阶段 | 内容 | 版本 |
|---|---|---|
| M1 | `endpoints.ts` 注册表 + httpApp 多挂载 + 按端点 PRM 元数据；旧 `/mcp` 原样保留 | 0.4.0 |
| M2 | 工具重组：拆 `render_html`、删 6 个工具、同步化默认值、每端点 instructions | 0.5.0 |
| M3 | skills 三件套 + README/usage 文档更新 + nginx 切换 | 0.6.0 |
| M4 | 移除旧 `/mcp` 端点 | 1.0.0 |

测试增量：端点路由矩阵（每端点 `tools/list` 断言只含预期工具）、PRM 元数据逐端点断言、`DECKFLOW_TOOLSET` 解析；现有单测按文件重组迁移。

---

## 8. 风险与权衡

1. **不支持 skills 的纯 MCP 客户端失去生成/翻译/换新能力。** 缓解：skill 附带的 `deckflow-task.sh` 可独立使用；若集成方确有强需求，多端点架构下加一个不对外宣传的 `/v1/workflows` 端点（挂三个 workflow tool）只是注册表里加一行——按需再做，默认不做。
2. **多端点 = 想要全部能力的 HTTP 用户需配多个 entry。** 本地 stdio 用户默认全量不受影响；HTTP 侧如有真实诉求，可加聚合端点 `/v1/all`（同样只是注册表一行），第一版先不提供，保持精品定位。
3. **删除工具是 breaking change。** 按 §7 分版本推进，旧端点保留一个版本周期，README 给出映射表（`render_html target=pptx` → `html_to_pptx` 等）。
4. **同步等待 120s 依赖客户端超时配置。** 等待期间持续发 progress notification，客户端需开启 `resetTimeoutOnProgress`（现有 smoke.ts 已有示例）；对不发 progressToken 的客户端，仍在 120s 内直接返回，超时降级路径兜底。
