import { openAsBlob } from "node:fs";

import type { ApiClient } from "./client.js";
import { sseEvents } from "./sse.js";
import type { DownloadType, TTaskAttrs, TTaskListRow, TTaskType } from "./types.js";
import { TERMINAL_STATUSES } from "./types.js";

export interface LocalFile {
  path: string;
  name: string;
}

export interface CreateTaskInput {
  type: TTaskType;
  params?: Record<string, unknown>;
  /** 本地文件（multipart 直传，与 fileIds 互斥） */
  localFiles?: LocalFile[];
  /** 已上传文件 id（与 localFiles 互斥） */
  fileIds?: string[];
}

export interface WaitOptions {
  timeoutMs: number;
  /** 每次收到状态更新时回调（SSE 事件或轮询快照） */
  onUpdate?: (task: TTaskAttrs) => void | Promise<void>;
  signal?: AbortSignal;
}

export interface WaitResult {
  task: TTaskAttrs;
  timedOut: boolean;
}

const isTerminal = (task: TTaskAttrs | undefined): task is TTaskAttrs =>
  !!task && TERMINAL_STATUSES.includes(task.status);

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** spaceId 来源：固定字符串，或惰性解析函数（未显式配置时走 /my/spaces 自动发现） */
export type SpaceIdSource = string | (() => Promise<string>);

/** ttask 六端点封装（powy-api routers.ts:356-362） */
export class TTaskApi {
  private spaceIdPromise?: Promise<string>;

  constructor(
    private readonly client: ApiClient,
    private readonly spaceIdSource: SpaceIdSource,
  ) {}

  /** 惰性解析 spaceId，每实例只解析一次；失败后允许下次重试 */
  private resolveSpaceId(): Promise<string> {
    if (typeof this.spaceIdSource === "string") return Promise.resolve(this.spaceIdSource);
    this.spaceIdPromise ??= this.spaceIdSource().catch((err) => {
      this.spaceIdPromise = undefined;
      throw err;
    });
    return this.spaceIdPromise;
  }

  /** POST /tools/tasks —— 本地文件走 multipart 直传，否则 JSON body */
  async create(input: CreateTaskInput): Promise<TTaskAttrs> {
    if (input.localFiles?.length && input.fileIds?.length) {
      throw new Error("localFiles and fileIds cannot be mixed (upstream accepts either files or fileIds, not both)");
    }
    const spaceId = await this.resolveSpaceId();
    if (input.localFiles?.length) {
      const form = new FormData();
      form.set("type", input.type);
      form.set("spaceId", spaceId);
      if (input.params !== undefined) form.set("params", JSON.stringify(input.params));
      for (const file of input.localFiles) {
        form.append("files", await openAsBlob(file.path), file.name);
      }
      return this.client.json<TTaskAttrs>("POST", "/tools/tasks", { form });
    }
    return this.client.json<TTaskAttrs>("POST", "/tools/tasks", {
      json: {
        type: input.type,
        spaceId,
        // 上游 add 的顶层 schema 要求 files/fileIds 必有其一（oneOf）；
        // 无文件任务（html.buildPlayer、纯文本 generation）传空数组即可通过校验且跳过文件解析
        fileIds: input.fileIds ?? [],
        ...(input.params !== undefined ? { params: input.params } : {}),
      },
    });
  }

  /** GET /tools/tasks —— 裸数组 + X-Content-Record-Total */
  async list(opts: { startIndex?: number; maxResults?: number } = {}): Promise<{ rows: TTaskListRow[]; count: number }> {
    return this.client.list<TTaskListRow>("/tools/tasks", {
      spaceId: await this.resolveSpaceId(),
      _startIndex: opts.startIndex ?? 0,
      _maxResults: opts.maxResults ?? 20,
    });
  }

  /**
   * GET /tools/tasks/:id 状态快照。
   * 终态返回 JSON；运行中返回 SSE —— 读首条事件后立即断开。
   */
  async detail(id: string, signal?: AbortSignal): Promise<TTaskAttrs> {
    const controller = new AbortController();
    const onAbort = () => controller.abort();
    signal?.addEventListener("abort", onAbort, { once: true });
    try {
      const res = await this.client.request("GET", `/tools/tasks/${encodeURIComponent(id)}`, {
        signal: controller.signal,
        headers: { accept: "application/json, text/event-stream" },
      });
      if (!res.headers.get("content-type")?.includes("text/event-stream")) {
        return (await res.json()) as TTaskAttrs;
      }
      try {
        for await (const event of sseEvents(res)) {
          return JSON.parse(event.data) as TTaskAttrs;
        }
        throw new Error(`Status stream for task ${id} ended unexpectedly`);
      } finally {
        controller.abort(); // 拿到首帧即断开
      }
    } finally {
      signal?.removeEventListener("abort", onAbort);
    }
  }

  /**
   * 等待任务到达终态：消费 detail 的 SSE，断线指数退避重连，超时返回最后已知状态。
   */
  async waitForTerminal(id: string, opts: WaitOptions): Promise<WaitResult> {
    const deadline = Date.now() + opts.timeoutMs;
    let lastKnown: TTaskAttrs | undefined;
    let reconnectDelay = 1000;

    while (Date.now() < deadline && !opts.signal?.aborted) {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), Math.max(deadline - Date.now(), 0));
      const onAbort = () => controller.abort();
      opts.signal?.addEventListener("abort", onAbort, { once: true });
      try {
        const res = await this.client.request("GET", `/tools/tasks/${encodeURIComponent(id)}`, {
          signal: controller.signal,
          headers: { accept: "application/json, text/event-stream" },
        });
        if (!res.headers.get("content-type")?.includes("text/event-stream")) {
          const task = (await res.json()) as TTaskAttrs;
          lastKnown = task;
          await opts.onUpdate?.(task);
          if (isTerminal(task)) return { task, timedOut: false };
        } else {
          reconnectDelay = 1000; // 连接成功即重置退避
          for await (const event of sseEvents(res)) {
            let task: TTaskAttrs;
            try {
              task = JSON.parse(event.data) as TTaskAttrs;
            } catch {
              continue;
            }
            lastKnown = task;
            await opts.onUpdate?.(task);
            if (isTerminal(task)) {
              controller.abort();
              // 终态后再取一次完整输出（含 allowGetResult/preview）
              return { task: await this.detail(id).catch(() => task), timedOut: false };
            }
          }
          // 流被上游关闭但未见终态 → 重连
        }
      } catch (err) {
        if (opts.signal?.aborted) throw err;
        // 超时触发的 abort：跳出由外层 while 判断
        if (!controller.signal.aborted) {
          await sleep(Math.min(reconnectDelay, Math.max(deadline - Date.now(), 0)));
          reconnectDelay = Math.min(reconnectDelay * 2, 8000);
        }
      } finally {
        clearTimeout(timer);
        opts.signal?.removeEventListener("abort", onAbort);
      }
    }

    lastKnown ??= await this.detail(id, opts.signal);
    return { task: lastKnown, timedOut: !isTerminal(lastKnown) };
  }

  /** DELETE /tools/tasks/:id */
  async remove(id: string): Promise<void> {
    await this.client.json<void>("DELETE", `/tools/tasks/${encodeURIComponent(id)}`);
  }

  /** PUT /tools/tasks/:id/start */
  async start(id: string): Promise<void> {
    await this.client.json<void>("PUT", `/tools/tasks/${encodeURIComponent(id)}/start`);
  }

  /**
   * GET /tools/tasks/:id/download
   * generation/revamp/translation → { downloadUrl }；小工具类 → key→URL 替换后的 result 对象
   */
  async download(id: string, type?: DownloadType): Promise<Record<string, unknown>> {
    return this.client.json<Record<string, unknown>>("GET", `/tools/tasks/${encodeURIComponent(id)}/download`, {
      query: type ? { _type: type } : undefined,
    });
  }
}
