import { memberPage } from "./member-page.js";
import { exactBytes } from "./byte-size.js";
import { memberCapabilities } from "./info.js";
import type { Command } from "commander";
import { createHash } from "node:crypto";
import type { Params } from "@deckflow/sdk";
import { CliError, type Context, integer, usage, unsupported } from "./core.js";
import {
  containerPath,
  isContainerReference,
  listingReference,
  objectReference,
  readInput,
  referenceBinding,
  referenceConflict,
} from "./references.js";
import {
  filterOptions,
  collectionFilters,
  dateBounds,
  requireCollectionSupport,
} from "./filters.js";
import { parsedRef } from "./cat.js";
import {
  type ObjectRow,
  type Options,
  resolveObject,
  paginate,
  readRevision,
  pagination,
  listing,
  tree,
} from "./runtime.js";
import { continuation } from "./search.js";
import { t } from "./i18n.mjs";

export const batchVersion = Symbol("batchVersion");
const formats = new Set(
  "pptx pdf docx xlsx ppt doc xls keynote key txt text md markdown json xml html htm csv zip png jpeg jpg gif webp bmp svg tiff heic mp3 mp4 mov m4v webm mkv wav ogg flac m4a aac avi".split(
    " ",
  ),
);
const childKinds = [
  "slide",
  "page",
  "sheet",
  "entry",
  "image",
  "table",
  "chart",
];
const digest = (parts: unknown) =>
  createHash("sha256").update(JSON.stringify(parts)).digest("base64url");
function sizeFilter(input?: string) {
  if (input === undefined) return {};
  const match = /^(<=|>=|=|<|>)?(\d+(?:\.\d+)?)(B|[KMGT]i?B)?$/i.exec(input);
  if (!match) throw usage(t("无效的文件大小条件"));
  const bytes = exactBytes(match[2], match[3] ?? "B");
  if (bytes === undefined) throw usage(t("无效的文件大小条件"));
  return {
    bytes,
    operator: (match[1] ?? "=") as Params<"file.discover">["operator"],
  };
}
function invalid(): never {
  throw usage(t("无效的容器或子集"));
}
function versionError(): never {
  throw new CliError("REVISION_MISMATCH", t("内容版本不匹配"), 6);
}
function failOld(): never {
  throw unsupported(t("当前服务未提供授权成员枚举"));
}
export function listingOptions(c: Command, find: boolean) {
  const cmd = filterOptions(paginate(c))
    .option("--name <glob>")
    .option(
      "--sort <field>",
      t("updatedAt 按更新时间倒序仅列文件，同一时刻按 ID 升序"),
    )
    .option("--type <type>", t("文件格式、类别、MIME 类型或内部对象类型"))
    .option("--revision <id>", t("读取指定历史版本"));
  return find
    ? cmd
        .option("--inside", t("查找指定文档内部的图表、表格或图片"))
        .option("--page <n>")
        .option("--sheet <name>")
        .option("--size <size>", t("按文件大小过滤，例如 >100MB 或 <=5MiB"))
        .option("--modified-after <date>", t("修改时间下限，包含该时刻"))
        .option("--modified-before <date>", t("修改时间上限，不包含该时刻"))
    : cmd
        .option("--recursive")
        .option("--subset <name>", t("直接成员或 references 文档引用"));
}
function normalize(o: Options) {
  if (
    o.sort !== undefined &&
    (o.sort !== "updatedAt" ||
      o.inside ||
      o.revision ||
      (o.subset && o.subset !== "children"))
  )
    throw usage(t("--sort updatedAt 仅适用于空间或目录中的文件"));
  const type = o.type?.replace(/^\./, "").toLowerCase();
  if (o.name !== undefined && (!o.name || o.name.length > 255)) invalid();
  if (o.revision !== undefined && !o.revision.trim()) invalid();
  if (o.sheet !== undefined && (!o.sheet.trim() || o.sheet.length > 255))
    invalid();
  if (
    o.type !== undefined &&
    (!type ||
      (!formats.has(type) &&
        !childKinds.includes(type) &&
        !["document", "audio", "video"].includes(type) &&
        !/^[a-z0-9!#$&^_.+-]+\/[a-z0-9!#$&^_.+-]+$/.test(type)))
  )
    invalid();
  if (
    o.subset !== undefined &&
    ![
      "references",
      "children",
      "slides",
      "pages",
      "sheets",
      "entries",
    ].includes(o.subset)
  )
    invalid();
  if (
    o.inside &&
    (o.size ||
      o.modifiedAfter ||
      o.modifiedBefore ||
      (o.page && o.sheet) ||
      (type && !["image", "table", "chart"].includes(type)))
  )
    invalid();
  if (!o.inside && (o.page || o.sheet)) invalid();
  if (o.page !== undefined) integer(o.page, 1, 2147483647);
  const { after: modifiedAfter, before: modifiedBefore } = dateBounds(
    o.modifiedAfter,
    o.modifiedBefore,
  );
  return {
    ...collectionFilters(o),
    ...sizeFilter(o.size),
    ...(o.sort === "updatedAt" ? { sortBy: o.sort as "updatedAt" } : {}),
    type,
    name: o.name,
    modifiedAfter,
    modifiedBefore,
  };
}
export function advancedFind(o: Options) {
  const f = normalize(o);
  return !!(
    f.sortBy ||
    o.inside ||
    o.size ||
    o.revision ||
    f.createdAfter ||
    f.createdBefore ||
    f.modifiedAfter ||
    f.modifiedBefore ||
    f.starred ||
    f.tags ||
    f.color ||
    f.shared ||
    f.format ||
    (f.type && formats.has(f.type))
  );
}
function publicMetadata<T extends object>(value: T) {
  const { avatar: _avatar, ...metadata } = value as T & { avatar?: unknown };
  return metadata;
}
export async function pagedFind(ctx: Context, lookupScope: string, o: Options) {
  const { limit } = pagination(o);
  const spaceId = await ctx.space();
  const request = {
    spaceId,
    lookupScope,
    recursive: true,
    sortBy: "name" as const,
    name: o.name,
    type: o.type?.toLowerCase(),
  };
  const saved = o.cursor
    ? JSON.parse(Buffer.from(o.cursor, "base64url").toString())
    : undefined;
  const restart = () =>
    usage(t("检索条件或索引已变化，请去掉 --cursor 重新查询"));
  if (saved?.trail) return;
  const page = await continuation(ctx, ["lookup", request], o.cursor);
  if (saved && (!saved.snapshot || typeof saved.snapshot !== "string"))
    throw restart();
  const api = await ctx.client();
  if (!page.cursor) {
    const caps = await api("search.capabilities", { spaceId }).catch(
      (error) => {
        if ([404, 405, 501].includes(error?.status)) return undefined;
        throw error;
      },
    );
    if (caps?.discoveryVersion !== 1) return;
  }
  const result = await api("file.discover", {
    ...request,
    limit,
    cursor: page.cursor,
  }).catch((error) => {
    if (page.cursor && [404, 409, 410, 422].includes(error?.status))
      throw restart();
    throw error;
  });
  if (saved && saved.snapshot !== result?.snapshot) throw restart();
  if (
    result?.discoveryVersion !== 1 ||
    result.sortBy !== request.sortBy ||
    !result.snapshot ||
    !Array.isArray(result.items) ||
    result.items.length > limit ||
    !(
      result.nextCursor === null ||
      (typeof result.nextCursor === "string" &&
        result.nextCursor &&
        result.nextCursor !== page.cursor &&
        result.items.length)
    ) ||
    result.items.some(
      (row) =>
        !row.id ||
        !["directory", "file"].includes(row.kind) ||
        (request.type &&
          (row.kind !== "file" ||
            row.mediaType?.toLowerCase() !== request.type)),
    )
  )
    throw unsupported(t("按名称和 MIME 分页查找"));
  const binding = await referenceBinding(ctx);
  const next = page.next(result.nextCursor, result.items.length);
  return {
    discovery: "paged",
    snapshot: result.snapshot,
    items: result.items.map((row) => ({
      ...publicMetadata(row),
      workspace_id: spaceId,
      ...listingReference(binding, row),
    })),
    next_cursor: next
      ? Buffer.from(
          JSON.stringify({
            ...JSON.parse(Buffer.from(next, "base64url").toString()),
            snapshot: result.snapshot,
          }),
        ).toString("base64url")
      : null,
  };
}

async function resources(
  ctx: Context,
  scope: ObjectRow,
  o: Options,
  find: boolean,
) {
  const f = normalize(o),
    limit = integer(o.limit ?? "50", 1, 100);
  const spaceId = await ctx.space();
  const request = {
    spaceId,
    ...(scope.kind === "file"
      ? { fileId: scope.id }
      : scope.id === "root"
        ? {}
        : { folderId: scope.id }),
    ...f,
    recursive: find || !!o.recursive,
  };
  const page = await continuation(
    ctx,
    [find ? "find" : "ls", request],
    o.cursor,
  );
  await requireCollectionSupport(ctx, collectionFilters(o));
  const result = await (
    await ctx.client()
  )("file.discover", { ...request, limit, cursor: page.cursor }).catch(
    (error: unknown) => {
      const status = (error as { status?: number }).status;
      if (o.sort && page.cursor && status === 422)
        throw usage(t("检索条件或索引已变化，请去掉 --cursor 重新查询"));
      if (
        o.sort &&
        !page.cursor &&
        (status === 405 ||
          status === 422 ||
          (status === 404 && scope.id === "root"))
      )
        throw unsupported(t("按更新时间排序"));
      throw error;
    },
  );
  if (
    o.sort &&
    (result?.sortBy !== f.sortBy ||
      !Array.isArray(result?.items) ||
      result.items.some((row) => row.kind !== "file"))
  )
    throw unsupported(t("按更新时间排序"));
  if (!result?.snapshot || !Array.isArray(result.items)) failOld();
  const binding = await referenceBinding(ctx);
  return {
    [batchVersion]: result.batchVersion,
    ...(f.sortBy
      ? {
          workspace_id: spaceId,
          sort: { field: f.sortBy, direction: "desc", tie_breaker: "id" },
        }
      : {}),
    parent_ref: objectReference(binding, scope),
    subset: "children",
    items: result.items.map((row) => ({
      ...publicMetadata(row),
      workspace_id: spaceId,
      ...listingReference(binding, row),
      parent_ref: objectReference(binding, {
        kind: "directory",
        id: row.parentId ?? "root",
      }),
      enumerable:
        row.kind === "directory" ||
        !!(
          row.currentRevisionId &&
          memberCapabilities(row.format, false).default_subset
        ),
    })),
    coverage: "complete",
    snapshot: result.snapshot,
    next_cursor: page.next(result.nextCursor, result.items.length),
  };
}
async function references(ctx: Context, row: ObjectRow, o: Options) {
  if (o.name || o.type || o.recursive || collectionFilters(o)) invalid();
  const binding = await referenceBinding(ctx);
  const revisionId = o.revision ?? row.currentRevisionId;
  const limit = integer(o.limit ?? "50", 1, 100);
  const page = await continuation(
    ctx,
    ["references", row.id, revisionId],
    o.cursor,
  );
  const r = await (
    await ctx.client()
  )("fileLink.list", {
    spaceId: binding.spaceId,
    fileId: row.id,
    direction: "sources",
    targetRevisionId: revisionId ?? undefined,
    snapshot: page.cursor,
    _startIndex: page.offset,
    _maxResults: limit,
  });
  if (!r.snapshot || !Array.isArray(r.rows)) failOld();
  const parent_ref = objectReference(binding, {
    ...row,
    currentRevisionId: revisionId,
  });
  const items = r.rows.map((link, index) => {
    if (
      link.targetFileId !== row.id ||
      (revisionId &&
        link.targetRevisionId &&
        link.targetRevisionId !== revisionId)
    )
      versionError();
    const known = link.sourceStatus === "available";
    const id = link.sourceFileId;
    const ref = known
      ? listingReference(binding, {
          kind: "file",
          id,
          currentRevisionId: link.sourceRevisionId,
        }).ref
      : null;
    return {
      kind: "reference",
      id: link.id,
      member_id: link.id,
      ordinal: page.offset + index + 1,
      ref,
      file_id: id,
      revision_id: link.sourceRevisionId ?? null,
      revision_scope: link.sourceRevisionId ? "revision" : "document",
      status: link.sourceStatus,
      enumerable: known && !!ref,
      location: link.locator ?? null,
    };
  });
  return memberPage(
    parent_ref,
    "references",
    r.snapshot,
    "visible",
    items,
    page.next(
      page.offset + items.length < r.count ? r.snapshot : null,
      items.length,
    ),
  );
}
async function members(ctx: Context, row: ObjectRow, o: Options) {
  const revisionId = o.revision ?? row.currentRevisionId;
  if (!revisionId)
    throw new CliError("CONTENT_NOT_AVAILABLE", t("文件尚无可下载版本"), 6);
  if (o.recursive || (o.type && !childKinds.includes(o.type))) invalid();
  const binding = await referenceBinding(ctx);
  const parent_ref = objectReference(binding, {
    ...row,
    currentRevisionId: revisionId,
  });
  const f = collectionFilters(o);
  const limit = integer(o.limit ?? "50", 1, 100);
  const request = {
    spaceId: binding.spaceId,
    fileId: row.id,
    revisionId,
    ...f,
    inside: !!o.inside,
    name: o.name,
    page: o.page ? Number(o.page) : undefined,
    sheet: o.sheet,
    type: o.type as Params<"revision.members">["type"],
  };
  const page = await continuation(
    ctx,
    ["members", o.subset, request],
    o.cursor,
  );
  await requireCollectionSupport(ctx, f);
  const r = await (
    await ctx.client()
  )("revision.members", { ...request, cursor: page.cursor, limit });
  if (!r?.snapshot || !Array.isArray(r.items)) failOld();
  if (r.fileId !== row.id || r.revisionId !== revisionId) versionError();
  if (!["ready", "empty", "partial"].includes(r.status))
    throw new CliError(
      "MEMBERS_" + r.status.toUpperCase(),
      t("该版本没有可枚举的成员清单"),
      2,
      { status: r.status },
    );
  const subset = o.inside
    ? "objects"
    : memberCapabilities(r.format, false).default_subset;
  if (!subset) invalid();
  if (o.subset && o.subset !== subset) invalid();
  const items = await Promise.all(
    r.items.map(async (item) => {
      const { kind, ordinal, page, sheet } = item;
      const opts: Options = {
        ...(page ? { page: String(page) } : {}),
        ...(sheet
          ? {
              sheet,
              ...(kind === "table" && item.range ? { range: item.range } : {}),
            }
          : {}),
        ...(!sheet && ["chart", "table"].includes(kind)
          ? { [kind]: String(ordinal) }
          : {}),
      };
      const ref =
        kind === "entry"
          ? null
          : await parsedRef(ctx, row, revisionId, r.format, opts);
      return {
        ...item,
        member_id: [
          revisionId,
          kind,
          sheet ? encodeURIComponent(sheet) : (page ?? 0),
          ordinal,
        ].join("/"),
        file_id: row.id,
        revision_id: revisionId,
        location: { page, sheet, range: item.range, path: item.path, ordinal },
        ref,
        ref_precision: !ref
          ? "unavailable"
          : sheet
            ? kind === "table" && item.range
              ? "range"
              : "sheet"
            : kind === "image"
              ? "page"
              : kind,
        enumerable: false,
      };
    }),
  );
  return {
    ...memberPage(
      parent_ref,
      subset,
      r.snapshot,
      r.status,
      items,
      page.next(r.nextCursor, items.length),
    ),
    ...(r.source === "preview" && { source: r.source }),
  };
}
export async function discover(
  ctx: Context,
  path: string,
  o: Options,
  find = false,
) {
  const f = normalize(o);
  integer(o.limit ?? "50", 1, 100);
  if (o.cursor !== undefined) pagination(o);
  const folder = isContainerReference(path);
  const input = await readInput(
    ctx,
    folder ? await containerPath(ctx, path) : path,
    o,
    "info",
  );
  if (input.ref?.selectors) invalid();
  if (input.ref?.child) {
    if (!find || !o.inside) invalid();
    const { kind, id } = input.ref.child;
    if (kind === "sheet") {
      if (o.page || (o.sheet && o.sheet !== id)) referenceConflict();
      input.options.sheet = id;
    } else if (kind === "slide" || kind === "page") {
      if (o.sheet || (o.page && o.page !== id)) referenceConflict();
      input.options.page = id;
    } else invalid();
  }
  o = { ...input.options, type: f.type };
  const scope = await resolveObject(
    ctx,
    input.path,
    folder
      ? "directory"
      : input.ref || o.inside || o.revision || o.subset === "references"
        ? "file"
        : undefined,
  );
  if (scope.kind === "file") {
    if (o.sort) throw usage(t("--sort updatedAt 仅适用于空间或目录中的文件"));
    if (o.revision || input.ref) await readRevision(ctx, scope, input);
    if (o.subset === "references") return references(ctx, scope, o);
    if (!find || o.inside) return members(ctx, scope, o);
    if (o.revision) invalid();
  } else if (o.revision || o.inside || (o.subset && o.subset !== "children"))
    invalid();
  if (find || Object.values(f).some((v) => v !== undefined))
    return resources(ctx, scope, o, find);
  const binding = await referenceBinding(ctx);
  const parent_ref = objectReference(binding, scope);
  const item = (
    row: Pick<
      ObjectRow,
      "kind" | "name" | "id" | "path" | "currentRevisionId"
    > & {
      parentId?: unknown;
      format?: unknown;
      updatedAt?: unknown;
    },
  ) => {
    const { id, name, kind, path, format, updatedAt, currentRevisionId } = row;
    const reference = listingReference(binding, row);
    return {
      id,
      name,
      kind,
      path,
      ...reference,
      ...(!reference.ref && currentRevisionId ? { currentRevisionId } : {}),
      parent_ref: objectReference(binding, {
        kind: "directory",
        id: String(row.parentId ?? "root"),
      }),
      enumerable:
        kind === "directory" ||
        !!(
          currentRevisionId &&
          memberCapabilities(
            typeof format === "string" ? format : undefined,
            false,
          ).default_subset
        ),
      ...(format == null ? {} : { format }),
      ...(updatedAt == null ? {} : { updatedAt }),
    };
  };
  const legacy =
    o.cursor &&
    !("cursor" in JSON.parse(Buffer.from(o.cursor, "base64url").toString()));
  if (!legacy) {
    const request = {
      spaceId: binding.spaceId,
      ...(scope.id === "root" ? {} : { folderId: scope.id }),
      recursive: !!o.recursive,
      sortBy: "name" as const,
    };
    const page = await continuation(ctx, ["ls", request], o.cursor);
    const api = await ctx.client();
    const result = await api("file.discover", {
      ...request,
      limit: integer(o.limit ?? "50", 1, 100),
      cursor: page.cursor,
    }).catch((error: unknown) => {
      const status = (error as { status?: number }).status;
      if (o.cursor && status === 422)
        throw usage(t("检索条件或索引已变化，请去掉 --cursor 重新查询"));
      if (!o.cursor && (status === 404 || status === 405 || status === 422))
        return undefined;
      throw error;
    });
    if (
      result?.sortBy === request.sortBy &&
      result.snapshot &&
      Array.isArray(result.items)
    ) {
      return {
        items: result.items.map(item),
        next_cursor: page.next(result.nextCursor, result.items.length),
        parent_ref,
        coverage: "complete",
        subset: "children",
      };
    }
    if (o.cursor || result?.sortBy) failOld();
  }
  const rows = await tree(ctx, scope, !!o.recursive);
  const key = digest([
    parent_ref,
    await ctx.credentialScope(),
    !!o.recursive,
    rows.map((r) => [r.kind, r.id, r.path, r.rowVersion, r.currentRevisionId]),
  ]);
  pagination(o, key);
  const result = listing(
    rows.map((row) =>
      item({
        ...row,
        parentId: row.kind === "directory" ? row.parentId : row.folderId,
      }),
    ),
    o,
    key,
  );
  return { ...result, parent_ref, coverage: "complete", subset: "children" };
}
