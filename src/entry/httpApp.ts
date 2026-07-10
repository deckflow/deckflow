/**
 * Streamable HTTP 应用（可测试的工厂，entry/http.ts 只负责 listen）。
 *
 * 鉴权三种并存：
 * 1. OAuth（MCP 授权规范）：/.well-known 发现 + 动态注册 + PKCE 授权码 → dfmcp_at_* 访问令牌
 * 2. 直连 Bearer：Authorization: Bearer <Deckflow API key>
 * 3. 直连用户令牌：X-Auth-Token: <Deckflow user token>
 * 4. URL query：?API_KEY=（兼容不支持自定义头的客户端）
 * 缺凭证时返回 401 + WWW-Authenticate（触发客户端 OAuth 流程，对齐 HeyGen 形态）。
 */
import { randomUUID } from "node:crypto";

import cors from "cors";
import express from "express";
import { StreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/streamableHttp.js";
import { mcpAuthRouter, createOAuthMetadata } from "@modelcontextprotocol/sdk/server/auth/router.js";
import { InvalidTokenError } from "@modelcontextprotocol/sdk/server/auth/errors.js";

import { ConfigError, loadConfig, DEFAULT_API_BASE } from "../config.js";
import type { DeckflowAuthType } from "../config.js";
import { buildServer, SERVER_NAME, SERVER_VERSION } from "../server.js";
import { ENDPOINTS, LEGACY_ENDPOINT, type EndpointDef } from "../endpoints.js";
import { deriveKey } from "../auth/seal.js";
import { DeckflowOAuthProvider, OAUTH_SCOPE } from "../auth/provider.js";

export interface HttpAppOptions {
  /** 对外公开的源，如 https://mcp.deckflow.com（用于 OAuth 元数据/issuer） */
  publicOrigin: string;
  /** 对外公开的 MCP 路径，如 /mcp/v1（nginx 映射）或 /mcp（直连） */
  publicMcpPath: string;
  /** 令牌密封密钥（生产必须固定，否则重启后已发令牌失效） */
  oauthSecret: string;
  env?: NodeJS.ProcessEnv;
}

export function createHttpApp(opts: HttpAppOptions): express.Express {
  const env = opts.env ?? process.env;
  const legacyMcpPath = normalizePath(opts.publicMcpPath || LEGACY_ENDPOINT.path);
  const defaultResourcePath = ENDPOINTS[0]?.path ?? LEGACY_ENDPOINT.path;
  const defaultResourceUrl = opts.publicOrigin + defaultResourcePath;

  const sealKey = deriveKey(opts.oauthSecret);
  const provider = new DeckflowOAuthProvider({
    sealKey,
    apiBase: (env.DECKFLOW_API_BASE ?? DEFAULT_API_BASE).replace(/\/+$/, ""),
    publicOrigin: opts.publicOrigin,
    resourceUrl: defaultResourceUrl,
    frontendAuthUrl: env.DECKFLOW_CLI_AUTH_URL,
  });

  const app = express();
  app.use(cors({ exposedHeaders: ["Mcp-Session-Id", "WWW-Authenticate"] }));

  const issuerUrl = new URL(opts.publicOrigin);
  // 兼容别名：部分客户端按根路径 / 带资源路径两种位置探测元数据。
  const oauthMetadata = createOAuthMetadata({ provider, issuerUrl, scopesSupported: [OAUTH_SCOPE] });
  const resourcePaths = uniquePaths([...ENDPOINTS.map((ep) => ep.path), legacyMcpPath]);
  app.get("/.well-known/oauth-protected-resource", (_req, res) => {
    res.json(protectedResourceMetadata(opts.publicOrigin, defaultResourcePath));
  });
  for (const path of resourcePaths) {
    app.get(`/.well-known/oauth-protected-resource${path === "/" ? "" : path}`, (_req, res) => {
      res.json(protectedResourceMetadata(opts.publicOrigin, path));
    });
    app.get(`/.well-known/oauth-authorization-server${path === "/" ? "" : path}`, (_req, res) => {
      res.json(oauthMetadata);
    });
  }

  // OAuth 端点：/.well-known/oauth-authorization-server、/authorize、/token、/register
  app.use(
    mcpAuthRouter({
      provider,
      issuerUrl,
      resourceServerUrl: new URL(defaultResourceUrl),
      scopesSupported: [OAUTH_SCOPE],
      resourceName: "Deckflow MCP",
    }),
  );

  // OpenAI Apps 域名验证（ChatGPT 上架用，验证通过后仍需长期保留）
  const openaiAppsChallenge = env.OPENAI_APPS_CHALLENGE_TOKEN?.trim();
  if (openaiAppsChallenge) {
    app.get("/.well-known/openai-apps-challenge", (_req, res) => {
      res.type("text/plain").send(openaiAppsChallenge);
    });
  }

  // OAuth 前端回调；/oauth/consent 保留为 API key 手动授权兼容入口
  app.get("/oauth/deckflow/callback", provider.frontendCallbackHandler());
  app.post("/oauth/consent", express.urlencoded({ extended: false }), provider.consentHandler());

  app.get("/healthz", (_req, res) => {
    res.json({ name: SERVER_NAME, version: SERVER_VERSION, status: "ok" });
  });

  for (const endpoint of ENDPOINTS) {
    mountMcpEndpoint(app, {
      routePath: endpoint.path,
      resourcePath: endpoint.path,
      endpoint,
      provider,
      env,
      publicOrigin: opts.publicOrigin,
    });
  }

  for (const routePath of uniquePaths([LEGACY_ENDPOINT.path, legacyMcpPath])) {
    mountMcpEndpoint(app, {
      routePath,
      resourcePath: legacyMcpPath,
      endpoint: LEGACY_ENDPOINT,
      provider,
      env,
      publicOrigin: opts.publicOrigin,
    });
  }

  return app;
}

function mountMcpEndpoint(
  app: express.Express,
  opts: {
    routePath: string;
    resourcePath: string;
    endpoint: EndpointDef;
    provider: DeckflowOAuthProvider;
    env: NodeJS.ProcessEnv;
    publicOrigin: string;
  },
): void {
  const resourceMetadataUrl = `${opts.publicOrigin}/.well-known/oauth-protected-resource${opts.resourcePath === "/" ? "" : opts.resourcePath}`;

  app.post(opts.routePath, express.json({ limit: "20mb" }), async (req, res) => {
    const requestId = randomUUID();
    try {
      const creds = await resolveCredentials(req, opts.provider);
      if (!creds) {
        res
          .status(401)
          .set("WWW-Authenticate", `Bearer resource_metadata="${resourceMetadataUrl}"`)
          .json({ error: "invalid_token", error_description: "Missing credentials" });
        return;
      }
      const config = loadConfig({ ...creds, allowLocalFiles: false }, opts.env);
      const server = buildServer(config, opts.endpoint);
      const transport = new StreamableHTTPServerTransport({ sessionIdGenerator: undefined });
      res.on("close", () => {
        void transport.close();
        void server.close();
      });
      await server.connect(transport);
      await transport.handleRequest(req, res, req.body);
    } catch (err) {
      if (err instanceof InvalidTokenError) {
        res
          .status(401)
          .set("WWW-Authenticate", `Bearer error="invalid_token", resource_metadata="${resourceMetadataUrl}"`)
          .json({ error: "invalid_token", error_description: err.message });
        return;
      }
      if (err instanceof ConfigError) {
        rpcError(res, 401, -32001, err.message);
        return;
      }
      console.error(`[${opts.endpoint.serverName}] request ${requestId} failed:`, err);
      if (!res.headersSent) rpcError(res, 500, -32603, "Internal server error");
    }
  });

  // 无状态模式不支持 SSE 长连接与会话终止
  app.get(opts.routePath, (_req, res) => rpcError(res, 405, -32000, "Method not allowed (stateless mode)"));
  app.delete(opts.routePath, (_req, res) => rpcError(res, 405, -32000, "Method not allowed (stateless mode)"));
}

/** 依次尝试 query API_KEY → X-Auth-Token → Bearer（OAuth 令牌或原生 key）；无凭证返回 undefined */
async function resolveCredentials(
  req: express.Request,
  provider: DeckflowOAuthProvider,
): Promise<{ apiKey: string; authType?: DeckflowAuthType; spaceId?: string } | undefined> {
  const querySpace = typeof req.query.spaceId === "string" ? req.query.spaceId : undefined;
  const headerSpace = typeof req.headers["x-space-id"] === "string" ? req.headers["x-space-id"] : undefined;
  const explicitSpace = headerSpace || querySpace;

  const queryKey = typeof req.query.API_KEY === "string" ? req.query.API_KEY : undefined;
  if (queryKey) return { apiKey: queryKey, authType: "apiKey", spaceId: explicitSpace };

  const userToken = typeof req.headers["x-auth-token"] === "string" ? req.headers["x-auth-token"].trim() : "";
  if (userToken) return { apiKey: userToken, authType: "userToken", spaceId: explicitSpace };

  const auth = req.headers.authorization;
  if (auth?.toLowerCase().startsWith("bearer ")) {
    const token = auth.slice(7).trim();
    const info = await provider.verifyAccessToken(token); // 非法 dfmcp 令牌抛 InvalidTokenError
    const extra = (info.extra ?? {}) as {
      authType?: DeckflowAuthType;
      apiKey?: string;
      userToken?: string;
      spaceId?: string;
    };
    if (extra.authType === "userToken") {
      return { apiKey: extra.userToken ?? token, authType: "userToken", spaceId: explicitSpace || extra.spaceId };
    }
    return { apiKey: extra.apiKey ?? token, authType: "apiKey", spaceId: explicitSpace || extra.spaceId };
  }
  return undefined;
}

function rpcError(res: express.Response, httpStatus: number, code: number, message: string): void {
  res.status(httpStatus).json({ jsonrpc: "2.0", error: { code, message }, id: null });
}

function normalizePath(path: string): string {
  const trimmed = path.trim();
  if (!trimmed || trimmed === "/") return "/";
  return `/${trimmed.replace(/^\/+|\/+$/g, "")}`;
}

function uniquePaths(paths: string[]): string[] {
  return [...new Set(paths.map(normalizePath))];
}

function protectedResourceMetadata(publicOrigin: string, path: string): Record<string, unknown> {
  return {
    resource: publicOrigin + path,
    authorization_servers: [publicOrigin],
    scopes_supported: [OAUTH_SCOPE],
    resource_name: "Deckflow MCP",
    bearer_methods_supported: ["header"],
  };
}
