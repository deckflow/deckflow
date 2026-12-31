# DeckFlow SDK

[English](https://github.com/deckflow/deckflow/tree/main/packages/sdk#readme) · **简体中文**

用 JavaScript 或 TypeScript 浏览 DeckFlow 工作区的文件、上传文档，并通过服务端事件同步变更。支持 Node.js 和浏览器。终端任务可使用 [DeckFlow CLI](https://github.com/deckflow/deckflow#quick-start)。

[API 参考](https://developers.deckflow.com/api) · [SDK 指南](https://developers.deckflow.com/sdk/deckflow/installation) · [工作区指南与 Skills](https://github.com/deckflow/deckflow) · [npm 历史版本](https://www.npmjs.com/package/@deckflow/sdk?activeTab=versions)

请求会发送到工作区服务，上传操作会传输文件内容。列举文件时请使用只读权限。处理任务可能产生费用。

`@deckflow/sdk` 是 DeckFlow 工作区 API 的 JavaScript / TypeScript 客户端。它根据 API 契约生成方法名、参数和返回类型，支持 ESM 和 CommonJS，无运行时依赖。

[提交反馈](https://github.com/deckflow/deckflow/issues/new) · [查看已有问题](https://github.com/deckflow/deckflow/issues)

## 安装

```sh
npm install @deckflow/sdk
```

Node.js 需要 22.12.0 或更高版本。浏览器需要支持 `fetch`，跨域访问时还需服务端允许相应来源。

如果本机已将 `@deckflow` 指向 GitHub Packages，可在安装时显式选择 npm 公共仓库。

```sh
npm install @deckflow/sdk --@deckflow:registry=https://registry.npmjs.org/
```

## 从 0.5.x 升级至 0.6

重新运行 TypeScript 类型检查，并确认服务端支持你使用的方法。完整的 API 类型名为 `DeckflowApi`，原名 `DeckbaseApi` 仍可作为别名使用。

- `accessGrant.add` 的返回值中，`userId` 可能为 `null`。先检查授权对象 `subjectRole`，并处理新增的 `role: "none"`。
- `space.detail` 的返回值可能省略 `ownerName`、`usage` 和 `memberSeatsUsed`。显示或计算用量前先检查这些字段是否存在。
- 新增的 `@deckflow/sdk/reference` 子路径可在本地解析文档引用，无需另装包。

## 快速开始

以下示例列出空间中的文件。将地址换成实际 API 地址，保留部署使用的路径前缀。传入会话令牌或 API Key 原文，客户端会自动添加 `Bearer` 前缀。请勿把长期 API Key 写进前端代码。

```ts
import { createClient, type Params, type Result } from "@deckflow/sdk";

export async function listFiles(credential: string, spaceId: string) {
  const client = createClient("https://api.example.com", credential);
  const params: Params<"file.list"> = { spaceId, _maxResults: 20 };
  const page: Result<"file.list"> = await client.call("file.list", params);

  console.log(`共 ${page.count} 个文件`);
  for (const file of page.rows) console.log(file.id, file.name);
  return page;
}
```

`call` 根据方法名推断参数和返回类型。封装自己的函数时，可用 `Method`、`Params<M>` 和 `Result<M>` 约束方法和数据，也可通过 `DeckflowApi` 查阅完整契约。时间字段按 JSON 返回字符串。

## 工作区引用

使用 `@deckflow/sdk/reference` 在调用方已确认的工作区中解析链接。实例地址应包含 API 路径前缀。校验选区时，传入服务端返回的对应版本的实际格式。

```ts
import { formatReference, parseReference, validateReference } from "@deckflow/sdk/reference";

const binding = { instance: "https://api.example.com/api", spaceId: "ws_123" };
const ref = parseReference("deckflow://ws_123/doc_456/rev_7/slide/18#table=2&cell=B3", binding);
validateReference(ref, "pptx");
console.log(formatReference(ref));
```

格式化生成的链接都含实例地址。输入链接省略 `?instance=` 时，解析器使用调用方传入的实例地址。两种形式都要求空间 ID 一致。以上函数在本地运行，访问权限、版本是否可用和选区是否越界仍需服务端确认。

任意文件均可引用，包括 ZIP 和无扩展名文件。支持定位的格式最多允许一层子资源，例如 `/sheet/Revenue#cell=B3:C4`。页、行、表格和图表编号从 1 开始。空间和目录使用 `parseContainerReference`、`formatContainerReference` 处理 `/@root` 和 `/@folder/f123`，只有 `/@root` 代表整个空间。

SDK 通过 `@deckflow/sdk/reference.schema.json` 和 `@deckflow/sdk/reference.examples.json` 导出 [v1 结构定义](https://github.com/deckflow/deckflow/blob/main/packages/sdk/reference.schema.json)和[正反例](https://github.com/deckflow/deckflow/blob/main/packages/sdk/reference.examples.json)。各命令的支持范围见 [CLI 引用指南](https://github.com/deckflow/deckflow/blob/main/docs/references.md)。

## 读取已有解析结果

使用获准命中对应的文件和版本。服务每次续页都会重新检查权限。

```ts
const page = await client.call('revision.parsed', {
  spaceId: 'ws_123', fileId: 'doc_456', revisionId: 'rev_7',
  representation: 'body', page: 18,
});
console.log(page.status, page.source, page.coverage, page.missing);
```

设 `dryRun: true` 仅返回覆盖信息，不传正文。用 `representation: 'outline'` 读取已有标题。可选 `pages`、`sheet` 配合 `range`、`at` 或以秒为单位的 `start` 和 `end`。`limit` 取 1 至 100，按 `items` 分页。将 `nextCursor` 作为相同选区的 `cursor` 并核对 `snapshot`。空白和缺失通过不同状态表示。读取不会触发新处理。

## 请求与错误处理

- `createClient` 的第三个参数可传入兼容 `fetch` 的函数，默认使用全局 `fetch`。
- `client.call(method, params, { headers, signal, credentials })` 支持自定义请求头、取消请求和控制 Cookie 的发送。
- HTTP 请求失败时，SDK 抛出的错误包含 `status` 和 `message`。服务端提供业务错误信息时，还可读取 `code` 和 `data`。

## 上传与实时通知

- 使用 `uploadAvatar` 向 `space.setAvatar` 或 `spaceUser.setAvatar` 提交头像，使用 `uploadTool` 向 `tool.create` 或 `tool.batch` 提交工具输入。两者都支持 `Blob` 和 `File`，自动构建 multipart 请求。
- 上传普通文件时，先通过上传会话获取签名地址，直传对象存储。上传校验通过后，将 `uploadId` 传给 `file.add`。
- `client.subscribeEvents({ signal, onEvent, onState })` 通过 `/events` 订阅 SSE，断线后自动重连。收到 `ready` 或 `resync` 时重新读取当前数据，收到 `invalidate` 时刷新相关资源。调用对应的 `AbortController.abort()` 停止订阅。

## 反馈问题

欢迎通过 [GitHub Issues](https://github.com/deckflow/deckflow/issues) 提交缺陷和功能建议。报告缺陷时，请附上 SDK 版本、运行环境、最小复现代码、预期结果和实际结果。请先移除令牌、API Key、签名地址和私人文件内容。

## 直接成员与文档发现

CLI 用 `ls` 枚举对象的直接成员。用 `file.capabilities` 查询支持的子集，`file.discover` 筛选资源，`revision.members` 读取已有版本结构，`fileLink.list` 的 `direction=sources` 列举有权查看的文档引用。续页保持账号、父对象、版本和筛选条件不变。

## 许可证

[MIT 许可证](https://github.com/deckflow/deckflow/blob/main/LICENSE)
