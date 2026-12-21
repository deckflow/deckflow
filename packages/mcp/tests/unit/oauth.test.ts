/**
 * OAuth 全流程 HTTP 级测试：本地起 stub 上游 API + 真实 express 应用，
 * 走 发现 → 动态注册 → 授权页 → consent → 换令牌 → 调 MCP 端点的完整链路。
 */
import { createHash, randomBytes } from "node:crypto";
import { createServer, type Server } from "node:http";
import type { AddressInfo } from "node:net";

import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { createHttpApp } from "../../src/entry/httpApp.js";

const REAL_KEY = "real-deckflow-api-key";
const REAL_USER_TOKEN = "user_FAKEFAKEFAKEFAKEFAKEFAKEFAKEFAKEFAKEFAKEFAKEFAKEFAKEFAKEFAKEFAKE";

let upstream: Server;
let upstreamAuthSeen: Array<{ authorization?: string; xAuthToken?: string }> = [];
let app: Server;
let base: string;

function sha256b64url(input: string): string {
  return createHash("sha256").update(input).digest("base64url");
}

beforeAll(async () => {
  // stub 上游 powy-api：API key 走 Bearer，前端 OAuth token 走 X-Auth-Token
  upstream = createServer((req, res) => {
    const auth = typeof req.headers.authorization === "string" ? req.headers.authorization : undefined;
    const xAuthToken = typeof req.headers["x-auth-token"] === "string" ? req.headers["x-auth-token"] : undefined;
    upstreamAuthSeen.push({ authorization: auth, xAuthToken });
    if (auth !== `Bearer ${REAL_KEY}` && xAuthToken !== REAL_USER_TOKEN) {
      res.writeHead(401, { "content-type": "application/json" });
      res.end(JSON.stringify({ code: "noAuth", message: "Not authentication" }));
      return;
    }
    if (req.url?.startsWith("/my/spaces")) {
      res.writeHead(200, { "content-type": "application/json" });
      res.end(JSON.stringify([{ id: "S1", memberStatus: "activated" }]));
      return;
    }
    if (req.url?.startsWith("/tools/tasks/T1")) {
      res.writeHead(200, { "content-type": "application/json" });
      res.end(JSON.stringify({ id: "T1", type: "convertor.html2pptx", status: "completed", name: "Task 1" }));
      return;
    }
    res.writeHead(404).end();
  });
  await new Promise<void>((resolve) => upstream.listen(0, resolve));
  const upstreamPort = (upstream.address() as AddressInfo).port;

  const expressApp = createHttpApp({
    publicOrigin: "http://localhost:0", // 稍后覆盖
    publicMcpPath: "/mcp/v1",
    oauthSecret: "test-oauth-secret",
    env: {
      DECKFLOW_API_BASE: `http://127.0.0.1:${upstreamPort}`,
      DECKFLOW_CLI_AUTH_URL: "app.deckflow.com/cli/auth",
    } as NodeJS.ProcessEnv,
  });
  app = expressApp.listen(0);
  await new Promise<void>((resolve) => app.once("listening", resolve));
  base = `http://127.0.0.1:${(app.address() as AddressInfo).port}`;
});

afterAll(async () => {
  await new Promise((resolve) => app.close(resolve));
  await new Promise((resolve) => upstream.close(resolve));
});

const post = (path: string, body: Record<string, string>, headers: Record<string, string> = {}) =>
  fetch(base + path, {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded", ...headers },
    body: new URLSearchParams(body).toString(),
    redirect: "manual",
  });

const mcpCall = (payload: unknown, headers: Record<string, string> = {}) =>
  mcpCallAt("/v1/html2pptx", payload, headers);

const mcpCallAt = (path: string, payload: unknown, headers: Record<string, string> = {}) =>
  fetch(`${base}${path}`, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      accept: "application/json, text/event-stream",
      ...headers,
    },
    body: JSON.stringify(payload),
  });

const initializePayload = {
  jsonrpc: "2.0",
  id: 1,
  method: "initialize",
  params: { protocolVersion: "2025-03-26", capabilities: {}, clientInfo: { name: "t", version: "0" } },
};

describe("OAuth 元数据发现", () => {
  it("授权服务器元数据（根路径 + MCP 资源路径别名）", async () => {
    for (const path of [
      "/.well-known/oauth-authorization-server",
      "/.well-known/oauth-authorization-server/v1/html2pptx",
      "/.well-known/oauth-authorization-server/v1/pptx",
      "/.well-known/oauth-authorization-server/v1/tools",
      "/.well-known/oauth-authorization-server/mcp/v1",
    ]) {
      const res = await fetch(base + path);
      expect(res.status).toBe(200);
      const meta = (await res.json()) as Record<string, string>;
      expect(meta.authorization_endpoint).toContain("/authorize");
      expect(meta.token_endpoint).toContain("/token");
      expect(meta.registration_endpoint).toContain("/register");
    }
  });

  it("受保护资源元数据按端点声明 resource", async () => {
    for (const [path, resourcePath] of [
      ["/.well-known/oauth-protected-resource/v1/html2pptx", "/v1/html2pptx"],
      ["/.well-known/oauth-protected-resource/v1/pptx", "/v1/pptx"],
      ["/.well-known/oauth-protected-resource/v1/tools", "/v1/tools"],
      ["/.well-known/oauth-protected-resource/mcp/v1", "/mcp/v1"],
      ["/.well-known/oauth-protected-resource", "/v1/html2pptx"],
    ]) {
      const res = await fetch(base + path);
      expect(res.status).toBe(200);
      const meta = (await res.json()) as { resource: string; authorization_servers: string[] };
      expect(meta.resource).toContain(resourcePath);
      expect(meta.authorization_servers).toHaveLength(1);
    }
  });

  it("缺凭证时每个 MCP 端点返回 401 + WWW-Authenticate 指向自己的资源元数据", async () => {
    const res = await mcpCallAt("/v1/pptx", initializePayload);
    expect(res.status).toBe(401);
    expect(res.headers.get("www-authenticate")).toContain("resource_metadata=");
    expect(res.headers.get("www-authenticate")).toContain("/.well-known/oauth-protected-resource/v1/pptx");
  });
});

describe("OAuth 全流程", () => {
  const apiKeyVerifier = randomBytes(32).toString("base64url");
  const apiKeyChallenge = sha256b64url(apiKeyVerifier);
  const userTokenVerifier = randomBytes(32).toString("base64url");
  const userTokenChallenge = sha256b64url(userTokenVerifier);
  const redirectUri = "http://localhost:9999/callback";
  let clientId = "";
  let apiKeyCode = "";
  let userTokenCode = "";
  let accessToken = "";
  let refreshToken = "";

  it("动态注册返回无状态 client_id", async () => {
    const res = await fetch(`${base}/register`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        client_name: "Test Client",
        redirect_uris: [redirectUri],
        grant_types: ["authorization_code", "refresh_token"],
        response_types: ["code"],
        token_endpoint_auth_method: "none",
      }),
    });
    expect(res.status).toBe(201);
    const info = (await res.json()) as { client_id: string };
    expect(info.client_id).toMatch(/^dfmcp_client_/);
    clientId = info.client_id;
  });

  it("GET /authorize 渲染授权页（含隐藏参数）", async () => {
    const url = new URL(`${base}/authorize`);
    url.searchParams.set("response_type", "code");
    url.searchParams.set("client_id", clientId);
    url.searchParams.set("redirect_uri", redirectUri);
    url.searchParams.set("code_challenge", apiKeyChallenge);
    url.searchParams.set("code_challenge_method", "S256");
    url.searchParams.set("state", "st-123");
    const res = await fetch(url, { redirect: "manual" });
    expect(res.status).toBe(302);
    const loc = new URL(res.headers.get("location")!);
    expect(loc.origin + loc.pathname).toBe("https://app.deckflow.com/cli/auth");
    const redirectUrl = new URL(loc.searchParams.get("redirect_url")!);
    expect(redirectUrl.pathname).toBe("/oauth/deckflow/callback");
    expect(redirectUrl.searchParams.get("request")).toBeTruthy();
  });

  it("consent 提交无效 API key 被拒", async () => {
    const res = await post("/oauth/consent", {
      client_id: clientId,
      redirect_uri: redirectUri,
      code_challenge: apiKeyChallenge,
      state: "st-123",
      api_key: "wrong-key",
    });
    expect(res.status).toBe(400);
    expect(await res.text()).toContain("API key");
  });

  it("consent 提交有效 API key → 302 带 code/state", async () => {
    const res = await post("/oauth/consent", {
      client_id: clientId,
      redirect_uri: redirectUri,
      code_challenge: apiKeyChallenge,
      state: "st-123",
      api_key: REAL_KEY,
    });
    expect(res.status).toBe(302);
    const loc = new URL(res.headers.get("location")!);
    expect(loc.origin + loc.pathname).toBe(redirectUri);
    expect(loc.searchParams.get("state")).toBe("st-123");
    apiKeyCode = loc.searchParams.get("code")!;
    expect(apiKeyCode).toBeTruthy();
  });

  it("前端 OAuth 回调携带 user token → 302 带 code/state", async () => {
    const authorizeUrl = new URL(`${base}/authorize`);
    authorizeUrl.searchParams.set("response_type", "code");
    authorizeUrl.searchParams.set("client_id", clientId);
    authorizeUrl.searchParams.set("redirect_uri", redirectUri);
    authorizeUrl.searchParams.set("code_challenge", userTokenChallenge);
    authorizeUrl.searchParams.set("code_challenge_method", "S256");
    authorizeUrl.searchParams.set("state", "st-token");
    const authRes = await fetch(authorizeUrl, { redirect: "manual" });
    expect(authRes.status).toBe(302);
    const frontendAuth = new URL(authRes.headers.get("location")!);
    const redirectUrl = new URL(frontendAuth.searchParams.get("redirect_url")!);
    const callback = new URL(base + redirectUrl.pathname + redirectUrl.search);
    callback.searchParams.set("token", REAL_USER_TOKEN);

    const res = await fetch(callback, { redirect: "manual" });
    expect(res.status).toBe(302);
    const loc = new URL(res.headers.get("location")!);
    expect(loc.origin + loc.pathname).toBe(redirectUri);
    expect(loc.searchParams.get("state")).toBe("st-token");
    userTokenCode = loc.searchParams.get("code")!;
    expect(userTokenCode).toBeTruthy();
  });

  it("consent 拒绝未注册的 redirect_uri", async () => {
    const res = await post("/oauth/consent", {
      client_id: clientId,
      redirect_uri: "http://evil.example/cb",
      code_challenge: apiKeyChallenge,
      api_key: REAL_KEY,
    });
    expect(res.status).toBe(400);
  });

  it("错误 PKCE verifier 换令牌失败", async () => {
    const res = await post("/token", {
      grant_type: "authorization_code",
      code: apiKeyCode,
      code_verifier: "wrong-verifier",
      client_id: clientId,
      redirect_uri: redirectUri,
    });
    expect(res.status).toBeGreaterThanOrEqual(400);
  });

  it("正确 PKCE 换出 dfmcp 令牌", async () => {
    const res = await post("/token", {
      grant_type: "authorization_code",
      code: apiKeyCode,
      code_verifier: apiKeyVerifier,
      client_id: clientId,
      redirect_uri: redirectUri,
    });
    expect(res.status).toBe(200);
    const tokens = (await res.json()) as { access_token: string; refresh_token: string; token_type: string };
    expect(tokens.access_token).toMatch(/^dfmcp_at_/);
    expect(tokens.refresh_token).toMatch(/^dfmcp_rt_/);
    accessToken = tokens.access_token;
    refreshToken = tokens.refresh_token;
  });

  it("访问令牌可调用 MCP 端点，上游收到的是原生 API key", async () => {
    const res = await mcpCall(
      { jsonrpc: "2.0", id: 2, method: "tools/call", params: { name: "get_task", arguments: { taskId: "T1" } } },
      { authorization: `Bearer ${accessToken}` },
    );
    expect(res.status).toBe(200);
    const text = await res.text();
    expect(text).toContain('\\"id\\": \\"T1\\"');
    // 上游看到的是解封后的原生 key，而不是 dfmcp 令牌
    expect(upstreamAuthSeen.at(-1)).toEqual({ authorization: `Bearer ${REAL_KEY}`, xAuthToken: undefined });
  });

  it("前端 OAuth token 换出的访问令牌调用 MCP 端点时，上游收到 X-Auth-Token", async () => {
    const res = await post("/token", {
      grant_type: "authorization_code",
      code: userTokenCode,
      code_verifier: userTokenVerifier,
      client_id: clientId,
      redirect_uri: redirectUri,
    });
    expect(res.status).toBe(200);
    const tokens = (await res.json()) as { access_token: string };

    const seenBeforeMcpCall = upstreamAuthSeen.length;
    const mcpRes = await mcpCall(
      { jsonrpc: "2.0", id: 22, method: "tools/call", params: { name: "get_task", arguments: { taskId: "T1" } } },
      { authorization: `Bearer ${tokens.access_token}` },
    );
    expect(mcpRes.status).toBe(200);
    const mcpText = await mcpRes.text();
    expect(mcpText).toContain('\\"id\\": \\"T1\\"');
    expect(upstreamAuthSeen.slice(seenBeforeMcpCall)).toContainEqual({
      authorization: undefined,
      xAuthToken: REAL_USER_TOKEN,
    });
  });

  it("刷新令牌换新令牌对", async () => {
    const res = await post("/token", {
      grant_type: "refresh_token",
      refresh_token: refreshToken,
      client_id: clientId,
    });
    expect(res.status).toBe(200);
    const tokens = (await res.json()) as { access_token: string };
    expect(tokens.access_token).toMatch(/^dfmcp_at_/);
  });

  it("伪造 dfmcp 令牌 → 401 invalid_token", async () => {
    const res = await mcpCall(initializePayload, { authorization: "Bearer dfmcp_at_forged" });
    expect(res.status).toBe(401);
    expect(res.headers.get("www-authenticate")).toContain('error="invalid_token"');
  });

  it("原生 API key Bearer 直连仍可用", async () => {
    const res = await mcpCall(initializePayload, { authorization: `Bearer ${REAL_KEY}` });
    expect(res.status).toBe(200);
  });

  it("X-Auth-Token 直连用户 token 仍可用", async () => {
    const res = await mcpCall(initializePayload, { "x-auth-token": REAL_USER_TOKEN });
    expect(res.status).toBe(200);
    expect(upstreamAuthSeen.at(-1)).toEqual({ authorization: undefined, xAuthToken: REAL_USER_TOKEN });
  });

  it("query API_KEY 直连仍可用", async () => {
    const res = await fetch(`${base}/v1/html2pptx?API_KEY=${REAL_KEY}`, {
      method: "POST",
      headers: { "content-type": "application/json", accept: "application/json, text/event-stream" },
      body: JSON.stringify(initializePayload),
    });
    expect(res.status).toBe(200);
  });

  it("兼容端点仍可用但只暴露精品工具", async () => {
    const res = await mcpCallAt(
      "/mcp",
      { jsonrpc: "2.0", id: 33, method: "tools/list" },
      { authorization: `Bearer ${REAL_KEY}` },
    );
    expect(res.status).toBe(200);
    const text = await res.text();
    expect(text).toContain("html_to_pptx");
    expect(text).not.toContain("generate_presentation");
    expect(text).not.toContain("delete_task");
  });
});
