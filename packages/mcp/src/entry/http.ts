#!/usr/bin/env node
/**
 * Streamable HTTP 入口：托管部署（无状态模式）。
 * 环境变量：
 * - DECKFLOW_HTTP_PORT：监听端口（默认 3900）
 * - DECKFLOW_PUBLIC_ORIGIN：对外公开源（默认 http://localhost:<port>；生产为 https://mcp.deckflow.com）
 * - DECKFLOW_PUBLIC_MCP_PATH：兼容端点 /mcp 的对外路径（默认 /mcp；迁移期可为 /mcp/v1）
 * - DECKFLOW_OAUTH_SECRET：OAuth 令牌密封密钥（生产必须固定；缺省随机生成，重启后已发令牌失效）
 * - DECKFLOW_CLI_AUTH_URL：Deckflow 前端授权页（默认 https://app.deckflow.com/cli/auth）
 * - OPENAI_APPS_CHALLENGE_TOKEN：OpenAI Apps 域名验证 token（设置后提供 /.well-known/openai-apps-challenge）
 */
import { randomBytes } from "node:crypto";

import { SERVER_NAME, SERVER_VERSION } from "../server.js";
import { createHttpApp } from "./httpApp.js";

const PORT = Number(process.env.DECKFLOW_HTTP_PORT ?? 3900);

let oauthSecret = process.env.DECKFLOW_OAUTH_SECRET;
if (!oauthSecret) {
  oauthSecret = randomBytes(32).toString("hex");
  console.error(
    `[${SERVER_NAME}] 警告: 未设置 DECKFLOW_OAUTH_SECRET，已使用随机密钥（进程重启后已签发的 OAuth 令牌将全部失效）`,
  );
}

const app = createHttpApp({
  publicOrigin: (process.env.DECKFLOW_PUBLIC_ORIGIN ?? `http://localhost:${PORT}`).replace(/\/+$/, ""),
  publicMcpPath: process.env.DECKFLOW_PUBLIC_MCP_PATH ?? "/mcp",
  oauthSecret,
});

app.listen(PORT, () => {
  console.error(
    `[${SERVER_NAME}] v${SERVER_VERSION} 已启动 (streamable http) http://localhost:${PORT}/v1/html2pptx /v1/pptx /v1/tools`,
  );
});
