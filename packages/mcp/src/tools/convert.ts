import { z } from "zod";
import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";

import { resolveFileInputs } from "../core/files.js";
import { inferConvertorType, runCreateFlow, type ToolContext } from "../core/tasks.js";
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

export function registerConvertTools(server: McpServer, ctx: ToolContext): void {
  server.registerTool(
    "convert_file",
    {
      title: "文件格式转换",
      description:
        "转换文件格式。支持：.ppt/.pptx→image/pdf/pptx/video；.pdf→image；.key(Keynote)→image/html/pdf；.doc/.docx→pdf。默认等待完成并返回产物地址。",
      inputSchema: {
        file: fileInput("源文件"),
        targetFormat: z.enum(["image", "pdf", "pptx", "html", "video"]).describe("目标格式"),
        resolution: z
          .union([z.literal(1080), z.literal(1920), z.literal(2560)])
          .optional()
          .describe("图片分辨率（仅 ppt→image，默认 1920）"),
        imageFormat: z.enum(["png", "jpg"]).optional().describe("图片格式（仅 ppt→image，默认 png）"),
        waitSeconds: waitSecondsInput(UTIL_DEFAULT_WAIT_SECONDS),
      },
      annotations: CREATE_TASK_ANNOTATIONS,
    },
    guard(async (args, extra) => {
      const files = await resolveFileInputs([args.file], ctx.config);
      const sourceName = files.localFiles?.[0]?.name ?? args.file;
      const type = inferConvertorType(sourceName, args.targetFormat);
      const params =
        type === "convertor.ppt2image"
          ? compact({ resolution: args.resolution, format: args.imageFormat })
          : undefined;
      const result = await runCreateFlow(ctx, {
        type,
        params: params && Object.keys(params).length ? params : undefined,
        files,
        waitSeconds: args.waitSeconds ?? UTIL_DEFAULT_WAIT_SECONDS,
        onProgress: progressReporter(extra),
        signal: extra.signal,
      });
      return ok(result);
    }),
  );
}
