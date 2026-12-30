import type { Params, Result } from "@deckflow/sdk";
import { randomUUID } from "node:crypto";
import { confirmationId } from "./preflight.js";
import { dirname, posix } from "node:path";
import { CliError, usage, type Context } from "./core.js";
import { destinationPolicy } from "./copy-policy.js";
import { t } from "./i18n.mjs";
import { checkPlan } from "./permissions.js";
import type { ObjectRow, Options } from "./runtime.js";

type Request = Params<"lifecycle.review">;
type Review = Result<"lifecycle.review">;
type Destination = { parentId: string | null; name: string; path: string };
type Entry = Result<"trash.list">["items"][number];

function source(row: ObjectRow) {
  if (row.id === "root" || row.rowVersion === undefined)
    throw usage(t("请指定文件或目录，不能使用工作区根目录"));
  return {
    spaceId: row.workspace_id,
    targetType: row.kind === "file" ? ("file" as const) : ("folder" as const),
    targetId: row.id,
    expectedRowVersion: row.rowVersion,
  };
}

function verify(request: Request, review: Review, planId?: string) {
  checkPlan({ plan: planId }, review.planId);
  if (
    request.spaceId !== review.spaceId ||
    request.operation !== review.operation ||
    request.targetType !== review.targetType ||
    request.targetId !== review.targetId ||
    (!planId && request.expectedRowVersion !== review.rowVersion) ||
    typeof review.requiresConfirmation !== "boolean" ||
    !review.access ||
    ["gained", "lost", "upgraded", "downgraded"].some(
      (key) =>
        !Number.isSafeInteger(review.access[key as keyof Review["access"]]) ||
        review.access[key as keyof Review["access"]] < 0,
    ) ||
    ((review.operation === "move" || review.operation === "restore") &&
      !review.requiresConfirmation &&
      (review.access.gained > 0 || review.access.upgraded > 0)) ||
    (request.name !== undefined &&
      review.name !== request.name.normalize("NFC")) ||
    (request.operation === "duplicate" &&
      request.parentId !== undefined &&
      review.destinationParentId !== request.parentId) ||
    (request.entryId !== undefined && request.entryId !== review.entryId)
  )
    throw new CliError(
      "LIFECYCLE_MISMATCH",
      t("服务端返回的生命周期操作与请求不一致"),
      6,
    );
}

async function inspect(ctx: Context, request: Request) {
  const review = await (await ctx.client())("lifecycle.review", request);
  verify(request, review);
  return { request, review };
}

export async function reviewMove(ctx: Context, row: ObjectRow, d: Destination) {
  return inspect(ctx, {
    ...source(row),
    operation: "move",
    parentId: d.parentId,
    name: d.name,
  });
}
export async function reviewTrash(ctx: Context, row: ObjectRow) {
  return inspect(ctx, { ...source(row), operation: "trash" });
}

const copyPolicy = {
  identity: "new",
  revision: "pinned_source",
  permissions: "destination_and_creator",
  direct_grants: "not_copied",
  tags: "not_copied",
  personal_stars: "not_copied",
  temporary_links: "not_copied",
};
const keepPolicy = {
  identity: "preserved",
  revision: "preserved",
  direct_grants: "preserved",
  tags: "preserved",
  personal_stars: "preserved",
};

function memberImpact(review: Review) {
  return {
    other_members: review.access,
    access_details: review.accessDetails ?? { coverage: "unavailable" },
  };
}

function preview(review: Review, path: string, action_id: string) {
  const copy = review.operation === "duplicate";
  return {
    dry_run: true,
    action_id,
    operation: review.operation,
    workspace_id: review.spaceId,
    target: {
      id: review.targetId,
      kind: review.targetType === "folder" ? "directory" : "file",
      path,
      row_version: review.rowVersion,
      revision_id: review.revisionId ?? null,
    },
    requires_confirmation: review.requiresConfirmation,
    impact: {
      ...(copy
        ? copyPolicy
        : {
            ...keepPolicy,
            temporary_links:
              review.operation === "restore"
                ? "valid_uncleaned_links_may_reopen"
                : review.operation === "trash"
                  ? "sessions_revoked_links_unavailable"
                  : "current_policy",
          }),
      files: review.fileCount,
      folders: review.folderCount,
      ...memberImpact(review),
    },
    verified: [
      "source_version",
      "permission_policy",
      "subtree",
      "parent_chain",
      ...(review.accessDetails?.coverage === "complete"
        ? ["member_access"]
        : []),
    ],
    unverified: [
      ...(review.accessDetails?.coverage === "complete"
        ? []
        : ["member_access"]),
      ...(copy
        ? [
            ...(review.destinationParentId === undefined
              ? ["allocated_name"]
              : []),
            "storage_capacity",
          ]
        : ["existing_signed_urls", "temporary_link_availability"]),
    ],
    cost: { status: copy ? "unknown" : "free" },
  };
}

async function commit(
  ctx: Context,
  request: Request,
  review: Review,
  key?: string,
) {
  verify(request, review);
  if (ctx.opts.dryRun) throw usage(t("不能在预检中提交操作"));
  if (review.requiresConfirmation)
    await ctx.confirm(review.operation, {
      target_id: review.targetId,
      ...memberImpact(review),
      files: review.fileCount,
      folders: review.folderCount,
    });
  const receipt = await (
    await ctx.client()
  )("lifecycle.apply", {
    ...request,
    planId: review.planId,
    confirmed: review.requiresConfirmation,
    ...(key ? { idempotencyKey: key } : {}),
  });
  verify(request, receipt, review.planId);
  return receipt;
}

export async function applyMove(
  ctx: Context,
  request: Request,
  review: Review,
) {
  if (request.operation !== "move")
    throw usage(t("服务端返回的生命周期操作与请求不一致"));
  return commit(ctx, request, review);
}

export async function applyTrash(
  ctx: Context,
  request: Request,
  review: Review,
) {
  if (request.operation !== "trash")
    throw usage(t("服务端返回的生命周期操作与请求不一致"));
  return commit(ctx, request, review);
}

export async function move(
  ctx: Context,
  row: ObjectRow,
  d: Destination,
  o: Options,
) {
  const { request, review } = await reviewMove(ctx, row, d);
  const action_id = await confirmationId(
    ctx,
    o.plan,
    "lifecycle",
    request,
    review.planId,
  );
  if (ctx.opts.dryRun)
    return {
      ...preview(review, row.path, action_id),
      source: row.path,
      destination: d.path,
    };
  const receipt = await applyMove(ctx, request, review);
  return {
    id: row.id,
    kind: row.kind,
    workspace_id: receipt.spaceId,
    spaceId: receipt.spaceId,
    ...(row.kind === "file"
      ? { currentRevisionId: receipt.revisionId ?? null }
      : {}),
    name: receipt.name,
    path: posix.join(posix.dirname(d.path), receipt.name),
    rowVersion: receipt.rowVersion,
    ...(row.kind === "file"
      ? { folderId: d.parentId }
      : { parentId: d.parentId }),
    action_id,
    access: receipt.access,
  };
}

export async function restore(ctx: Context, entry: Entry, o: Options) {
  const { request, review } = await inspect(ctx, {
    spaceId: entry.spaceId,
    targetType: entry.targetType,
    targetId: entry.targetId,
    entryId: entry.id,
    expectedRowVersion: entry.rowVersion,
    operation: "restore",
  });
  const action_id = await confirmationId(
    ctx,
    o.plan,
    "lifecycle",
    request,
    review.planId,
  );
  if (ctx.opts.dryRun)
    return {
      ...preview(review, entry.originalPath, action_id),
      action: "restore",
      items: [entry],
    };
  return commit(ctx, request, review);
}

export async function trashWithPlan(ctx: Context, row: ObjectRow, o: Options) {
  const { request, review } = await reviewTrash(ctx, row);
  const action_id = await confirmationId(
    ctx,
    o.plan,
    "lifecycle",
    request,
    review.planId,
  );
  if (ctx.opts.dryRun)
    return {
      ...preview(review, row.path, action_id),
      id: row.id,
      path: row.path,
    };
  return applyTrash(ctx, request, review);
}

export async function duplicate(ctx: Context, row: ObjectRow, o: Options) {
  if (row.kind === "directory" && !o.recursive)
    throw usage(t("复制目录需要 --recursive"));
  if (
    o.idempotencyKey !== undefined &&
    (!o.idempotencyKey.trim() || o.idempotencyKey.length > 128)
  )
    throw usage("--idempotency-key");
  const { request, review } = await inspect(ctx, {
    ...source(row),
    operation: "duplicate",
  });
  const action_id = await confirmationId(
    ctx,
    o.plan,
    "lifecycle",
    request,
    review.planId,
  );
  const key = o.idempotencyKey ?? randomUUID();
  if (ctx.opts.dryRun)
    return {
      ...preview(review, row.path, action_id),
      destination: "automatic_sibling",
      idempotency_key: key,
    };
  const receipt = await commit(ctx, request, review, key);
  if (!receipt.createdId || receipt.createdId === row.id)
    throw new CliError(
      "LIFECYCLE_MISMATCH",
      t("服务端返回的生命周期操作与请求不一致"),
      6,
    );
  return {
    id: receipt.createdId,
    kind: row.kind,
    name: receipt.name,
    path: posix.join(dirname(row.path), receipt.name),
    source_id: row.id,
    source_revision_id: receipt.revisionId ?? null,
    action_id,
    idempotency_key: key,
    files: receipt.fileCount,
    folders: receipt.folderCount,
  };
}

export async function namedCopyPlan(
  ctx: Context,
  row: ObjectRow,
  d: Destination,
  o: Options,
  entries: ObjectRow[],
) {
  if (
    [row, ...entries].some(
      (item) =>
        !item.id ||
        item.workspace_id !== row.workspace_id ||
        (item.spaceId !== undefined && item.spaceId !== row.workspace_id) ||
        !Number.isSafeInteger(item.rowVersion) ||
        (item.kind === "file" && !item.currentRevisionId),
    )
  )
    throw new CliError("REVISION_MISMATCH", t("内容版本不匹配"), 6);
  const api = await ctx.client();
  const unavailable = (error: { status?: number }) => {
    // Older services and some callers cannot inspect the full policy.
    // They may preview a copy but cannot confirm an unverified snapshot.
    if (![403, 404, 405, 501].includes(error?.status ?? 0)) throw error;
    return undefined;
  };
  const space = await api("space.detail", { id: row.workspace_id }).catch(
    unavailable,
  );
  if (space?.namedCopyReview === true) {
    const { request, review } = await inspect(ctx, {
      ...source(row),
      operation: "duplicate",
      parentId: d.parentId,
      name: d.name,
    });
    if (
      space.id !== row.workspace_id ||
      !review.accessDetails ||
      (row.kind === "file" && row.currentRevisionId !== review.revisionId)
    )
      throw new CliError(
        "LIFECYCLE_MISMATCH",
        t("服务端返回的生命周期操作与请求不一致"),
        6,
      );
    const action_id = await confirmationId(
      ctx,
      o.plan,
      "copy",
      [request, row.path, d.path],
      review.planId,
    );
    const key = o.idempotencyKey ?? randomUUID();
    if (!key.trim() || key.length > 128) throw usage("--idempotency-key");
    const plan = preview(review, row.path, action_id);
    return {
      preview: {
        ...plan,
        operation: "copy",
        source: row.path,
        destination: d.path,
        destination_parent_id: d.parentId,
        plan_usable: true,
        idempotency_key: key,
        verified: [
          ...plan.verified,
          "destination_path",
          "instance",
          "caller",
          "destination_inheritance",
        ],
      },
      apply: async () => {
        const receipt = await commit(ctx, request, review, key);
        if (!receipt.createdId || receipt.createdId === row.id)
          throw new CliError(
            "LIFECYCLE_MISMATCH",
            t("服务端返回的生命周期操作与请求不一致"),
            6,
          );
        return {
          id: receipt.createdId,
          kind: row.kind,
          path: d.path,
          name: receipt.name,
          source_id: row.id,
          source_revision_id: receipt.revisionId ?? null,
          files: receipt.fileCount,
          folders: receipt.folderCount,
          action_id,
          idempotency_key: key,
        };
      },
    };
  }
  const policy =
    space &&
    (await destinationPolicy(
      api,
      row.workspace_id,
      d.parentId,
      d.path,
      space,
    ).catch(unavailable));
  if (!policy && o.plan !== undefined)
    throw new CliError(
      "PLAN_CHANGED",
      t("预检结果已变化，请重新执行 --dry-run"),
      6,
      { unverified: ["destination_inheritance"] },
    );
  return {
    preview: await localPlan(ctx, row, d, o, { entries, policy }),
    apply: undefined,
  };
}

export async function localPlan(
  ctx: Context,
  row: ObjectRow,
  d: Destination,
  o: Options,
  copy?: {
    entries: ObjectRow[];
    policy: Awaited<ReturnType<typeof destinationPolicy>>;
  },
) {
  const operation = copy ? "copy" : "rename";
  const items = [row, ...(copy?.entries ?? [])];
  const action_id = await confirmationId(ctx, o.plan, operation, [
    row.workspace_id,
    d.parentId,
    d.name,
    items.map((r) => [
      r.id,
      r.rowVersion,
      r.currentRevisionId,
      r.kind,
      r.path,
      r.folderId ?? r.parentId,
    ]),
    d.path,
    copy?.policy,
  ]);
  return {
    dry_run: true,
    action_id,
    operation,
    workspace_id: row.workspace_id,
    source: row.path,
    destination: d.path,
    ...(copy && {
      destination_parent_id: d.parentId,
      plan_usable: !!copy.policy,
    }),
    target: {
      id: row.id,
      kind: row.kind,
      path: row.path,
      row_version: row.rowVersion,
      revision_id: row.currentRevisionId ?? null,
    },
    impact: copy
      ? { ...copyPolicy, access_details: { coverage: "unavailable" } }
      : { ...keepPolicy, temporary_links: "current_policy" },
    verified: [
      "source_version",
      "destination_path",
      "instance",
      "caller",
      ...(copy?.policy ? ["destination_inheritance"] : []),
    ],
    unverified: [
      "write_permission",
      ...(copy
        ? [
            ...(copy.policy ? [] : ["destination_inheritance"]),
            "destination_policy_at_write",
            "member_access",
            "storage_capacity",
          ]
        : ["temporary_link_availability"]),
    ],
    cost: { status: copy ? "unknown" : "free" },
  };
}
