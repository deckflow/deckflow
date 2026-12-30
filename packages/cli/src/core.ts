import { t } from "./i18n.mjs";
import {
  createClient,
  type Method,
  type Params,
  type Result,
} from "@deckflow/sdk";
import {
  link,
  lstat,
  mkdir,
  readFile,
  rename,
  rm,
  writeFile,
} from "node:fs/promises";
import { createHash, randomUUID } from "node:crypto";
import { dirname, join, resolve } from "node:path";
import { homedir } from "node:os";
import { createInterface } from "node:readline/promises";
import { emitKeypressEvents, type Key } from "node:readline";
import { setTimeout as sleep } from "node:timers/promises";
import lockfile from "proper-lockfile";
import { methods } from "./sdk-methods.generated.js";
import { rateLimitDetails } from "./rate-limit.js";
import { chooseWorkspace, verifyWorkspace } from "./workspace-choice.js";

export const officialWeb = "https://app.deckflow.com";
export const officialApi = officialWeb + "/v1";

const credentialValues = new Set<string>();
export function redactCredentials(value: string) {
  for (const credential of credentialValues)
    value = value.split(credential).join("[REDACTED]");
  return value;
}
export function registerSecret(value: string) {
  credentialValues.add(value);
}
export class CliError extends Error {
  constructor(
    public code: string,
    message: string,
    public exit = 2,
    public details?: unknown,
  ) {
    super(message);
  }
}
export const usage = (message: string) =>
  new CliError("INVALID_ARGUMENT", message);
export const unsupported = (feature: string) =>
  new CliError("UNSUPPORTED_OPERATION", t("{0}：当前后端不支持", [feature]), 2);
export type Globals = {
  apiUrl?: string;
  webUrl?: string;
  lang?: string;
  space?: string;
  ws?: string;
  quiet?: boolean;
  json?: boolean;
  noInput?: boolean;
  input?: boolean;
  yes?: boolean;
  dryRun?: boolean;
  timeout?: string;
  waitTimeout?: string;
  verbose?: boolean;
};
export const configFields = {
  lang: {
    storedAs: "lang",
    format: "language",
    description: "语言：en、zh 或 auto。",
    example: "en",
  },
  apiUrl: {
    storedAs: "apiRoot",
    format: "url",
    description: "deckflow API 的基础地址，用于 CLI 发起 API 请求。",
    example: "https://deckflow.example.com/api",
  },
  webUrl: {
    storedAs: "webRoot",
    format: "url",
    description: "此 API 实例的 Web 地址，用于浏览器登录和 open。",
    example: "https://deckflow.example.com",
  },
  space: {
    storedAs: "spaceId",
    format: "id",
    description: "用户级默认工作空间。",
    example: "YOUR_SPACE_ID",
  },
} as const;
export type Config = Partial<Record<keyof typeof configFields, string>>;

export function configKey(key: string): keyof Config {
  if (!Object.hasOwn(configFields, key))
    throw usage(t("配置项必须是 {0}", [Object.keys(configFields).join(", ")]));
  return key as keyof Config;
}
export function endpoint(value: string, label: string) {
  let url: URL;
  try {
    url = new URL(value);
  } catch {
    throw usage(t("{0} 必须是完整 URL", [label]));
  }
  if (
    !/^https?:\/\//i.test(value) ||
    /[\\\s]/.test(value) ||
    !["https:", "http:"].includes(url.protocol) ||
    url.username ||
    url.password ||
    value.includes("?") ||
    value.includes("#")
  )
    throw usage(t("{0} 必须是无凭据、查询和片段的 HTTP(S) URL", [label]));
  return url.href.replace(/\/$/, "");
}
export async function readJson<T>(path: string): Promise<T | undefined> {
  try {
    return JSON.parse(await readFile(path, "utf8")) as T;
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code === "ENOENT") return;
    throw usage(t("无法读取 JSON 配置或操作状态"));
  }
}
export async function saveJson(path: string, value: unknown) {
  await mkdir(dirname(path), { recursive: true, mode: 0o700 });
  const temp = `${path}.${randomUUID()}.tmp`;
  try {
    await writeFile(temp, JSON.stringify(value, null, 2) + "\n", {
      mode: 0o600,
      flag: "wx",
    });
    await rename(temp, path);
  } finally {
    await rm(temp, { force: true });
  }
}
export async function inputJson(
  source?: string,
): Promise<Record<string, unknown>> {
  if (!source) return {};
  try {
    const value: unknown = JSON.parse(
      await (source === "-" ? stdinText() : readFile(source, "utf8")),
    );
    if (!value || typeof value !== "object" || Array.isArray(value))
      throw Error();
    return value as Record<string, unknown>;
  } catch {
    throw usage(t("--input 需要一个 JSON 对象"));
  }
}
export async function stdinText() {
  let value = "";
  process.stdin.setEncoding("utf8");
  for await (const chunk of process.stdin) {
    value += chunk;
    if (value.length > 1024 * 1024) throw usage(t("输入超过 1 MiB"));
  }
  return value;
}
export async function hiddenToken(): Promise<string> {
  const input = process.stdin;
  if (!input.isTTY) throw usage(t("请使用 --token-stdin 或 DECKFLOW_TOKEN"));
  const previous = input.isRaw;
  emitKeypressEvents(input);
  input.setRawMode(true);
  input.resume();
  try {
    return await new Promise<string>((done, fail) => {
      let value = "";
      function finish(error?: Error) {
        input.off("keypress", onKey);
        if (error) fail(error);
        else done(value);
      }
      function onKey(text: string | undefined, key: Key) {
        if (key.ctrl && ["c", "d"].includes(key.name ?? ""))
          return finish(usage(t("已取消")));
        if (["return", "enter"].includes(key.name ?? "")) return finish();
        if (key.name === "backspace")
          value = Array.from(value).slice(0, -1).join("");
        else if (
          text &&
          !key.ctrl &&
          !key.meta &&
          !/[\x00-\x1f\x7f]/.test(text)
        )
          value = (value + text).slice(0, 8192);
      }
      input.on("keypress", onKey);
      process.stderr.write("deckflow API Key / Token: ");
    });
  } finally {
    input.setRawMode(previous);
    input.pause();
    process.stderr.write("\n");
  }
}
export function duration(value: string) {
  const m = /^(\d+)(ms|s|m|h)$/.exec(value);
  const ms = m
    ? Number(m[1]) * ({ ms: 1, s: 1000, m: 60000, h: 3600000 }[m[2]] ?? 0)
    : 0;
  if (!ms || ms > 2147483647)
    throw usage(t("时长应为正数和单位，例如 30s 或 10m"));
  return ms;
}
export function integer(
  value: string,
  min: number,
  max = Number.MAX_SAFE_INTEGER,
) {
  const n = Number(value);
  if (!/^\d+$/.test(value) || !Number.isSafeInteger(n) || n < min || n > max)
    throw usage(t("整数范围为 {0}–{1}", [min, max]));
  return n;
}
export function page(o: { limit?: string; offset?: string }) {
  return {
    _maxResults: integer(o.limit ?? "50", 1, 100),
    _startIndex: integer(o.offset ?? "0", 0),
  };
}

export type ApiCall = <M extends Method>(
  method: M,
  params: Params<M>,
  signal?: AbortSignal,
  headers?: HeadersInit,
  files?: readonly { file: Blob; filename?: string }[],
) => Promise<Result<M>>;
export type LocalAccount = {
  id: string;
  token: string;
  name?: string;
  expiredAt?: string | null;
  kind?: string;
};
export function selectAccount<T extends { id: string; name?: string }>(
  accounts: T[],
  selector: string,
): T {
  const exact = accounts.find((a) => a.id === selector);
  if (exact) return exact;
  const matches = accounts.filter((a) => a.name === selector);
  if (matches.length !== 1)
    throw usage(t("账号不存在或名称不唯一；请用 auth accounts 查看账号 ID"));
  return matches[0];
}
type StoredCredentials = Partial<
  Record<
    (typeof configFields)[keyof Config]["storedAs"] | "token" | "tokenApiRoot",
    string
  >
> & {
  accounts?: Record<string, Record<string, LocalAccount>>;
  activeAccounts?: Record<string, string>;
  workspaceDefaults?: Record<string, string>;
  webRoots?: Record<string, string>;
};

function storedAccount(
  data: StoredCredentials,
  url: string,
): LocalAccount | undefined {
  const active = data.activeAccounts?.[url];
  if (active) return data.accounts?.[url]?.[active];
  if ((data.tokenApiRoot ?? data.apiRoot) === url && data.token)
    return {
      id:
        "credential-" +
        createHash("sha256").update(data.token).digest("hex").slice(0, 16),
      token: data.token,
    };
}

// The environment may select a different principal even on the same instance.
function workspaceKey(data: StoredCredentials, url: string, token?: string) {
  const local = storedAccount(data, url);
  if (!token && !local) return;
  const owner =
    token && token !== local?.token ? ["token", token] : ["account", local!.id];
  return createHash("sha256")
    .update(JSON.stringify([url, ...owner]))
    .digest("hex");
}

function migrateWorkspace(data: StoredCredentials) {
  if (!data.spaceId) return;
  const url = data.tokenApiRoot ?? data.apiRoot;
  // A global default without an identifiable owner cannot safely be assigned
  // to the next login, environment override or currently selected instance.
  if (
    url &&
    (!data.apiRoot || data.apiRoot === url) &&
    Object.values(data.accounts ?? {}).reduce(
      (n, accounts) => n + Object.keys(accounts).length,
      0,
    ) <= 1
  ) {
    const account = storedAccount(data, url);
    if (account && (!data.token || data.token === account.token)) {
      const key = workspaceKey(data, url)!;
      data.workspaceDefaults ??= {};
      data.workspaceDefaults[key] ??= data.spaceId;
    }
  }
  delete data.spaceId;
}

export class Context {
  readonly cwd: string;
  readonly credentialsPath: string;
  readonly stateDir: string;
  readonly env: NodeJS.ProcessEnv;
  readonly fetch: (
    input: Parameters<typeof fetch>[0],
    init?: RequestInit,
    readOnly?: boolean,
  ) => Promise<Response>;
  readonly interactive: boolean;
  readonly canOpen: boolean;
  readonly requestMs: number;
  readonly waitMs: number;
  private readonly dryRunUUID = randomUUID();
  constructor(
    public opts: Globals,
    private deps: {
      cwd?: string;
      env?: NodeJS.ProcessEnv;
      fetch?: typeof fetch;
      tty?: boolean;
    } = {},
  ) {
    this.cwd = deps.cwd ?? process.cwd();
    this.env = deps.env ?? process.env;
    this.fetch = async (input, init, apiReadOnly) => {
      const response = await (deps.fetch ?? fetch)(input, init);
      if (response.status === 429) {
        const method =
          init?.method ?? (input instanceof Request ? input.method : "GET");
        const details = await rateLimitDetails(
          response,
          apiReadOnly ?? ["GET", "HEAD"].includes(method.toUpperCase()),
          apiReadOnly !== undefined,
        );
        throw Object.assign(
          new CliError("RATE_LIMITED", t("deckflow 请求过于频繁"), 8, details),
          { status: 429, retryAfterSeconds: details.retry_after_seconds },
        );
      }
      return response;
    };
    this.stateDir = join(
      this.env.XDG_CONFIG_HOME || join(homedir(), ".config"),
      "deckflow",
    );
    this.credentialsPath = join(homedir(), ".deckflow", "credentials");
    const tty =
      deps.tty ?? Boolean(process.stdin.isTTY && process.stderr.isTTY);
    this.interactive =
      tty &&
      !this.env.CI &&
      !opts.json &&
      opts.input !== false &&
      !opts.noInput;
    this.canOpen =
      this.interactive && Boolean(deps.tty ?? process.stdout.isTTY);
    this.requestMs = duration(
      /^\d+$/.test(opts.timeout ?? "30")
        ? `${opts.timeout ?? "30"}s`
        : opts.timeout!,
    );
    this.waitMs = duration(opts.waitTimeout ?? "10m");
  }
  async initialize() {
    if (this.opts.dryRun) return;
    const dir = dirname(this.credentialsPath);
    const path = join(dir, "auth-uuid");
    try {
      await lstat(path);
      return;
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
    }
    await mkdir(dir, { recursive: true, mode: 0o700 });
    const id = randomUUID();
    const temp = join(dir, `.auth-uuid.${id}.tmp`);
    try {
      await writeFile(temp, id + "\n", { mode: 0o600, flag: "wx" });
      await link(temp, path);
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== "EEXIST") throw error;
    } finally {
      await rm(temp, { force: true });
    }
  }
  private async clientUUID(readOnly = false) {
    if (!this.opts.dryRun && !readOnly) await this.initialize();
    let value: string;
    try {
      value = (
        await readFile(join(dirname(this.credentialsPath), "auth-uuid"), "utf8")
      ).trim();
    } catch (error) {
      if (
        (this.opts.dryRun || readOnly) &&
        (error as NodeJS.ErrnoException).code === "ENOENT"
      )
        return this.dryRunUUID;
      throw error;
    }
    if (
      !/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
        value,
      )
    )
      throw new CliError(
        "INVALID_CLIENT_UUID",
        t("客户端标识文件 ~/.deckflow/auth-uuid 不是有效的 UUID v4"),
        2,
      );
    return value;
  }
  private readSnapshot?: StoredCredentials;
  async bindReadContext() {
    this.readSnapshot ??= await this.credentials();
  }
  private async credentials(): Promise<StoredCredentials> {
    if (this.readSnapshot) return this.readSnapshot;
    return this.readCredentials();
  }
  private async readCredentials(): Promise<StoredCredentials> {
    const data = await readJson<unknown>(this.credentialsPath);
    if (data === undefined) return {};
    if (
      !data ||
      typeof data !== "object" ||
      Array.isArray(data) ||
      Object.entries(data).some(
        ([key, value]) =>
          ![
            "accounts",
            "activeAccounts",
            "workspaceDefaults",
            "webRoots",
          ].includes(key) && typeof value !== "string",
      )
    )
      throw usage(t("凭据配置必须是字符串字段组成的 JSON 对象"));
    const stored = data as StoredCredentials;
    // An address configured later cannot establish where an old token came from.
    if (stored.token !== undefined) {
      const binding = stored.tokenApiRoot ?? stored.apiRoot;
      if (!binding || !stored.token || /\s/.test(stored.token))
        throw usage(t("账号配置无效"));
      endpoint(binding, t("API 地址"));
    }
    const record = (value: unknown): value is Record<string, unknown> =>
      Boolean(value && typeof value === "object" && !Array.isArray(value));
    if (
      stored.webRoots !== undefined &&
      (!record(stored.webRoots) ||
        Object.values(stored.webRoots).some(
          (value) => typeof value !== "string",
        ))
    )
      throw usage(t("账号配置无效"));
    if (stored.accounts !== undefined) {
      if (!record(stored.accounts)) throw usage(t("账号配置无效"));
      for (const accounts of Object.values(stored.accounts)) {
        if (!record(accounts)) throw usage(t("账号配置无效"));
        for (const [id, account] of Object.entries(accounts)) {
          if (
            !record(account) ||
            account.id !== id ||
            typeof account.token !== "string" ||
            !account.token ||
            /\s/.test(account.token) ||
            (account.name !== undefined && typeof account.name !== "string") ||
            (account.expiredAt != null && typeof account.expiredAt !== "string")
          )
            throw usage(t("账号配置无效"));
        }
      }
    }
    if (
      stored.activeAccounts !== undefined &&
      (!record(stored.activeAccounts) ||
        Object.values(stored.activeAccounts).some(
          (id) => typeof id !== "string",
        ))
    )
      throw usage(t("活动账号配置无效"));
    for (const [url, id] of Object.entries(stored.activeAccounts ?? {}))
      if (!stored.accounts?.[url] || !Object.hasOwn(stored.accounts[url], id))
        throw usage(t("账号配置中缺少活动账号"));
    if (
      stored.workspaceDefaults !== undefined &&
      (!record(stored.workspaceDefaults) ||
        Object.values(stored.workspaceDefaults).some(
          (id) => typeof id !== "string" || !id.trim(),
        ))
    )
      throw usage(t("账号配置无效"));
    migrateWorkspace(stored);
    return stored;
  }
  private async updateCredentials<T>(update: (data: StoredCredentials) => T) {
    await mkdir(dirname(this.credentialsPath), {
      recursive: true,
      mode: 0o700,
    });
    const release = await lockfile.lock(this.credentialsPath, {
      realpath: false,
      retries: { retries: 30, minTimeout: 25, maxTimeout: 250 },
    });
    try {
      const data = await this.readCredentials();
      const result = update(data);
      await saveJson(this.credentialsPath, data);
      this.readSnapshot = undefined;
      return result;
    } finally {
      await release();
    }
  }
  async config(): Promise<Config> {
    const data = await this.credentials();
    const api = await this.apiUrl();
    const key =
      api &&
      data.workspaceDefaults &&
      workspaceKey(data, api, this.env.DECKFLOW_TOKEN);
    return {
      lang: "auto",
      ...Object.fromEntries(
        Object.entries(configFields)
          .map(([name, field]) => [
            name,
            name === "space"
              ? key
                ? data.workspaceDefaults?.[key]
                : undefined
              : name === "webUrl"
                ? (data.webRoots?.[api] ??
                  (api === (data.apiRoot ?? officialApi)
                    ? data.webRoot
                    : undefined))
                : data[field.storedAs],
          ])
          .filter(([, value]) => value !== undefined),
      ),
    };
  }
  async setConfig(key: keyof Config, value: string) {
    if (key === "webUrl") {
      const api = await this.apiUrl();
      await this.updateCredentials((data) => {
        data.webRoots ??= {};
        data.webRoots[api] = value;
        if (api === (data.apiRoot ?? officialApi)) data.webRoot = value;
      });
      return;
    }
    if (key === "space") {
      const owner = workspaceKey(
        await this.credentials(),
        await this.apiUrl(),
        this.env.DECKFLOW_TOKEN,
      );
      if (!owner) throw new CliError("AUTH_REQUIRED", t("请先登录"), 3);
      return this.updateCredentials((data) => {
        data.workspaceDefaults ??= {};
        data.workspaceDefaults[owner] = value;
      });
    }
    await this.updateCredentials((data) => {
      if (key === "apiUrl" && (data.apiRoot ?? officialApi) !== value) {
        data.webRoots ??= {};
        if (data.webRoot)
          data.webRoots[data.apiRoot ?? officialApi] = data.webRoot;
        if (data.token && !data.tokenApiRoot) data.tokenApiRoot = data.apiRoot;
        data.webRoot = data.webRoots[value];
      }
      data[configFields[key].storedAs] = value;
    });
  }
  async localAccount(url = ""): Promise<LocalAccount | undefined> {
    url ||= await this.apiUrl();
    return storedAccount(await this.credentials(), url);
  }
  async saveToken(
    url: string,
    token: string,
    metadata?: Omit<LocalAccount, "token">,
    preferredSpaceId?: string | null,
  ) {
    const account: LocalAccount = {
      ...metadata,
      id:
        metadata?.id ||
        "credential-" +
          createHash("sha256").update(token).digest("hex").slice(0, 16),
      token,
    };
    return this.updateCredentials((data) => {
      const previousUrl = data.tokenApiRoot ?? data.apiRoot;
      const previousKey = workspaceKey(data, url, token);
      const previousDefault =
        previousKey && data.workspaceDefaults?.[previousKey];
      if (this.opts.apiUrl === undefined && data.apiRoot === undefined) {
        if (url !== officialApi && data.webRoot !== undefined) {
          data.webRoots ??= {};
          data.webRoots[officialApi] = data.webRoot;
          data.webRoot = data.webRoots[url];
        }
        data.apiRoot = url;
      }
      data.accounts ??= {};
      data.activeAccounts ??= {};
      if (
        data.token &&
        previousUrl &&
        !(previousUrl === url && data.token === token) &&
        !Object.values(data.accounts[previousUrl] ?? {}).some(
          (account) => account.token === data.token,
        )
      ) {
        const previousId =
          "credential-" +
          createHash("sha256").update(data.token).digest("hex").slice(0, 16);
        data.accounts[previousUrl] = {
          ...data.accounts[previousUrl],
          [previousId]: { id: previousId, token: data.token },
        };
        data.activeAccounts[previousUrl] ??= previousId;
      }
      for (const [id, existing] of Object.entries(data.accounts[url] ?? {}))
        if (existing.token === token && id !== account.id)
          delete data.accounts[url][id];
      data.accounts[url] = { ...data.accounts[url], [account.id]: account };
      data.activeAccounts ??= {};
      data.activeAccounts[url] = account.id;
      data.tokenApiRoot = url;
      data.token = token;
      const workspace = preferredSpaceId?.trim() || previousDefault;
      const owner = workspaceKey(data, url)!;
      if (workspace) {
        data.workspaceDefaults ??= {};
        data.workspaceDefaults[owner] = workspace;
      }
      return data.workspaceDefaults?.[owner];
    });
  }
  async accountList() {
    const url = await this.apiUrl(),
      data = await this.credentials();
    const accounts = Object.values(data.accounts?.[url] ?? {});
    const legacy = await this.localAccount(url);
    if (legacy && !accounts.some((a) => a.id === legacy.id))
      accounts.push(legacy);
    return accounts.map(({ token: _token, ...account }) => ({
      ...account,
      active: account.id === (data.activeAccounts?.[url] ?? legacy?.id),
    }));
  }
  async switchAccount(selector: string) {
    const url = await this.apiUrl();
    await this.updateCredentials((data) => {
      const accounts = { ...data.accounts?.[url] };
      if (
        data.token &&
        (data.tokenApiRoot ?? data.apiRoot) === url &&
        !Object.values(accounts).some((a) => a.token === data.token)
      ) {
        const id =
          "credential-" +
          createHash("sha256").update(data.token).digest("hex").slice(0, 16);
        accounts[id] = { id, token: data.token };
      }
      const selected = selectAccount(Object.values(accounts), selector);
      data.accounts ??= {};
      data.accounts[url] = accounts;
      data.activeAccounts ??= {};
      data.activeAccounts[url] = selected.id;
      data.tokenApiRoot = url;
      data.token = selected.token;
    });
    return (await this.accountList()).find((a) => a.active);
  }
  async clearToken(url: string) {
    let removed = false;
    await this.updateCredentials((data) => {
      const key = workspaceKey(data, url);
      if (key && data.workspaceDefaults) delete data.workspaceDefaults[key];
      const id = data.activeAccounts?.[url];
      if (id && data.accounts?.[url]?.[id]) {
        delete data.accounts[url][id];
        delete data.activeAccounts![url];
        removed = true;
      }
      if ((data.tokenApiRoot ?? data.apiRoot) === url) {
        removed ||= data.token !== undefined;
        delete data.token;
        delete data.tokenApiRoot;
      }
    });
    return removed;
  }
  private selectedWorkspace?: string;
  private workspaceRequest?: Promise<string>;
  async spaceInfo() {
    if (this.opts.ws !== undefined) {
      if (!this.opts.ws.trim())
        throw usage(t("--ws 不能为空，请用 ws ls 获取工作空间 ID"));
      return { id: this.opts.ws, source: "flag" };
    }
    if (this.env.DECKFLOW_WORKSPACE)
      return { id: this.env.DECKFLOW_WORKSPACE, source: "environment" };
    if (this.selectedWorkspace)
      return { id: this.selectedWorkspace, source: "unique" };
    return { id: (await this.config()).space, source: "user" };
  }

  async space() {
    return (this.workspaceRequest ??= this.resolveSpace());
  }
  private async resolveSpace() {
    const { id, source } = await this.spaceInfo();
    if (id && source !== "user") return id;
    const api = await this.client();
    const workspace = id ?? chooseWorkspace(await api("my.spaces", {}));
    await verifyWorkspace(api, workspace, !!id);
    if (!id) this.selectedWorkspace = workspace;
    return workspace;
  }
  async serviceAddress(kind: "api" | "web") {
    const api = kind === "api";
    const flag = api ? this.opts.apiUrl : this.opts.webUrl;
    const env = api ? this.env.DECKFLOW_API_URL : this.env.DECKFLOW_WEB_URL;
    const label = api ? t("API 地址") : t("Web 地址");
    if (flag !== undefined)
      return { url: endpoint(flag, label), source: "flag" };
    if (env !== undefined)
      return { url: endpoint(env, label), source: "environment" };
    const data = await this.credentials();
    if (api)
      return data.apiRoot === undefined
        ? { url: officialApi, source: "official" }
        : { url: endpoint(data.apiRoot, label), source: "credential-store" };
    const active = await this.apiUrl();
    const saved = data.webRoots?.[active];
    if (saved !== undefined)
      return { url: endpoint(saved, label), source: "credential-store" };
    if (
      data.webRoot !== undefined &&
      active === endpoint(data.apiRoot ?? officialApi, t("API 地址"))
    )
      return { url: endpoint(data.webRoot, label), source: "credential-store" };
    return active === officialApi
      ? { url: officialWeb, source: "official" }
      : undefined;
  }
  async apiUrl(): Promise<string> {
    return (await this.serviceAddress("api"))!.url;
  }
  async webUrl() {
    const value = await this.serviceAddress("web");
    if (!value) throw usage(t("请配置 DECKFLOW_WEB_URL 或 config set webUrl"));
    return value.url;
  }
  async taskCredentialScope() {
    const url = await this.apiUrl();
    if (!this.env.DECKFLOW_TOKEN) {
      const account = await this.localAccount(url);
      if (account) return account.id;
    }
    return this.credentialScope();
  }
  async credentialScope() {
    const url = await this.apiUrl();
    const token =
      this.env.DECKFLOW_TOKEN || (await this.localAccount(url))?.token;
    if (!token) throw new CliError("AUTH_REQUIRED", t("请先登录"), 3);
    return createHash("sha256").update(token).digest("hex");
  }
  async client(
    credential?: string,
    apiUrl?: string,
    readOnly = false,
  ): Promise<ApiCall> {
    const url = apiUrl ?? (await this.apiUrl());
    let token = credential ?? this.env.DECKFLOW_TOKEN;
    if (!token && credential === undefined) {
      token = (await this.localAccount(url))?.token;
    }
    if (!token)
      throw new CliError(
        "AUTH_REQUIRED",
        t("请先 auth login 或设置 DECKFLOW_TOKEN"),
        3,
      );
    credentialValues.add(token);
    const uuid = await this.clientUUID(readOnly);
    const makeClient = (read: boolean) =>
      createClient(
        url,
        token,
        async (input, init) => {
          const response = await this.fetch(
            input,
            {
              ...init,
              redirect: "manual",
            },
            read,
          );
          if (response.status >= 300 && response.status < 400) {
            await response.body?.cancel();
            throw new CliError(
              "INVALID_API_ENDPOINT",
              t("API 地址返回重定向，请更新配置中的 API 基础地址"),
              2,
              { status: response.status },
            );
          }
          if (
            !response.ok &&
            response.headers.get("X-Transient-Network-Error") === "1"
          ) {
            const error = await response.json().catch(() => ({}));
            throw Object.assign(new Error(t("API 暂态网络故障")), error, {
              status: response.status,
              transientNetwork: true,
            });
          }
          return response;
        },
        uuid,
      );
    // Read-only POSTs and side-effecting GETs need the SDK method's policy.
    const reader = makeClient(true);
    const writer = makeClient(false);
    return async <M extends Method>(
      method: M,
      params: Params<M>,
      signal?: AbortSignal,
      headers?: HeadersInit,
      files?: readonly { file: Blob; filename?: string }[],
    ) => {
      const timeout = AbortSignal.timeout(this.requestMs);
      const client = isRead(method) ? reader : writer;
      if (this.opts.verbose) process.stderr.write(`deckflow: ${method}\n`);
      const requestSignal = signal
        ? AbortSignal.any([signal, timeout])
        : timeout;
      try {
        return files
          ? await client.uploadTool(
              method as "tool.create",
              params as Params<"tool.create">,
              files,
              { signal: requestSignal, headers },
            )
          : await client.call(method, params, {
              signal: requestSignal,
              headers,
            });
      } catch (error) {
        const e = error as {
          status?: number;
          name?: string;
          cause?: unknown;
          transientNetwork?: boolean;
        };
        const transient =
          e.transientNetwork === true ||
          [502, 503, 504].includes(e.status ?? 0) ||
          (e.name === "TypeError" && e.cause);
        if (!isRead(method) || !transient || requestSignal.aborted) throw error;
        await sleep(250, undefined, { signal: requestSignal });
        return client.call(method, params, { signal: requestSignal, headers });
      }
    };
  }
  async confirm(label: string, details: Record<string, unknown>, cost = false) {
    const impact = {
      operation: label,
      ...details,
      ...(cost ? { estimatedCost: null, costStatus: "unknown" } : {}),
    };
    if (this.opts.dryRun) return { dryRun: true, ...impact };
    if (this.opts.yes) return;
    if (!this.interactive) throw usage(t("此操作需要 --yes 或 --dry-run"));
    const rl = createInterface({
      input: process.stdin,
      output: process.stderr,
    });
    const cancellation = new AbortController();
    const cancel = () => cancellation.abort();
    rl.once("SIGINT", cancel);
    try {
      const suffix = cost ? t("，费用未知") : "";
      const answer = await rl.question(
        t("{0} {1}{2}。继续？[y/N] ", [label, JSON.stringify(impact), suffix]),
        { signal: cancellation.signal },
      );
      if (!/^y(es)?$/i.test(answer.trim()))
        throw new CliError("CANCELLED", t("已取消"));
    } catch (error) {
      if (cancellation.signal.aborted)
        throw new CliError("CANCELLED", t("已取消"), 2);
      throw error;
    } finally {
      rl.off("SIGINT", cancel);
      rl.close();
    }
  }
  path(value: string) {
    return resolve(this.cwd, value);
  }
}
export async function poll<T>(
  read: (signal: AbortSignal) => Promise<T>,
  done: (v: T) => boolean,
  ms: number,
) {
  const signal = AbortSignal.timeout(ms);
  for (;;) {
    signal.throwIfAborted();
    const value = await read(signal);
    if (done(value)) return value;
    await sleep(1000, undefined, { signal });
  }
}
export function methodOf(value: string): Method {
  if (!Object.hasOwn(methods, value)) throw usage(t("未知 deckflow SDK 方法"));
  return value as Method;
}
export const isRead = (method: Method) =>
  ([
    "library.archivePreview",
    "library.archiveLookup",
    "library.batchReview",
    "file.discover",
    "revision.members",
    "search.find",
    "search.query",
    "search.answerCoverage",
    "lifecycle.review",
    "temporaryLink.review",
  ].includes(method) ||
    methods[method] === "get") &&
  ![
    "auth.checkSceneScan",
    "order.status",
    "uploadSession.detail",
    "file.content",
    "revision.content",
    "artifact.content",
    "conversion.content",
    "wechat.sceneQrcode",
    "albumPublic.cover",
  ].includes(method);
