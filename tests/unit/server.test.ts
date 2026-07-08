import { afterEach, describe, expect, it, vi } from "vitest";

import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { InMemoryTransport } from "@modelcontextprotocol/sdk/inMemory.js";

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
  "generate_presentation",
  "revamp_presentation",
  "translate_document",
  "convert_file",
  "render_html",
  "render_markdown",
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
  "list_tasks",
  "delete_task",
  "start_task",
];

async function connect() {
  const server = buildServer(TEST_CONFIG);
  const client = new Client({ name: "test-client", version: "0.0.1" });
  const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();
  await Promise.all([server.connect(serverTransport), client.connect(clientTransport)]);
  return { server, client };
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("buildServer", () => {
  it("注册全部 19 个工具", async () => {
    const { client } = await connect();
    const { tools } = await client.listTools();
    expect(tools.map((t) => t.name).sort()).toEqual([...EXPECTED_TOOLS].sort());
    expect(tools).toHaveLength(19);
  });

  it("所有工具显式声明 readOnlyHint/destructiveHint/openWorldHint（ChatGPT Apps 上架要求）", async () => {
    const { client } = await connect();
    const { tools } = await client.listTools();
    for (const tool of tools) {
      expect(typeof tool.annotations?.readOnlyHint, `${tool.name}.readOnlyHint`).toBe("boolean");
      expect(typeof tool.annotations?.destructiveHint, `${tool.name}.destructiveHint`).toBe("boolean");
      expect(typeof tool.annotations?.openWorldHint, `${tool.name}.openWorldHint`).toBe("boolean");
    }
    expect(tools.find((t) => t.name === "delete_task")?.annotations?.destructiveHint).toBe(true);
    expect(tools.find((t) => t.name === "get_task")?.annotations?.readOnlyHint).toBe(true);
  });

  it("list_tasks 端到端（mock 上游）", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async (url: unknown, init?: RequestInit) => {
        expect(String(url)).toContain("/tools/tasks?spaceId=SPACE1");
        expect((init?.headers as Record<string, string>).authorization).toBe("Bearer k");
        return new Response(JSON.stringify([{ id: "T1", type: "generation", status: "completed" }]), {
          headers: { "content-type": "application/json", "x-content-record-total": "1" },
        });
      }),
    );
    const { client } = await connect();
    const out = await client.callTool({ name: "list_tasks", arguments: {} });
    const text = (out.content as { type: string; text: string }[])[0].text;
    expect(out.isError).toBeFalsy();
    expect(JSON.parse(text)).toEqual({ total: 1, tasks: [{ id: "T1", type: "generation", status: "completed" }] });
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
      name: "translate_document",
      arguments: { file: "fileId:F1", from: "xx", to: "zh" },
    });
    expect(out.isError).toBe(true);
    const text = (out.content as { type: string; text: string }[])[0].text;
    expect(text).toContain("Invalid enum value");
  });

  it("generate_presentation 缺 inputText/files 时报业务错误", async () => {
    const { client } = await connect();
    const out = await client.callTool({ name: "generate_presentation", arguments: {} });
    expect(out.isError).toBe(true);
    const text = (out.content as { type: string; text: string }[])[0].text;
    expect(text).toContain("at least one of inputText or files");
  });
});
