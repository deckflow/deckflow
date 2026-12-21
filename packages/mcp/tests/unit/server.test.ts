import { afterEach, describe, expect, it, vi } from "vitest";

import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { InMemoryTransport } from "@modelcontextprotocol/sdk/inMemory.js";

import { ENDPOINTS, LEGACY_ENDPOINT, getEndpointByToolset } from "../../src/endpoints.js";
import { buildServer } from "../../src/server.js";
import type { DeckflowConfig } from "../../src/config.js";

const TEST_CONFIG: DeckflowConfig = {
  apiBase: "https://api.test/v1",
  apiKey: "k",
  authType: "apiKey",
  spaceId: "SPACE1",
  allowLocalFiles: true,
  downloadMaxBytes: 1024,
  downloadTimeoutMs: 1000,
};

const EXPECTED_TOOLS = [
  "convert_file",
  "html_to_pptx",
  "html_to_image",
  "markdown_to_image",
  "build_html_player",
  "split_pptx",
  "merge_pptx",
  "embed_pptx_fonts",
  "inspect_pptx",
  "ocr_image",
  "transform_image",
  "compress_file",
  "get_task",
  "download_task_result",
];

async function connect(endpoint = LEGACY_ENDPOINT) {
  const server = buildServer(TEST_CONFIG, endpoint);
  const client = new Client({ name: "test-client", version: "0.0.1" });
  const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();
  await Promise.all([server.connect(serverTransport), client.connect(clientTransport)]);
  return { server, client };
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("buildServer", () => {
  it("默认注册 12 个精品工具 + 2 个支撑工具", async () => {
    const { client } = await connect();
    const { tools } = await client.listTools();
    expect(tools.map((t) => t.name).sort()).toEqual([...EXPECTED_TOOLS].sort());
    expect(tools).toHaveLength(14);
    expect(tools.map((t) => t.name)).not.toEqual(
      expect.arrayContaining([
        "generate_presentation",
        "revamp_presentation",
        "translate_document",
        "render_html",
        "render_markdown",
        "list_tasks",
        "delete_task",
        "start_task",
      ]),
    );
  });

  it.each([
    [
      "html2pptx",
      ["html_to_pptx", "html_to_image", "markdown_to_image", "build_html_player", "get_task", "download_task_result"],
    ],
    ["pptx", ["split_pptx", "merge_pptx", "embed_pptx_fonts", "inspect_pptx", "get_task", "download_task_result"]],
    ["tools", ["convert_file", "ocr_image", "transform_image", "compress_file", "get_task", "download_task_result"]],
  ] as const)("toolset %s only exposes its capability domain plus support tools", async (toolset, expected) => {
    const endpoint = getEndpointByToolset(toolset);
    const { client } = await connect(endpoint);
    const { tools } = await client.listTools();
    expect(tools.map((t) => t.name).sort()).toEqual([...expected].sort());
  });

  it("端点定义使用唯一 path 和 serverName", () => {
    expect(new Set(ENDPOINTS.map((ep) => ep.path)).size).toBe(ENDPOINTS.length);
    expect(new Set(ENDPOINTS.map((ep) => ep.serverName)).size).toBe(ENDPOINTS.length);
  });

  it("所有工具显式声明 readOnlyHint/destructiveHint/openWorldHint（ChatGPT Apps 上架要求）", async () => {
    const { client } = await connect();
    const { tools } = await client.listTools();
    for (const tool of tools) {
      expect(typeof tool.annotations?.readOnlyHint, `${tool.name}.readOnlyHint`).toBe("boolean");
      expect(typeof tool.annotations?.destructiveHint, `${tool.name}.destructiveHint`).toBe("boolean");
      expect(typeof tool.annotations?.openWorldHint, `${tool.name}.openWorldHint`).toBe("boolean");
    }
    expect(tools.find((t) => t.name === "get_task")?.annotations?.readOnlyHint).toBe(true);
  });

  it("get_task 端到端（mock 上游）", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async (url: unknown, init?: RequestInit) => {
        expect(String(url)).toContain("/tools/tasks/T1");
        expect((init?.headers as Record<string, string>).authorization).toBe("Bearer k");
        return new Response(JSON.stringify({ id: "T1", type: "convertor.html2pptx", status: "completed" }), {
          headers: { "content-type": "application/json" },
        });
      }),
    );
    const { client } = await connect();
    const out = await client.callTool({ name: "get_task", arguments: { taskId: "T1" } });
    const text = (out.content as { type: string; text: string }[])[0].text;
    expect(out.isError).toBeFalsy();
    expect(JSON.parse(text)).toEqual({ id: "T1", type: "convertor.html2pptx", status: "completed" });
  });

  it("上游错误映射为 isError 文本（不抛协议错误）", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () =>
        new Response(JSON.stringify({ code: "notFound", message: "task not found" }), {
          status: 404,
          headers: { "content-type": "application/json" },
        }),
      ),
    );
    const { client } = await connect();
    const out = await client.callTool({ name: "get_task", arguments: { taskId: "TX" } });
    expect(out.isError).toBe(true);
    const text = (out.content as { type: string; text: string }[])[0].text;
    expect(text).toContain("notFound");
  });

  it("参数校验失败返回 isError（zod 枚举校验）", async () => {
    const { client } = await connect();
    const out = await client.callTool({
      name: "html_to_pptx",
      arguments: { html: "<main></main>", platform: "linux" },
    });
    expect(out.isError).toBe(true);
    const text = (out.content as { type: string; text: string }[])[0].text;
    expect(text).toContain("Invalid enum value");
  });

  it("html_to_pptx 和 html_to_image 拆分为独立 schema", async () => {
    const { client } = await connect();
    const { tools } = await client.listTools();
    const htmlToPptx = tools.find((tool) => tool.name === "html_to_pptx")!;
    const htmlToImage = tools.find((tool) => tool.name === "html_to_image")!;
    expect(Object.keys(htmlToPptx.inputSchema.properties ?? {})).toEqual(
      expect.arrayContaining(["html", "file", "needEmbedFonts", "platform", "lang", "width", "height", "waitSeconds"]),
    );
    expect(Object.keys(htmlToPptx.inputSchema.properties ?? {})).not.toEqual(expect.arrayContaining(["scale", "fullPage"]));
    expect(Object.keys(htmlToImage.inputSchema.properties ?? {})).toEqual(
      expect.arrayContaining(["html", "file", "scale", "fullPage", "width", "height", "waitSeconds"]),
    );
    expect(Object.keys(htmlToImage.inputSchema.properties ?? {})).not.toEqual(
      expect.arrayContaining(["needEmbedFonts", "platform", "lang"]),
    );
  });
});
