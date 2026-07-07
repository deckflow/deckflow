import { extname } from "node:path";

import type { TTaskApi } from "../api/ttask.js";
import type { DeckflowConfig } from "../config.js";
import type { DownloadType, TTaskAttrs, TTaskType } from "../api/types.js";
import type { ResolvedFileInputs } from "./files.js";

export interface ToolContext {
  config: DeckflowConfig;
  ttask: TTaskApi;
}

/** 源扩展名 × 目标格式 → convertor.* type 推断（convert_file 工具） */
export function inferConvertorType(fileName: string, targetFormat: string): TTaskType {
  const ext = extname(fileName).toLowerCase();
  const matrix: Record<string, Record<string, TTaskType>> = {
    ".ppt": pptTargets(),
    ".pptx": pptTargets(),
    ".pdf": { image: "convertor.pdf2image" },
    ".key": {
      image: "convertor.keynote2image",
      html: "convertor.keynote2html",
      pdf: "convertor.keynote2pdf",
    },
    ".doc": { pdf: "convertor.doc2pdf" },
    ".docx": { pdf: "convertor.doc2pdf" },
  };
  const bySource = matrix[ext];
  if (!bySource) {
    throw new Error(`Unsupported source file type "${ext || fileName}". Supported: .ppt/.pptx, .pdf, .key, .doc/.docx`);
  }
  const type = bySource[targetFormat];
  if (!type) {
    throw new Error(
      `Unsupported conversion ${ext} → ${targetFormat}. Valid combinations: .ppt/.pptx→image/pdf/pptx/video; .pdf→image; .key→image/html/pdf; .doc/.docx→pdf`,
    );
  }
  return type;
}

function pptTargets(): Record<string, TTaskType> {
  return {
    image: "convertor.ppt2image",
    pdf: "convertor.ppt2pdf",
    pptx: "convertor.ppt2pptx",
    video: "convertor.ppt2video",
  };
}

const VIDEO_EXTS = new Set([".mp4", ".mov", ".avi", ".mkv", ".webm", ".m4v", ".flv", ".wmv"]);

/** compress_file 工具的路由：视频扩展名 → video.compress，否则 file.compress */
export function inferCompressType(fileName: string): TTaskType {
  return VIDEO_EXTS.has(extname(fileName).toLowerCase()) ? "video.compress" : "file.compress";
}

/** 文档级任务（在 add 时即自动启动、耗时分钟级、download 走 {downloadUrl}） */
const DOC_TYPES: readonly TTaskType[] = ["generation", "translation", "revamp"];

export interface CreateFlowInput {
  type: TTaskType;
  params?: Record<string, unknown>;
  files?: ResolvedFileInputs;
  /** >0 时原地等待至终态 */
  waitSeconds: number;
  onProgress?: (task: TTaskAttrs) => void | Promise<void>;
  signal?: AbortSignal;
}

export interface CreateFlowResult {
  taskId: string;
  type: TTaskType;
  status: string;
  name: string;
  credits?: number;
  sparks?: number;
  error?: string | null;
  preview?: unknown;
  result?: unknown;
  /** 已完成时尝试换取的下载信息 */
  download?: unknown;
  downloadNote?: string;
  timedOut?: boolean;
  next?: string;
}

/** 创建 →（可选）等待 →（已完成时）取下载信息 的统一编排 */
export async function runCreateFlow(ctx: ToolContext, input: CreateFlowInput): Promise<CreateFlowResult> {
  let task: TTaskAttrs;
  try {
    task = await ctx.ttask.create({
      type: input.type,
      params: input.params,
      localFiles: input.files?.localFiles,
      fileIds: input.files?.fileIds,
    });
  } finally {
    await input.files?.cleanup();
  }

  let timedOut: boolean | undefined;
  if (input.waitSeconds > 0 && !["completed", "failed"].includes(task.status)) {
    const waited = await ctx.ttask.waitForTerminal(task.id, {
      timeoutMs: input.waitSeconds * 1000,
      onUpdate: input.onProgress,
      signal: input.signal,
    });
    task = waited.task;
    timedOut = waited.timedOut || undefined;
  }

  const result: CreateFlowResult = {
    taskId: task.id,
    type: task.type,
    status: task.status,
    name: task.name,
    credits: task.credits,
    sparks: task.sparks,
    error: task.error ?? undefined,
    preview: task.preview ?? undefined,
    result: task.result ?? undefined,
    timedOut,
  };

  if (task.status === "completed") {
    try {
      result.download = await ctx.ttask.download(task.id, DOC_TYPES.includes(task.type) ? defaultDownloadType(task) : undefined);
    } catch (err) {
      result.downloadNote = `Failed to get result download URL: ${err instanceof Error ? err.message : String(err)}`;
    }
  } else if (task.status === "failed") {
    result.next = "Task failed. Check the error field; utility tasks can be retried with start_task.";
  } else {
    result.next = `任务仍在 ${task.status}。用 get_task { taskId: "${task.id}", wait: true } 等待完成，完成后用 download_task_result 获取产物。`;
  }
  return result;
}

function defaultDownloadType(task: TTaskAttrs): DownloadType | undefined {
  if (task.type === "translation") return undefined;
  // generation/revamp：result 里有什么取什么，优先 pptx
  const result = (task.result ?? {}) as Record<string, unknown>;
  for (const candidate of ["pptx", "html", "image"] as const) {
    if (result[candidate]) return candidate;
  }
  return "pptx";
}
