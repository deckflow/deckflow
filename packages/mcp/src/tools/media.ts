import { z } from "zod";
import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";

import { resolveFileInputs } from "../core/files.js";
import { inferCompressType, runCreateFlow, type ToolContext } from "../core/tasks.js";
import {
  CREATE_TASK_ANNOTATIONS,
  UTIL_DEFAULT_WAIT_SECONDS,
  compact,
  fileInput,
  guard,
  ok,
  progressReporter,
  waitSecondsInput,
} from "./shared.js";

/** 上游 image.ocr 支持的语言子集（ISO 639-1 形态；完整枚举见 powy-api ttask/add.ts:99-162） */
const OCR_LANGUAGES = [
  "ar", "bg", "cs", "da", "de", "el", "en", "es", "et", "fi", "fr", "hu", "id", "it",
  "ja", "ko", "lt", "lv", "nb", "nl", "pl", "pt", "ro", "ru", "sk", "sl", "sv", "tr",
  "uk", "zh-hans", "zh-hant",
] as const;

export function registerMediaTools(server: McpServer, ctx: ToolContext): void {
  server.registerTool(
    "ocr_image",
    {
      title: "图片 OCR 文字识别",
      description: "识别图片中的文字。默认等待完成并返回识别结果。",
      inputSchema: {
        file: fileInput("图片文件"),
        language: z.enum(OCR_LANGUAGES).describe("图片文字语言"),
        waitSeconds: waitSecondsInput(UTIL_DEFAULT_WAIT_SECONDS),
      },
      // 语义上是"读图片"，但实现上创建后端任务并计费，不算只读
      annotations: CREATE_TASK_ANNOTATIONS,
    },
    guard(async (args, extra) => {
      const files = await resolveFileInputs([args.file], ctx.config);
      const result = await runCreateFlow(ctx, {
        type: "image.ocr",
        params: { language: args.language },
        files,
        waitSeconds: args.waitSeconds ?? UTIL_DEFAULT_WAIT_SECONDS,
        onProgress: progressReporter(extra),
        signal: extra.signal,
      });
      return ok(result);
    }),
  );

  server.registerTool(
    "transform_image",
    {
      title: "图片处理（缩放/转 WebP）",
      description: "图片处理：action=resize 按最大宽/高等比缩放（需 maxWidth 或 maxHeight）；action=to_webp 转为 WebP。默认等待完成。",
      inputSchema: {
        file: fileInput("图片文件"),
        action: z.enum(["resize", "to_webp"]).describe("处理动作"),
        maxWidth: z.number().int().positive().optional().describe("最大宽度（resize）"),
        maxHeight: z.number().int().positive().optional().describe("最大高度（resize）"),
        waitSeconds: waitSecondsInput(UTIL_DEFAULT_WAIT_SECONDS),
      },
      annotations: CREATE_TASK_ANNOTATIONS,
    },
    guard(async (args, extra) => {
      if (args.action === "resize" && !args.maxWidth && !args.maxHeight) {
        throw new Error("resize requires at least one of maxWidth or maxHeight");
      }
      const files = await resolveFileInputs([args.file], ctx.config);
      const result = await runCreateFlow(ctx, {
        type: args.action === "resize" ? "image.resize" : "image.convertWebp",
        params: args.action === "resize" ? compact({ maxWidth: args.maxWidth, maxHeight: args.maxHeight }) : undefined,
        files,
        waitSeconds: args.waitSeconds ?? UTIL_DEFAULT_WAIT_SECONDS,
        onProgress: progressReporter(extra),
        signal: extra.signal,
      });
      return ok(result);
    }),
  );

  server.registerTool(
    "compress_file",
    {
      title: "压缩文件",
      description: "压缩文件体积：视频文件（mp4/mov 等）走视频压缩，其他文件走通用压缩。默认等待完成。",
      inputSchema: {
        file: fileInput("要压缩的文件"),
        waitSeconds: waitSecondsInput(UTIL_DEFAULT_WAIT_SECONDS),
      },
      annotations: CREATE_TASK_ANNOTATIONS,
    },
    guard(async (args, extra) => {
      const files = await resolveFileInputs([args.file], ctx.config);
      const sourceName = files.localFiles?.[0]?.name ?? args.file;
      const result = await runCreateFlow(ctx, {
        type: inferCompressType(sourceName),
        files,
        waitSeconds: args.waitSeconds ?? UTIL_DEFAULT_WAIT_SECONDS,
        onProgress: progressReporter(extra),
        signal: extra.signal,
      });
      return ok(result);
    }),
  );
}
