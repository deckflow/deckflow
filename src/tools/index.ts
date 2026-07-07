import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";

import type { ToolContext } from "../core/tasks.js";
import { registerConvertTools } from "./convert.js";
import { registerGenerationTools } from "./generation.js";
import { registerManageTools } from "./manage.js";
import { registerMediaTools } from "./media.js";
import { registerPptxTools } from "./pptx.js";

export function registerAllTools(server: McpServer, ctx: ToolContext): void {
  registerGenerationTools(server, ctx);
  registerConvertTools(server, ctx);
  registerPptxTools(server, ctx);
  registerMediaTools(server, ctx);
  registerManageTools(server, ctx);
}
