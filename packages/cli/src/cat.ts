import { createHash } from "node:crypto";
import type { Params, Result } from "@deckflow/sdk";
import type { DocumentRef } from "@deckflow/sdk/reference";
import { CliError, integer, usage, unsupported, type Context } from "./core.js";
import { t } from "./i18n.mjs";
import { invalidReadCursor, readCursorPayload } from "./read-cursor.js";
import {
  checkFormat,
  encodeReference,
  referenceBinding,
} from "./references.js";

type Options = Record<string, string | undefined>;
type Parsed = Result<"revision.parsed">;
type Item = Parsed["items"][number];
type Query = Params<"revision.parsed">;
type Row = { id: string; path: string };
function checkRange(range: string) {
  const [first, last = first, ...extra] = range.split(":");
  const position = (cell: string) => {
    const match = /^([A-Z]{1,3})([1-9]\d{0,6})$/.exec(cell);
    if (!match) throw usage("--range A1:B3");
    let col = 0;
    for (const c of match[1]) col = col * 26 + c.charCodeAt(0) - 64;
    return { col, row: Number(match[2]) };
  };
  const a = position(first);
  const b = position(last);
  if (
    extra.length ||
    a.row > b.row ||
    a.col > b.col ||
    b.row > 1048576 ||
    b.col > 16384 ||
    (b.row - a.row + 1) * (b.col - a.col + 1) > 1000000
  )
    throw usage("--range A1:B3");
}
export function validateCat(o: Options) {
  const line = o.line !== undefined || o.lines !== undefined;
  const page = o.page !== undefined || o.pages !== undefined;
  const time =
    o.at !== undefined || o.start !== undefined || o.end !== undefined;
  if (
    [line, page, time, o.sheet !== undefined, o.path !== undefined].filter(
      Boolean,
    ).length > 1 ||
    (o.page !== undefined && o.pages !== undefined) ||
    (o.table && o.chart) ||
    ((o.table || o.chart) && !o.page) ||
    (o.range !== undefined && !o.sheet && !o.table) ||
    (o.sheet !== undefined &&
      (!o.sheet.trim() ||
        o.sheet.length > 255 ||
        /[\x00-\x1f\x7f\p{Cs}]/u.test(o.sheet))) ||
    (o.source && (o.outline || page || time || o.sheet)) ||
    (o.outline &&
      (o.sheet ||
        o.table ||
        o.chart ||
        time ||
        line ||
        o.path !== undefined)) ||
    (o.format === "csv" && !o.sheet && !o.table) ||
    (o.path !== undefined && (o.cursor || o.limit))
  )
    throw usage(t("所选位置或输出格式不适用"));
  if (o.page !== undefined) integer(o.page, 1, 2147483647);
  if (o.pages !== undefined) {
    const [a, b] = o.pages.split("-").map(Number);
    if (!/^[1-9]\d{0,8}-[1-9]\d{0,8}$/.test(o.pages) || b < a || b - a >= 10000)
      throw usage("--pages N-M");
  }
  if (o.range !== undefined) {
    o.range = o.range.toUpperCase();
    checkRange(o.range);
  }
  if (time) {
    for (const key of ["at", "start", "end"]) {
      if (o[key] !== undefined) o[key] = o[key].replace(/s$/, "");
    }
    const valid = (v?: string) =>
      v !== undefined &&
      /^\d+(\.\d{1,3})?$/.test(v) &&
      Number.isFinite(Number(v));
    if (
      o.at !== undefined
        ? !valid(o.at) || o.start !== undefined || o.end !== undefined
        : !valid(o.start) || !valid(o.end) || Number(o.end) <= Number(o.start)
    )
      throw usage("--at SECONDS / --start SECONDS --end SECONDS");
  }
  if (
    o.path !== undefined &&
    !/^\$(?:\.[\p{L}_$][\p{L}\p{N}_$]*|\[(?:0|[1-9]\d*)\])*$/u.test(o.path)
  )
    throw usage("--path '$.items[0]'");
}

export function jsonNode(raw: string, path: string) {
  try {
    let node: unknown = JSON.parse(raw.replace(/^\uFEFF/, ""));
    for (const [, key, index] of path
      .slice(1)
      .matchAll(/\.([^.[\]]+)|\[(\d+)\]/gu)) {
      if (
        !node ||
        typeof node !== "object" ||
        Array.isArray(node) !== (index !== undefined) ||
        !Object.hasOwn(node, key ?? index)
      )
        throw Error();
      node = (node as Record<string, unknown>)[key ?? index];
    }
    return node;
  } catch {
    throw usage(t("JSON 路径不存在或内容无效"));
  }
}

export function usesParse(format: string, o: Options) {
  return Boolean(
    o.outline ||
    o.page ||
    o.pages ||
    o.sheet ||
    o.start ||
    o.at ||
    (format &&
      ![
        "text",
        "txt",
        "md",
        "markdown",
        "json",
        "html",
        "xml",
        "csv",
        "binary",
      ].includes(format)),
  );
}

// An unqualified path may resolve to either plain text or a parsed document.
// Check the wire format first, then bind to the actual representation.
export function catCursor(o: Options) {
  if (o.cursor === undefined) return;
  const data = readCursorPayload(o.cursor);
  const { key, offset, cursor, snapshot } = data;
  if (typeof key !== "string" || !/^[a-f0-9]{64}$/.test(key))
    invalidReadCursor();
  if (
    Object.keys(data).length === 2 &&
    typeof offset === "number" &&
    Number.isSafeInteger(offset) &&
    offset > 0 &&
    !usesParse("", o)
  )
    return { key, offset };
  if (
    Object.keys(data).length === 3 &&
    typeof cursor === "string" &&
    cursor &&
    typeof snapshot === "string" &&
    snapshot &&
    !o.source &&
    !o.lines &&
    !o.line
  )
    return { key, cursor, snapshot };
  invalidReadCursor();
}

export function location(o: Options) {
  return {
    ...(o.page ? { page: Number(o.page) } : {}),
    ...(o.pages ? { pages: o.pages } : {}),
    ...(o.sheet ? { sheet: o.sheet } : {}),
    ...(o.range ? { range: o.range } : {}),
    ...(o.table ? { table: Number(o.table) } : {}),
    ...(o.chart ? { chart: Number(o.chart) } : {}),
    ...(o.at ? { at: Number(o.at) } : {}),
    ...(o.start ? { start: Number(o.start), end: Number(o.end) } : {}),
  };
}

function render(item: Item, format: string, outline: boolean) {
  if (format === "csv") {
    if (!item.values) throw usage("--format csv");
    return item.values
      .map((v) =>
        /[",\r\n]/.test(v) ? '"' + v.replaceAll('"', '""') + '"' : v,
      )
      .join(",");
  }
  if (outline)
    return (
      (format === "markdown"
        ? "#".repeat(Math.min(6, item.level ?? 1)) + " "
        : "  ".repeat(Math.min(32, (item.level ?? 1) - 1))) + item.text
    );
  return item.text;
}

export async function parsedRef(
  ctx: Context,
  row: Row,
  revisionId: string,
  format: string,
  o: Options,
  input?: DocumentRef,
) {
  if (o.at || o.start) return null;
  const ref: DocumentRef = input
    ? { ...input, revisionId }
    : {
        ...(await referenceBinding(ctx)),
        fileId: row.id,
        revisionId,
        version: 1,
      };
  if (!ref.child && !ref.selectors) {
    if (o.page)
      ref.child = {
        kind: ["pptx", "key", "keynote"].includes(format) ? "slide" : "page",
        id: o.page,
      };
    if (o.chart) ref.selectors = { chart: o.chart };
    if (o.table)
      ref.selectors = { table: o.table, ...(o.range ? { cell: o.range } : {}) };
    if (o.pages) ref.selectors = { pages: o.pages };
    if (o.line || o.lines) ref.selectors = { lines: o.line ?? o.lines! };
    if (o.sheet) {
      ref.child = { kind: "sheet", id: o.sheet };
      if (o.range) ref.selectors = { cell: o.range };
    }
  }
  try {
    if (format) checkFormat(ref, format);
    return encodeReference(ref);
  } catch (error) {
    if (
      format === "xlsx" &&
      o.sheet &&
      error instanceof CliError &&
      error.code === "INVALID_REFERENCE"
    )
      return null;
    throw error;
  }
}

function failure(r: Parsed): never {
  const reasons = {
    not_ready: t("该版本没有已保存的解析结果"),
    processing: t("解析仍在进行，请稍后再读取"),
    failed: t("该版本解析失败或结果损坏"),
    unsupported: t("该格式不支持所选表示"),
    unavailable: t("该版本没有可用的选区或大纲"),
  };
  const status = Object.hasOwn(reasons, r.status)
    ? (r.status as keyof typeof reasons)
    : "unavailable";
  throw new CliError("PARSE_" + status.toUpperCase(), reasons[status], 2, {
    status,
    source: r.source,
    missing: r.missing,
    file_id: r.fileId,
    revision_id: r.revisionId,
  });
}

export async function readParsed(
  ctx: Context,
  row: Row,
  revisionId: string,
  format: string,
  o: Options,
  page: ReturnType<typeof catCursor>,
  input?: DocumentRef,
  write?: (chunk: string) => Promise<void>,
) {
  if (o.source || o.lines || o.line || o.path !== undefined)
    throw unsupported(t("所选位置或输出格式不适用"));
  const api = await ctx.client();
  const ref = await parsedRef(ctx, row, revisionId, format, o, input);
  const locator = location(o);
  const query: Query = {
    spaceId: await ctx.space(),
    fileId: row.id,
    revisionId,
    representation: o.outline ? "outline" : "body",
    ...locator,
    ...(o.limit ? { limit: Number(o.limit) } : {}),
    ...(ctx.opts.dryRun ? { dryRun: true } : {}),
  };
  const paged = o.limit !== undefined || o.cursor !== undefined;
  const key = createHash("sha256")
    .update(
      JSON.stringify([
        await ctx.apiUrl(),
        await ctx.credentialScope(),
        query.spaceId,
        row.id,
        revisionId,
        query.representation,
        locator,
        o.format ?? "text",
      ]),
    )
    .digest("hex");
  if (page && (!page.cursor || page.key !== key)) invalidReadCursor();
  let cursor = page?.cursor,
    snapshot = page?.snapshot;
  const items: Item[] = [];
  const locations: Omit<Item, "text" | "values">[] = [];
  const chunks: string[] = [];
  let response: Parsed;
  const sep = o.format === "csv" ? "\r\n" : "\n";
  let count = 0,
    scanBytes = 0;
  let expected: string | undefined;
  const seen = new Set<string>();
  const pdfBody = format === "pdf" && !o.outline && !o.table && !o.chart;
  const missingPages = new Set<number>();
  let lastPage = 0;
  do {
    response = await api("revision.parsed", { ...query, cursor }).catch(
      (error) => {
        if (o.scan && cursor && [400, 422].includes(error?.status))
          invalidReadCursor();
        throw error;
      },
    );
    if (response.fileId !== row.id || response.revisionId !== revisionId)
      throw new CliError("REVISION_MISMATCH", t("内容版本不匹配"), 6);
    if (
      !response.snapshot ||
      !Array.isArray(response.items) ||
      !response.coverage ||
      !Array.isArray(response.missing)
    )
      throw new CliError("TEXT_NOT_AVAILABLE", t("没有可读文本表示"));
    if (
      (snapshot && response.snapshot !== snapshot) ||
      (cursor &&
        (!Number.isSafeInteger(response.coverage.offset) ||
          response.coverage.offset < 1 ||
          response.nextCursor === cursor))
    )
      invalidReadCursor();
    snapshot = response.snapshot;
    if (
      !["ready", "empty", "partial"].includes(response.status) ||
      (response.status === "partial" &&
        (!response.coverage.returned || (o.page && !o.table)))
    )
      failure(response);
    // Coverage describes the whole selection, including missing items.
    // A cursor only pages through the available items.
    const { total, offset, returned } = response.coverage;
    const available = total - response.missing.length;
    const signature = JSON.stringify([
      response.status,
      response.source,
      total,
      response.missing,
    ]);
    const coverageError = () =>
      new CliError(
        "PARSE_COVERAGE_MISMATCH",
        t("解析结果的覆盖范围与返回内容不一致"),
        6,
        {
          file_id: row.id,
          revision_id: revisionId,
          coverage: response.coverage,
          missing: response.missing,
        },
      );
    // A preflight suppresses item bodies only. It keeps counts and the cursor.
    if (
      ![total, offset, returned].every(
        (n) => Number.isSafeInteger(n) && n >= 0,
      ) ||
      offset + returned > available ||
      (!cursor && offset !== 0) ||
      (expected !== undefined && expected !== signature) ||
      (response.status !== "partial" && response.missing.length > 0) ||
      (available > 0 && returned === 0) ||
      Boolean(response.nextCursor) !== offset + returned < available
    )
      throw coverageError();
    // Only PDF body records represent individual pages. Table rows and
    // outline entries, for example, can legitimately share the same page.
    if (pdfBody) {
      if (expected === undefined)
        for (const { page } of response.missing) {
          if (page === undefined) continue;
          if (!Number.isSafeInteger(page) || page < 1 || missingPages.has(page))
            throw coverageError();
          missingPages.add(page);
        }
      for (const { page } of response.items) {
        if (page === undefined) continue;
        if (
          !Number.isSafeInteger(page) ||
          page <= lastPage ||
          missingPages.has(page)
        )
          throw coverageError();
        lastPage = page;
      }
    }
    expected = signature;
    if (
      !ctx.opts.dryRun &&
      (response.items.length !== response.coverage.returned ||
        (!paged && response.coverage.offset !== count) ||
        (o.outline && response.source !== "outline") ||
        (o.sheet && response.source !== "worksheet") ||
        ((o.at || o.start) && response.source !== "transcript") ||
        (o.page && !response.items.length) ||
        response.items.some(
          (item) =>
            typeof item.text !== "string" ||
            (o.page && item.page !== Number(o.page)) ||
            (o.pages &&
              (!item.page ||
                item.page < Number(o.pages.split("-")[0]) ||
                item.page > Number(o.pages.split("-")[1]))) ||
            (o.sheet && item.sheet !== o.sheet) ||
            (o.at &&
              !(item.start! <= Number(o.at) && item.end! > Number(o.at))) ||
            (o.start &&
              !(item.start! < Number(o.end) && item.end! > Number(o.start))),
        ))
    )
      throw new CliError(
        "REFERENCE_MISMATCH",
        t("所选位置或输出格式不适用"),
        6,
      );
    if (!count && response.status === "partial" && !ctx.opts.json)
      process.stderr.write(
        JSON.stringify({
          file_id: row.id,
          revision_id: revisionId,
          path: row.path,
          status: response.status,
          missing: response.missing,
        }) + "\n",
      );
    if (ctx.opts.dryRun) break;
    for (const item of response.items) {
      if (o.scan && (scanBytes += Buffer.byteLength(item.text)) > 67108864)
        throw usage(t("已达到正文匹配预算，请缩小选区"));
      if (ctx.opts.json && o.format !== "json") {
        const { text: _, values: __, ...position } = item;
        locations.push(position);
      }
      if (o.format === "json") items.push(item);
      else {
        const chunk =
          (count ? sep : "") + render(item, o.format ?? "text", !!o.outline);
        if (write) await write(chunk);
        else chunks.push(chunk);
      }
      count++;
    }
    cursor = response.nextCursor ?? undefined;
    if (cursor && (seen.has(cursor) || !response.items.length))
      throw usage(t("无效或范围不符的 cursor"));
    if (cursor) seen.add(cursor);
  } while (cursor && !paged);
  const next_cursor =
    paged && response.nextCursor
      ? Buffer.from(
          JSON.stringify({ key, snapshot, cursor: response.nextCursor }),
        ).toString("base64url")
      : null;
  if (o.format === "json" && !ctx.opts.dryRun && !o.scan)
    chunks.push(JSON.stringify(items));
  return {
    file_id: row.id,
    revision: revisionId,
    revision_id: revisionId,
    path: row.path,
    ref,
    locator: Object.keys(locator).length ? locator : null,
    source: response.source,
    ...(o.scan ? { source_format: format } : {}),
    ...(o.scan && !ctx.opts.dryRun
      ? { scan_items: items, scan_bytes: scanBytes }
      : {}),
    status: response.status,
    snapshot,
    ...(locations.length ? { locations } : {}),
    coverage: paged
      ? response.coverage
      : {
          ...response.coverage,
          returned: ctx.opts.dryRun
            ? response.coverage.total - response.missing.length
            : count,
          offset: 0,
        },
    missing: response.missing,
    next_cursor,
    ...(ctx.opts.dryRun ? { dry_run: true } : {}),
    text_chunks: ctx.opts.dryRun ? undefined : chunks,
  };
}
