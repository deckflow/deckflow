import { describe, expect, it, vi } from "vitest";

import { ApiClient } from "../../src/api/client.js";
import { resolveActiveSpaceId } from "../../src/api/spaces.js";

const jsonResponse = (body: unknown) =>
  new Response(JSON.stringify(body), { headers: { "content-type": "application/json" } });

const makeClient = (fetchImpl: typeof fetch) =>
  new ApiClient({ apiBase: "https://api.test/v1", apiKey: "k", fetchImpl, retries: 0, retryBaseMs: 1 });

describe("resolveActiveSpaceId", () => {
  it("请求 /my/spaces 并取第一个 memberStatus=activated 的空间", async () => {
    const fetchMock = vi.fn(async (url: unknown) => {
      expect(String(url)).toBe("https://api.test/v1/my/spaces");
      return jsonResponse([
        { id: "S1", memberStatus: "pending" },
        { id: "S2", memberStatus: "activated" },
        { id: "S3", memberStatus: "activated" },
      ]);
    });
    const spaceId = await resolveActiveSpaceId(makeClient(fetchMock as unknown as typeof fetch));
    expect(spaceId).toBe("S2");
  });

  it("空数组时报错并提示显式配置", async () => {
    const fetchMock = vi.fn(async () => jsonResponse([]));
    await expect(resolveActiveSpaceId(makeClient(fetchMock as unknown as typeof fetch))).rejects.toThrow(
      /No spaces found.*DECKFLOW_SPACE_ID/,
    );
  });

  it("无 activated 空间时报错", async () => {
    const fetchMock = vi.fn(async () => jsonResponse([{ id: "S1", memberStatus: "pending" }]));
    await expect(resolveActiveSpaceId(makeClient(fetchMock as unknown as typeof fetch))).rejects.toThrow(
      /No activated space found/,
    );
  });
});
