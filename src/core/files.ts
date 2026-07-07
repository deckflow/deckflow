import { createWriteStream } from "node:fs";
import { mkdtemp, rm, stat, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { basename, extname, join } from "node:path";
import { Readable } from "node:stream";
import { pipeline } from "node:stream/promises";

import type { DeckflowConfig } from "../config.js";
import type { LocalFile } from "../api/ttask.js";

export interface ResolvedFileInputs {
  localFiles?: LocalFile[];
  fileIds?: string[];
  /** 删除下载产生的临时文件（幂等） */
  cleanup: () => Promise<void>;
}

const FILE_ID_PREFIX = "fileId:";

const isUrl = (input: string) => /^https?:\/\//i.test(input);

/**
 * 解析工具的 file 入参：本地绝对路径 | http(s) URL | fileId:<id>。
 * - URL 会被下载到临时目录后作为本地文件上传；
 * - fileId 与 本地/URL 不能混用（上游 files/fileIds 二选一）；
 * - HTTP 托管模式（allowLocalFiles=false）拒绝本地路径。
 */
export async function resolveFileInputs(
  inputs: string[],
  cfg: Pick<DeckflowConfig, "allowLocalFiles" | "downloadMaxBytes" | "downloadTimeoutMs">,
): Promise<ResolvedFileInputs> {
  const fileIds: string[] = [];
  const localFiles: LocalFile[] = [];
  let tempDir: string | undefined;
  const cleanup = async () => {
    if (tempDir) await rm(tempDir, { recursive: true, force: true }).catch(() => {});
    tempDir = undefined;
  };

  try {
    for (const raw of inputs) {
      const input = raw.trim();
      if (input.startsWith(FILE_ID_PREFIX)) {
        const id = input.slice(FILE_ID_PREFIX.length).trim();
        if (!id) throw new Error(`Invalid fileId input: "${raw}"`);
        fileIds.push(id);
      } else if (isUrl(input)) {
        tempDir ??= await mkdtemp(join(tmpdir(), "deckflow-mcp-"));
        localFiles.push(await downloadToDir(input, tempDir, cfg));
      } else {
        if (!cfg.allowLocalFiles) {
          throw new Error(
            `Local file paths are not allowed in this deployment mode ("${input}"). Use an http(s) URL or fileId:<id> instead`,
          );
        }
        const info = await stat(input).catch(() => null);
        if (!info?.isFile()) throw new Error(`Local file does not exist or is not a file: ${input}`);
        localFiles.push({ path: input, name: basename(input) });
      }
    }

    if (fileIds.length && localFiles.length) {
      throw new Error(
        "fileId and local path/URL inputs cannot be mixed in one call (upstream accepts either files or fileIds, not both)",
      );
    }
    return {
      localFiles: localFiles.length ? localFiles : undefined,
      fileIds: fileIds.length ? fileIds : undefined,
      cleanup,
    };
  } catch (err) {
    await cleanup();
    throw err;
  }
}

/** 把内联内容（html/markdown）落成临时文件，作为本地文件上传 */
export async function inlineContentToFile(content: string, fileName: string): Promise<ResolvedFileInputs> {
  const tempDir = await mkdtemp(join(tmpdir(), "deckflow-mcp-"));
  const path = join(tempDir, fileName);
  await writeFile(path, content, "utf8");
  return {
    localFiles: [{ path, name: fileName }],
    cleanup: async () => {
      await rm(tempDir, { recursive: true, force: true }).catch(() => {});
    },
  };
}

async function downloadToDir(
  url: string,
  dir: string,
  cfg: Pick<DeckflowConfig, "downloadMaxBytes" | "downloadTimeoutMs">,
): Promise<LocalFile> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), cfg.downloadTimeoutMs);
  try {
    const res = await fetch(url, { signal: controller.signal, redirect: "follow" });
    if (!res.ok) throw new Error(`Download failed (HTTP ${res.status}): ${url}`);

    const declared = Number(res.headers.get("content-length") ?? 0);
    if (declared > cfg.downloadMaxBytes) {
      throw new Error(`File exceeds size limit of ${cfg.downloadMaxBytes} bytes: ${url}`);
    }

    const name = fileNameFromResponse(url, res);
    const path = join(dir, name);
    if (!res.body) throw new Error(`Response has no body: ${url}`);

    let received = 0;
    const limiter = new TransformStream<Uint8Array, Uint8Array>({
      transform: (chunk, controller2) => {
        received += chunk.byteLength;
        if (received > cfg.downloadMaxBytes) {
          controller2.error(new Error(`File exceeds size limit of ${cfg.downloadMaxBytes} bytes: ${url}`));
          return;
        }
        controller2.enqueue(chunk);
      },
    });
    await pipeline(Readable.fromWeb(res.body.pipeThrough(limiter) as never), createWriteStream(path));
    return { path, name };
  } finally {
    clearTimeout(timer);
  }
}

function fileNameFromResponse(url: string, res: Response): string {
  const disposition = res.headers.get("content-disposition") ?? "";
  const encodedMatch = disposition.match(/filename\*=UTF-8''([^;]+)/i);
  if (encodedMatch) {
    try {
      return sanitizeFileName(decodeURIComponent(encodedMatch[1]));
    } catch {
      /* fallthrough */
    }
  }
  const plainMatch = disposition.match(/filename="?([^";]+)"?/i);
  if (plainMatch) return sanitizeFileName(plainMatch[1]);

  const base = basename(new URL(url).pathname);
  if (base && extname(base)) return sanitizeFileName(base);
  return base ? sanitizeFileName(base) : "download.bin";
}

function sanitizeFileName(name: string): string {
  const cleaned = name.replace(/[/\\:*?"<>|]/g, "_").slice(0, 120);
  return cleaned || "download.bin";
}
