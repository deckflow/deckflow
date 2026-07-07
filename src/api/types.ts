/**
 * 上游 powy-api ttask 领域类型。
 * 权威来源：powy-api/src/domain/deps/MTTask/typing.ts、src/domain/services/ttask/add.ts
 */

export const TTASK_TYPES = [
  "file.compress",
  "image.ocr",
  "pptx.split",
  "pptx.join",
  "pptx.getFontInfo",
  "pptx.getTextShapes",
  "pptx.embedFonts",
  "convertor.ppt2image",
  "convertor.ppt2pptx",
  "convertor.ppt2pdf",
  "convertor.doc2pdf",
  "convertor.ppt2video",
  "convertor.pdf2image",
  "convertor.keynote2image",
  "convertor.keynote2html",
  "convertor.keynote2pdf",
  "convertor.html2png",
  "convertor.markdown2png",
  "convertor.html2pptx",
  "html.buildPlayer",
  "video.compress",
  "image.convertWebp",
  "image.resize",
  "generation",
  "translation",
  "revamp",
] as const;

export type TTaskType = (typeof TTASK_TYPES)[number];

export type TTaskStatus = "pending" | "running" | "completed" | "failed";

export const TERMINAL_STATUSES: readonly TTaskStatus[] = ["completed", "failed"];

/** 任务输入源文件 */
export interface TaskFileSource {
  key: string;
  name: string;
  hash: string;
  bytes: number;
}

/** 任务实体（powy-api MTTask/typing.ts:241-288） */
export interface TTaskAttrs {
  id: string;
  spaceId?: string;
  files?: TaskFileSource[];
  name: string;
  type: TTaskType;
  status: TTaskStatus;
  error?: string | null;
  params?: Record<string, unknown> | null;
  preview?: Record<string, unknown> | null;
  result?: unknown;
  creatorId?: string;
  jobId?: string | null;
  notifyCount?: number;
  notifyURL?: string | null;
  downloadNum?: number;
  lastDownloadAt?: string | null;
  startedAfterMS?: number;
  completedAt?: string | null;
  consumedMS?: number | null;
  credits?: number;
  sparks?: number;
  createdAt?: string;
  updatedAt?: string;
  /** detail 终态响应（MTTask.output）附加字段 */
  allowGetResult?: boolean;
}

/** list 端点每行仅含精简字段（ttask/list.ts:39） */
export interface TTaskListRow {
  id: string;
  type: TTaskType;
  name: string;
  status: TTaskStatus;
  createdAt: string;
  updatedAt: string;
}

/** 翻译支持的语言（powy-api MTranslation/typing.ts SUPPORTED_SOURCE_LANGUAGES） */
export const TRANSLATION_LANGUAGES = [
  "en",
  "zh",
  "zh-hant",
  "ja",
  "ko",
  "es",
  "pt-br",
  "fr",
  "de",
  "it",
  "nl",
  "ru",
  "ar",
  "tr",
  "pl",
  "th",
  "vi",
  "sv",
  "da",
  "fi",
  "el",
  "cs",
  "ro",
  "hu",
  "uk",
  "he",
] as const;

export type TranslationLanguage = (typeof TRANSLATION_LANGUAGES)[number];

export const TRANSLATION_MODELS = ["Standard", "Pro"] as const;

/** download 端点 _type 取值（仅 generation/revamp 区分产物形态） */
export const DOWNLOAD_TYPES = ["html", "pptx", "image"] as const;
export type DownloadType = (typeof DOWNLOAD_TYPES)[number];
