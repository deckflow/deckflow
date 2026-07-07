import { describe, expect, it, vi } from "vitest";

import { ApiClient, DeckflowApiError } from "../../src/api/client.js";

const jsonResponse = (body: unknown, init: ResponseInit = {}) =>
  new Response(JSON.stringify(body), { headers: { "content-type": "application/json" }, ...init });

const makeClient = (fetchImpl: typeof fetch, retries = 2) =>
  new ApiClient({ apiBase: "https://api.test/v1", apiKey: "test-key", fetchImpl, retries, retryBaseMs: 1 });

describe("ApiClient", () => {
  it("携带 Bearer 鉴权与 JSON body", async () => {
    const fetchMock = vi.fn(async (url: unknown, init?: RequestInit) => {
      expect(String(url)).toBe("https://api.test/v1/tools/tasks");
      expect((init?.headers as Record<string, string>).authorization).toBe("Bearer test-key");
      expect((init?.headers as Record<string, string>)["content-type"]).toBe("application/json");
      expect(JSON.parse(String(init?.body))).toEqual({ type: "generation" });
      return jsonResponse({ id: "T1" }, { status: 201 });
    });
    const client = makeClient(fetchMock as unknown as typeof fetch);
    const out = await client.json<{ id: string }>("POST", "/tools/tasks", { json: { type: "generation" } });
    expect(out.id).toBe("T1");
  });

  it("用户 token 鉴权使用 X-Auth-Token 而不是 Bearer", async () => {
    const fetchMock = vi.fn(async (_url: unknown, init?: RequestInit) => {
      const headers = init?.headers as Record<string, string>;
      expect(headers["x-auth-token"]).toBe("user-token");
      expect(headers.authorization).toBeUndefined();
      return jsonResponse({ ok: true });
    });
    const client = new ApiClient({
      apiBase: "https://api.test/v1",
      apiKey: "user-token",
      authType: "userToken",
      fetchImpl: fetchMock as unknown as typeof fetch,
      retryBaseMs: 1,
    });
    await expect(client.json("GET", "/my/spaces")).resolves.toEqual({ ok: true });
  });

  it("query 参数拼接且忽略 undefined", async () => {
    const fetchMock = vi.fn(async (url: unknown) => {
      expect(String(url)).toBe("https://api.test/v1/tools/tasks?spaceId=S1&_maxResults=3");
      return jsonResponse([]);
    });
    const client = makeClient(fetchMock as unknown as typeof fetch);
    await client.json("GET", "/tools/tasks", { query: { spaceId: "S1", _maxResults: 3, skip: undefined } });
  });

  it("错误体 {code,message,data} 映射为 DeckflowApiError", async () => {
    const fetchMock = vi.fn(async () =>
      jsonResponse({ code: "noAuth", message: "Token is invalid", data: { x: 1 } }, { status: 401 }),
    );
    const client = makeClient(fetchMock as unknown as typeof fetch);
    const err = await client.json("GET", "/session").catch((e: unknown) => e);
    expect(err).toBeInstanceOf(DeckflowApiError);
    const apiErr = err as DeckflowApiError;
    expect(apiErr.status).toBe(401);
    expect(apiErr.code).toBe("noAuth");
    expect(apiErr.toUserMessage()).toContain("API key");
  });

  it("422 校验错误的用户文案附带详情", () => {
    const err = new DeckflowApiError(422, "domainMethodCallArgsInvalid", "Params schema validation failed", [
      { instancePath: "/language", message: "must be equal to one of the allowed values" },
    ]);
    expect(err.toUserMessage()).toContain("Validation details");
    expect(err.toUserMessage()).toContain("language");
  });

  it("GET 对 5xx 自动重试，最终成功", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(jsonResponse({ code: "unexpectedError", message: "boom" }, { status: 500 }))
      .mockResolvedValueOnce(jsonResponse({ ok: true }));
    const client = makeClient(fetchMock as unknown as typeof fetch);
    const out = await client.json<{ ok: boolean }>("GET", "/tools/tasks");
    expect(out.ok).toBe(true);
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it("GET 对网络错误自动重试", async () => {
    const fetchMock = vi
      .fn()
      .mockRejectedValueOnce(new TypeError("fetch failed"))
      .mockResolvedValueOnce(jsonResponse({ ok: true }));
    const client = makeClient(fetchMock as unknown as typeof fetch);
    const out = await client.json<{ ok: boolean }>("GET", "/tools/tasks");
    expect(out.ok).toBe(true);
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it("POST 不自动重试（避免重复扣费）", async () => {
    const fetchMock = vi.fn().mockRejectedValue(new TypeError("fetch failed"));
    const client = makeClient(fetchMock as unknown as typeof fetch);
    await expect(client.json("POST", "/tools/tasks", { json: {} })).rejects.toThrow();
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("4xx 不重试", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValue(jsonResponse({ code: "notFound", message: "not found" }, { status: 404 }));
    const client = makeClient(fetchMock as unknown as typeof fetch);
    await expect(client.json("GET", "/tools/tasks/x")).rejects.toBeInstanceOf(DeckflowApiError);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("list 解析裸数组 + X-Content-Record-Total 头", async () => {
    const fetchMock = vi.fn(async () =>
      new Response(JSON.stringify([{ id: "T1" }, { id: "T2" }]), {
        headers: { "content-type": "application/json", "x-content-record-total": "42" },
      }),
    );
    const client = makeClient(fetchMock as unknown as typeof fetch);
    const { rows, count } = await client.list<{ id: string }>("/tools/tasks");
    expect(rows).toHaveLength(2);
    expect(count).toBe(42);
  });

  it("204 返回 undefined", async () => {
    const fetchMock = vi.fn(async () => new Response(null, { status: 204 }));
    const client = makeClient(fetchMock as unknown as typeof fetch);
    await expect(client.json("DELETE", "/tools/tasks/T1")).resolves.toBeUndefined();
  });
});
