import { z } from "zod";
import type { RequestHandlerExtra } from "@modelcontextprotocol/sdk/shared/protocol.js";
import type { ServerNotification, ServerRequest, ToolAnnotations } from "@modelcontextprotocol/sdk/types.js";

import { DeckflowApiError } from "../api/client.js";
import type { TTaskAttrs } from "../api/types.js";

export type ToolExtra = RequestHandlerExtra<ServerRequest, ServerNotification>;

export interface ToolTextResult {
  content: { type: "text"; text: string }[];
  isError?: boolean;
  [key: string]: unknown;
}

/**
 * 工具注解预设（ChatGPT Apps 上架要求每个工具显式声明 readOnlyHint/destructiveHint/openWorldHint）。
 *
 * 创建任务类：在用户空间新增任务记录并消耗额度（非只读、非幂等），但只新增不覆盖/删除已有数据
 * （非破坏性）；输入文件接受任意 http(s) URL 由服务端抓取，属开放世界交互。
 */
export const CREATE_TASK_ANNOTATIONS: ToolAnnotations = {
  readOnlyHint: false,
  destructiveHint: false,
  idempotentHint: false,
  openWorldHint: true,
};

/** 纯查询类：只读取 Deckflow 自身的任务/存储数据，不触达外部实体 */
export const READ_ONLY_ANNOTATIONS: ToolAnnotations = {
  readOnlyHint: true,
  destructiveHint: false,
  idempotentHint: true,
  openWorldHint: false,
};

export const UTIL_DEFAULT_WAIT_SECONDS = 120;

export const FILE_INPUT_DESC = "文件：本地绝对路径（仅 stdio 模式）或 http(s) URL";

export const fileInput = (desc = FILE_INPUT_DESC) => z.string().min(1).describe(desc);

export const waitSecondsInput = (defaultSeconds: number) =>
  z
    .number()
    .int()
    .min(0)
    .max(600)
    .optional()
    .describe(`创建后原地等待完成的秒数（0=不等待，直接返回 taskId）。默认 ${defaultSeconds}`);

export function ok(data: unknown): ToolTextResult {
  return { content: [{ type: "text", text: typeof data === "string" ? data : JSON.stringify(data, null, 2) }] };
}

export function fail(err: unknown): ToolTextResult {
  const text =
    err instanceof DeckflowApiError ? err.toUserMessage() : err instanceof Error ? err.message : String(err);
  return { content: [{ type: "text", text }], isError: true };
}

/** 统一 try/catch 包装工具处理函数 */
export function guard<A>(handler: (args: A, extra: ToolExtra) => Promise<ToolTextResult>) {
  return async (args: A, extra: ToolExtra): Promise<ToolTextResult> => {
    try {
      return await handler(args, extra);
    } catch (err) {
      return fail(err);
    }
  };
}

/** 若客户端带了 progressToken，则把任务状态更新转发为 MCP 进度通知 */
export function progressReporter(extra: ToolExtra): ((task: TTaskAttrs) => Promise<void>) | undefined {
  const progressToken = extra._meta?.progressToken;
  if (progressToken === undefined) return undefined;
  let tick = 0;
  return async (task: TTaskAttrs) => {
    tick += 1;
    await extra
      .sendNotification({
        method: "notifications/progress",
        params: {
          progressToken,
          progress: task.status === "completed" || task.status === "failed" ? 100 : Math.min(tick * 5, 95),
          total: 100,
          message: `任务 ${task.id} 状态: ${task.status}${task.error ? ` (${task.error})` : ""}`,
        },
      })
      .catch(() => {});
  };
}

/** 清理对象中的 undefined 字段（上游 ajv 对多余/undefined 字段敏感度不一，保持 payload 干净） */
export function compact<T extends Record<string, unknown>>(obj: T): Record<string, unknown> {
  return Object.fromEntries(Object.entries(obj).filter(([, value]) => value !== undefined));
}
