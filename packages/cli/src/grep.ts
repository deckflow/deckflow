import { RE2JS } from "re2js";
import { createHash } from "node:crypto";
import type { Result } from "@deckflow/sdk";
import { parsedRef, validateCat } from "./cat.js";
import { CliError, type Context, integer, unsupported, usage } from "./core.js";
import { collectionFilters, requireCollectionSupport } from "./filters.js";
import { t } from "./i18n.mjs";
import { invalidReadCursor, readCursorPayload } from "./read-cursor.js";
import { isContainerReference, readInput } from "./references.js";
import { listing, pagination, file, type Options } from "./runtime.js";

type TextInput = Awaited<ReturnType<typeof readInput>>;
type Scan = (
  ctx: Context,
  input: TextInput,
  stream: boolean,
) => Promise<{
  file_id: string;
  revision_id?: string | null;
  text_chunks?: string[];
  source: string;
  source_format?: string;
  snapshot?: string;
  status?: string;
  missing?: unknown[];
  ref?: string | null;
  coverage?: unknown;
}>;
type Item = Result<"revision.parsed">["items"][number];
export function validateGrepCursor(token?: string, fileOnly = false) {
  if (token === undefined) return;
  const data = readCursorPayload(token);
  const indexed = "cursor" in data;
  if (
    typeof data.key !== "string" ||
    !/^[A-Za-z0-9_-]{43}$/.test(data.key) ||
    Object.keys(data).length !== (indexed ? 3 : 2) ||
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
export async function selectedMatches(
  ctx: Context,
  query: string,
  path: string,
  o: Options,
  read: Scan,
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
  const row = await file(ctx, input.path);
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
  const data = await read(ctx, { ...input, path: "id:" + row.id }, false);
  if (data.file_id !== row.id || data.revision_id !== revision)
    throw new CliError("REVISION_MISMATCH", t("内容版本不匹配"), 6);
  if (!data.text_chunks)
    return { ...data, dry_run: true, retrieval_mode: mode };
  const body = data.text_chunks.join("");
  const original = data.source === "original_text";
  const selected = original ? sourceLines(body, bounds) : undefined;
  const parts: Item[] = selected ? [{ text: selected.text }] : JSON.parse(body);
  const key = createHash("sha256")
    .update(
      JSON.stringify([
        await ctx.apiUrl(),
        await ctx.space(),
        await ctx.credentialScope(),
        row.id,
        revision,
        data.snapshot,
        query,
        mode,
        conditions,
        o.ignoreCase,
        options,
      ]),
    )
    .digest("base64url");
  const { limit, offset } = pagination(o, key);
  const items = [];
  const started = performance.now();
  let partial = data.status === "partial",
    budget = false;
  outer: for (const [index, part] of parts.entries()) {
    if (performance.now() - started > 3000) {
      budget = partial = true;
      break;
    }
    const matcher = expressionForQuery.matcher(part.text);
    let prev = 0,
      cp = 0,
      line = selected?.line ?? 1;
    while (matcher.find()) {
      if (performance.now() - started > 3000) {
        budget = partial = true;
        break outer;
      }
      const a = matcher.start(),
        b = matcher.end();
      const gap = part.text.slice(prev, a);
      const match = part.text.slice(a, b);
      line += gap.split("\n").length - 1;
      const first = line;
      const start = cp + Array.from(gap).length;
      cp = start + Array.from(match).length;
      line += match.split("\n").length - 1;
      prev = b;
      if (!match) continue;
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
      const snippet = part.text.slice(Math.max(0, a - 80), b + 80);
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
      if (items.length > offset + limit) break outer;
      if (items.length >= 10000) {
        budget = true;
        partial = true;
        break outer;
      }
    }
  }
  const result = listing(items, o, key);
  return {
    ...result,
    partial,
    coverage: {
      completeness: partial ? "partial" : "complete",
      missing: data.missing,
      reason: budget ? "QUERY_BUDGET_EXCEEDED" : undefined,
      resumable: !!result.next_cursor,
    },
    retrieval_mode: mode,
    provenance: {
      snapshot: data.snapshot,
      source: data.source,
      coverage: data.coverage,
      hits: items.slice(offset, offset + limit).map((i) => i.hit),
    },
  };
}
