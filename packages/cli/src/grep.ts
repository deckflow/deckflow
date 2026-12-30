import {
  type Seek,
  type ParsedSeek,
  type Tail,
  cacheLimit,
  signature,
  suffix,
  verifiedText,
} from "./grep-resume.js";
import { RE2JS } from "re2js";
import { createHash } from "node:crypto";
import type { Result } from "@deckflow/sdk";
import { catCursor, parsedRef, readParsed, validateCat } from "./cat.js";
import { CliError, type Context, integer, unsupported, usage } from "./core.js";
import { collectionFilters, requireCollectionSupport } from "./filters.js";
import { t } from "./i18n.mjs";
import { invalidReadCursor, readCursorPayload } from "./read-cursor.js";
import { isContainerReference, readInput } from "./references.js";
import { pagination, file, type Options, type ObjectRow } from "./runtime.js";

type TextInput = Awaited<ReturnType<typeof readInput>>;
type Scan = (
  ctx: Context,
  input: TextInput,
  stream: boolean,
  row?: ObjectRow,
  range?: Tail,
  resume?: boolean,
) => Promise<{
  file_id: string;
  tail?: Tail;
  verified_size?: number;
  cache_hit?: boolean;
  revision_id?: string | null;
  text_chunks?: string[];
  source: string;
  source_format?: string;
  snapshot?: string;
  status?: string;
  missing?: unknown[];
  ref?: string | null;
  coverage?: Result<"revision.parsed">["coverage"];
  scan_items?: Item[];
  scan_bytes?: number;
  next_cursor?: string | null;
}>;
type Item = Result<"revision.parsed">["items"][number];
export function validateGrepCursor(token?: string, fileOnly = false) {
  if (token === undefined) return;
  const data = readCursorPayload(token);
  const indexed = "cursor" in data;
  const seek = "seek" in data;
  if (
    seek &&
    (indexed ||
      typeof data.mac !== "string" ||
      !data.seek ||
      typeof data.seek !== "object")
  )
    invalidReadCursor();
  if (
    typeof data.key !== "string" ||
    !/^[A-Za-z0-9_-]{43}$/.test(data.key) ||
    Object.keys(data).length !== (indexed ? 3 : seek ? 4 : 2) ||
    typeof data.offset !== "number" ||
    !Number.isSafeInteger(data.offset) ||
    data.offset < (indexed ? 0 : 1) ||
    (indexed && (fileOnly || typeof data.cursor !== "string" || !data.cursor))
  )
    invalidReadCursor();
}
export function explicitSelection(path: string, o: Options) {
  return (
    (/^deckflow:/i.test(path) && !isContainerReference(path)) ||
    [
      "revision",
      "line",
      "lines",
      "page",
      "pages",
      "sheet",
      "table",
      "chart",
      "range",
      "at",
      "start",
      "end",
    ].some((k) => o[k] !== undefined)
  );
}
function expression(query: string, o: Options) {
  if (query.length > 512) throw usage("grep <query>");
  try {
    return RE2JS.compile(
      o.literal ? RE2JS.quote(query) : query,
      o.ignoreCase ? RE2JS.CASE_INSENSITIVE : 0,
    );
  } catch {
    throw new CliError("REGEX_UNSUPPORTED", "RE2", 2);
  }
}
function lineBounds(o: Options) {
  if (o.line !== undefined && o.lines !== undefined)
    throw usage("--line / --lines");
  if (o.lines !== undefined && !/^[1-9]\d*-[1-9]\d*$/.test(o.lines))
    throw usage("--lines N-M");
  if (o.lines === undefined && o.line === undefined) return;
  const [start, end] = (o.lines ?? "").split("-");
  const line = integer(o.line ?? start, 1);
  return { line, last: integer(o.line ?? end, line) };
}
function sourceLines(text: string, bounds: ReturnType<typeof lineBounds>) {
  if (!bounds) return { text, line: 1 };
  const { line, last } = bounds;
  const lines = text.match(/[^\n]*\n|[^\n]+$/g) ?? [];
  if (last > lines.length) throw usage(t("行号超出范围"));
  return { text: lines.slice(line - 1, last).join(""), line };
}
function advance(
  text: string,
  from: number,
  to: number,
  cp: number,
  line: number,
) {
  for (let j = from; j < to; j++) {
    const unit = text.charCodeAt(j);
    if (unit === 10) line++;
    if (unit < 0xdc00 || unit > 0xdfff) cp++;
  }
  return { cp, line };
}
type Page = Awaited<ReturnType<Scan>>;
const digest = (value: unknown) =>
  createHash("sha256").update(JSON.stringify(value)).digest("base64url");
function firstChunk(o: Options, seek?: Seek) {
  const minimum = seek?.parsed ? seek.part - seek.parsed.offset + 1 : 0;
  return String(
    Math.max(minimum, 20, Math.min(100, 2 * integer(o.limit ?? "50", 1, 100))),
  );
}

async function* partsForScan(
  ctx: Context,
  first: Page,
  row: ObjectRow,
  input: TextInput,
  seek: Seek | undefined,
  selected: ReturnType<typeof sourceLines> | undefined,
  scan: { offset: number; fetched: number; inspected: number; bytes: number },
  full: () => boolean,
) {
  if (selected) {
    if (seek?.parsed || (seek && seek.part !== 0)) invalidReadCursor();
    yield {
      part: { text: selected.text } as Item,
      index: 0,
      checkpoint: undefined,
    };
    return;
  }
  const anchor = seek?.parsed;
  const options = input.options;
  const revision = options.revision;
  const format = first.source_format;
  if (!revision || format === undefined) invalidReadCursor();
  const pdfBody = format === "pdf" && !options.table && !options.chart;
  let current = first;
  let cursor = anchor?.cursor;
  let offset = anchor?.offset ?? 0;
  let prefixBytes = anchor?.prefixBytes ?? 0;
  let lastPage = anchor?.lastPage ?? 0;
  const shapeOf = (p: Page) =>
    digest([p.source, p.source_format, p.status, p.coverage?.total, p.missing]);
  const shape = shapeOf(first);
  const seen = new Set<string>();
  if (cursor) seen.add(cursor);
  if (
    anchor &&
    (!seek ||
      !first.scan_items ||
      anchor.shape !== shape ||
      anchor.snapshot !== first.snapshot ||
      seek.part < offset ||
      seek.part >= offset + first.scan_items.length)
  )
    invalidReadCursor();
  let lookahead = false;
  for (;;) {
    const {
      coverage,
      scan_items: parts,
      scan_bytes: bytes,
      snapshot,
    } = current;
    if (
      !snapshot ||
      !coverage ||
      coverage.offset !== offset ||
      !parts ||
      bytes === undefined ||
      shapeOf(current) !== shape
    )
      invalidReadCursor();
    if (prefixBytes + bytes > 67108864)
      throw usage(t("已达到正文匹配预算，请缩小选区"));
    scan.fetched += parts.length;
    scan.bytes += bytes;
    const startPage = lastPage;
    for (const [local, part] of parts.entries()) {
      if (pdfBody && part.page !== undefined) {
        if (part.page <= lastPage)
          throw new CliError(
            "PARSE_COVERAGE_MISMATCH",
            t("解析结果的覆盖范围与返回内容不一致"),
            6,
          );
        lastPage = part.page;
      }
      const index = offset + local;
      if (seek && index < seek.part) continue;
      if (anchor && index === seek?.part && digest(part) !== anchor.itemDigest)
        invalidReadCursor();
      scan.inspected++;
      yield {
        part,
        index,
        checkpoint: (): ParsedSeek => ({
          cursor,
          offset,
          prefixBytes,
          lastPage: startPage,
          snapshot,
          shape,
          itemDigest: digest(part),
        }),
      };
    }
    if (!current.next_cursor) return;
    prefixBytes += bytes;
    offset += parts.length;
    cursor = current.next_cursor;
    if (seen.has(cursor)) invalidReadCursor();
    seen.add(cursor);
    // A full result only needs one more match. If that record misses,
    // resume full chunks instead of fetching a sparse tail item by item.
    const limit = full() && !lookahead ? "1" : "100";
    lookahead ||= full();
    const next = { ...options, limit, cursor };
    current = await readParsed(
      ctx,
      row,
      revision,
      format,
      next,
      catCursor(next),
      input.ref,
    );
  }
}

export async function selectedMatches(
  ctx: Context,
  query: string,
  path: string,
  o: Options,
  read: Scan,
  resolved?: ObjectRow,
) {
  validateGrepCursor(o.cursor, true);
  const expressionForQuery = expression(query, o);
  const conditions = collectionFilters(o);
  const input = await readInput(
    ctx,
    path,
    { ...o, format: "json", cursor: undefined, limit: undefined, scan: "grep" },
    "cat",
  );
  const options = input.options;
  validateCat(options);
  const bounds = lineBounds(options);
  if (options.revision !== undefined && !options.revision.trim())
    throw usage(t("无效对象 ID"));
  const row = resolved ?? (await file(ctx, input.path));
  const revision = options.revision ?? row.currentRevisionId;
  if (!revision)
    throw new CliError("CONTENT_NOT_AVAILABLE", t("文件尚无可下载版本"), 6);
  options.revision = revision;
  const mode = o.literal ? "literal" : "regex";
  if (conditions) {
    await requireCollectionSupport(ctx, conditions);
    const result = await (
      await ctx.client()
    )("file.discover", {
      spaceId: await ctx.space(),
      fileId: row.id,
      ...conditions,
      limit: 1,
    });
    if (!result?.snapshot || !Array.isArray(result.items))
      throw unsupported(t("当前服务未提供授权成员枚举"));
    if (!result.items.some((r) => r.kind === "file" && r.id === row.id)) {
      if (o.cursor !== undefined) throw usage(t("无效或范围不符的 cursor"));
      return {
        items: [],
        next_cursor: null,
        coverage: "complete",
        retrieval_mode: mode,
        excluded: true,
      };
    }
  }
  const cursor = o.cursor ? readCursorPayload(o.cursor) : undefined;
  const seek = cursor?.seek as Seek | undefined;
  const secret = await ctx.credentialScope();
  if (
    seek &&
    cursor &&
    signature(secret, String(cursor.key), Number(cursor.offset), seek) !==
      cursor.mac
  )
    invalidReadCursor();
  const binding = [
    await ctx.apiUrl(),
    await ctx.space(),
    secret,
    row.id,
    revision,
  ];
  const queryKey = (snapshot?: string) =>
    digest([
      ...binding,
      snapshot,
      query,
      mode,
      conditions,
      o.ignoreCase,
      options,
    ]);
  if (seek?.parsed && cursor?.key !== queryKey(seek.parsed.snapshot))
    invalidReadCursor();
  const data = await read(
    ctx,
    {
      ...input,
      path: "id:" + row.id,
      options: {
        ...options,
        limit: ctx.opts.dryRun ? undefined : firstChunk(o, seek),
        cursor: seek?.parsed?.cursor,
      },
    },
    false,
    row,
    seek?.tail,
    !!seek,
  );
  if (data.file_id !== row.id || data.revision_id !== revision)
    throw new CliError("REVISION_MISMATCH", t("内容版本不匹配"), 6);
  if (!data.text_chunks)
    return { ...data, dry_run: true, retrieval_mode: mode };
  const original = data.source === "original_text";
  const body = original ? data.text_chunks.join("") : "";
  const selected = original ? sourceLines(body, bounds) : undefined;
  const key = queryKey(data.snapshot);
  const { limit, offset } = pagination(o, key);
  const items = [];
  let skip = seek ? 0 : offset;
  let next_cursor: string | null = null;
  const base = data.tail?.units ?? 0;
  const scan = {
    offset: data.coverage?.offset ?? 0,
    fetched: 0,
    inspected: 0,
    bytes: 0,
  };
  const parts = partsForScan(
    ctx,
    data,
    row,
    input,
    seek,
    selected,
    scan,
    () => items.length === limit,
  );
  let elapsed = 0;
  let partial = data.status === "partial",
    budget = false;
  outer: for await (const { part, index, checkpoint } of parts) {
    const started = performance.now();
    if (elapsed > 3000) {
      budget = partial = true;
      break;
    }
    const matcher = expressionForQuery.matcher(part.text);
    const here = seek?.part === index ? seek : undefined;
    let prev = here ? here.prev - base : 0,
      cp = here?.cp ?? 0,
      line = here?.line ?? selected?.line ?? 1;
    if (prev < 0 || prev > part.text.length) invalidReadCursor();
    let from: number | undefined = prev;
    while (matcher.find(from)) {
      from = undefined;
      if (elapsed + performance.now() - started > 3000) {
        budget = partial = true;
        break outer;
      }
      const a = matcher.start(),
        b = matcher.end();
      const { cp: start, line: first } = advance(part.text, prev, a, cp, line);
      const match = part.text.slice(a, b);
      ({ cp, line } = advance(part.text, a, b, start, first));
      prev = b;
      if (!match) continue;
      if (skip) {
        skip--;
        continue;
      }
      if (items.length === limit) {
        const next: Seek = {
          part: index,
          ...(checkpoint ? { parsed: checkpoint() } : {}),
          prev: a + base,
          cp: start,
          line: first,
        };
        if (
          original &&
          data.snapshot &&
          data.verified_size !== undefined &&
          !bounds &&
          data.verified_size > cacheLimit
        )
          next.tail = suffix(part.text, a, data.tail, data.snapshot);
        const n = offset + items.length;
        next_cursor = Buffer.from(
          JSON.stringify({
            key,
            offset: n,
            seek: next,
            mac: signature(secret, key, n, next),
          }),
        ).toString("base64url");
        break outer;
      }
      const last = Math.max(first, line - (match.endsWith("\n") ? 1 : 0));
      const lines = first === last ? String(first) : first + "-" + last;
      const position = original
        ? { lines }
        : part.page
          ? { page: part.page, row: part.row }
          : part.sheet
            ? { sheet: part.sheet, row: part.row }
            : part.start !== undefined
              ? { start: part.start, end: part.end }
              : { ordinal: part.ordinal ?? index + 1 };
      const ref = original
        ? await parsedRef(
            ctx,
            row,
            revision,
            data.source_format ?? String(row.format),
            { lines },
          )
        : part.page
          ? await parsedRef(
              ctx,
              row,
              revision,
              data.source_format ?? String(row.format),
              {
                page: String(part.page),
                table: options.table,
                chart: options.chart,
                range: options.range,
              },
            )
          : part.sheet
            ? await parsedRef(
                ctx,
                row,
                revision,
                data.source_format ?? String(row.format),
                { sheet: part.sheet, range: options.range },
              )
            : (data.ref ?? null);
      const location = {
        ...position,
        span: {
          start,
          end: cp,
          unit: "unicode_code_point",
          origin: 0,
          end_exclusive: true,
          relative_to: "selection_item",
        },
      };
      let left = Math.max(0, a - 80),
        right = b + 80;
      if (left && /[\uDC00-\uDFFF]/.test(part.text[left])) left--;
      if (right < part.text.length && /[\uDC00-\uDFFF]/.test(part.text[right]))
        right++;
      const snippet = part.text.slice(left, right);
      const hit = {
        fileId: row.id,
        revisionId: revision,
        location,
        evidence: { snippet, matchedText: match },
      };
      items.push({
        hit,
        ref,
        file_id: row.id,
        revision_id: revision,
        path: row.path,
        source: data.source,
        matched_text: match,
        snippet,
        location,
        retrieval_mode: mode,
      });
      if (offset + items.length >= 10000) {
        budget = true;
        partial = true;
        break outer;
      }
    }
    elapsed += performance.now() - started;
  }
  if (!next_cursor && elapsed > 3000) budget = partial = true;
  if (
    next_cursor &&
    original &&
    data.snapshot &&
    !data.cache_hit &&
    data.verified_size !== undefined &&
    data.verified_size <= cacheLimit
  ) {
    await (
      await verifiedText(ctx, row.id, revision, data.snapshot)
    ).write(body);
  }
  const result = { items, next_cursor };
  return {
    ...result,
    partial,
    coverage: {
      completeness: partial ? "partial" : "complete",
      missing: data.missing,
      reason: budget ? "QUERY_BUDGET_EXCEEDED" : undefined,
      resumable: !!result.next_cursor,
      ...(!original
        ? {
            scan: {
              ...scan,
              unit: "selection_item",
              match_scope: "within_item",
            },
          }
        : {}),
    },
    retrieval_mode: mode,
    provenance: {
      snapshot: data.snapshot,
      source: data.source,
      coverage: data.coverage
        ? { ...data.coverage, returned: scan.fetched }
        : undefined,
      hits: items.map((i) => i.hit),
    },
  };
}
