import { z } from "zod";
import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";

import { inlineContentToFile, resolveFileInputs, type ResolvedFileInputs } from "../core/files.js";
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

/** html/markdown 内联内容与 file 二选一的通用解析 */
async function resolveContentOrFile(
  ctx: ToolContext,
  opts: { inline?: string; file?: string; inlineFileName: string; label: string },
): Promise<ResolvedFileInputs> {
  const provided = [opts.inline, opts.file].filter((v) => v !== undefined).length;
  if (provided !== 1) throw new Error(`Exactly one of ${opts.label} or file must be provided`);
  if (opts.inline !== undefined) return inlineContentToFile(opts.inline, opts.inlineFileName);
  return resolveFileInputs([opts.file!], ctx.config);
}

export function registerHtmlTools(server: McpServer, ctx: ToolContext): void {
  server.registerTool(
    "html_to_pptx",
    {
      title: "HTML 转 PPTX",
      description:
        "把 HTML 渲染为可编辑 PPTX。html（内联内容）与 file（HTML 文件）二选一。默认等待完成并返回产物地址。",
      inputSchema: {
        html: z.string().optional().describe("内联 HTML 内容（与 file 二选一）"),
        file: fileInput("HTML 文件").optional(),
        needEmbedFonts: z.boolean().optional().describe("是否嵌入字体（默认 false）"),
        platform: z.enum(["mac", "win"]).optional().describe("目标平台"),
        lang: z.enum(["latin", "sc", "tc", "jp", "kr", "ar", "he"]).optional().describe("文字语言（影响字体映射）"),
        width: z.number().positive().optional().describe("页面宽度"),
        height: z.number().positive().optional().describe("页面高度"),
        waitSeconds: waitSecondsInput(UTIL_DEFAULT_WAIT_SECONDS),
      },
      annotations: CREATE_TASK_ANNOTATIONS,
    },
    guard(async (args, extra) => {
      const files = await resolveContentOrFile(ctx, {
        inline: args.html,
        file: args.file,
        inlineFileName: "page.html",
        label: "html",
      });
      const params = compact({
        needEmbedFonts: args.needEmbedFonts,
        platform: args.platform,
        lang: args.lang,
        width: args.width,
        height: args.height,
      });
      const result = await runCreateFlow(ctx, {
        type: "convertor.html2pptx",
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
    "html_to_image",
    {
      title: "HTML 转图片",
      description:
        "把 HTML 渲染为 png 截图。html（内联内容）与 file（HTML 文件）二选一。默认等待完成并返回产物地址。",
      inputSchema: {
        html: z.string().optional().describe("内联 HTML 内容（与 file 二选一）"),
        file: fileInput("HTML 文件").optional(),
        scale: z.number().positive().optional().describe("缩放比例（默认 1）"),
        fullPage: z.boolean().optional().describe("是否整页截图（默认 true）"),
        width: z.number().positive().optional().describe("视口宽度"),
        height: z.number().positive().optional().describe("视口高度"),
        waitSeconds: waitSecondsInput(UTIL_DEFAULT_WAIT_SECONDS),
      },
      annotations: CREATE_TASK_ANNOTATIONS,
    },
    guard(async (args, extra) => {
      const files = await resolveContentOrFile(ctx, {
        inline: args.html,
        file: args.file,
        inlineFileName: "page.html",
        label: "html",
      });
      const params = compact({ scale: args.scale, fullPage: args.fullPage, width: args.width, height: args.height });
      const result = await runCreateFlow(ctx, {
        type: "convertor.html2png",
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
    "markdown_to_image",
    {
      title: "Markdown 转图片",
      description: "把 Markdown 渲染为 png 图片。markdown（内联内容）与 file（.md 文件）二选一。默认等待完成。",
      inputSchema: {
        markdown: z.string().optional().describe("内联 Markdown 内容（与 file 二选一）"),
        file: fileInput("Markdown 文件").optional(),
        theme: z.enum(["light", "dark"]).optional().describe("主题"),
        scale: z.number().positive().optional().describe("缩放比例（默认 1）"),
        pageWidth: z.number().positive().optional().describe("页面宽度"),
        waitSeconds: waitSecondsInput(UTIL_DEFAULT_WAIT_SECONDS),
      },
      annotations: CREATE_TASK_ANNOTATIONS,
    },
    guard(async (args, extra) => {
      const files = await resolveContentOrFile(ctx, {
        inline: args.markdown,
        file: args.file,
        inlineFileName: "content.md",
        label: "markdown",
      });
      const params = compact({ theme: args.theme, scale: args.scale, pageWidth: args.pageWidth });
      const result = await runCreateFlow(ctx, {
        type: "convertor.markdown2png",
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
    "build_html_player",
    {
      title: "多页 HTML 打包为播放器",
      description:
        "把多页 HTML 内容打包成一个可翻页播放的 HTML 播放器包。contents 每项提供内联 html。默认等待完成。",
      inputSchema: {
        contents: z
          .array(z.object({ html: z.string().describe("该页的 HTML 内容") }))
          .min(1)
          .describe("页面列表（按顺序）"),
        pageWidth: z.number().positive().describe("页面宽度（px）"),
        pageHeight: z.number().positive().describe("页面高度（px）"),
        title: z.string().describe("标题"),
        description: z.string().describe("描述"),
        brandMarkPosition: z
          .enum(["none", "leftTop", "leftBottom", "rightTop", "rightBottom"])
          .describe("品牌标志位置"),
        waitSeconds: waitSecondsInput(UTIL_DEFAULT_WAIT_SECONDS),
      },
      // 仅接受内联 HTML，不抓取外部 URL
      annotations: { ...CREATE_TASK_ANNOTATIONS, openWorldHint: false },
    },
    guard(async (args, extra) => {
      const result = await runCreateFlow(ctx, {
        type: "html.buildPlayer",
        params: {
          contents: args.contents,
          pageWidth: args.pageWidth,
          pageHeight: args.pageHeight,
          title: args.title,
          description: args.description,
          brandMarkPosition: args.brandMarkPosition,
        },
        waitSeconds: args.waitSeconds ?? UTIL_DEFAULT_WAIT_SECONDS,
        onProgress: progressReporter(extra),
        signal: extra.signal,
      });
      return ok(result);
    }),
  );
}
