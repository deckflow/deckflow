import { z } from "zod";
import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";

import { resolveFileInputs } from "../core/files.js";
import { runCreateFlow, type ToolContext } from "../core/tasks.js";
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

export function registerPptxTools(server: McpServer, ctx: ToolContext): void {
  server.registerTool(
    "split_pptx",
    {
      title: "拆分 PPTX",
      description: "把一个 PPTX 按页拆分为多个文件。默认等待完成并返回产物地址。",
      inputSchema: {
        file: fileInput("PPTX 文件"),
        indexes: z.array(z.number().int().min(0)).optional().describe("要拆出的页索引（0 起，缺省全部单页拆分）"),
        allowSize: z.number().positive().optional().describe("单文件允许的最大尺寸"),
        waitSeconds: waitSecondsInput(UTIL_DEFAULT_WAIT_SECONDS),
      },
      annotations: CREATE_TASK_ANNOTATIONS,
    },
    guard(async (args, extra) => {
      const files = await resolveFileInputs([args.file], ctx.config);
      const params = compact({ indexes: args.indexes, allowSize: args.allowSize });
      const result = await runCreateFlow(ctx, {
        type: "pptx.split",
        params: Object.keys(params).length ? params : undefined,
        files,
        waitSeconds: args.waitSeconds ?? UTIL_DEFAULT_WAIT_SECONDS,
        onProgress: progressReporter(extra),
        signal: extra.signal,
      });
      return ok(result);
    }),
  );

  server.registerTool(
    "merge_pptx",
    {
      title: "合并 PPTX",
      description: "把多个 PPTX 按顺序合并为一个文件。默认等待完成并返回产物地址。",
      inputSchema: {
        files: z.array(fileInput("PPTX 文件")).min(2).describe("要合并的 PPTX 文件（按顺序）"),
        hiddens: z.array(z.boolean()).optional().describe("与 files 对齐：对应文件的页面是否隐藏"),
        autoResize: z.boolean().optional().describe("是否自动统一页面尺寸"),
        waitSeconds: waitSecondsInput(UTIL_DEFAULT_WAIT_SECONDS),
      },
      annotations: CREATE_TASK_ANNOTATIONS,
    },
    guard(async (args, extra) => {
      const files = await resolveFileInputs(args.files, ctx.config);
      const params = compact({ hiddens: args.hiddens, autoResize: args.autoResize });
      const result = await runCreateFlow(ctx, {
        type: "pptx.join",
        params: Object.keys(params).length ? params : undefined,
        files,
        waitSeconds: args.waitSeconds ?? UTIL_DEFAULT_WAIT_SECONDS,
        onProgress: progressReporter(extra),
        signal: extra.signal,
      });
      return ok(result);
    }),
  );

  server.registerTool(
    "embed_pptx_fonts",
    {
      title: "PPTX 嵌入字体",
      description: "把指定字体嵌入 PPTX 文件（解决换机器打开字体缺失）。默认等待完成并返回产物地址。",
      inputSchema: {
        file: fileInput("PPTX 文件"),
        usedFonts: z.array(z.string()).min(1).describe("要嵌入的字体名称列表"),
        waitSeconds: waitSecondsInput(UTIL_DEFAULT_WAIT_SECONDS),
      },
      annotations: CREATE_TASK_ANNOTATIONS,
    },
    guard(async (args, extra) => {
      const files = await resolveFileInputs([args.file], ctx.config);
      const result = await runCreateFlow(ctx, {
        type: "pptx.embedFonts",
        params: { usedFonts: args.usedFonts },
        files,
        waitSeconds: args.waitSeconds ?? UTIL_DEFAULT_WAIT_SECONDS,
        onProgress: progressReporter(extra),
        signal: extra.signal,
      });
      return ok(result);
    }),
  );

  server.registerTool(
    "inspect_pptx",
    {
      title: "提取 PPTX 信息",
      description: "提取 PPTX 的字体信息（aspect=fonts）或文本形状结构（aspect=texts）。默认等待完成并返回结果。",
      inputSchema: {
        file: fileInput("PPTX 文件"),
        aspect: z.enum(["fonts", "texts"]).describe("提取内容：fonts=字体信息；texts=文本形状"),
        pickPages: z.array(z.number().int().min(0)).optional().describe("仅提取指定页（texts）"),
        includeLayout: z.boolean().optional().describe("是否包含布局（texts）"),
        includeMaster: z.boolean().optional().describe("是否包含母版（texts）"),
        includeNotes: z.boolean().optional().describe("是否包含备注（texts）"),
        ignoreEmptyText: z.boolean().optional().describe("是否忽略空文本（texts）"),
        onlyBrief: z.boolean().optional().describe("是否只返回简要信息（texts）"),
        imageFilter: z.number().min(0).max(1).optional().describe("图片过滤（面积占比 0-1，texts）"),
        hasChildren: z.boolean().optional().describe("是否包含子形状（texts）"),
        waitSeconds: waitSecondsInput(UTIL_DEFAULT_WAIT_SECONDS),
      },
      // 语义上是"读文件"，但实现上创建后端任务并计费，不算只读
      annotations: CREATE_TASK_ANNOTATIONS,
    },
    guard(async (args, extra) => {
      const files = await resolveFileInputs([args.file], ctx.config);
      const type = args.aspect === "fonts" ? "pptx.getFontInfo" : "pptx.getTextShapes";
      const params =
        args.aspect === "texts"
          ? compact({
              pickPages: args.pickPages,
              includeLayout: args.includeLayout,
              includeMaster: args.includeMaster,
              includeNotes: args.includeNotes,
              ignoreEmptyText: args.ignoreEmptyText,
              onlyBrief: args.onlyBrief,
              imageFilter: args.imageFilter,
              hasChildren: args.hasChildren,
            })
          : {};
      const result = await runCreateFlow(ctx, {
        type,
        params: Object.keys(params).length ? params : undefined,
        files,
        waitSeconds: args.waitSeconds ?? UTIL_DEFAULT_WAIT_SECONDS,
        onProgress: progressReporter(extra),
        signal: extra.signal,
      });
      return ok(result);
    }),
  );
}
