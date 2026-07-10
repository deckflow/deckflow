import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";

import type { ToolContext } from "../core/tasks.js";
import { registerFileTools } from "./files.js";
import { registerHtmlTools } from "./html.js";
import { registerPptxTools } from "./pptx.js";
import { registerSupportTools } from "./support.js";

export { registerFileTools } from "./files.js";
export { registerHtmlTools } from "./html.js";
export { registerPptxTools } from "./pptx.js";
export { registerSupportTools } from "./support.js";

export function registerAllDomainTools(server: McpServer, ctx: ToolContext): void {
  registerHtmlTools(server, ctx);
  registerPptxTools(server, ctx);
  registerFileTools(server, ctx);
}

export function registerAllTools(server: McpServer, ctx: ToolContext): void {
  registerAllDomainTools(server, ctx);
  registerSupportTools(server, ctx);
}
