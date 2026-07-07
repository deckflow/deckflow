import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { ApiClient } from "../../src/api/client.js";
import { TTaskApi } from "../../src/api/ttask.js";

const jsonResponse = (body: unknown, init: ResponseInit = {}) =>
  new Response(JSON.stringify(body), { headers: { "content-type": "application/json" }, ...init });

const sseResponse = (events: unknown[]) =>
  new Response(events.map((e) => `data: ${JSON.stringify(e)}\n\n`).join(""), {
    headers: { "content-type": "text/event-stream" },
  });

const makeApi = (fetchImpl: typeof fetch) =>
  new TTaskApi(
    new ApiClient({ apiBase: "https://api.test/v1", apiKey: "k", fetchImpl, retries: 0, retryBaseMs: 1 }),
    "SPACE1",
  );

let dir: string;
beforeEach(async () => {
  dir = await mkdtemp(join(tmpdir(), "deckflow-ttask-"));
});
afterEach(async () => {
  await rm(dir, { recursive: true, force: true });
});

describe("TTaskApi.create", () => {
  it("fileIds 走 JSON body 且带 spaceId", async () => {
    const fetchMock = vi.fn(async (url: unknown, init?: RequestInit) => {
      expect(String(url)).toBe("https://api.test/v1/tools/tasks");
      expect(init?.method).toBe("POST");
      expect(JSON.parse(String(init?.body))).toEqual({
        type: "pptx.split",
        spaceId: "SPACE1",
        fileIds: ["F1"],
        params: { indexes: [0] },
      });
      return jsonResponse({ id: "T1", status: "pending" }, { status: 201 });
    });
    const api = makeApi(fetchMock as unknown as typeof fetch);
    const task = await api.create({ type: "pptx.split", fileIds: ["F1"], params: { indexes: [0] } });
    expect(task.id).toBe("T1");
  });

  it("本地文件走 multipart：type/spaceId/params 字段 + files 文件", async () => {
    const filePath = join(dir, "deck.pptx");
    await writeFile(filePath, "fake-pptx-bytes");
    const fetchMock = vi.fn(async (_url: unknown, init?: RequestInit) => {
      const form = init?.body as FormData;
      expect(form).toBeInstanceOf(FormData);
      expect(form.get("type")).toBe("pptx.getFontInfo");
      expect(form.get("spaceId")).toBe("SPACE1");
      const file = form.get("files") as File;
      expect(file.name).toBe("deck.pptx");
      expect(await file.text()).toBe("fake-pptx-bytes");
      // multipart 由 fetch 设置 boundary，不应手动指定 content-type
      expect((init?.headers as Record<string, string>)["content-type"]).toBeUndefined();
      return jsonResponse({ id: "T2", status: "pending" }, { status: 201 });
    });
    const api = makeApi(fetchMock as unknown as typeof fetch);
    const task = await api.create({
      type: "pptx.getFontInfo",
      localFiles: [{ path: filePath, name: "deck.pptx" }],
    });
    expect(task.id).toBe("T2");
  });

  it("无文件任务传 fileIds: [] 以满足上游 oneOf 约束", async () => {
    const fetchMock = vi.fn(async (_url: unknown, init?: RequestInit) => {
      expect(JSON.parse(String(init?.body))).toEqual({
        type: "html.buildPlayer",
        spaceId: "SPACE1",
        fileIds: [],
        params: { title: "t" },
      });
      return jsonResponse({ id: "T3", status: "pending" }, { status: 201 });
    });
    const api = makeApi(fetchMock as unknown as typeof fetch);
    await api.create({ type: "html.buildPlayer", params: { title: "t" } });
  });

  it("localFiles 与 fileIds 混用直接报错", async () => {
    const api = makeApi(vi.fn() as unknown as typeof fetch);
    await expect(
      api.create({ type: "pptx.split", localFiles: [{ path: "/x", name: "x" }], fileIds: ["F1"] }),
    ).rejects.toThrow(/cannot be mixed/);
  });
});

describe("TTaskApi spaceId provider", () => {
  it("惰性解析且跨 create/list 只解析一次（记忆化）", async () => {
    const provider = vi.fn(async () => "AUTO1");
    const fetchMock = vi.fn(async (url: unknown, init?: RequestInit) => {
      if (init?.method === "POST") {
        expect(JSON.parse(String(init?.body)).spaceId).toBe("AUTO1");
        return jsonResponse({ id: "T1", status: "pending" }, { status: 201 });
      }
      expect(new URL(String(url)).searchParams.get("spaceId")).toBe("AUTO1");
      return new Response(JSON.stringify([]), {
        headers: { "content-type": "application/json", "x-content-record-total": "0" },
      });
    });
    const api = new TTaskApi(
      new ApiClient({ apiBase: "https://api.test/v1", apiKey: "k", fetchImpl: fetchMock as unknown as typeof fetch }),
      provider,
    );
    expect(provider).not.toHaveBeenCalled(); // 构造时不解析
    await api.create({ type: "html.buildPlayer", params: { title: "t" } });
    await api.list();
    expect(provider).toHaveBeenCalledTimes(1);
  });

  it("解析失败不缓存，下次调用重试", async () => {
    const provider = vi
      .fn()
      .mockRejectedValueOnce(new Error("boom"))
      .mockResolvedValueOnce("AUTO2");
    const fetchMock = vi.fn(async () =>
      new Response(JSON.stringify([]), {
        headers: { "content-type": "application/json", "x-content-record-total": "0" },
      }),
    );
    const api = new TTaskApi(
      new ApiClient({ apiBase: "https://api.test/v1", apiKey: "k", fetchImpl: fetchMock as unknown as typeof fetch }),
      provider,
    );
    await expect(api.list()).rejects.toThrow("boom");
    await api.list();
    expect(provider).toHaveBeenCalledTimes(2);
  });
});

describe("TTaskApi.detail", () => {
  it("JSON 响应（终态）直接返回", async () => {
    const fetchMock = vi.fn(async () => jsonResponse({ id: "T1", status: "completed", allowGetResult: true }));
    const api = makeApi(fetchMock as unknown as typeof fetch);
    const task = await api.detail("T1");
    expect(task.status).toBe("completed");
  });

  it("SSE 响应（运行中）读首帧后返回", async () => {
    const fetchMock = vi.fn(async () => sseResponse([{ id: "T1", status: "running" }, { id: "T1", status: "completed" }]));
    const api = makeApi(fetchMock as unknown as typeof fetch);
    const task = await api.detail("T1");
    expect(task.status).toBe("running"); // 只取首帧
  });

  it("任务 id 会被 URL 编码", async () => {
    const fetchMock = vi.fn(async (url: unknown) => {
      expect(String(url)).toContain("/tools/tasks/T%2F1");
      return jsonResponse({ id: "T/1", status: "completed" });
    });
    const api = makeApi(fetchMock as unknown as typeof fetch);
    await api.detail("T/1");
  });
});

describe("TTaskApi.waitForTerminal", () => {
  it("消费 SSE 至终态，并再取一次完整输出", async () => {
    const updates: string[] = [];
    const fetchMock = vi
      .fn()
      // 第一次：SSE 流 running → completed
      .mockResolvedValueOnce(sseResponse([{ id: "T1", status: "running" }, { id: "T1", status: "completed" }]))
      // 终态后的 detail 完整输出
      .mockResolvedValueOnce(jsonResponse({ id: "T1", status: "completed", allowGetResult: true, result: { ok: 1 } }));
    const api = makeApi(fetchMock as unknown as typeof fetch);
    const { task, timedOut } = await api.waitForTerminal("T1", {
      timeoutMs: 5000,
      onUpdate: (t) => void updates.push(t.status),
    });
    expect(timedOut).toBe(false);
    expect(task.allowGetResult).toBe(true);
    expect(updates).toEqual(["running", "completed"]);
  });

  it("流关闭未见终态时重连", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(sseResponse([{ id: "T1", status: "running" }])) // 流意外结束
      .mockResolvedValueOnce(jsonResponse({ id: "T1", status: "completed" })); // 重连时已终态
    const api = makeApi(fetchMock as unknown as typeof fetch);
    const { task, timedOut } = await api.waitForTerminal("T1", { timeoutMs: 5000 });
    expect(task.status).toBe("completed");
    expect(timedOut).toBe(false);
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it("超时返回最后已知状态且 timedOut=true", async () => {
    const fetchMock = vi.fn(async () => sseResponse([{ id: "T1", status: "running" }]));
    const api = makeApi(fetchMock as unknown as typeof fetch);
    const { task, timedOut } = await api.waitForTerminal("T1", { timeoutMs: 150 });
    expect(task.status).toBe("running");
    expect(timedOut).toBe(true);
  });
});

describe("TTaskApi.download / start / remove / list", () => {
  it("download 带 _type query", async () => {
    const fetchMock = vi.fn(async (url: unknown) => {
      expect(String(url)).toBe("https://api.test/v1/tools/tasks/T1/download?_type=pptx");
      return jsonResponse({ downloadUrl: "https://oss/x.pptx" });
    });
    const api = makeApi(fetchMock as unknown as typeof fetch);
    const out = await api.download("T1", "pptx");
    expect(out.downloadUrl).toContain("x.pptx");
  });

  it("start 用 PUT、remove 用 DELETE、均容忍 204", async () => {
    const calls: string[] = [];
    const fetchMock = vi.fn(async (url: unknown, init?: RequestInit) => {
      calls.push(`${init?.method} ${String(url)}`);
      return new Response(null, { status: 204 });
    });
    const api = makeApi(fetchMock as unknown as typeof fetch);
    await api.start("T1");
    await api.remove("T1");
    expect(calls).toEqual([
      "PUT https://api.test/v1/tools/tasks/T1/start",
      "DELETE https://api.test/v1/tools/tasks/T1",
    ]);
  });

  it("list 传 spaceId 与分页参数", async () => {
    const fetchMock = vi.fn(async (url: unknown) => {
      const u = new URL(String(url));
      expect(u.searchParams.get("spaceId")).toBe("SPACE1");
      expect(u.searchParams.get("_startIndex")).toBe("5");
      expect(u.searchParams.get("_maxResults")).toBe("10");
      return new Response(JSON.stringify([{ id: "T1" }]), {
        headers: { "content-type": "application/json", "x-content-record-total": "1" },
      });
    });
    const api = makeApi(fetchMock as unknown as typeof fetch);
    const { rows, count } = await api.list({ startIndex: 5, maxResults: 10 });
    expect(rows).toHaveLength(1);
    expect(count).toBe(1);
  });
});
