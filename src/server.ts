import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";

import { ApiClient } from "./api/client.js";
import { resolveActiveSpaceId } from "./api/spaces.js";
import { TTaskApi } from "./api/ttask.js";
import type { DeckflowConfig } from "./config.js";
import type { ToolContext } from "./core/tasks.js";
import { registerAllTools } from "./tools/index.js";

export const SERVER_NAME = "deckflow-mcp";
export const SERVER_VERSION = "0.2.0";

export function buildContext(config: DeckflowConfig): ToolContext {
  const client = new ApiClient({ apiBase: config.apiBase, apiKey: config.apiKey, authType: config.authType });
  const spaceIdSource = config.spaceId || (() => resolveActiveSpaceId(client));
  return { config, ttask: new TTaskApi(client, spaceIdSource) };
}

export function buildServer(config: DeckflowConfig): McpServer {
  const server = new McpServer({ name: SERVER_NAME, version: SERVER_VERSION });
  registerAllTools(server, buildContext(config));
  return server;
}
