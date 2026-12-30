import { createHash, randomUUID } from "node:crypto";
import { dirname, join, extname } from "node:path";
import { link, lstat, mkdir, rm, writeFile } from "node:fs/promises";
import { CliError, type Context, usage, unsupported } from "./core.js";
import { t } from "./i18n.mjs";

type Screenshot = { ordinal: number; artifactId: string; itemId?: string };

// A hidden slide can make a screenshot ordinal differ from the source page.
// The expanded screenshots endpoint supplies identities but omits locators.
export function sourcePages<T extends Screenshot>(
  listed: (Screenshot & { locator?: Record<string, unknown> | null })[],
  complete: T[],
  referenceFormat?: string,
) {
  const byOrdinal = new Map(listed.map((output) => [output.ordinal, output]));
  const seen = new Set<number>();
  const result: { output: T; page: number }[] = [];
  for (const output of complete) {
    const source = byOrdinal.get(output.ordinal);
    if (
      source &&
      (source.artifactId !== output.artifactId ||
        source.itemId !== output.itemId)
    )
      throw new CliError("PREVIEW_OUTDATED", t("预览版本已变化"), 6);
    const locator = source?.locator;
    if (locator?.hidden === true || locator?.visible === false) continue;
    const page = locator?.page;
    const overflowPage =
      !source &&
      listed.length === 100 &&
      /^(pdf|docx)$/i.test(referenceFormat ?? "");
    if (page == null && referenceFormat !== undefined && !overflowPage)
      continue;
    const resolved = page ?? output.ordinal + 1;
    if (
      typeof resolved !== "number" ||
      !Number.isSafeInteger(resolved) ||
      resolved < 1 ||
      seen.has(resolved)
    )
      throw new CliError(
        "PREVIEW_LOCATION_UNAVAILABLE",
        t("无法确认预览的原始页码"),
      );
    seen.add(resolved);
    result.push({ output, page: resolved });
  }
  return result;
}

function dimensions(b: Buffer) {
  if (
    b.length >= 30 &&
    b.toString("ascii", 0, 4) === "RIFF" &&
    b.toString("ascii", 8, 12) === "WEBP" &&
    b.readUInt32LE(4) + 8 === b.length
  ) {
    switch (b.toString("ascii", 12, 16)) {
      case "VP8X":
        return [1 + b.readUIntLE(24, 3), 1 + b.readUIntLE(27, 3)];
      case "VP8L":
        if (b[20] === 47)
          return [
            1 + (b.readUInt32LE(21) & 16383),
            1 + ((b.readUInt32LE(21) >>> 14) & 16383),
          ];
        break;
      case "VP8 ":
        if (b.readUIntLE(23, 3) === 0x2a019d)
          return [b.readUInt16LE(26) & 16383, b.readUInt16LE(28) & 16383];
    }
  }
}
type PreviewSource = {
  url: string;
  mediaType?: string;
  bytes?: number;
  sha256?: string;
};
export const imageLimit = 8 * 1024 * 1024;
export async function fetchPreview(
  ctx: Context,
  data: PreviewSource,
  page: number | undefined,
  limit = imageLimit,
) {
  if (data.mediaType !== "image/webp")
    throw unsupported(data.mediaType ?? "WebP");
  const decodeFailure = () =>
    new CliError("PREVIEW_DECODE_FAILED", t("预览图片无法解码"), 9, { page });
  const declared = data.bytes;
  if (
    typeof declared !== "number" ||
    !Number.isSafeInteger(declared) ||
    declared < 0 ||
    declared > Math.min(limit, imageLimit) ||
    !data.sha256
  )
    throw unsupported("WebP / 8 MiB");
  if (declared < 30) throw decodeFailure();
  const mismatch = () =>
    new CliError(
      "DOWNLOAD_INTEGRITY_FAILED",
      t("下载内容与服务端校验值不一致"),
      9,
      { page },
    );
  const res = await ctx.fetch(data.url, {
    signal: AbortSignal.timeout(ctx.requestMs),
    redirect: "error",
  });
  if (!res.ok || !res.body) {
    await res.body?.cancel();
    throw Object.assign(new Error(t("没有可用预览产物")), {
      status: res.status,
    });
  }
  const reader = res.body.getReader();
  const bytes = Buffer.alloc(declared);
  let cursor = 0;
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      if (cursor + value.length > bytes.length) throw mismatch();
      bytes.set(value, cursor);
      cursor += value.length;
    }
  } finally {
    await reader.cancel().catch(() => {});
  }
  if (
    cursor !== declared ||
    createHash("sha256").update(bytes).digest("hex") !== data.sha256
  )
    throw mismatch();
  const size = dimensions(bytes);
  if (!size || !size[0] || !size[1]) throw decodeFailure();
  const [width, height] = size;
  if (Math.max(width, height) > 1280) throw unsupported("WebP 1280px");
  const { decodePreview } = await import("./webp.js");
  const image = await decodePreview(bytes);
  if (
    !image ||
    image.width !== width ||
    image.height !== height ||
    image.data.length !== width * height * 4
  )
    throw decodeFailure();
  return { bytes, width, height, image };
}

export async function availablePath(path: string) {
  try {
    await lstat(path);
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return;
    throw error;
  }
  throw Object.assign(new Error(t("目标已存在")), { code: "EEXIST" });
}

export async function writePreview(path: string, bytes: Buffer) {
  const tmp = join(dirname(path), ".deckflow-" + randomUUID() + ".tmp");
  try {
    await writeFile(tmp, bytes, { flag: "wx", mode: 0o600 });
    await link(tmp, path);
  } finally {
    await rm(tmp, { force: true });
  }
}

export type Page = {
  page: number;
  retrieval: {
    params: {
      spaceId: string;
      fileId: string;
      revisionId?: string | null;
      operationId: string;
      artifactId: string;
      itemId?: string;
    };
  };
};
export async function loadPreview(
  ctx: Context,
  item: Page,
  remaining?: number,
) {
  const api = await ctx.client();
  const params = item.retrieval.params;
  if (!params.revisionId) throw unsupported("--revision");
  const data = await api("conversion.content", {
    ...params,
    revisionId: params.revisionId,
    deliveryStatus: true,
  });
  if (
    data.revisionId !== params.revisionId ||
    data.operationId !== params.operationId ||
    data.artifactId !== params.artifactId
  )
    throw new CliError("REVISION_MISMATCH", t("内容版本不匹配"), 6);
  if (data.deliveryStatus?.deliverable === false)
    throw new CliError(
      data.deliveryStatus.code ?? "PERMISSION_DENIED",
      t("没有可用预览产物"),
      5,
    );

  return fetchPreview(ctx, data, item.page, remaining);
}

export async function savePreviews(
  ctx: Context,
  items: Page[],
  output: string,
  single: boolean,
) {
  if (!output || (single && extname(output).toLowerCase() !== ".webp"))
    throw usage("--page N --output FILE.webp | --pages N-M --output DIR/");
  const completed: string[] = [];
  for (const item of items) {
    const path = single
      ? ctx.path(output)
      : join(
          ctx.path(output),
          "page-" + String(item.page).padStart(4, "0") + ".webp",
        );
    const params = item.retrieval.params;
    if (!params.revisionId) throw unsupported("--revision");
    if (ctx.opts.dryRun) {
      Object.assign(item, { planned_path: path });
      continue;
    }
    try {
      await availablePath(path);
      const { bytes, width, height } = await loadPreview(ctx, item);
      if (!single) await mkdir(dirname(path), { recursive: true });
      await writePreview(path, bytes);
      completed.push(path);
      Object.assign(item, {
        local_path: path,
        width,
        height,
        revision: params.revisionId,
        locator: { page: item.page },
        mime_type: "image/webp",
      });
    } catch (error) {
      if (completed.length)
        throw new CliError("PARTIAL_SAVE", t("批量操作部分成功"), 10, {
          completed,
          failed: path,
          page: item.page,
          code: (error as { code?: string }).code,
        });
      throw error;
    }
  }
}
