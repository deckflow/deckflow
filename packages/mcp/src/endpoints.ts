import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";

import type { ToolContext } from "./core/tasks.js";
import { registerAllDomainTools, registerFileTools, registerHtmlTools, registerPptxTools } from "./tools/index.js";

export type ToolsetId = "html2pptx" | "pptx" | "tools" | "all";

export interface EndpointDef {
  path: string;
  toolset: ToolsetId;
  serverName: string;
  instructions: string;
  register: (server: McpServer, ctx: ToolContext) => void;
}

const SUPPORT_TOOLS_NOTE = "All endpoints also include get_task and download_task_result as fallback tools.";

export const HTML2PPTX_GUIDE = [
  "Deckflow HTML to PPTX endpoint.",
  "Use html_to_pptx when the agent has authored HTML and needs an editable PPTX.",
  "Use html_to_image for screenshots, markdown_to_image for Markdown previews, and build_html_player for multi-page HTML playback.",
  "Small conversion tasks wait for completion by default; if a task times out, continue with get_task.",
  SUPPORT_TOOLS_NOTE,
].join("\n");

export const PPTX_GUIDE = [
  "Deckflow PPTX utilities endpoint.",
  "Use split_pptx, merge_pptx, embed_pptx_fonts, and inspect_pptx for atomic PPTX file operations.",
  "This endpoint intentionally omits long-running generation, revamp, and translation workflows.",
  SUPPORT_TOOLS_NOTE,
].join("\n");

export const FILE_TOOLS_GUIDE = [
  "Deckflow general file tools endpoint.",
  "Use convert_file, ocr_image, transform_image, and compress_file for atomic file conversion and media utilities.",
  "For PPTX-specific structure operations, prefer the /v1/pptx endpoint.",
  SUPPORT_TOOLS_NOTE,
].join("\n");

export const LEGACY_GUIDE = [
  "Deckflow MCP compatibility endpoint.",
  "This endpoint exposes the curated atomic toolset only. Long-running generate/revamp/translate workflows have moved out of MCP tools.",
  "For smaller schemas, prefer /v1/html2pptx, /v1/pptx, or /v1/tools.",
  SUPPORT_TOOLS_NOTE,
].join("\n");

export const ENDPOINTS: EndpointDef[] = [
  {
    path: "/v1/html2pptx",
    toolset: "html2pptx",
    serverName: "deckflow-html2pptx",
    instructions: HTML2PPTX_GUIDE,
    register: registerHtmlTools,
  },
  {
    path: "/v1/pptx",
    toolset: "pptx",
    serverName: "deckflow-pptx",
    instructions: PPTX_GUIDE,
    register: registerPptxTools,
  },
  {
    path: "/v1/tools",
    toolset: "tools",
    serverName: "deckflow-tools",
    instructions: FILE_TOOLS_GUIDE,
    register: registerFileTools,
  },
];

export const LEGACY_ENDPOINT: EndpointDef = {
  path: "/mcp",
  toolset: "all",
  serverName: "deckflow-mcp",
  instructions: LEGACY_GUIDE,
  register: registerAllDomainTools,
};

export function getEndpointByToolset(toolset: ToolsetId): EndpointDef {
  if (toolset === "all") return LEGACY_ENDPOINT;
  const endpoint = ENDPOINTS.find((ep) => ep.toolset === toolset);
  if (!endpoint) throw new Error(`Unknown Deckflow toolset: ${toolset}`);
  return endpoint;
}

export function buildCombinedEndpoint(toolsets: ToolsetId[]): EndpointDef {
  const unique = [...new Set(toolsets)];
  if (unique.length === 0 || unique.includes("all")) return LEGACY_ENDPOINT;
  if (unique.length === 1) return getEndpointByToolset(unique[0]);

  const endpoints = unique.map(getEndpointByToolset);
  return {
    path: "/stdio",
    toolset: "all",
    serverName: `deckflow-${unique.join("-")}`,
    instructions: endpoints.map((ep) => ep.instructions).join("\n\n"),
    register(server, ctx) {
      for (const endpoint of endpoints) endpoint.register(server, ctx);
    },
  };
}

export function parseToolsetEnv(value: string | undefined): EndpointDef {
  const raw = value?.trim();
  if (!raw) return LEGACY_ENDPOINT;
  const toolsets = raw
    .split(",")
    .map((part) => part.trim())
    .filter(Boolean) as ToolsetId[];
  for (const toolset of toolsets) {
    if (!["html2pptx", "pptx", "tools", "all"].includes(toolset)) {
      throw new Error(`Invalid DECKFLOW_TOOLSET "${toolset}". Use html2pptx, pptx, tools, all, or a comma-separated combination.`);
    }
  }
  return buildCombinedEndpoint(toolsets);
}
