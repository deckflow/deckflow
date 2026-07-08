import { z } from "zod";
import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";

import { inlineContentToFile, resolveFileInputs, type ResolvedFileInputs } from "../core/files.js";
import { inferConvertorType, runCreateFlow, type ToolContext } from "../core/tasks.js";
import { CREATE_TASK_ANNOTATIONS, compact, fileInput, guard, ok, progressReporter, waitSecondsInput } from "./shared.js";

const UTIL_DEFAULT_WAIT = 60;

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
        waitSeconds: waitSecondsInput(UTIL_DEFAULT_WAIT),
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
        waitSeconds: args.waitSeconds ?? UTIL_DEFAULT_WAIT,
        onProgress: progressReporter(extra),
        signal: extra.signal,
      });
      return ok(result);
    }),
  );

  server.registerTool(
    "render_html",
    {
      title: "HTML 渲染为图片或 PPTX",
      description: "把 HTML 渲染为 png 截图或 pptx 页面。html（内联内容）与 file（HTML 文件）二选一。默认等待完成。",
      inputSchema: {
        html: z.string().optional().describe("内联 HTML 内容（与 file 二选一）"),
        file: fileInput("HTML 文件").optional(),
        target: z.enum(["png", "pptx"]).describe("目标产物"),
        scale: z.number().positive().optional().describe("缩放比例（png，默认 1）"),
        fullPage: z.boolean().optional().describe("是否整页截图（png，默认 true）"),
        width: z.number().positive().optional().describe("视口/页面宽度"),
        height: z.number().positive().optional().describe("视口/页面高度"),
        needEmbedFonts: z.boolean().optional().describe("是否嵌入字体（pptx，默认 false）"),
        platform: z.enum(["mac", "win"]).optional().describe("目标平台（pptx）"),
        lang: z.enum(["latin", "sc", "tc", "jp", "kr", "ar", "he"]).optional().describe("文字语言（pptx，影响字体映射）"),
        waitSeconds: waitSecondsInput(UTIL_DEFAULT_WAIT),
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
      const type = args.target === "png" ? "convertor.html2png" : "convertor.html2pptx";
      const params =
        args.target === "png"
          ? compact({ scale: args.scale, fullPage: args.fullPage, width: args.width, height: args.height })
          : compact({
              needEmbedFonts: args.needEmbedFonts,
              platform: args.platform,
              lang: args.lang,
              width: args.width,
              height: args.height,
            });
      const result = await runCreateFlow(ctx, {
        type,
        params: Object.keys(params).length ? params : undefined,
        files,
        waitSeconds: args.waitSeconds ?? UTIL_DEFAULT_WAIT,
        onProgress: progressReporter(extra),
        signal: extra.signal,
      });
      return ok(result);
    }),
  );

  server.registerTool(
    "render_markdown",
    {
      title: "Markdown 渲染为图片",
      description: "把 Markdown 渲染为 png 图片。markdown（内联内容）与 file（.md 文件）二选一。默认等待完成。",
      inputSchema: {
        markdown: z.string().optional().describe("内联 Markdown 内容（与 file 二选一）"),
        file: fileInput("Markdown 文件").optional(),
        theme: z.enum(["light", "dark"]).optional().describe("主题"),
        scale: z.number().positive().optional().describe("缩放比例（默认 1）"),
        pageWidth: z.number().positive().optional().describe("页面宽度"),
        waitSeconds: waitSecondsInput(UTIL_DEFAULT_WAIT),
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
        waitSeconds: args.waitSeconds ?? UTIL_DEFAULT_WAIT,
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
        waitSeconds: waitSecondsInput(UTIL_DEFAULT_WAIT),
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
        waitSeconds: args.waitSeconds ?? UTIL_DEFAULT_WAIT,
        onProgress: progressReporter(extra),
        signal: extra.signal,
      });
      return ok(result);
    }),
  );
}
