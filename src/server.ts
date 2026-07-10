import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";

import { ApiClient } from "./api/client.js";
import { resolveActiveSpaceId } from "./api/spaces.js";
import { TTaskApi } from "./api/ttask.js";
import type { DeckflowConfig } from "./config.js";
import type { ToolContext } from "./core/tasks.js";
import { LEGACY_ENDPOINT, type EndpointDef } from "./endpoints.js";
import { registerSupportTools } from "./tools/index.js";

export const SERVER_NAME = "deckflow-mcp";
// 与 package.json version 保持同步（发版时一并更新）
export const SERVER_VERSION = "0.4.0";

export function buildContext(config: DeckflowConfig): ToolContext {
  const client = new ApiClient({ apiBase: config.apiBase, apiKey: config.apiKey, authType: config.authType });
  const spaceIdSource = config.spaceId || (() => resolveActiveSpaceId(client));
  return { config, ttask: new TTaskApi(client, spaceIdSource) };
}

export function buildServer(config: DeckflowConfig, endpoint: EndpointDef = LEGACY_ENDPOINT): McpServer {
  const server = new McpServer({ name: endpoint.serverName, version: SERVER_VERSION }, { instructions: endpoint.instructions });
  const ctx = buildContext(config);
  endpoint.register(server, ctx);
  registerSupportTools(server, ctx);
  return server;
}
