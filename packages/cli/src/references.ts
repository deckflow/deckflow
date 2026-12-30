import {
  formatContainerReference,
  formatReference,
  parseContainerReference,
  parseReference,
  ReferenceError,
  validateReference,
  type DocumentRef,
  type ReferenceBinding,
} from "@deckflow/sdk/reference";
import { CliError, type Context, unsupported } from "./core.js";
import { t } from "./i18n.mjs";

type Options = Record<string, string | undefined>;
export type ReadMode = "info" | "open" | "cat" | "view" | "get";

export async function referenceBinding(
  ctx: Context,
): Promise<ReferenceBinding> {
  return { instance: await ctx.apiUrl(), spaceId: await ctx.space() };
}

function checked<T>(operation: () => T): T {
  try {
    return operation();
  } catch (error) {
    if (!(error instanceof ReferenceError)) throw error;
    throw new CliError(
      error.code,
      t("引用无效、不受支持或不属于当前实例和工作区"),
    );
  }
}

export function objectReference(
  binding: ReferenceBinding,
  row: { kind: string; id: string; currentRevisionId?: string | null },
) {
  if (row.kind === "directory")
    return checked(() =>
      formatContainerReference({
        ...binding,
        ...(row.id === "root" ? {} : { folderId: row.id }),
      }),
    );
  return checked(() =>
    formatReference({
      ...binding,
      version: 1,
      fileId: row.id,
      ...(row.currentRevisionId ? { revisionId: row.currentRevisionId } : {}),
    }),
  );
}

export function listingReference(
  binding: ReferenceBinding,
  row: Parameters<typeof objectReference>[1],
) {
  try {
    return { ref: objectReference(binding, row) };
  } catch (error) {
    if (!(error instanceof CliError) || error.code !== "INVALID_REFERENCE")
      throw error;
    return { ref: null, ref_status: "invalid_reference" as const };
  }
}

export function isReference(value: string) {
  return /^deckflow:/i.test(value);
}

export function isContainerReference(value: string) {
  return /^deckflow:\/\/[^/]+\/@/i.test(value);
}

export async function containerPath(ctx: Context, value: string) {
  if (!isReference(value)) return value;
  if (!isContainerReference(value))
    throw unsupported(t("此命令的文档版本或选区引用"));
  const binding = await referenceBinding(ctx);
  const { folderId } = checked(() => parseContainerReference(value, binding));
  return folderId ? "id:" + folderId : "/";
}

export function referenceConflict(): never {
  throw new CliError(
    "REFERENCE_CONFLICT",
    t("显式参数与引用中的版本或选区冲突"),
  );
}

export function checkFormat(ref: DocumentRef, format: unknown) {
  checked(() =>
    validateReference(ref, typeof format === "string" ? format : undefined),
  );
}

export function encodeReference(ref: DocumentRef) {
  return checked(() => formatReference(ref));
}

// Only translate locations for commands which can honor the complete selection.
// Do this before resolving the file or requesting a download grant.
export async function readInput(
  ctx: Context,
  path: string,
  options: Options,
  mode: ReadMode,
): Promise<{ path: string; options: Options; ref?: DocumentRef }> {
  if (!isReference(path)) return { path, options };
  const binding = await referenceBinding(ctx);
  const ref = checked(() => parseReference(path, binding));
  const o = { ...options };
  if (
    ref.revisionId &&
    o.revision !== undefined &&
    ref.revisionId !== o.revision
  )
    referenceConflict();
  o.revision ??= ref.revisionId;
  const { child, selectors } = ref;
  if (child || selectors) {
    const keys = Object.keys(selectors ?? {});
    if (mode === "get" || o.url)
      throw unsupported(t("局部引用不能用于整件读取"));
    if (mode === "info") return { path: "id:" + ref.fileId, options: o, ref };
    if ((mode === "open" || mode === "view") && child?.kind === "sheet") {
      if (
        [
          "page",
          "pages",
          "line",
          "lines",
          "at",
          "start",
          "end",
          "path",
          "artboard",
          "angle",
        ].some((k) => o[k] !== undefined) ||
        (o.sheet !== undefined && o.sheet !== child.id) ||
        (o.range !== undefined &&
          o.range.toUpperCase() !== selectors?.cell?.toUpperCase())
      )
        referenceConflict();
      o.sheet = child.id;
      o.range = selectors?.cell;
    } else if (
      mode === "cat" &&
      child &&
      ["slide", "page", "sheet"].includes(child.kind)
    ) {
      const fields: Options = {
        [child.kind === "sheet" ? "sheet" : "page"]: child.id,
        table: selectors?.table,
        chart: selectors?.chart,
        range: selectors?.cell,
      };
      for (const key of [
        "page",
        "pages",
        "sheet",
        "range",
        "line",
        "lines",
        "at",
        "start",
        "end",
        "path",
        "table",
        "chart",
      ]) {
        if (o[key] !== undefined && o[key] !== fields[key]) referenceConflict();
      }
      Object.assign(o, fields);
    } else if (
      (mode === "cat" || mode === "open" || mode === "view") &&
      !child &&
      keys.length === 1 &&
      selectors?.lines
    ) {
      if (
        [
          "page",
          "pages",
          "sheet",
          "range",
          "at",
          "start",
          "end",
          "path",
          "outline",
        ].some((k) => o[k] !== undefined)
      )
        referenceConflict();
      const range = selectors.lines.includes("-")
        ? selectors.lines
        : selectors.lines + "-" + selectors.lines;
      if (o.line !== undefined) {
        if (range !== o.line + "-" + o.line) referenceConflict();
      } else if (
        (mode === "open" || mode === "view") &&
        !selectors.lines.includes("-") &&
        o.lines === undefined
      ) {
        o.line = selectors.lines;
      } else {
        if (o.lines !== undefined && o.lines !== range) referenceConflict();
        o.lines = range;
      }
    } else if (
      (mode === "view" || mode === "open") &&
      !keys.length &&
      (child?.kind === "slide" || child?.kind === "page")
    ) {
      if (
        ((mode === "open" || mode === "view") &&
          [
            "line",
            "lines",
            "sheet",
            "range",
            "at",
            "start",
            "end",
            "path",
          ].some((k) => o[k] !== undefined)) ||
        o.pages !== undefined ||
        (o.page !== undefined && child.id !== o.page)
      )
        referenceConflict();
      o.page = child.id;
    } else if (
      (mode === "view" || mode === "open" || mode === "cat") &&
      !child &&
      keys.length === 1 &&
      selectors?.pages
    ) {
      if (
        (mode === "cat" || mode === "open" || mode === "view") &&
        ["line", "lines", "sheet", "range", "at", "start", "end", "path"].some(
          (k) => o[k] !== undefined,
        )
      )
        referenceConflict();
      const [first, last = first] = selectors.pages.split("-");
      if (first === last) {
        if (o.pages !== undefined || (o.page !== undefined && first !== o.page))
          referenceConflict();
        o.page = first;
      } else {
        if (mode === "open") throw unsupported(t("该命令不支持引用中的选区"));
        if (
          o.page !== undefined ||
          (o.pages !== undefined && selectors.pages !== o.pages)
        )
          referenceConflict();
        o.pages = selectors.pages;
      }
    } else {
      throw unsupported(t("该命令不支持引用中的选区"));
    }
  } else if (
    mode === "view" &&
    (o.page !== undefined || o.pages !== undefined)
  ) {
    ref.selectors = { pages: o.page ?? o.pages! };
  } else if (
    mode === "cat" &&
    (o.line !== undefined || o.lines !== undefined)
  ) {
    ref.selectors = { lines: o.line ?? o.lines! };
  }
  return { path: "id:" + ref.fileId, options: o, ref };
}
