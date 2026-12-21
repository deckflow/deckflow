# DeckFlow SDK

[English](https://github.com/deckflow/deckflow/tree/main/packages/sdk#readme) · **简体中文**

用 JavaScript 或 TypeScript 浏览 DeckFlow 工作区的文件、上传文档，并通过服务端事件同步变更。支持 Node.js 和浏览器。终端任务可使用 [DeckFlow CLI](https://github.com/deckflow/deckflow#quick-start)。

[工作区指南与 Skills](https://github.com/deckflow/deckflow) · [npm 历史版本](https://www.npmjs.com/package/@deckflow/sdk?activeTab=versions)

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

从 GitHub Packages 安装时，请先配置有读取权限的凭据。

```sh
npm install @deckflow/sdk --@deckflow:registry=https://npm.pkg.github.com/
```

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

`call` 根据方法名推断参数和返回类型。封装自己的函数时，可用 `Method`、`Params<M>` 和 `Result<M>` 约束方法和数据，也可通过 `DeckbaseApi` 查阅完整契约。时间字段按 JSON 返回字符串。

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
