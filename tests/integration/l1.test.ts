/**
 * L1 集成测试：真实 API，fixture 自举 —— 用 L0 工具的产物 URL 作为后续工具的输入。
 * 同时覆盖「URL 输入 → 服务端下载 → multipart 上传」链路。
 * 仅当 DECKFLOW_API_KEY / DECKFLOW_SPACE_ID 存在时执行。
 */
import { afterAll, describe, expect, it } from "vitest";

import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { InMemoryTransport } from "@modelcontextprotocol/sdk/inMemory.js";

import { loadConfig } from "../../src/config.js";
import { buildServer } from "../../src/server.js";

const hasCreds = !!process.env.DECKFLOW_API_KEY;
const suite = hasCreds ? describe : describe.skip;

const createdTaskIds: string[] = [];
let clientPromise: Promise<Client> | undefined;

async function getClient(): Promise<Client> {
  clientPromise ??= (async () => {
    const server = buildServer(loadConfig({ allowLocalFiles: true }));
    const client = new Client({ name: "integration-test-l1", version: "0.0.1" });
    const [ct, st] = InMemoryTransport.createLinkedPair();
    await Promise.all([server.connect(st), client.connect(ct)]);
    return client;
  })();
  return clientPromise;
}

async function call(name: string, args: Record<string, unknown>): Promise<{ isError?: boolean; data: any }> {
  const client = await getClient();
  const out = await client.callTool({ name, arguments: args });
  const text = (out.content as { type: string; text: string }[])[0]?.text ?? "";
  let data: any;
  try {
    data = JSON.parse(text);
  } catch {
    data = text;
  }
  if (data?.taskId) createdTaskIds.push(data.taskId);
  return { isError: out.isError === true, data };
}

/** 在 download 结果中递归找第一个带指定扩展名的 URL */
function findUrl(value: unknown, ext: string): string | undefined {
  if (typeof value === "string") {
    return value.startsWith("http") && new URL(value).pathname.toLowerCase().includes(ext) ? value : undefined;
  }
  if (Array.isArray(value)) {
    for (const item of value) {
      const hit = findUrl(item, ext);
      if (hit) return hit;
    }
  } else if (value && typeof value === "object") {
    for (const item of Object.values(value)) {
      const hit = findUrl(item, ext);
      if (hit) return hit;
    }
  }
  return undefined;
}

suite("L1 真实 API 集成（fixture 自举 + URL 输入链路）", () => {
  afterAll(async () => {
    for (const id of createdTaskIds) {
      await call("delete_task", { taskId: id }).catch(() => {});
    }
  });

  it("render_markdown 产物 png → transform_image 缩放（URL 输入）", async () => {
    const rendered = await call("render_markdown", {
      markdown: "# L1 bootstrap\n\nDeckflow MCP integration",
      waitSeconds: 180,
    });
    expect(rendered.data.status).toBe("completed");
    const pngUrl = findUrl(rendered.data.download, ".png");
    expect(pngUrl, `download 中未找到 png URL: ${JSON.stringify(rendered.data.download)}`).toBeTruthy();

    const resized = await call("transform_image", {
      file: pngUrl,
      action: "resize",
      maxWidth: 200,
      waitSeconds: 180,
    });
    expect(resized.isError).toBe(false);
    expect(resized.data.status).toBe("completed");
  }, 400_000);

  it("render_html 产物 pptx → inspect_pptx 提取字体（URL 输入）", async () => {
    const rendered = await call("render_html", {
      html: "<html><body><h1>Deckflow L1</h1><p>bootstrap pptx</p></body></html>",
      target: "pptx",
      width: 1280,
      height: 720,
      waitSeconds: 240,
    });
    expect(rendered.data.status).toBe("completed");
    const pptxUrl = findUrl(rendered.data.download, ".pptx");
    expect(pptxUrl, `download 中未找到 pptx URL: ${JSON.stringify(rendered.data.download)}`).toBeTruthy();

    const inspected = await call("inspect_pptx", { file: pptxUrl, aspect: "fonts", waitSeconds: 240 });
    expect(inspected.isError).toBe(false);
    expect(inspected.data.status).toBe("completed");

    const converted = await call("convert_file", { file: pptxUrl, targetFormat: "pdf", waitSeconds: 240 });
    expect(converted.isError).toBe(false);
    expect(converted.data.status).toBe("completed");
  }, 800_000);
});
