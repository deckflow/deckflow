import { createWriteStream } from "node:fs";
import { mkdir } from "node:fs/promises";
import { dirname } from "node:path";
import { Readable } from "node:stream";
import { pipeline } from "node:stream/promises";

import { z } from "zod";
import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";

import { DOWNLOAD_TYPES } from "../api/types.js";
import type { ToolContext } from "../core/tasks.js";
import { READ_ONLY_ANNOTATIONS, guard, ok, progressReporter } from "./shared.js";

export function registerSupportTools(server: McpServer, ctx: ToolContext): void {
  server.registerTool(
    "get_task",
    {
      title: "查询任务状态",
      description:
        "查询任务当前状态与结果。wait=true 时阻塞等待任务完成（或超时返回最新状态）。完成后用 download_task_result 获取产物。",
      inputSchema: {
        taskId: z.string().min(1).describe("任务 ID"),
        wait: z.boolean().optional().describe("是否等待任务到达终态（默认 false，只取状态快照）"),
        timeoutSeconds: z.number().int().min(1).max(600).optional().describe("等待超时秒数（默认 120）"),
      },
      annotations: READ_ONLY_ANNOTATIONS,
    },
    guard(async (args, extra) => {
      if (!args.wait) {
        return ok(await ctx.ttask.detail(args.taskId, extra.signal));
      }
      const { task, timedOut } = await ctx.ttask.waitForTerminal(args.taskId, {
        timeoutMs: (args.timeoutSeconds ?? 120) * 1000,
        onUpdate: progressReporter(extra),
        signal: extra.signal,
      });
      return ok({
        ...task,
        timedOut: timedOut || undefined,
        next: timedOut ? `Wait timed out; task is still ${task.status}. Call get_task again to continue waiting.` : undefined,
      });
    }),
  );

  server.registerTool(
    "download_task_result",
    {
      title: "获取任务产物",
      description:
        "获取已完成任务的产物下载地址（OSS 预签名 URL，有时效）。生成/换新任务可用 resultType 选择产物形态。stdio 模式下可用 savePath 直接保存到本地。",
      inputSchema: {
        taskId: z.string().min(1).describe("任务 ID"),
        resultType: z.enum(DOWNLOAD_TYPES).optional().describe("产物形态（仅生成/换新任务有意义，默认 html）"),
        savePath: z.string().optional().describe("保存到本地的文件路径（仅 stdio 模式，且产物为单文件时）"),
      },
      // stdio 模式下 savePath 会写本地文件，不算只读；托管模式已禁用本地写入
      annotations: { ...READ_ONLY_ANNOTATIONS, readOnlyHint: !ctx.config.allowLocalFiles },
    },
    guard(async (args) => {
      const download = await ctx.ttask.download(args.taskId, args.resultType);
      if (!args.savePath) return ok(download);

      if (!ctx.config.allowLocalFiles) {
        return ok({ ...download, saveNote: "Writing local files is not allowed in this deployment mode; savePath ignored" });
      }
      const url = typeof download?.downloadUrl === "string" ? download.downloadUrl : undefined;
      if (!url) {
        return ok({
          ...download,
          saveNote:
            "This task's result is not a single-file download URL; cannot save to savePath. Use the returned URLs instead",
        });
      }
      const res = await fetch(url);
      if (!res.ok || !res.body) throw new Error(`Failed to download result (HTTP ${res.status})`);
      await mkdir(dirname(args.savePath), { recursive: true });
      await pipeline(Readable.fromWeb(res.body as never), createWriteStream(args.savePath));
      return ok({ ...download, savedTo: args.savePath });
    }),
  );
}
