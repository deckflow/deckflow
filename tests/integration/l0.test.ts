/**
 * L0 集成测试：真实 API，零 fixture（内容内联生成）。
 * 仅当环境变量 DECKFLOW_API_KEY / DECKFLOW_SPACE_ID 存在时执行：
 *   DECKFLOW_API_KEY=... DECKFLOW_SPACE_ID=... npm run test:integration
 * 会创建真实任务并在结束后删除。
 */
import { afterAll, describe, expect, it } from "vitest";

import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { InMemoryTransport } from "@modelcontextprotocol/sdk/inMemory.js";

import { loadConfig } from "../../src/config.js";
import { buildServer } from "../../src/server.js";

const hasCreds = !!process.env.DECKFLOW_API_KEY;
const suite = hasCreds ? describe : describe.skip;

type TextContent = { type: string; text: string }[];

const createdTaskIds: string[] = [];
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
  if (data?.taskId) createdTaskIds.push(data.taskId);
  return { isError: out.isError === true, data };
}

suite("L0 真实 API 集成", () => {
  afterAll(async () => {
    for (const id of createdTaskIds) {
      await call("delete_task", { taskId: id }).catch(() => {});
    }
  });

  it("list_tasks 返回任务列表", async () => {
    const { isError, data } = await call("list_tasks", { maxResults: 5 });
    expect(isError).toBe(false);
    expect(typeof data.total).toBe("number");
    expect(Array.isArray(data.tasks)).toBe(true);
  });

  it("render_markdown 内联内容 → 完成 → 产物地址", async () => {
    const { isError, data } = await call("render_markdown", {
      markdown: "# Deckflow MCP\n\n集成测试 render_markdown。\n\n- 项目：deckflow-mcp\n- 用例：L0",
      waitSeconds: 180,
    });
    expect(isError).toBe(false);
    expect(data.status).toBe("completed");
    expect(data.download).toBeTruthy();
  }, 200_000);

  it("render_html 内联 HTML → png", async () => {
    const { isError, data } = await call("render_html", {
      html: "<html><body><h1 style='color:steelblue'>deckflow-mcp L0</h1></body></html>",
      target: "png",
      waitSeconds: 180,
    });
    expect(isError).toBe(false);
    expect(data.status).toBe("completed");
    expect(data.download).toBeTruthy();
  }, 200_000);

  it("get_task 快照 + download_task_result + delete_task 全链路", async () => {
    const created = await call("render_markdown", { markdown: "# lifecycle test", waitSeconds: 180 });
    expect(created.data.status).toBe("completed");
    const taskId = created.data.taskId as string;

    const snapshot = await call("get_task", { taskId });
    expect(snapshot.isError).toBe(false);
    expect(snapshot.data.status).toBe("completed");

    const download = await call("download_task_result", { taskId });
    expect(download.isError).toBe(false);

    const deleted = await call("delete_task", { taskId });
    expect(deleted.isError).toBe(false);
    expect(deleted.data.deleted).toBe(true);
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
