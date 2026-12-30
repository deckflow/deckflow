import { createHash, createHmac } from "node:crypto";
import { mkdir } from "node:fs/promises";
import { extname, join } from "node:path";
import type { Result } from "@deckflow/sdk";
import type { Command } from "commander";
import { type Context, CliError, integer, unsupported, usage } from "./core.js";
import { parsedRef, validateCat } from "./cat.js";
import { t } from "./i18n.mjs";
import {
  availablePath,
  fetchPreview,
  imageLimit,
  writePreview,
} from "./preview.js";
import { invalidReadCursor, readCursorPayload } from "./read-cursor.js";
import { file, type ObjectRow, type Options } from "./runtime.js";
import type { checkGrid } from "./grid.js";

type Grid = ReturnType<typeof checkGrid>;
type Batch = Result<"file.previews">;
type Image = Batch["items"][number];

export function frameOptions(c: Command) {
  return c
    .option("--grid <COLSxROWS>", t("将已有预览合成带页码的本地概览，例如 4x4"))
    .option("--line <n>", t("读取原文行号，从 1 开始"))
    .option("--lines <N-M>", t("原文行区间，包含两端"))
    .option("--sheet <name>", t("指定工作表名称"))
    .option("--range <A1:B3>", t("选择工作表中的 A1 区域"))
    .option("--at <seconds>", t("定位到媒体中的指定秒数，例如 35s"))
    .option("--start <seconds>", t("媒体起点秒数，包含起点"))
    .option("--end <seconds>", t("媒体终点秒数，不含终点"))
    .option("--interval <seconds>", t("视频取帧间隔，单位秒"))
    .option("--path <path>", t("选择 JSON 节点，例如 $.items[0]"))
    .option("--artboard <name>", t("选择已有预览的画板"))
    .option("--angle <degrees>", t("选择已有预览的角度"))
    .option("--entry <path>", t("ZIP 条目仅可通过 ls 列举"));
}

const coordinates = [
  "line",
  "lines",
  "sheet",
  "range",
  "at",
  "start",
  "end",
  "interval",
  "path",
  "artboard",
  "angle",
];
export function positioned(o: Options) {
  return coordinates.some((k) => o[k] !== undefined);
}
export function validatePreviewRevision(o: Options) {
  if (o.revision !== undefined && !/^[A-Za-z0-9_-]{1,64}$/.test(o.revision))
    throw usage("--revision");
}

// A document-level reference must not stand in for an unsupported selection.
export function previewRef(...args: Parameters<typeof parsedRef>) {
  const [, , , format, o] = args;
  if (
    o.path ||
    o.artboard ||
    o.angle ||
    ((o.page || o.pages) && !format) ||
    ((o.line || o.lines) &&
      !["text", "txt", "md", "markdown", "json"].includes(format))
  )
    return null;
  return parsedRef(...args);
}

export function validateFrames(o: Options) {
  validatePreviewRevision(o);
  if (o.url && o.cursor !== undefined) throw usage("--url / --cursor");
  if (o.page !== undefined || o.pages !== undefined) {
    validateCat({ page: o.page, pages: o.pages });
    if (o.page !== undefined) o.page = String(Number(o.page));
  }
  if (o.entry !== undefined) throw unsupported(t("ZIP 条目仅可通过 ls 列举"));
  if (!positioned(o)) return;
  if (
    o.url ||
    o.grid !== undefined ||
    o.page !== undefined ||
    o.pages !== undefined ||
    coordinates.some((k) => o[k] !== undefined && !o[k]?.trim())
  )
    throw usage(t("所选位置或输出格式不适用"));
  const groups = [
    o.line,
    o.lines,
    o.sheet,
    o.at,
    o.start,
    o.path,
    o.artboard,
    o.angle,
  ].filter((v) => v !== undefined);
  if (groups.length !== 1) throw usage(t("所选位置或输出格式不适用"));
  const copy: Options = { ...o, limit: undefined, cursor: undefined };
  validateCat(copy);
  for (const k of ["at", "start", "end", "range"])
    if (copy[k] !== undefined) o[k] = copy[k];
  for (const k of ["at", "start", "end"])
    if (o[k] !== undefined && !Number.isSafeInteger(milliseconds(o[k]!)))
      throw usage("--" + k);
  if (o.interval !== undefined) {
    o.interval = o.interval.replace(/s$/, "");
    if (
      !o.start ||
      !/^\d+(\.\d{1,3})?$/.test(o.interval) ||
      !(milliseconds(o.interval) > 0) ||
      !Number.isSafeInteger(milliseconds(o.interval))
    )
      throw usage("--start S --end S --interval N");
  }
  if (o.line) o.line = String(integer(o.line, 1));
  if (o.lines) {
    const [from, to] = o.lines.split("-").map(Number);
    if (!/^[1-9]\d{0,8}-[1-9]\d{0,8}$/.test(o.lines) || from > to)
      throw usage("--lines N-M");
  }
  if (o.angle && !/^-?\d{1,3}(\.\d{1,3})?$/.test(o.angle))
    throw usage("--angle");
}
function milliseconds(s: string) {
  return Math.round(Number(s) * 1000);
}
const digest = (obj: unknown) =>
  createHash("sha256").update(JSON.stringify(obj)).digest("hex");

function previewCursor(token: string) {
  const [body, mac, ...extra] = token.split(".");
  if (extra.length || !mac || !/^[A-Za-z0-9_-]{43}$/.test(mac))
    invalidReadCursor();
  const data = readCursorPayload(body);
  const { binding, offset, snapshot, revision } = data;
  if (
    Object.keys(data).length !== 4 ||
    typeof binding !== "string" ||
    !/^[a-f0-9]{64}$/.test(binding) ||
    typeof offset !== "number" ||
    !Number.isSafeInteger(offset) ||
    offset < 1 ||
    typeof snapshot !== "string" ||
    !/^[a-f0-9]{64}$/.test(snapshot) ||
    typeof revision !== "string" ||
    !revision
  )
    invalidReadCursor();
  return { body, mac, binding, offset, snapshot, revision };
}

export async function preparePreview(ctx: Context, path: string, o: Options) {
  const pinned = o.cursor === undefined ? undefined : previewCursor(o.cursor);
  const key = await ctx.credentialScope();
  const sign = (data: string) =>
    createHmac("sha256", key).update(data).digest("base64url");
  if (pinned && pinned.mac !== sign(pinned.body)) invalidReadCursor();
  const row = await file(ctx, path);
  const binding = digest([
    await ctx.apiUrl(),
    await ctx.space(),
    row.id,
    o.revision,
    o.page,
    o.pages,
    ...coordinates.map((k) => o[k]),
  ]);
  if (pinned && pinned.binding !== binding) invalidReadCursor();
  const revision = pinned?.revision ?? o.revision ?? row.currentRevisionId;
  const offset = pinned?.offset ?? 0,
    limit = integer(o.limit ?? "50", 1, 100);
  function batch<T>(items: T[], snapshot: string) {
    if (pinned && (pinned.snapshot !== snapshot || offset >= items.length))
      invalidReadCursor();
    const next = offset + limit;
    const body = Buffer.from(
      JSON.stringify({ binding, revision, snapshot, offset: next }),
    ).toString("base64url");
    return {
      items: items.slice(offset, next),
      next_cursor: next < items.length ? body + "." + sign(body) : null,
    };
  }
  return { row, revision, pinned, batch };
}
type Paging = Awaited<ReturnType<typeof preparePreview>>;

function checkLocation(format: string, mime: string, o: Options) {
  const audio = format === "audio" || mime.startsWith("audio/");
  const video = format === "video" || mime.startsWith("video/");
  const pages = ["pptx", "pdf", "keynote", "key", "docx"].includes(format);
  if (
    ((o.page || o.pages) && !pages) ||
    (o.sheet && format !== "xlsx") ||
    ((o.line || o.lines) &&
      ![
        "txt",
        "text",
        "md",
        "markdown",
        "html",
        "json",
        "csv",
        "tsv",
        "xml",
      ].includes(format)) ||
    (o.path && !["json", "txt", "text"].includes(format)) ||
    ((o.at || o.start) && !audio && !video) ||
    (o.artboard && !["ai", "psd", "sketch", "fig", "svg"].includes(format)) ||
    (o.angle && !["obj", "stl", "gltf", "glb", "usdz"].includes(format)) ||
    format === "zip"
  )
    throw unsupported(t("该版本不支持指定的查看位置"));
  if (o.start && video && !o.interval)
    throw usage("--start S --end S --interval N");
  if (o.interval && !video) throw usage("--interval");
  return { audio, video, pages };
}

function noFrame(reason: string): never {
  throw new CliError(
    "PREVIEW_NOT_AVAILABLE",
    t("该选区没有对应的已有预览"),
    2,
    { reason },
  );
}
const changed = () => new CliError("PREVIEW_OUTDATED", t("预览版本已变化"), 6);
function identity(item: Image) {
  return [
    item.artifactId,
    item.itemId,
    item.ordinal,
    item.locator,
    item.sha256,
    item.bytes,
    item.mediaType,
  ];
}
function matches(image: Image, o: Options, audio: boolean) {
  const loc = image.locator;
  if (loc.hidden === true || loc.visible === false || loc.failed === true)
    return false;
  if (o.sheet)
    return loc.sheetName === o.sheet && (!o.range || loc.range === o.range);
  if (o.path) return loc.jsonPath === o.path;
  if (o.artboard) return loc.artboard === o.artboard;
  if (o.angle) return loc.angle === Number(o.angle);
  if (o.line || o.lines) {
    const [from, to = from] = (o.lines ?? o.line!).split("-").map(Number);
    return (
      typeof loc.lineStart === "number" &&
      typeof loc.lineEnd === "number" &&
      loc.lineStart <= from &&
      loc.lineEnd >= to
    );
  }
  if (o.start && audio)
    return (
      loc.waveform === true &&
      loc.startMs === milliseconds(o.start) &&
      loc.endMs === milliseconds(o.end!)
    );
  if (o.at) return loc.timeMs === milliseconds(o.at);
  if (o.interval)
    return (
      typeof loc.timeMs === "number" &&
      loc.timeMs >= milliseconds(o.start!) &&
      loc.timeMs < milliseconds(o.end!) &&
      (loc.timeMs - milliseconds(o.start!)) % milliseconds(o.interval) === 0
    );
  return true;
}

function pageRange(o: Options) {
  const [from, to = from] = (o.page ?? o.pages ?? "").split("-").map(Number);
  return { from, to };
}

// URLs are short-lived credentials. They are neither printed nor bound into cursors.
// Re-fetch the authorized row before using the URL to save its exact image.
export async function savedFrames(
  ctx: Context,
  row: ObjectRow,
  format: string,
  mime: string,
  o: Options,
  paging: Paging,
  ref: string | null | undefined,
  grid?: Grid,
) {
  const { audio, pages } = checkLocation(format, mime, o);
  const { from, to } = pageRange(o);
  const api = await ctx.client();
  const revisionId = paging.revision!;
  const query = {
    spaceId: await ctx.space(),
    fileId: row.id,
    revisionId,
    mode: "detail" as const,
  };
  const images: Image[] = [];
  let first: Batch | undefined;
  for (let offset = 0; offset < 600;) {
    const result = await api("file.previews", {
      ...query,
      offset,
      limit: 100,
    }).catch((error) => {
      const { status, code } = error as { status?: number; code?: string };
      if (
        !offset &&
        pages &&
        ((status === 404 && !code) || status === 405 || status === 501)
      )
        return undefined;
      throw error;
    });
    if (!result?.status && pages && !offset) return;
    if (!result || result.revisionId !== revisionId) throw changed();
    if (
      first &&
      (first.operationId !== result.operationId || first.count !== result.count)
    )
      throw changed();
    if (result.status !== "ready" || !result.items.length)
      noFrame(result.status);
    if (!result.operationId || result.count > 600 || result.items.length > 100)
      throw unsupported("600 / 100");
    first ??= result;
    images.push(...result.items);
    offset += result.items.length;
    if (offset >= result.count) break;
  }
  if (!first || first.count !== images.length) throw changed();
  const operation = first.operationId;
  const snapshot = digest([
    operation,
    first.partial,
    first.sourcePageCount,
    images.map(identity),
  ]);
  const entries = images
    .map((item, index) => ({ item, index }))
    .filter(({ item }) => matches(item, o, audio));
  const missing: ({ from: number; to: number } | { at: number })[] = [];
  let selected = entries;
  if (o.page || o.pages) {
    if (first.sourcePageCount != null && to > first.sourcePageCount)
      throw usage(t("页码超出范围"));
    selected = entries
      .filter(({ item }) => {
        const p = item.locator.page;
        return (
          typeof p === "number" &&
          Number.isSafeInteger(p) &&
          p >= from &&
          p <= to
        );
      })
      .sort(
        (a, b) => Number(a.item.locator.page) - Number(b.item.locator.page),
      );
    let next = from;
    for (const { item } of selected) {
      const page = Number(item.locator.page);
      if (page < next) throw changed();
      if (page > next) missing.push({ from: next, to: page - 1 });
      next = page + 1;
    }
    if (next <= to) missing.push({ from: next, to });
  } else if ((o.at || (o.start && audio)) && entries.length > 1) {
    throw changed();
  } else if (o.interval) {
    const start = milliseconds(o.start!),
      end = milliseconds(o.end!),
      step = milliseconds(o.interval);
    if ((end - start) / step > 10000) throw usage("--interval");
    const times = new Set(entries.map(({ item }) => item.locator.timeMs));
    if (times.size !== entries.length) throw changed();
    selected.sort(
      (a, b) => Number(a.item.locator.timeMs) - Number(b.item.locator.timeMs),
    );
    for (let at = start; at < end; at += step)
      if (!times.has(at)) missing.push({ at: at / 1000 });
  }
  const batch = paging.batch(selected, snapshot);
  if (!selected.length) noFrame("selection_missing");
  const metadata = batch.items.map(({ item, index }) => ({
    page: typeof item.locator.page === "number" ? item.locator.page : undefined,
    artifact_id: item.artifactId,
    item_id: item.itemId,
    revision: revisionId,
    locator: item.locator,
    mime_type: item.mediaType,
    width: item.locator.width,
    height: item.locator.height,
    retrieval: {
      method: "file.previews",
      params: { ...query, offset: index, limit: 1 },
    },
  }));
  async function get(entry: (typeof metadata)[number], remaining?: number) {
    const p = entry.retrieval.params;
    const fresh = await api("file.previews", p);
    const image = fresh.items[0];
    if (
      fresh.revisionId !== revisionId ||
      fresh.operationId !== operation ||
      fresh.status !== "ready" ||
      fresh.count !== images.length ||
      !image ||
      digest(identity(image)) !== digest(identity(images[p.offset]))
    )
      throw changed();
    const frame = await fetchPreview(ctx, image, entry.page, remaining);
    if (
      (entry.width != null && entry.width !== frame.width) ||
      (entry.height != null && entry.height !== frame.height)
    )
      throw changed();
    Object.assign(entry, {
      width: frame.width,
      height: frame.height,
      bytes: frame.bytes.length,
    });
    return frame;
  }
  let overview;
  if (grid) {
    const { inputLimit, makeGrid } = await import("./grid.js");
    let bytes = 0;
    for (const { item } of selected) {
      if (
        item.bytes == null ||
        item.bytes > imageLimit ||
        Number(item.locator.width) > 1280 ||
        Number(item.locator.height) > 1280
      )
        throw unsupported("WebP / 1280px / 8 MiB");
      bytes += item.bytes;
    }
    if (bytes > inputLimit) throw usage(t("选区超过概览容量，请缩小页码范围"));
    const tiles = metadata.map((item) => ({ ...item, page: item.page! }));
    overview = await makeGrid(ctx, grid, tiles, get);
  } else if (o.output) {
    const single = !!(
      o.page ||
      o.at ||
      (o.start && audio) ||
      (!o.pages && !o.interval && selected.length === 1)
    );
    if (single && extname(o.output).toLowerCase() !== ".webp")
      throw usage("--output FILE.webp");
    const completed: string[] = [];
    for (const entry of metadata) {
      const suffix = entry.page
        ? "page-" + String(entry.page).padStart(4, "0")
        : "preview-" +
          String(entry.retrieval.params.offset + 1).padStart(4, "0");
      const path = single
        ? ctx.path(o.output)
        : join(ctx.path(o.output), suffix + ".webp");
      if (ctx.opts.dryRun) {
        Object.assign(entry, { planned_path: path });
        continue;
      }
      try {
        await availablePath(path);
        const { bytes } = await get(entry);
        if (!single) await mkdir(ctx.path(o.output), { recursive: true });
        await writePreview(path, bytes);
        completed.push(path);
        Object.assign(entry, { local_path: path });
      } catch (error) {
        if (completed.length)
          throw new CliError("PARTIAL_SAVE", t("批量操作部分成功"), 10, {
            completed,
            failed: path,
            page: entry.page,
            code: (error as { code?: string }).code,
          });
        throw error;
      }
    }
  }
  if (missing.length && !ctx.opts.json)
    process.stderr.write(
      t("部分位置缺少预览：{0}", [JSON.stringify(missing)]) + "\n",
    );
  return {
    file_id: row.id,
    path: row.path,
    revision: revisionId,
    ref,
    viewer_url: null,
    status:
      missing.length || (!positioned(o) && !o.page && !o.pages && first.partial)
        ? "partial"
        : "ready",
    ...(o.page || o.pages
      ? { requested: { from, to }, total_pages: first.sourcePageCount ?? null }
      : {}),
    coverage: selected.map(({ item }) => item.locator.page ?? item.locator),
    missing,
    pages: metadata,
    items: metadata,
    next_cursor: batch.next_cursor,
    overview,
    snapshot,
  };
}
