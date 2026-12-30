import type { Command } from "commander";
import type { Params, Result } from "@deckflow/sdk";
import { checkPlan, singleOption } from "./permissions.js";
import { confirmationId } from "./preflight.js";
import { createInterface } from "node:readline/promises";
import { CliError, type Context, usage } from "./core.js";
import { file } from "./runtime.js";
import { t } from "./i18n.mjs";

const migrated = new Map([
  ["list", "ls"],
  ["get", "info"],
  ["create", "create"],
  ["update", "edit"],
  ["revoke", "unpublish"],
  ["delete", "delete"],
  ["open", "open"],
  ["item", "item"],
]);

// Run before parsing: old flags/extra arguments must not hide migration advice.
export function checkMigration(command: string, action?: string) {
  if (command === "ops") throw usage(t("ops 已移除，请使用 deckflow app。"));
  if (command === "rm") throw usage(t("rm 已移除，请使用 deckflow trash。"));
  if (command === "tool") throw usage(t("tool 已移除，请使用 deckflow app。"));
  if (command === "temp-link")
    throw usage(
      t(
        "temp-link 已移除。请用 deckflow share DOC LABEL 创建，使用 share DOC --off --id ID 精确撤销。",
      ),
    );
  const replacement = action && migrated.get(action);
  if (command === "share" && replacement)
    throw usage(
      t(
        "share {0} 已移至 deckflow page {1}。若要分享同名文档，请使用 id:{0}。",
        [action, replacement],
      ),
    );
}

export function documentFile(ctx: Context, value: string) {
  return file(
    ctx,
    value.startsWith("/") || value.startsWith("id:") ? value : "id:" + value,
  );
}

export function shareCommand(root: Command) {
  return root
    .command("share [doc] [label]")
    .description(t("查看文档的临时链接，提供名称则创建"))
    .option("--list", t("列出本空间内本人创建且仍有权管理的有效链接"))
    .option(
      "--ttl <3h|24h|48h>",
      t("链接有效期，默认 24h"),
      singleOption("--ttl"),
    )
    .option(
      "--label <text>",
      t("链接名称，仅用于识别"),
      singleOption("--label"),
    )
    .option("--download", t("允许下载原文件"))
    .option("--feedback", t("允许对查看的版本提交反馈"))
    .option("--off", t("撤销本人创建的有效链接，可按名称或 ID 指定"))
    .option(
      "--id <link-id>",
      t("与 --off 一起按唯一 ID 撤销一条链接"),
      singleOption("--id"),
    )
    .option("--all", t("仅与 --off 一起使用，包含其他创建者的链接"))
    .option("--plan <id>", t("执行前核对 --dry-run 返回的 action_id"))
    .addHelpText(
      "after",
      () =>
        "\n" +
        t(
          "旧版 share DOC 现仅查询。创建请用 share DOC LABEL。撤销多条前请先预检并确认。临时链接不改变成员权限或分享页。",
        ),
    );
}

type LinkRequest = Params<"temporaryLink.review">;
type LinkResult = Result<"temporaryLink.review">;
type LinkRow = LinkResult["rows"][number];

function selection(
  [doc, positional]: string[],
  options: Record<string, unknown>,
) {
  checkMigration("share", doc);
  const { ttl, label, download, feedback, off, id, list, all, plan } = options;
  if (list) {
    if (
      [
        doc,
        positional,
        ttl,
        label,
        download,
        feedback,
        off,
        id,
        all,
        plan,
      ].some((v) => v !== undefined)
    )
      throw usage("share --list");
    return { operation: "list" as const, scope: "mine" as const };
  }
  if (!doc || (positional !== undefined && label !== undefined))
    throw usage("share <doc> [label]");
  const raw = positional ?? label;
  const name =
    typeof raw === "string" ? raw.trim().normalize("NFC") : undefined;
  if (
    name !== undefined &&
    (!name || /\p{Cc}/u.test(name) || Array.from(name).length > 64)
  )
    throw usage(t("链接名称必须包含 1 至 64 个字符，不能含控制字符"));
  const policy = [ttl, download, feedback].some((v) => v !== undefined);
  if (ttl !== undefined && ttl !== "3h" && ttl !== "24h" && ttl !== "48h")
    throw usage(t("--ttl 仅支持 3h、24h 或 48h"));
  if (off) {
    if (
      policy ||
      (name !== undefined && (all || id !== undefined)) ||
      (id !== undefined &&
        (typeof id !== "string" || !id.trim() || id.length > 64))
    )
      throw usage(
        "share <doc> [label] --off | share <doc> --off [--id <link-id>] [--all]",
      );
    return {
      operation: "disable" as const,
      scope: all ? ("all" as const) : ("mine" as const),
      ...(name ? { label: name } : {}),
      ...(typeof id === "string" ? { id } : {}),
    };
  }
  if (all || id !== undefined) throw usage("--off");
  if (!name) {
    if (policy || plan !== undefined)
      throw usage(t("创建链接必须指定名称，请使用 share DOC LABEL"));
    return { operation: "list" as const, scope: "all" as const };
  }
  return {
    operation: "create" as const,
    scope: "mine" as const,
    label: name,
    ttl:
      ttl === "3h"
        ? (3 as const)
        : ttl === "48h"
          ? (48 as const)
          : (24 as const),
    allowDownload: !!download,
    allowFeedback: !!feedback,
  };
}

function invalid(): never {
  throw new CliError("INVALID_RESPONSE", t("服务端未返回有效的分享链接"), 9);
}

function linkInfo(row: LinkRow, url: boolean) {
  if (
    !row.id ||
    !row.fileId ||
    typeof row.mine !== "boolean" ||
    typeof row.allowDownload !== "boolean" ||
    typeof row.allowFeedback !== "boolean" ||
    !Number.isFinite(Date.parse(row.expiresAt)) ||
    (url && (typeof row.url !== "string" || !/^https?:\/\/\S+$/i.test(row.url)))
  )
    invalid();
  return {
    id: row.id,
    doc_id: row.fileId,
    mine: row.mine,
    label: row.label ?? null,
    expires_at: row.expiresAt,
    allow_download: row.allowDownload,
    allow_feedback: row.allowFeedback,
    ...(url ? { url: row.url } : {}),
  };
}

function verify(request: LinkRequest, result: LinkResult, plan?: string) {
  checkPlan({ plan }, result.planId);
  if (
    result.operation !== request.operation ||
    result.scope !== request.scope ||
    result.spaceId !== request.spaceId ||
    result.fileId !== request.fileId ||
    !Array.isArray(result.rows) ||
    typeof result.requiresConfirmation !== "boolean" ||
    result.rows.some(
      (row) =>
        (request.fileId !== undefined && row.fileId !== request.fileId) ||
        (request.scope === "mine" && !row.mine) ||
        (request.operation === "create" &&
          (request.allowDownload !== row.allowDownload ||
            request.allowFeedback !== row.allowFeedback)) ||
        (request.id !== undefined && row.id !== request.id) ||
        (request.label !== undefined &&
          row.label?.trim().normalize("NFC") !== request.label),
    ) ||
    (request.operation === "disable" &&
      result.rows.length > 1 &&
      !result.requiresConfirmation) ||
    ((request.label || request.id) && result.rows.length > 1)
  )
    invalid();
}

export async function shareDocument(
  ctx: Context,
  args: string[],
  options: Record<string, unknown>,
) {
  const selected = selection(args, options);
  const doc = args[0];
  const request: LinkRequest = {
    ...selected,
    spaceId: await ctx.space(),
    ...(doc ? { fileId: (await documentFile(ctx, doc)).id } : {}),
  };
  const api = await ctx.client();
  const review = await api("temporaryLink.review", request);
  verify(request, review);
  const action_id = await confirmationId(
    ctx,
    typeof options.plan === "string" ? options.plan : undefined,
    "temporaryLink",
    request,
    review.planId,
  );
  const base = {
    operation: "temporaryLink." + request.operation,
    workspace_id: request.spaceId,
    doc_id: request.fileId,
    scope: request.scope,
    action_id,
  };
  if (request.operation === "list")
    return {
      ...base,
      items: review.rows.map((row) => linkInfo(row, true)),
      count: review.rows.length,
    };
  const impact = {
    count: review.rows.length,
    items: review.rows.map((row) => linkInfo(row, false)),
    member_access_changed: false,
    share_pages_changed: false,
  };
  if (ctx.opts.dryRun)
    return {
      ...base,
      target: { workspace_id: request.spaceId, file_id: request.fileId },
      dry_run: true,
      changed: review.changed,
      requires_confirmation: review.requiresConfirmation,
      label: request.label,
      ttl: request.ttl,
      allow_download: request.allowDownload,
      allow_feedback: request.allowFeedback,
      impact,
      verified: ["document_manager", "scope", "active_links"],
      unverified: ["existing_signed_urls"],
      cost: { status: "free" },
    };
  if (review.requiresConfirmation)
    await ctx.confirm(base.operation, { ...base, ...impact });
  const result = await api("temporaryLink.apply", {
    ...request,
    planId: review.planId,
    confirmed: review.requiresConfirmation,
  });
  verify(request, result, review.planId);
  if (request.operation === "disable") {
    if (
      !Number.isSafeInteger(result.deletedCount) ||
      result.deletedCount !== review.rows.length
    )
      throw new CliError(
        "INVALID_RESPONSE",
        t("服务端未返回有效的关闭数量"),
        9,
      );
    return {
      ...base,
      changed: result.changed,
      deleted_count: result.deletedCount,
      items: impact.items,
      ...(!ctx.opts.json ? { text: t("已关闭临时链接。") + "\n" } : {}),
    };
  }
  if (result.rows.length !== 1) invalid();
  return {
    ...base,
    changed: result.changed,
    ...linkInfo(result.rows[0]!, true),
  };
}

export async function promptPage(page: { title: string; description: string }) {
  const rl = createInterface({ input: process.stdin, output: process.stderr });
  const abort = new AbortController();
  rl.once("SIGINT", () => abort.abort());
  rl.once("close", () => abort.abort());
  const changes: Record<string, string> = {};
  try {
    for (const key of ["title", "description"] as const) {
      const current = page[key] ?? "";
      const prompt = key === "title" ? t("标题") : t("描述");
      const value = await rl.question(
        t("{0} [{1}]（回车保留） ", [prompt, JSON.stringify(current)]),
        { signal: abort.signal },
      );
      if (value.trim() && value !== current) changes[key] = value;
    }
    return changes;
  } catch (err) {
    if (abort.signal.aborted) throw new CliError("CANCELLED", t("已取消"), 2);
    throw err;
  } finally {
    rl.close();
  }
}
