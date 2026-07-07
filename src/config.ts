export const DEFAULT_API_BASE = "https://pw.shuibo.com/v1";

export type DeckflowAuthType = "apiKey" | "userToken";

export interface DeckflowConfig {
  /** 上游 API 根地址，不带尾斜杠 */
  apiBase: string;
  /** API key 或前端 OAuth user token；由 authType 决定调用上游时使用哪个头 */
  apiKey: string;
  /** apiKey 使用 Authorization: Bearer；userToken 使用 X-Auth-Token */
  authType: DeckflowAuthType;
  /** 绑定的空间 ID；空串表示自动解析（取 /my/spaces 第一个 activated 空间） */
  spaceId: string;
  /** 是否允许工具读取本地文件路径（stdio 模式 true，HTTP 托管模式 false） */
  allowLocalFiles: boolean;
  /** URL 文件下载上限（字节） */
  downloadMaxBytes: number;
  /** URL 文件下载超时（毫秒） */
  downloadTimeoutMs: number;
}

export class ConfigError extends Error {}

export interface ConfigOverrides {
  apiBase?: string;
  apiKey?: string;
  authType?: DeckflowAuthType;
  spaceId?: string;
  allowLocalFiles?: boolean;
}

/**
 * 从环境变量（可被 overrides 覆盖，HTTP 模式用于注入每请求凭证）构造配置。
 * apiKey 缺失时抛 ConfigError（错误信息不含敏感值）；spaceId 可选，缺省自动解析。
 */
export function loadConfig(overrides: ConfigOverrides = {}, env: NodeJS.ProcessEnv = process.env): DeckflowConfig {
  const apiKey = overrides.apiKey ?? env.DECKFLOW_API_KEY ?? "";
  const authType = overrides.authType ?? "apiKey";
  const spaceId = overrides.spaceId ?? env.DECKFLOW_SPACE_ID ?? "";
  const apiBase = (overrides.apiBase ?? env.DECKFLOW_API_BASE ?? DEFAULT_API_BASE).replace(/\/+$/, "");

  if (!apiKey) {
    throw new ConfigError(
      "Missing API key: set the DECKFLOW_API_KEY environment variable (in HTTP mode it can also be provided via the Authorization: Bearer header)",
    );
  }

  return {
    apiBase,
    apiKey,
    authType,
    spaceId,
    allowLocalFiles: overrides.allowLocalFiles ?? true,
    downloadMaxBytes: Number(env.DECKFLOW_DOWNLOAD_MAX_BYTES ?? 200 * 1024 * 1024),
    downloadTimeoutMs: Number(env.DECKFLOW_DOWNLOAD_TIMEOUT_MS ?? 120_000),
  };
}
