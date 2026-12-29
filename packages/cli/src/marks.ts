import type { Params, Result } from "@deckflow/sdk";
import { createHmac } from "node:crypto";
import type { Command } from "commander";
import { CliError, type Context, usage } from "./core.js";
import { t } from "./i18n.mjs";
import { checkPlan, wholeObject } from "./permissions.js";
import type { Add, ObjectRow, Options } from "./runtime.js";

type Catalog = Result<"tag.list">;
type Target = {
  spaceId: string;
  targetId: string;
  targetType: "file" | "folder";
  expectedRowVersion: number;
  expectedRevisionId?: string;
};
type TagRequest = Params<"library.updateTags"> & Target;
type StarRequest = Params<"library.setStar"> & Target;
type Snapshot = {
  planId: string;
  changed: boolean;
  before: string[] | boolean;
  create: string[];
  reuse: string[];
};
type Tag = Catalog["rows"][number];

function target(row: ObjectRow): Target {
  if (row.id === "root" || row.rowVersion === undefined)
    throw usage(t("请指定文件或目录，不能使用工作区根目录"));
  return {
    spaceId: row.workspace_id,
    targetId: row.id,
    targetType: row.kind === "directory" ? "folder" : "file",
    expectedRowVersion: row.rowVersion,
    ...(row.currentRevisionId
      ? { expectedRevisionId: row.currentRevisionId }
      : {}),
  };
}

async function digest(
  ctx: Context,
  request: TagRequest | StarRequest,
  before: string[] | boolean,
) {
  return createHmac("sha256", await ctx.credentialScope())
    .update(JSON.stringify([await ctx.apiUrl(), request, before]))
    .digest("hex");
}

function stale(): never {
  throw new CliError(
    "MARK_STATE_UNAVAILABLE",
    t("无法核对标签或星标状态，请重新读取对象"),
    6,
  );
}

async function catalog(ctx: Context, spaceId: string) {
  const response = await (await ctx.client())("tag.list", { spaceId });
  if (!Array.isArray(response.rows) || response.rows.length !== response.count)
    stale();
  return response;
}

function tagIds(row: ObjectRow) {
  if (
    !Array.isArray(row.tagIds) ||
    !row.tagIds.every((id) => typeof id === "string")
  )
    stale();
  return row.tagIds as string[];
}

function tagsFor(ids: string[], all: Catalog) {
  const lookup = new Map(all.rows.map((row) => [row.id, row]));
  return ids.map((id) => {
    const tag = lookup.get(id);
    if (!tag) stale();
    return { id, name: tag.name, color: tag.color };
  });
}

export async function markInfo(ctx: Context, row: ObjectRow) {
  if (!Array.isArray(row.tagIds)) return {};
  const ids = tagIds(row);
  return {
    tags: ids.length ? tagsFor(ids, await catalog(ctx, row.workspace_id)) : [],
  };
}

function normalize(raw: string) {
  const name = raw.trim().normalize("NFC");
  if (!name || Array.from(name).length > 64 || /\p{Cc}/u.test(name))
    throw usage(t("标签名称必须包含 1 至 64 个字符，不能含控制字符"));
  return name;
}

export async function reviewMarks(
  ctx: Context,
  row: ObjectRow,
  names: string[],
  off = false,
) {
  const object = target(row);
  if (row.canEdit === false)
    throw new CliError("PERMISSION_DENIED", t("需要对象编辑权才能修改标签"), 4);
  const before = tagIds(row);
  const all = await catalog(ctx, row.workspace_id);
  const existing = new Map<string, Tag>();
  const create: string[] = [];
  const missing: string[] = [];
  for (const name of new Set(names.map(normalize))) {
    const byId = name.startsWith("id:");
    const matches = all.rows.filter((tag) =>
      byId ? tag.id === name.slice(3) : tag.name.normalize("NFC") === name,
    );
    if (matches.length > 1)
      throw usage(t("多个标签名称相同，请使用 id:<标签ID>"));
    const tag = matches[0];
    if (tag) existing.set(tag.id, tag);
    else if (off) missing.push(name);
    else if (byId)
      throw new CliError("NOT_FOUND", t("未找到指定的空间标签"), 4);
    else if (!all.canManage)
      throw new CliError(
        "PERMISSION_DENIED",
        t("需要工作区管理权才能创建标签"),
        4,
      );
    else create.push(name);
  }
  const ids = [...existing.keys()];
  const remove = off ? (names.length ? ids : before) : [];
  const request: TagRequest = {
    ...object,
    ...(off
      ? { removeTagIds: remove }
      : { addTagIds: ids, createTags: create.map((name) => ({ name })) }),
  };
  const review = {
    planId: await digest(ctx, request, before),
    changed:
      !!create.length ||
      (off
        ? remove.some((id) => before.includes(id))
        : ids.some((id) => !before.includes(id))),
    before,
    create,
    reuse: [...existing.values()].map((tag) => tag.name),
    missing,
  };
  return { request, review };
}

export async function applyMarks(
  ctx: Context,
  request: TagRequest,
  review: Snapshot,
) {
  if (ctx.opts.dryRun) throw usage(t("不能在预检中提交操作"));
  checkPlan({ plan: review.planId }, await digest(ctx, request, review.before));
  const result = await (await ctx.client())("library.updateTags", request);
  if (
    !Array.isArray(result.tagIds) ||
    typeof result.changed !== "boolean" ||
    request.addTagIds?.some((id) => !result.tagIds.includes(id)) ||
    request.removeTagIds?.some((id) => result.tagIds.includes(id))
  )
    stale();
  return { tagIds: result.tagIds, changed: result.changed };
}

export async function reviewStar(
  ctx: Context,
  row: ObjectRow,
  starred: boolean,
) {
  if (typeof row.starred !== "boolean") stale();
  const request: StarRequest = { ...target(row), starred };
  const review = {
    planId: await digest(ctx, request, row.starred),
    changed: row.starred !== starred,
    before: row.starred,
    create: [],
    reuse: [],
  };
  return { request, review };
}

export async function applyStar(
  ctx: Context,
  request: StarRequest,
  review: Snapshot,
) {
  if (ctx.opts.dryRun) throw usage(t("不能在预检中提交操作"));
  checkPlan({ plan: review.planId }, await digest(ctx, request, review.before));
  const result = await (await ctx.client())("library.setStar", request);
  if (result.starred !== request.starred || typeof result.changed !== "boolean")
    stale();
  return { starred: result.starred, changed: result.changed };
}

function details(
  ctx: Context,
  row: ObjectRow,
  operation: string,
  review: Snapshot,
  o: Options,
) {
  checkPlan(o, review.planId);
  return {
    operation,
    workspace_id: row.workspace_id,
    id: row.id,
    kind: row.kind,
    path: row.path,
    action_id: review.planId,
    dry_run: !!ctx.opts.dryRun,
    changed: review.changed,
    target: {
      id: row.id,
      kind: row.kind,
      path: row.path,
      row_version: row.rowVersion,
      revision_id: row.currentRevisionId ?? null,
    },
    verified: ["object_identity", "current_marks"],
    unverified: ["write_authorization_at_commit"],
    cost: { status: "free" },
  };
}

function markOptions(c: Command) {
  return c
    .option("--off", t("取消指定关联或星标"))
    .option("--plan <id>", t("执行前核对 --dry-run 返回的 action_id"))
    .option("--if-version <version>");
}
export function registerMarks(root: Command, add: Add) {
  add(
    root,
    "tag [object] [names...]",
    t("按名称添加、查看或取消文件与目录的空间标签"),
    async (ctx, [path, rest], o) => {
      const names = Array.isArray(rest) ? (rest as string[]) : [];
      if (o.list) {
        if (path || o.off || o.plan !== undefined || o.ifVersion !== undefined)
          throw usage("tag --list");
        const spaceId = await ctx.space();
        const result = await catalog(ctx, spaceId);
        return {
          operation: "tag.list",
          workspace_id: spaceId,
          can_manage: result.canManage,
          items: result.rows,
          count: result.count,
        };
      }
      if (!path) throw usage("tag <object> [names...] [--off]");
      const row = await wholeObject(ctx, path, o);
      if (!names.length && !o.off) {
        if (o.plan !== undefined) throw usage("--plan");
        return {
          operation: "tag.get",
          id: row.id,
          kind: row.kind,
          path: row.path,
          workspace_id: row.workspace_id,
          tag_ids: tagIds(row),
          ...(await markInfo(ctx, row)),
        };
      }
      const { request, review } = await reviewMarks(ctx, row, names, !!o.off);
      const output = {
        ...details(ctx, row, o.off ? "tag.remove" : "tag.add", review, o),
        impact: {
          recursive: false,
          content_changed: false,
          definitions_deleted: false,
          create: review.create,
          reuse: review.reuse,
          missing: review.missing,
          remove_tag_ids: request.removeTagIds ?? [],
        },
      };
      if (ctx.opts.dryRun) return { ...output, before: review.before };
      const saved = await applyMarks(ctx, request, review);
      return { ...output, tag_ids: saved.tagIds, changed: saved.changed };
    },
    (c) =>
      markOptions(c)
        .option("--list", t("列出当前工作区中的标签定义"))
        .addHelpText(
          "after",
          () =>
            "\n" +
            t(
              "多个标签名用空格分开。名称含空格时请加引号。仅指定对象时查看标签，加 --off 清空该对象的关联。",
            ),
        ),
  );
  add(
    root,
    "star <object>",
    t("为自己收藏文件或目录，使用 --off 取消收藏"),
    async (ctx, [path], o) => {
      const row = await wholeObject(ctx, path, o);
      const { request, review } = await reviewStar(ctx, row, !o.off);
      const output = {
        ...details(ctx, row, "star", review, o),
        starred: request.starred,
        before: review.before,
        impact: { personal: true, recursive: false, content_changed: false },
      };
      if (ctx.opts.dryRun) return output;
      return { ...output, ...(await applyStar(ctx, request, review)) };
    },
    markOptions,
  );
}
