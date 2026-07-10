import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";

import type { ToolContext } from "../core/tasks.js";
import { registerConvertTools } from "./convert.js";
import { registerMediaTools } from "./media.js";

export function registerFileTools(server: McpServer, ctx: ToolContext): void {
  registerConvertTools(server, ctx);
  registerMediaTools(server, ctx);
}
