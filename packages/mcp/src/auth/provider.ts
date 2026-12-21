/**
 * 无状态 OAuth Provider（MCP 授权规范）：
 * - client_id = 密封的客户端元数据（动态注册零存储）
 * - 授权请求 = 密封的 { PKCE challenge, client, redirect_uri, state }，10 分钟有效
 * - 授权码 = 密封的 { credential, credential type, spaceId, PKCE challenge, client, redirect_uri }，10 分钟有效
 * - 访问令牌 dfmcp_at_*（30 天）/ 刷新令牌 dfmcp_rt_*（90 天）= 密封的 { credential, credential type, spaceId }
 * - 默认授权页跳转 Deckflow 前端；前端回调携带 user token 后，服务端调上游 /my/spaces 校验并发码
 */
import type { Request, RequestHandler, Response } from "express";
import type { OAuthServerProvider, AuthorizationParams } from "@modelcontextprotocol/sdk/server/auth/provider.js";
import type { OAuthRegisteredClientsStore } from "@modelcontextprotocol/sdk/server/auth/clients.js";
import type { AuthInfo } from "@modelcontextprotocol/sdk/server/auth/types.js";
import { InvalidGrantError, InvalidTokenError, InvalidClientError } from "@modelcontextprotocol/sdk/server/auth/errors.js";
import type { OAuthClientInformationFull, OAuthTokens } from "@modelcontextprotocol/sdk/shared/auth.js";

import { ApiClient, type ApiAuthType } from "../api/client.js";
import { seal, unseal, SealError, type SealedPayload } from "./seal.js";

const CLIENT_ID_PREFIX = "dfmcp_client_";
const ACCESS_PREFIX = "dfmcp_at_";
const REFRESH_PREFIX = "dfmcp_rt_";
const FRONTEND_AUTH_URL = "https://app.deckflow.com/cli/auth";

const CODE_TTL_MS = 10 * 60 * 1000;
const ACCESS_TTL_MS = 30 * 24 * 3600 * 1000;
const REFRESH_TTL_MS = 90 * 24 * 3600 * 1000;

export const OAUTH_SCOPE = "deckflow";

interface Credential {
  type: ApiAuthType;
  value: string;
}

interface AuthorizationRequestPayload extends SealedPayload {
  t: "auth_request";
  c: string; // client_id
  r: string; // redirect_uri
  ch: string; // PKCE code_challenge
  st?: string; // OAuth state
}

interface CodePayload extends SealedPayload {
  t: "code";
  a?: ApiAuthType; // auth type；旧 token 无此字段时按 API key 处理
  v?: string; // credential value
  k?: string; // legacy API key field
  s?: string; // spaceId
  c: string; // client_id
  r: string; // redirect_uri
  ch: string; // PKCE code_challenge
}

interface TokenPayload extends SealedPayload {
  t: "at" | "rt";
  a?: ApiAuthType;
  v?: string;
  k?: string;
  s?: string;
  c: string;
}

export interface ProviderOptions {
  sealKey: Buffer;
  apiBase: string;
  publicOrigin: string;
  /** 对外资源地址（用于授权页展示） */
  resourceUrl: string;
  /** Deckflow 前端 CLI 授权页 */
  frontendAuthUrl?: string;
}

/** client_id 即密封的注册元数据，getClient 直接解封 */
class StatelessClientsStore implements OAuthRegisteredClientsStore {
  constructor(private readonly sealKey: Buffer) {}

  getClient(clientId: string): OAuthClientInformationFull | undefined {
    if (!clientId.startsWith(CLIENT_ID_PREFIX)) return undefined;
    try {
      const payload = unseal<SealedPayload>(this.sealKey, clientId.slice(CLIENT_ID_PREFIX.length));
      const { _exp, ...client } = payload;
      return { ...(client as unknown as OAuthClientInformationFull), client_id: clientId };
    } catch {
      return undefined;
    }
  }

  registerClient(client: OAuthClientInformationFull): OAuthClientInformationFull {
    const meta = {
      redirect_uris: client.redirect_uris,
      client_name: client.client_name,
      token_endpoint_auth_method: "none",
      grant_types: ["authorization_code", "refresh_token"],
      response_types: ["code"],
      scope: client.scope ?? OAUTH_SCOPE,
    };
    const clientId = CLIENT_ID_PREFIX + seal(this.sealKey, meta, 0);
    return { ...(meta as unknown as OAuthClientInformationFull), client_id: clientId };
  }
}

export class DeckflowOAuthProvider implements OAuthServerProvider {
  readonly clientsStore: StatelessClientsStore;

  constructor(private readonly opts: ProviderOptions) {
    this.clientsStore = new StatelessClientsStore(opts.sealKey);
  }

  /** SDK 校验完请求参数后调用：跳转到 Deckflow 前端授权页 */
  async authorize(client: OAuthClientInformationFull, params: AuthorizationParams, res: Response): Promise<void> {
    const callback = new URL("/oauth/deckflow/callback", this.opts.publicOrigin);
    callback.searchParams.set(
      "request",
      seal(
        this.opts.sealKey,
        {
          t: "auth_request",
          c: client.client_id,
          r: params.redirectUri,
          ch: params.codeChallenge,
          st: params.state,
        } satisfies AuthorizationRequestPayload,
        CODE_TTL_MS,
      ),
    );

    const frontendAuth = new URL(normalizeAuthUrl(this.opts.frontendAuthUrl ?? FRONTEND_AUTH_URL));
    frontendAuth.searchParams.set("redirect_url", callback.toString());
    res.redirect(302, frontendAuth.toString());
  }

  async challengeForAuthorizationCode(client: OAuthClientInformationFull, authorizationCode: string): Promise<string> {
    return this.unsealCode(client, authorizationCode).ch;
  }

  async exchangeAuthorizationCode(
    client: OAuthClientInformationFull,
    authorizationCode: string,
    _codeVerifier?: string, // PKCE 由 SDK 用 challengeForAuthorizationCode 本地校验
    redirectUri?: string,
  ): Promise<OAuthTokens> {
    const code = this.unsealCode(client, authorizationCode);
    if (redirectUri && redirectUri !== code.r) throw new InvalidGrantError("redirect_uri mismatch");
    let credential: Credential;
    try {
      credential = credentialFromPayload(code);
    } catch {
      throw new InvalidGrantError("invalid authorization code credential");
    }
    return this.mintTokens(credential, code.s, client.client_id);
  }

  async exchangeRefreshToken(client: OAuthClientInformationFull, refreshToken: string): Promise<OAuthTokens> {
    if (!refreshToken.startsWith(REFRESH_PREFIX)) throw new InvalidGrantError("invalid refresh token");
    let payload: TokenPayload & { _exp: number };
    try {
      payload = unseal<TokenPayload>(this.opts.sealKey, refreshToken.slice(REFRESH_PREFIX.length));
    } catch (err) {
      throw new InvalidGrantError(err instanceof SealError ? err.message : "invalid refresh token");
    }
    if (payload.t !== "rt") throw new InvalidGrantError("not a refresh token");
    if (payload.c !== client.client_id) throw new InvalidGrantError("client mismatch");
    let credential: Credential;
    try {
      credential = credentialFromPayload(payload);
    } catch {
      throw new InvalidGrantError("invalid refresh token credential");
    }
    return this.mintTokens(credential, payload.s, client.client_id);
  }

  /** /mcp 请求鉴权：dfmcp_at_* 解封；其他串按原生 Deckflow API key 透传 */
  async verifyAccessToken(token: string): Promise<AuthInfo> {
    if (token.startsWith(ACCESS_PREFIX)) {
      let payload: TokenPayload & { _exp: number };
      try {
        payload = unseal<TokenPayload>(this.opts.sealKey, token.slice(ACCESS_PREFIX.length));
      } catch (err) {
        throw new InvalidTokenError(err instanceof SealError ? err.message : "invalid token");
      }
      if (payload.t !== "at") throw new InvalidTokenError("not an access token");
      let credential: Credential;
      try {
        credential = credentialFromPayload(payload);
      } catch {
        throw new InvalidTokenError("invalid token credential");
      }
      return {
        token,
        clientId: payload.c,
        scopes: [OAUTH_SCOPE],
        expiresAt: payload._exp > 0 ? Math.floor(payload._exp / 1000) : undefined,
        extra:
          credential.type === "userToken"
            ? { authType: credential.type, userToken: credential.value, spaceId: payload.s }
            : { authType: credential.type, apiKey: credential.value, spaceId: payload.s },
      };
    }
    if (token.startsWith(REFRESH_PREFIX) || token.startsWith(CLIENT_ID_PREFIX)) {
      throw new InvalidTokenError("not an access token");
    }
    // 原生 API key 直连模式（向后兼容）
    return { token, clientId: "direct-api-key", scopes: [OAUTH_SCOPE], extra: { authType: "apiKey", apiKey: token } };
  }

  /** Deckflow 前端授权完成后的回调：接收 user token，签发 MCP 授权码 */
  frontendCallbackHandler(): RequestHandler {
    return async (req: Request, res: Response) => {
      const request = typeof req.query.request === "string" ? req.query.request : undefined;
      const token = typeof req.query.token === "string" ? req.query.token.trim() : "";
      if (!request) {
        res.status(400).type("html").send(renderErrorPage("Missing authorization request"));
        return;
      }
      if (!token) {
        res.status(400).type("html").send(renderErrorPage("Missing Deckflow auth token"));
        return;
      }

      let payload: AuthorizationRequestPayload & { _exp: number };
      try {
        payload = unseal<AuthorizationRequestPayload>(this.opts.sealKey, request);
      } catch (err) {
        res
          .status(400)
          .type("html")
          .send(renderErrorPage(err instanceof SealError ? err.message : "Invalid authorization request"));
        return;
      }
      if (payload.t !== "auth_request") {
        res.status(400).type("html").send(renderErrorPage("Invalid authorization request"));
        return;
      }

      const client = this.clientsStore.getClient(payload.c);
      if (!client || !client.redirect_uris.includes(payload.r)) {
        res.status(400).type("html").send(renderErrorPage("Invalid client or redirect_uri"));
        return;
      }

      try {
        const client2 = new ApiClient({
          apiBase: this.opts.apiBase,
          apiKey: token,
          authType: "userToken",
          retries: 0,
        });
        await client2.json("GET", "/my/spaces");
      } catch {
        res
          .status(400)
          .type("html")
          .send(renderErrorPage("Deckflow 授权 token 校验失败。请重新授权后再试。"));
        return;
      }

      const redirect = new URL(payload.r);
      if (payload.st) redirect.searchParams.set("state", payload.st);
      redirect.searchParams.set(
        "code",
        seal(
          this.opts.sealKey,
          {
            t: "code",
            a: "userToken",
            v: token,
            c: client.client_id,
            r: payload.r,
            ch: payload.ch,
          } satisfies CodePayload,
          CODE_TTL_MS,
        ),
      );
      res.redirect(302, redirect.toString());
    };
  }

  /** 授权页表单提交处理器：校验 API key 后发授权码并重定向 */
  consentHandler(): RequestHandler {
    return async (req: Request, res: Response) => {
      const { client_id, redirect_uri, state, code_challenge, api_key, space_id } = req.body as Record<
        string,
        string | undefined
      >;
      const client = client_id ? this.clientsStore.getClient(client_id) : undefined;
      if (!client) {
        res.status(400).type("html").send(renderErrorPage("Invalid client"));
        return;
      }
      if (!redirect_uri || !client.redirect_uris.includes(redirect_uri)) {
        res.status(400).type("html").send(renderErrorPage("Invalid redirect_uri"));
        return;
      }
      if (!code_challenge) {
        res.status(400).type("html").send(renderErrorPage("Missing PKCE code_challenge"));
        return;
      }

      const apiKey = api_key?.trim();
      const spaceId = space_id?.trim() || undefined;
      const redirect = new URL(redirect_uri);
      if (state) redirect.searchParams.set("state", state);

      if (!apiKey) {
        res.status(400).type("html").send(renderErrorPage("API key is required"));
        return;
      }

      // 用上游校验 API key 是否有效（顺带验证网络可达）
      try {
        const client2 = new ApiClient({ apiBase: this.opts.apiBase, apiKey, retries: 0 });
        await client2.json("GET", "/my/spaces");
      } catch {
        res
          .status(400)
          .type("html")
          .send(renderErrorPage("API key 校验失败（Invalid API key）。请确认 key 正确且未过期，然后返回重试。"));
        return;
      }

      const payload: CodePayload = {
        t: "code",
        a: "apiKey",
        v: apiKey,
        k: apiKey,
        s: spaceId,
        c: client.client_id,
        r: redirect_uri,
        ch: code_challenge,
      };
      redirect.searchParams.set("code", seal(this.opts.sealKey, payload, CODE_TTL_MS));
      res.redirect(302, redirect.toString());
    };
  }

  private unsealCode(client: OAuthClientInformationFull, authorizationCode: string): CodePayload & { _exp: number } {
    let payload: CodePayload & { _exp: number };
    try {
      payload = unseal<CodePayload>(this.opts.sealKey, authorizationCode);
    } catch (err) {
      throw new InvalidGrantError(err instanceof SealError ? err.message : "invalid authorization code");
    }
    if (payload.t !== "code") throw new InvalidGrantError("invalid authorization code");
    if (payload.c !== client.client_id) throw new InvalidClientError("client mismatch");
    return payload;
  }

  private mintTokens(credential: Credential, spaceId: string | undefined, clientId: string): OAuthTokens {
    const base: Omit<TokenPayload, "t"> = {
      a: credential.type,
      v: credential.value,
      k: credential.type === "apiKey" ? credential.value : undefined,
      s: spaceId,
      c: clientId,
    };
    return {
      access_token: ACCESS_PREFIX + seal(this.opts.sealKey, { ...base, t: "at" }, ACCESS_TTL_MS),
      token_type: "bearer",
      expires_in: Math.floor(ACCESS_TTL_MS / 1000),
      refresh_token: REFRESH_PREFIX + seal(this.opts.sealKey, { ...base, t: "rt" }, REFRESH_TTL_MS),
      scope: OAUTH_SCOPE,
    };
  }
}

const escapeHtml = (value: string) =>
  value.replace(/[&<>"']/g, (ch) => `&#${ch.charCodeAt(0)};`);

function credentialFromPayload(payload: Pick<TokenPayload, "a" | "v" | "k">): Credential {
  if (payload.a && payload.v) return { type: payload.a, value: payload.v };
  if (payload.k) return { type: "apiKey", value: payload.k };
  throw new Error("missing credential");
}

function normalizeAuthUrl(value: string): string {
  return /^https?:\/\//i.test(value) ? value : `https://${value}`;
}

function renderConsentPage(
  client: OAuthClientInformationFull,
  params: AuthorizationParams,
  resourceUrl: string,
): string {
  const clientName = escapeHtml(client.client_name ?? "MCP Client");
  const redirectHost = escapeHtml(new URL(params.redirectUri).host);
  const hidden = (name: string, value: string) =>
    `<input type="hidden" name="${name}" value="${escapeHtml(value)}">`;
  return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Deckflow MCP 授权</title>
<style>
  :root { color-scheme: light dark; }
  body { font-family: -apple-system, "Segoe UI", sans-serif; display: flex; justify-content: center;
         padding: 48px 16px; background: light-dark(#f5f6f8, #111418); color: light-dark(#1c2024, #e6e8ea); margin: 0; }
  .card { width: 100%; max-width: 420px; background: light-dark(#fff, #1a1f26); border-radius: 12px;
          padding: 32px; box-shadow: 0 4px 24px rgba(0,0,0,.08); }
  h1 { font-size: 20px; margin: 0 0 8px; }
  p { font-size: 14px; line-height: 1.6; color: light-dark(#5c6570, #9aa4ae); margin: 0 0 20px; }
  b { color: light-dark(#1c2024, #e6e8ea); }
  label { display: block; font-size: 13px; font-weight: 600; margin: 16px 0 6px; }
  input[type=text], input[type=password] { width: 100%; box-sizing: border-box; padding: 10px 12px;
          border: 1px solid light-dark(#d4d9de, #333b44); border-radius: 8px; font-size: 14px;
          background: light-dark(#fff, #12161b); color: inherit; }
  button { width: 100%; margin-top: 24px; padding: 11px; border: 0; border-radius: 8px;
           background: #4662e6; color: #fff; font-size: 15px; font-weight: 600; cursor: pointer; }
  button:hover { background: #3a53c9; }
  .hint { font-size: 12px; margin-top: 6px; }
</style>
</head>
<body>
<main class="card">
  <h1>授权 Deckflow MCP</h1>
  <p><b>${clientName}</b>（回调至 <b>${redirectHost}</b>）请求访问 Deckflow 服务（${escapeHtml(resourceUrl)}）。
     输入你的 Deckflow API key 完成授权。</p>
  <form method="post" action="/oauth/consent">
    ${hidden("client_id", client.client_id)}
    ${hidden("redirect_uri", params.redirectUri)}
    ${hidden("code_challenge", params.codeChallenge)}
    ${params.state ? hidden("state", params.state) : ""}
    <label for="api_key">Deckflow API Key</label>
    <input type="password" id="api_key" name="api_key" required autocomplete="off" placeholder="你的 API key">
    <label for="space_id">Space ID（可选）</label>
    <input type="text" id="space_id" name="space_id" autocomplete="off" placeholder="留空则自动使用第一个已激活空间">
    <button type="submit">授权 Authorize</button>
    <p class="hint">授权后将签发一个加密访问令牌给该客户端；你的 API key 不会以明文形式存储。</p>
  </form>
</main>
</body>
</html>`;
}

function renderErrorPage(message: string): string {
  return `<!DOCTYPE html><html lang="zh-CN"><head><meta charset="utf-8"><title>授权失败</title></head>
<body style="font-family:-apple-system,sans-serif;padding:48px;text-align:center">
<h1 style="font-size:20px">授权失败</h1><p>${escapeHtml(message)}</p>
<p><a href="javascript:history.back()">返回重试</a></p></body></html>`;
}
