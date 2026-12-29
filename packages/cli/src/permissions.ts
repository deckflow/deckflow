import type { Params, Result } from "@deckflow/sdk";
import type { Command } from "commander";
import { CliError, usage, type Context } from "./core.js";
import { t } from "./i18n.mjs";
import {
  containerPath,
  isContainerReference,
  readInput,
} from "./references.js";
import {
  guard,
  pagination,
  resolveObject,
  type Add,
  type ObjectRow,
  type Options,
} from "./runtime.js";

type Request = Params<"accessGrant.review">;
type Review = Result<"accessGrant.review">;
type View = NonNullable<Review["before"]>;

export function singleOption(flag: string) {
  return (value: string, previous?: string) => {
    if (previous !== undefined)
      throw usage(t("{0} 参数过多：需要 {1} 个，收到 {2} 个", [flag, 1, 2]));
    return value;
  };
}

export async function wholeObject(
  ctx: Context,
  path: string,
  o: Options = {},
): Promise<ObjectRow> {
  const folder = isContainerReference(path);
  const input = await readInput(
    ctx,
    folder ? await containerPath(ctx, path) : path,
    o,
    "info",
  );
  if (
    input.ref?.revisionId ||
    input.ref?.child ||
    input.ref?.selectors ||
    o.revision !== undefined
  )
    throw usage(t("请指定整个文件或目录，不能使用版本或选区"));
  const row = await resolveObject(
    ctx,
    input.path,
    folder ? "directory" : input.ref ? "file" : undefined,
  );
  if (row.id === "root")
    throw usage(t("请指定文件或目录，不能使用工作区根目录"));
  if (
    (input.path.startsWith("id:") && row.id !== input.path.slice(3)) ||
    (row.spaceId && row.spaceId !== row.workspace_id)
  )
    throw new CliError(
      "REFERENCE_MISMATCH",
      t("引用无效、不受支持或不属于当前实例和工作区"),
      6,
    );
  guard(row, o);
  return row;
}

function subject(o: Options, required: boolean) {
  const user = o.user?.trim();
  const subjectRole = o.subjectRole;
  if (
    (o.user !== undefined && !user) ||
    (user && subjectRole !== undefined) ||
    (required && !user && !subjectRole)
  )
    throw usage(t("请使用 --user 或 --subject-role 指定一个授权对象"));
  if (
    subjectRole !== undefined &&
    !["manager", "teammate", "restricted", "guest"].includes(subjectRole)
  )
    throw usage(t("空间角色必须是 manager、teammate、restricted 或 guest"));
  return user
    ? { user }
    : subjectRole
      ? { subjectRole: subjectRole as Request["subjectRole"] }
      : {};
}

export function checkPlan(o: Options, planId: string) {
  if (
    !/^[a-f0-9]{64}$/.test(planId) ||
    (o.plan !== undefined && o.plan !== planId)
  )
    throw new CliError(
      "PLAN_CHANGED",
      t("预检结果已变化，请重新执行 --dry-run"),
      6,
    );
}

function state(v: View) {
  const c = v.capabilities;
  return {
    direct_role: v.directRole,
    effective_role: v.effectiveRole,
    still_has_access: v.stillHasAccess,
    expires_at: v.expiresAt,
    protected: v.protected,
    applies_to_descendants: v.appliesToDescendants,
    sources: v.sources.map(({ resourceType, resourceId, ...s }) => ({
      ...s,
      resource_type: resourceType,
      resource_id: resourceId ?? null,
    })),
    capabilities: c
      ? {
          preview: c.preview,
          body: c.body,
          download: c.download,
          read_history: c.readHistory,
          copy_source: c.copySource,
          edit: c.edit,
          share: c.share,
          manage: c.manage,
          create_here: c.createHere,
        }
      : null,
  };
}

function verify(review: Review, row: ObjectRow, request: Request) {
  if (
    review.resourceId !== row.id ||
    review.spaceId !== row.workspace_id ||
    review.resourceType !== request.resourceType ||
    (request.expectedRowVersion !== undefined &&
      review.rowVersion !== request.expectedRowVersion) ||
    review.action !==
      (request.action ??
        (request.user || request.subjectRole ? "inspect" : "list")) ||
    !!request.user !== !!review.userId ||
    review.subjectRole !== request.subjectRole
  )
    throw new CliError(
      "PERMISSION_MISMATCH",
      t("服务端返回的授权对象与请求不一致"),
      6,
    );
}

function details(row: ObjectRow, review: Review) {
  return {
    workspace_id: row.workspace_id,
    target: {
      id: row.id,
      kind: row.kind,
      path: row.path,
      version: row.version,
    },
    policy: review.policy,
    allowed_roles: review.allowedRoles,
    independent_inheritance_supported: false,
    ...(review.userId
      ? {
          user_id: review.userId,
          user_name: review.userName,
          member_role: review.memberRole,
        }
      : {}),
    ...(review.subjectRole
      ? {
          subject_role: review.subjectRole,
          applies_to: "current_and_future_members",
        }
      : {}),
  };
}
function resource(row: ObjectRow): Request {
  return {
    spaceId: row.workspace_id,
    resourceType: row.kind === "directory" ? "folder" : "file",
    resourceId: row.id,
    expectedRowVersion: row.rowVersion,
  };
}

export async function permissionInfo(ctx: Context, path: string, o: Options) {
  if (!o.permissions) throw usage(t("这些选项需要同时指定 --permissions"));
  const who = subject(o, false);
  const inspect = !!(who.user || who.subjectRole);
  if (inspect && (o.limit !== undefined || o.cursor !== undefined))
    throw usage(t("查询单个授权对象时不能分页"));
  const row = await wholeObject(ctx, path, o);
  const key = JSON.stringify([
    "permissions",
    await ctx.apiUrl(),
    row.workspace_id,
    row.kind,
    row.id,
  ]);
  const { limit, offset } = pagination(o, key);
  const snapshot = o.cursor
    ? JSON.parse(Buffer.from(o.cursor, "base64url").toString()).snapshot
    : undefined;
  if (
    o.cursor &&
    (typeof snapshot !== "string" || !/^[a-f0-9]{64}$/.test(snapshot))
  )
    throw usage(t("无效或范围不符的 cursor"));
  const request = {
    ...resource(row),
    ...who,
    ...(inspect ? {} : { offset, limit, snapshot }),
  };
  const review = await (await ctx.client())("accessGrant.review", request);
  verify(review, row, request);
  if (inspect && review.before)
    return { ...details(row, review), ...state(review.before) };
  if (!inspect && review.items && review.count !== undefined) {
    const next = offset + review.items.length;
    return {
      ...details(row, review),
      count: review.count,
      items: review.items.map((g) => ({
        user_id: g.userId,
        subject_role: g.subjectRole,
        direct_role: g.role,
        protected: g.protected,
        applies_to_descendants: g.appliesToDescendants,
        expires_at: g.expiredAt ?? null,
      })),
      next_cursor:
        next < review.count && next > offset
          ? Buffer.from(
              JSON.stringify({ key, offset: next, snapshot: review.planId }),
            ).toString("base64url")
          : null,
    };
  }
  throw new CliError(
    "PERMISSION_MISMATCH",
    t("服务端返回的授权对象与请求不一致"),
    6,
  );
}

async function change(
  ctx: Context,
  action: "grant" | "revoke",
  path: string,
  o: Options,
) {
  const who = subject(o, true);
  if (
    action === "grant" &&
    !["reader", "editor", "manager", "none"].includes(o.role ?? "")
  )
    throw usage(t("对象权限必须是 reader、editor、manager 或 none"));
  const row = await wholeObject(ctx, path, o);
  const api = await ctx.client();
  const request = {
    ...resource(row),
    ...who,
    action,
    ...(action === "grant" ? { role: o.role as Request["role"] } : {}),
  };
  const plan = await api("accessGrant.review", request);
  verify(plan, row, request);
  checkPlan(o, plan.planId);
  if (!plan.before || !plan.after || plan.after.directRole !== (o.role ?? null))
    throw new CliError(
      "PERMISSION_MISMATCH",
      t("服务端返回的授权对象与请求不一致"),
      6,
    );
  const result = ctx.opts.dryRun
    ? plan
    : await api("accessGrant.apply", {
        ...request,
        ...(plan.userId ? { user: plan.userId } : {}),
        planId: plan.planId,
      });
  verify(result, row, request);
  if (
    result.planId !== plan.planId ||
    result.userId !== plan.userId ||
    !result.before ||
    !result.after ||
    result.after.directRole !== plan.after.directRole
  )
    throw new CliError(
      "PERMISSION_MISMATCH",
      t("服务端返回的授权对象与请求不一致"),
      6,
    );
  return {
    ...details(row, result),
    dry_run: !!ctx.opts.dryRun,
    operation: action,
    action_id: result.planId,
    changed: result.changed,
    before: state(result.before),
    after: state(result.after),
    still_has_access: result.after.stillHasAccess,
    impact: {
      direct_rule_only: true,
      affects_descendants:
        row.kind === "directory" &&
        (result.before.appliesToDescendants ||
          result.after.appliesToDescendants),
      membership_changed: false,
      links_changed: false,
    },
    verified: [
      "manager_access",
      "subject",
      "direct_rule",
      "inheritance",
      "object_version",
    ],
    unverified: [
      ...(who.subjectRole ? ["individual_overrides"] : []),
      ...(row.kind === "directory" ? ["descendant_overrides"] : []),
      "copy_destination",
      "existing_signed_urls",
    ],
    cost: { status: "free" },
  };
}

function subjectOptions(c: Command) {
  return c
    .option(
      "--user <member>",
      t("成员 ID、规范邮箱或完整姓名，须唯一匹配"),
      singleOption("--user"),
    )
    .option(
      "--subject-role <role>",
      t("空间角色 manager、teammate、restricted 或 guest，与 --user 互斥"),
      singleOption("--subject-role"),
    )
    .addHelpText(
      "after",
      () =>
        "\n" +
        t(
          "reader 可读取、下载和复制当前及历史版本。保存副本需另有目标创建权。撤销只移除直接规则，仍可继承权限。",
        ),
    );
}
export function permissionOptions(c: Command) {
  return subjectOptions(
    c
      .option("--permissions", t("列出直接授权，或查询指定成员的实际权限"))
      .option("--limit <n>", t("每页条数"))
      .option("--cursor <token>", t("继续游标")),
  );
}
export function registerPermissions(root: Command, add: Add) {
  for (const action of ["grant", "revoke"] as const) {
    add(
      root,
      action + " <object>",
      action === "grant"
        ? t("设置文件或目录的直接权限")
        : t("移除文件或目录的直接权限"),
      (ctx, [path], o) => change(ctx, action, path, o),
      (c) => {
        subjectOptions(c)
          .option("--plan <id>", t("执行前核对 --dry-run 返回的 action_id"))
          .option("--if-version <version>");
        if (action === "grant")
          c.requiredOption(
            "--role <role>",
            t("设置 reader、editor、manager 或明确拒绝 none"),
            singleOption("--role"),
          );
        return c;
      },
    );
  }
}
