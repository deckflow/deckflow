/**
 * Deckflow(powy-api) REST 客户端。
 *
 * 上游约定（已对照 powy-api 源码核实）：
 * - 鉴权：Authorization: Bearer <API_KEY>（worker 链路）
 * - 前端 OAuth 用户令牌：X-Auth-Token: <user_token>
 * - 成功响应不包裹；204 无响应体；列表返回裸数组 + X-Content-Record-Total 头
 * - 错误统一 { code, message, data }，code 为字符串错误名
 */

export type ApiAuthType = "apiKey" | "userToken";

export interface ApiClientOptions {
  apiBase: string;
  /** API key 或前端 OAuth user token；具体头由 authType 决定 */
  apiKey: string;
  /** 默认 apiKey：Authorization Bearer；userToken：X-Auth-Token */
  authType?: ApiAuthType;
  fetchImpl?: typeof fetch;
  /** 幂等请求失败重试次数 */
  retries?: number;
  /** 重试基础退避（毫秒） */
  retryBaseMs?: number;
}

export interface RequestOptions {
  query?: Record<string, string | number | boolean | undefined>;
  /** JSON 请求体（与 form 互斥） */
  json?: unknown;
  /** multipart 请求体（与 json 互斥） */
  form?: FormData;
  headers?: Record<string, string>;
  signal?: AbortSignal;
  /** 覆盖默认的幂等判断（POST 默认不重试） */
  idempotent?: boolean;
}

const ERROR_HINTS: Record<string, string> = {
  noAuth:
    "Invalid or expired Deckflow credential. Check DECKFLOW_API_KEY, Authorization: Bearer <API key>, or X-Auth-Token",
  tokenError:
    "Invalid or expired Deckflow credential. Check DECKFLOW_API_KEY, Authorization: Bearer <API key>, or X-Auth-Token",
  notAllowed:
    "Permission denied: the task may not be completed yet, the result may not be retrievable (free-space limitation), or you lack permission on this space",
  notFound: "Resource not found: make sure the task/file ID is correct and belongs to the current space",
  domainMethodCallArgsInvalid: "Parameters failed upstream validation",
  insufficientPackage: "Insufficient credits/plan. Top up or switch to another space",
  guestTaskOverLimit: "Guest task quota exhausted",
};

export class DeckflowApiError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    message: string,
    readonly data?: unknown,
  ) {
    super(message);
    this.name = "DeckflowApiError";
  }

  /** 面向 LLM/用户的可读文案（不含敏感信息） */
  toUserMessage(): string {
    const hint = ERROR_HINTS[this.code];
    const parts = [`Upstream API error [${this.code}] (HTTP ${this.status}): ${this.message}`];
    if (hint) parts.push(hint);
    if (this.code === "domainMethodCallArgsInvalid" && this.data !== undefined) {
      parts.push(`Validation details: ${safeJson(this.data)}`);
    }
    return parts.join("\n");
  }
}

function safeJson(value: unknown): string {
  try {
    return JSON.stringify(value);
  } catch {
    return String(value);
  }
}

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export class ApiClient {
  private readonly fetchImpl: typeof fetch;
  private readonly retries: number;
  private readonly retryBaseMs: number;

  constructor(private readonly opts: ApiClientOptions) {
    this.fetchImpl = opts.fetchImpl ?? fetch;
    this.retries = opts.retries ?? 2;
    this.retryBaseMs = opts.retryBaseMs ?? 500;
  }

  url(path: string, query?: RequestOptions["query"]): string {
    const url = new URL(this.opts.apiBase + path);
    if (query) {
      for (const [key, value] of Object.entries(query)) {
        if (value !== undefined) url.searchParams.set(key, String(value));
      }
    }
    return url.toString();
  }

  /**
   * 发起请求并返回原始 Response（供 SSE 等场景使用）。
   * 非 2xx 时解析错误体并抛 DeckflowApiError；网络错误/5xx 对幂等请求自动重试。
   */
  async request(method: string, path: string, o: RequestOptions = {}): Promise<Response> {
    const idempotent = o.idempotent ?? method !== "POST";
    const maxAttempts = idempotent ? this.retries + 1 : 1;

    let lastError: unknown;
    for (let attempt = 0; attempt < maxAttempts; attempt++) {
      if (attempt > 0) await sleep(this.retryBaseMs * 2 ** (attempt - 1));
      let res: Response;
      try {
        res = await this.doFetch(method, path, o);
      } catch (err) {
        // fetch 网络层错误（DNS/连接重置等）；主动 abort 不重试
        if (o.signal?.aborted) throw err;
        lastError = err;
        continue;
      }
      if (res.ok) return res;

      const apiError = await this.parseError(res);
      if (res.status >= 500) {
        lastError = apiError;
        continue;
      }
      throw apiError;
    }
    throw lastError instanceof Error
      ? lastError
      : new Error(`Request ${method} ${path} failed (network error, retried ${maxAttempts - 1} time(s))`);
  }

  /** 请求并解析 JSON；204/空响应返回 undefined */
  async json<T>(method: string, path: string, o: RequestOptions = {}): Promise<T> {
    const res = await this.request(method, path, o);
    if (res.status === 204) return undefined as T;
    const text = await res.text();
    if (!text) return undefined as T;
    try {
      return JSON.parse(text) as T;
    } catch {
      return text as unknown as T;
    }
  }

  /** 列表端点：裸数组 + X-Content-Record-Total 头 → { rows, count } */
  async list<T>(path: string, query?: RequestOptions["query"]): Promise<{ rows: T[]; count: number }> {
    const res = await this.request("GET", path, { query });
    const rows = (await res.json()) as T[];
    const total = res.headers.get("x-content-record-total");
    return { rows, count: total !== null ? Number(total) : rows.length };
  }

  private async doFetch(method: string, path: string, o: RequestOptions): Promise<Response> {
    const headers: Record<string, string> = {};
    if ((this.opts.authType ?? "apiKey") === "userToken") {
      headers["x-auth-token"] = this.opts.apiKey;
    } else {
      headers.authorization = `Bearer ${this.opts.apiKey}`;
    }
    Object.assign(headers, o.headers);
    let body: RequestInit["body"];
    if (o.form) {
      body = o.form; // fetch 自动设置 multipart boundary
    } else if (o.json !== undefined) {
      headers["content-type"] = "application/json";
      body = JSON.stringify(o.json);
    }
    return this.fetchImpl(this.url(path, o.query), { method, headers, body, signal: o.signal });
  }

  private async parseError(res: Response): Promise<DeckflowApiError> {
    let code = `http${res.status}`;
    let message = res.statusText || "request failed";
    let data: unknown;
    try {
      const parsed = (await res.json()) as { code?: string; message?: string; data?: unknown };
      if (parsed && typeof parsed === "object") {
        code = parsed.code ?? code;
        message = parsed.message ?? message;
        data = parsed.data;
      }
    } catch {
      // 非 JSON 错误体，保留默认
    }
    return new DeckflowApiError(res.status, code, message, data);
  }
}
