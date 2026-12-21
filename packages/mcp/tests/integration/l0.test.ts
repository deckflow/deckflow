/**
 * L0 集成测试：真实 API，零 fixture（内容内联生成）。
 * 仅当环境变量 DECKFLOW_API_KEY / DECKFLOW_SPACE_ID 存在时执行：
 *   DECKFLOW_API_KEY=... DECKFLOW_SPACE_ID=... npm run test:integration
 * 会创建真实任务；任务清理由 Deckflow 网页端承担（MCP 不再暴露删除工具）。
 */
import { describe, expect, it } from "vitest";

import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { InMemoryTransport } from "@modelcontextprotocol/sdk/inMemory.js";

import { loadConfig } from "../../src/config.js";
import { buildServer } from "../../src/server.js";

const hasCreds = !!process.env.DECKFLOW_API_KEY;
const suite = hasCreds ? describe : describe.skip;

type TextContent = { type: string; text: string }[];

let clientPromise: Promise<Client> | undefined;

async function getClient(): Promise<Client> {
  clientPromise ??= (async () => {
    const server = buildServer(loadConfig({ allowLocalFiles: true }));
    const client = new Client({ name: "integration-test", version: "0.0.1" });
    const [ct, st] = InMemoryTransport.createLinkedPair();
    await Promise.all([server.connect(st), client.connect(ct)]);
    return client;
  })();
  return clientPromise;
}

async function call(name: string, args: Record<string, unknown>): Promise<{ isError?: boolean; data: any }> {
  const client = await getClient();
  const out = await client.callTool({ name, arguments: args });
  const text = (out.content as TextContent)[0]?.text ?? "";
  let data: any;
  try {
    data = JSON.parse(text);
  } catch {
    data = text;
  }
  return { isError: out.isError === true, data };
}

suite("L0 真实 API 集成", () => {
  it("markdown_to_image 内联内容 → 完成 → 产物地址", async () => {
    const { isError, data } = await call("markdown_to_image", {
      markdown: "# Deckflow MCP\n\n集成测试 markdown_to_image。\n\n- 项目：deckflow-mcp\n- 用例：L0",
      waitSeconds: 180,
    });
    expect(isError).toBe(false);
    expect(data.status).toBe("completed");
    expect(data.download).toBeTruthy();
  }, 200_000);

  it("html_to_image 内联 HTML → png", async () => {
    const { isError, data } = await call("html_to_image", {
      html: "<html><body><h1 style='color:steelblue'>deckflow-mcp L0</h1></body></html>",
      waitSeconds: 180,
    });
    expect(isError).toBe(false);
    expect(data.status).toBe("completed");
    expect(data.download).toBeTruthy();
  }, 200_000);

  it("get_task 快照 + download_task_result 全链路", async () => {
    const created = await call("markdown_to_image", { markdown: "# lifecycle test", waitSeconds: 180 });
    expect(created.data.status).toBe("completed");
    const taskId = created.data.taskId as string;

    const snapshot = await call("get_task", { taskId });
    expect(snapshot.isError).toBe(false);
    expect(snapshot.data.status).toBe("completed");

    const download = await call("download_task_result", { taskId });
    expect(download.isError).toBe(false);
  }, 300_000);

  it("build_html_player 多页打包", async () => {
    const { isError, data } = await call("build_html_player", {
      contents: [{ html: "<html><body><h1>P1</h1></body></html>" }, { html: "<html><body><h1>P2</h1></body></html>" }],
      pageWidth: 1280,
      pageHeight: 720,
      title: "deckflow-mcp L0 player",
      description: "integration test",
      brandMarkPosition: "none",
      waitSeconds: 180,
    });
    expect(isError).toBe(false);
    expect(data.status).toBe("completed");
  }, 200_000);
});
