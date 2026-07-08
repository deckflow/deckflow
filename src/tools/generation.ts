import { z } from "zod";
import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";

import { TRANSLATION_LANGUAGES, TRANSLATION_MODELS } from "../api/types.js";
import { resolveFileInputs } from "../core/files.js";
import { runCreateFlow, type ToolContext } from "../core/tasks.js";
import { CREATE_TASK_ANNOTATIONS, compact, fileInput, guard, ok, progressReporter, waitSecondsInput } from "./shared.js";

/** 文档级任务默认不等待（分钟级耗时），返回 taskId 由调用方轮询 */
const DOC_DEFAULT_WAIT = 0;

export function registerGenerationTools(server: McpServer, ctx: ToolContext): void {
  server.registerTool(
    "generate_presentation",
    {
      title: "AI 生成演示文稿/文档",
      description:
        "根据主题描述和/或参考资料文件，AI 生成一份演示文稿（PPT）或文档。任务耗时通常 2-10 分钟，默认立即返回 taskId，用 get_task 轮询、download_task_result 取产物（html/pptx/image）。",
      inputSchema: {
        inputText: z.string().max(5200).optional().describe("主题/描述文本（与 files 至少提供其一）"),
        files: z.array(fileInput("参考资料文件")).max(10).optional().describe("参考资料文件列表（与 inputText 至少提供其一）"),
        enableSearch: z.boolean().optional().describe("是否联网搜索补充内容"),
        advancedModel: z.boolean().optional().describe("是否使用高级模型"),
        fastMode: z.boolean().optional().describe("是否快速模式"),
        intent: z.string().max(100).optional().describe("演示意图/场景，如 inform、persuade"),
        audience: z.string().max(100).optional().describe("受众人群，如 General、Executives"),
        pageCount: z.number().int().positive().optional().describe("预期页数"),
        author: z.string().optional().describe("作者署名"),
        waitSeconds: waitSecondsInput(DOC_DEFAULT_WAIT),
      },
      annotations: CREATE_TASK_ANNOTATIONS,
    },
    guard(async (args, extra) => {
      if (!args.inputText && !args.files?.length) {
        throw new Error("Provide at least one of inputText or files");
      }
      const files = args.files?.length ? await resolveFileInputs(args.files, ctx.config) : undefined;
      const result = await runCreateFlow(ctx, {
        type: "generation",
        params: compact({
          inputText: args.inputText,
          enableSearch: args.enableSearch,
          advancedModel: args.advancedModel,
          fastMode: args.fastMode,
          intent: args.intent,
          audience: args.audience,
          pageCount: args.pageCount,
          author: args.author,
        }),
        files,
        waitSeconds: args.waitSeconds ?? DOC_DEFAULT_WAIT,
        onProgress: progressReporter(extra),
        signal: extra.signal,
      });
      return ok(result);
    }),
  );

  server.registerTool(
    "revamp_presentation",
    {
      title: "演示文稿换新/美化",
      description:
        "把一份已有演示文稿（pptx/pdf 等）重新设计美化（换新）。任务耗时分钟级，默认立即返回 taskId，用 get_task 轮询进度。",
      inputSchema: {
        file: fileInput("要换新的演示文稿文件"),
        lang: z.string().optional().describe("输出语言显示名，如 简体中文、English（缺省自动检测）"),
        waitSeconds: waitSecondsInput(DOC_DEFAULT_WAIT),
      },
      annotations: CREATE_TASK_ANNOTATIONS,
    },
    guard(async (args, extra) => {
      const files = await resolveFileInputs([args.file], ctx.config);
      const result = await runCreateFlow(ctx, {
        type: "revamp",
        params: compact({ lang: args.lang }),
        files,
        waitSeconds: args.waitSeconds ?? DOC_DEFAULT_WAIT,
        onProgress: progressReporter(extra),
        signal: extra.signal,
      });
      return ok(result);
    }),
  );

  server.registerTool(
    "translate_document",
    {
      title: "文档翻译",
      description:
        "翻译文档（pptx/pdf/docx 等），保持排版。任务耗时分钟级，默认立即返回 taskId，用 get_task 轮询、download_task_result 取产物。",
      inputSchema: {
        file: fileInput("要翻译的文档文件"),
        from: z.enum(TRANSLATION_LANGUAGES).describe("源语言"),
        to: z.enum(TRANSLATION_LANGUAGES).describe("目标语言"),
        model: z.enum(TRANSLATION_MODELS).default("Standard").describe("翻译模型"),
        useGlossary: z.boolean().optional().describe("是否使用术语库"),
        imageTranslate: z.boolean().optional().describe("是否翻译文档内图片"),
        waitSeconds: waitSecondsInput(DOC_DEFAULT_WAIT),
      },
      annotations: CREATE_TASK_ANNOTATIONS,
    },
    guard(async (args, extra) => {
      const files = await resolveFileInputs([args.file], ctx.config);
      const result = await runCreateFlow(ctx, {
        type: "translation",
        params: compact({
          from: args.from,
          to: args.to,
          model: args.model ?? "Standard",
          useGlossary: args.useGlossary ?? false,
          imageTranslate: args.imageTranslate ?? false,
        }),
        files,
        waitSeconds: args.waitSeconds ?? DOC_DEFAULT_WAIT,
        onProgress: progressReporter(extra),
        signal: extra.signal,
      });
      return ok(result);
    }),
  );
}
