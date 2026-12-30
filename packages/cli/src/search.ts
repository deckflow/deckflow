import {
  filterOptions,
  collectionFilters,
  requireCollectionSupport,
} from "./filters.js";
import { createHash } from "node:crypto";
import type { Command } from "commander";
import { CliError, type Context, integer, usage } from "./core.js";
import { evidenceReference } from "./evidence.js";
import { t } from "./i18n.mjs";
import {
  isContainerReference,
  isReference,
  referenceBinding,
} from "./references.js";
import { file, paginate, type Add } from "./runtime.js";

type SearchFile = {
  currentRevisionId?: string | null;
  format?: unknown;
  path: string | null;
  path_status?: string;
};

type Scope =
  | { type: "space" }
  | { type: "folder"; folderId: string }
  | { type: "file"; fileId: string };
export type ScopeOf = (ctx: Context, path: string) => Promise<Scope>;

export async function continuation(
  ctx: Context,
  conditions: unknown,
  token?: string,
) {
  const key = createHash("sha256")
    .update(
      JSON.stringify([
        await ctx.apiUrl(),
        await ctx.credentialScope(),
        await ctx.space(),
        conditions,
      ]),
    )
    .digest("base64url");
  let cursor: string | undefined;
  let offset = 0;
  if (token !== undefined) {
    try {
      const bytes = Buffer.from(token, "base64url");
      const value = JSON.parse(bytes.toString());
      if (
        bytes.toString("base64url") !== token ||
        value.key !== key ||
        typeof value.cursor !== "string" ||
        !value.cursor ||
        !Number.isSafeInteger(value.offset) ||
        value.offset < 0
      )
        throw Error();
      cursor = value.cursor;
      offset = value.offset;
    } catch {
      throw restart();
    }
  }
  return {
    cursor,
    offset,
    next: (next: string | null | undefined, count: number) =>
      next
        ? Buffer.from(
            JSON.stringify({ key, cursor: next, offset: offset + count }),
          ).toString("base64url")
        : null,
  };
}
function restart() {
  return usage(t("检索条件或索引已变化，请去掉 --cursor 重新查询"));
}
export function registerSearch(root: Command, add: Add, scopeOf: ScopeOf) {
  add(
    root,
    "search <query> [scope]",
    t("按关键词、语义或混合相关性搜索，不生成回答"),
    async (ctx, [query, path = "/"], o) => {
      const mode = o.mode ?? "lexical";
      if (mode !== "lexical" && mode !== "semantic" && mode !== "hybrid")
        throw usage(t("搜索模式必须是 lexical、semantic 或 hybrid"));
      if (!query.trim() || [...query].length > 512)
        throw usage("search <query>");
      const limit = integer(o.limit ?? "50", 1, 100);
      const filters = collectionFilters(o);
      if (isReference(path) && !isContainerReference(path))
        throw new CliError(
          "UNSUPPORTED_OPERATION",
          t(
            "search 不能按文档引用限定版本或选区。核对原文可用 deckflow grep QUERY REF --literal --json。若必须在指定版本内排序，请停止。",
          ),
          2,
        );
      const scope = await scopeOf(ctx, path);
      const page = await continuation(
        ctx,
        [mode, scope, query, filters],
        o.cursor,
      );
      const api = await ctx.client(),
        spaceId = await ctx.space();
      await requireCollectionSupport(ctx, filters);
      const raw = await api("search.query", {
        spaceId,
        scope,
        query,
        filters,
        limit,
        cursor: page.cursor,
        rewrite: false,
        ...(mode === "semantic" ? {} : { mode }),
      }).catch((e) => {
        if (
          page.cursor &&
          (e?.status === 400 || e?.code === "VALIDATION_FAILED") &&
          /cursor/i.test(JSON.stringify(e))
        )
          throw restart();
        throw e;
      });
      const expected =
        mode === "lexical"
          ? "fulltext"
          : mode === "semantic"
            ? "vector"
            : "hybrid";
      const executed = raw.executedModes;
      const missingMode =
        executed &&
        (mode === "hybrid"
          ? !executed.includes("hybrid") &&
            !(
              (executed.includes("fulltext") || executed.includes("lexical")) &&
              (executed.includes("vector") || executed.includes("semantic"))
            )
          : !executed.includes(expected) && !executed.includes(mode));
      if (
        missingMode ||
        ((mode !== "semantic" || raw.requestedMode) &&
          raw.requestedMode !== expected &&
          raw.requestedMode !== mode)
      )
        throw new CliError(
          "MODE_UNAVAILABLE",
          t("当前服务不支持请求的搜索模式"),
          4,
          { mode },
        );
      const sources = raw.sourceCoverage;
      const coverage = raw.coverage;
      const missing = [
        ...(sources ? [sources.lexical, sources.semantic] : [coverage]),
      ].some(
        (c) =>
          c &&
          c.searchedFiles === 0 &&
          (c.eligibleFiles > 0 || c.excludedByUser > 0),
      );
      if (
        raw.diagnostics?.warnings?.includes("PROFILE_DISABLED") ||
        (missing && (!raw.hits?.length || mode === "hybrid"))
      )
        throw new CliError(
          "INDEX_NOT_READY",
          t("请求范围内没有可用的搜索索引"),
          4,
          { mode, coverage, sources },
        );
      const binding = await referenceBinding(ctx);
      const objects = new Map<string, SearchFile | null>();
      const { searchFiles, ...provenance } = raw;
      if (searchFiles !== undefined) {
        const ids = new Set((raw.hits ?? []).map((hit) => hit.fileId));
        const mismatch = () =>
          new CliError(
            "REFERENCE_MISMATCH",
            t("引用无效、不受支持或不属于当前实例和工作区"),
            6,
          );
        if (!Array.isArray(searchFiles)) throw mismatch();
        for (const entry of searchFiles) {
          if (
            !entry ||
            entry.spaceId !== spaceId ||
            !ids.delete(entry.id) ||
            (entry.path !== null &&
              (typeof entry.path !== "string" ||
                !entry.path.startsWith("/"))) ||
            (entry.currentRevisionId !== null &&
              typeof entry.currentRevisionId !== "string") ||
            (entry.format !== null && typeof entry.format !== "string")
          )
            throw mismatch();
          objects.set(entry.id, entry);
        }
        if (ids.size) throw mismatch();
      }
      const items = [];
      for (const hit of raw.hits ?? []) {
        let object = objects.get(hit.fileId);
        if (object === undefined) {
          object = await file(ctx, "id:" + hit.fileId).catch((error) => {
            if (
              [401, 403].includes(error?.status) ||
              error?.code === "REFERENCE_MISMATCH"
            )
              throw error;
            return null;
          });
          objects.set(hit.fileId, object);
        }
        const current = object?.currentRevisionId;
        const pathAvailable =
          object &&
          object.path !== null &&
          object.path_status !== "unavailable";
        const state =
          !current || !hit.revisionId
            ? "unknown"
            : current === hit.revisionId
              ? "current"
              : "stale";
        items.push({
          ...evidenceReference(
            binding,
            hit,
            object?.format ?? (hit.kind === "slides" ? "pptx" : undefined),
          ),
          file_id: hit.fileId,
          path: pathAvailable ? object?.path : null,
          ...(!pathAvailable ? { path_status: "unavailable" } : {}),
          current_revision_id: current ?? null,
          revision_status: state,
          rank: hit.ranking?.rank ?? page.offset + items.length + 1,
          score: hit.ranking?.score ?? null,
          score_type: hit.ranking?.scoreType ?? null,
          source: hit.ranking?.matchedBy ?? raw.executedModes ?? [mode],
          snippet: hit.evidence?.snippet ?? null,
          location: hit.location,
          retrieval_mode: mode,
          mode,
          index_provenance: coverage,
          hit,
        });
      }
      const partial =
        raw.status === "partial" || coverage?.completeness === "partial";
      return {
        items,
        next_cursor: page.next(raw.nextCursor, items.length),
        mode,
        retrieval_mode: mode,
        coverage,
        partial,
        index_status: partial
          ? "partial"
          : items.some((x) => x.revision_status === "stale")
            ? "stale"
            : coverage
              ? "complete"
              : "unknown",
        provenance,
      };
    },
    (c) =>
      filterOptions(paginate(c))
        .option(
          "--mode <mode>",
          t("lexical 关键词、semantic 语义或 hybrid 混合"),
          "lexical",
        )
        .addHelpText("after", () => t("关键词和语义检索的分数不可跨模式比较"))
        .addHelpText("after", () =>
          t(
            "search 支持工作区、目录或文件当前版。固定版本查原文请用 deckflow grep QUERY REF --literal --json。",
          ),
        ),
  );
}
