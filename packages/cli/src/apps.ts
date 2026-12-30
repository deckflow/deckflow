import type { Params } from "@deckflow/sdk";
import { createHash, randomBytes, randomUUID } from "node:crypto";
import * as fs from "node:fs";
import { mkdir, readFile, stat } from "node:fs/promises";
import { basename, extname, join } from "node:path";
import lockfile from "proper-lockfile";
import {
  type Context,
  inputJson,
  readJson,
  registerSecret,
  saveJson,
  usage,
} from "./core.js";
import { t, type MessageKey } from "./i18n.mjs";
import { confirmationId } from "./preflight.js";

export const apps = {
  extract: "解包 ZIP 到工作区目录",
  compress: "压缩工作区 PDF 或 PPTX 并保存同格式副本",
  "convert-docs": "将 DOCX 或 PPTX 转为 PDF",
  "render-docs": "将文档渲染为图片或 PDF",
  "split-docs": "拆分 PDF 或 PPTX",
  "merge-docs": "按顺序合并 PDF 或 PPTX",
  "compress-docs": "压缩文档",
  "extract-docs": "提取文档文字、表格或图片",
  "pdf-ocr": "识别 PDF 文字或生成可搜索的 PDF",
  "convert-media": "转换图片、音频或视频格式",
  "compress-media": "压缩图片、音频或视频",
  "resize-media": "缩放图片或视频",
  "ocr-media": "图片和视频文字识别",
  "asr-media": "音频和视频语音转写",
  "office-to-html": "将 Office 文档转为 HTML",
  "html-to-office": "将 HTML 文件或 ZIP 包转为 PPTX",
  "render-web": "将网页渲染为图片或 PDF",
  "clip-web": "提取网页正文或选定内容",
} satisfies Record<string, MessageKey>;

function parameters(value: unknown): Record<string, unknown> {
  if (value === undefined) return {};
  if (!value || typeof value !== "object" || Array.isArray(value))
    throw usage(t("params 必须是 JSON 对象"));
  return value as Record<string, unknown>;
}

function createParams(
  toolId: string,
  spaceId: string,
  targets: string[],
  input: Record<string, unknown>,
): Params<"tool.create"> {
  const base = { toolId, spaceId, params: parameters(input.params) };
  const [first] = targets;
  if (toolId === "render-web" || toolId === "clip-web") {
    let url: URL;
    try {
      url = new URL(first);
    } catch {
      throw usage(t("请提供一个公开的 HTTP 或 HTTPS 网页地址"));
    }
    if (
      targets.length !== 1 ||
      !["http:", "https:"].includes(url.protocol) ||
      url.username ||
      url.password ||
      url.port
    )
      throw usage(t("请提供一个公开的 HTTP 或 HTTPS 网页地址"));
    return { ...base, input_mode: "url", inputs: { url: first } };
  }
  const extensions = targets.map((file) => extname(file).toLowerCase());
  if (toolId === "merge-docs") {
    if (
      targets.length < 2 ||
      targets.length > 30 ||
      ![".pdf", ".pptx"].includes(extensions[0]) ||
      new Set(extensions).size !== 1
    )
      throw usage(t("合并需要 2 到 30 个同格式的 PDF 或 PPTX 文件"));
  } else if (toolId === "html-to-office") {
    if (targets.length === 1 && extensions[0] === ".zip")
      return { ...base, input_mode: "upload_zip", inputs: { package: 0 } };
    if (
      targets.length > 30 ||
      extensions.some((ext) => ![".html", ".htm"].includes(ext))
    )
      throw usage(t("请提供 1 到 30 个 HTML 文件或一个 ZIP 包"));
  } else if (targets.length !== 1) {
    throw usage(t("此应用每次只接受一个文件"));
  }
  return {
    ...base,
    input_mode: "upload_files",
    inputs: { source: targets.map((_, index) => index) },
  };
}

function batchParams(
  toolId: string,
  spaceId: string,
  input: Record<string, unknown>,
) {
  if (
    !Array.isArray(input.jobs) ||
    input.jobs.length < 2 ||
    input.jobs.length > 30
  )
    throw usage(t("jobs 必须包含 2 到 30 个任务"));
  const paths: string[] = [];
  const jobs: Params<"tool.batch">["jobs"] = input.jobs.map((job) => {
    if (typeof job?.file !== "string" || !job.file.trim())
      throw usage(t("jobs 必须包含本地文件路径"));
    paths.push(job.file);
    return {
      payload: {
        input_mode: "upload_files",
        inputs: { source: [0] },
        params: parameters(job.params),
      },
      file_count: 1,
    };
  });
  return { params: { toolId, spaceId, jobs }, paths };
}

async function uploads(ctx: Context, paths: string[]) {
  return Promise.all(
    paths.map(async (name) => {
      const path = ctx.path(name);
      if (!(await stat(path)).isFile()) throw usage(t("请提供常规文件"));
      const file = fs.openAsBlob
        ? await fs.openAsBlob(path)
        : new Blob([await readFile(path)]);
      return { file, filename: basename(path) };
    }),
  );
}

type TaskRequest =
  | { method: "tool.create"; params: Params<"tool.create">; paths: string[] }
  | { method: "tool.batch"; params: Params<"tool.batch">; paths: string[] }
  | {
      method: "tool.detail" | "tool.delete" | "tool.delivery";
      params: { toolId: string; jobId: string };
    };

function taskPreview(request: TaskRequest) {
  const { toolId } = request.params;
  if (!("paths" in request)) return { toolId, target: request.params.jobId };
  const { paths, params } = request;
  const url = request.method === "tool.create" && request.params.inputs.url;
  const files = paths.length === 1 ? paths[0] : paths;
  return {
    toolId,
    spaceId: params.spaceId,
    input_mode: "input_mode" in params ? params.input_mode : "upload_files",
    target: url ? new URL(url).origin : files,
  };
}

export async function submitApp(
  ctx: Context,
  action: "create" | "batch",
  toolId: string,
  targets: string[],
  options: { input?: string; idempotencyKey?: string; plan?: string },
) {
  const spaceId = await ctx.space();
  const input = await inputJson(options.input);
  if (action === "batch") {
    const batch = batchParams(toolId, spaceId, input);
    return runTask(
      ctx,
      { method: "tool.batch", ...batch },
      options.idempotencyKey,
      options.plan,
    );
  }
  if (!targets.length || targets.some((target) => !target.trim()))
    throw usage(t("缺少目标参数"));
  if (Object.keys(input).some((key) => key !== "params"))
    throw usage(t("请将应用参数放入 --input 的 params 对象"));
  const params = createParams(toolId, spaceId, targets, input);
  return runTask(
    ctx,
    {
      method: "tool.create",
      params,
      paths: params.input_mode === "url" ? [] : targets,
    },
    options.idempotencyKey,
    options.plan,
  );
}

type TaskState = Record<string, { token: string; key: string }>;
export async function runTask(
  ctx: Context,
  request: TaskRequest,
  idempotencyKey?: string,
  plan?: string,
) {
  const { method, params } = request;
  const api = await ctx.client();
  const creating =
    request.method === "tool.create" || request.method === "tool.batch";
  if (method !== "tool.detail") {
    const action_id = creating
      ? await confirmationId(ctx, plan, method, request)
      : undefined;
    if (creating) {
      for (const name of request.paths)
        if (!(await stat(ctx.path(name))).isFile())
          throw usage(t("请提供常规文件"));
    }
    const preview = await ctx.confirm(
      method,
      { ...taskPreview(request), action_id },
      creating,
    );
    if (preview) return preview;
  }
  const scope = createHash("sha256")
    .update(
      JSON.stringify([await ctx.apiUrl(), await ctx.taskCredentialScope()]),
    )
    .digest("hex");
  const path = join(ctx.stateDir, "tool-jobs", scope + ".json");
  await mkdir(join(ctx.stateDir, "tool-jobs"), {
    recursive: true,
    mode: 0o700,
  });
  const release = await lockfile.lock(path, { realpath: false, retries: 10 });
  try {
    const state = (await readJson<TaskState>(path)) || {};
    const key = idempotencyKey ?? randomUUID();
    const entry = state[creating ? key : request.params.jobId];
    const token =
      ctx.env.DECKFLOW_JOB_TOKEN ||
      entry?.token ||
      (creating ? randomBytes(32).toString("base64url") : "");
    if (!token) throw usage(t("请使用原任务令牌设置 DECKFLOW_JOB_TOKEN"));
    registerSecret(token);
    const headers = { "Job-Access-Token": token };
    if (method === "tool.detail" || method === "tool.delete")
      return await api(method, params, undefined, headers);
    const writeHeaders = { ...headers, "Idempotency-Key": key };
    try {
      if (!creating)
        return await api(
          request.method,
          request.params,
          undefined,
          writeHeaders,
        );
      const files = request.paths.length
        ? await uploads(ctx, request.paths)
        : undefined;
      state[key] = { token, key };
      await saveJson(path, state);
      const result = await api(
        request.method,
        request.params,
        undefined,
        writeHeaders,
        files,
      );
      const data = result.data;
      for (const id of "job_ids" in data ? data.job_ids : [data.job_id])
        state[id] = { token, key };
      await saveJson(path, state);
      return result;
    } catch (error) {
      if (error instanceof Error)
        Object.assign(error, { operation: { idempotency_key: key } });
      throw error;
    }
  } finally {
    await release();
  }
}
