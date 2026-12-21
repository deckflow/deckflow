#!/usr/bin/env node
/**
 * stdio 入口：本地运行（Claude Desktop / Claude Code 等客户端拉起）。
 * 配置来自环境变量：DECKFLOW_API_KEY、DECKFLOW_SPACE_ID、DECKFLOW_API_BASE(可选)。
 * 注意：stdout 只能输出 MCP 协议消息，日志一律走 stderr。
 */
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";

import { ConfigError, loadConfig } from "../config.js";
import { parseToolsetEnv } from "../endpoints.js";
import { buildServer, SERVER_NAME, SERVER_VERSION } from "../server.js";

async function main(): Promise<void> {
  let config;
  try {
    config = loadConfig({ allowLocalFiles: true });
  } catch (err) {
    if (err instanceof ConfigError) {
      console.error(`[${SERVER_NAME}] startup failed: ${err.message}`);
      process.exit(1);
    }
    throw err;
  }

  let endpoint;
  try {
    endpoint = parseToolsetEnv(process.env.DECKFLOW_TOOLSET);
  } catch (err) {
    console.error(`[${SERVER_NAME}] startup failed: ${err instanceof Error ? err.message : String(err)}`);
    process.exit(1);
  }

  const server = buildServer(config, endpoint);
  await server.connect(new StdioServerTransport());
  console.error(
    `[${SERVER_NAME}] v${SERVER_VERSION} 已启动 (stdio:${endpoint.toolset})，空间: ${config.spaceId || "(auto)"}，API: ${config.apiBase}`,
  );
}

main().catch((err) => {
  console.error(`[${SERVER_NAME}] fatal error:`, err);
  process.exit(1);
});
