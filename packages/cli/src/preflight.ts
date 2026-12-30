import type { Command } from "commander";
import { createHmac } from "node:crypto";
import { CliError, type Context } from "./core.js";
import { safeInstance } from "./instance.js";
import { t } from "./i18n.mjs";

type Fields = Record<string, unknown>;
function commandId(cmd: Command) {
  const names: string[] = [];
  for (let node: Command | null = cmd; node?.parent; node = node.parent)
    names.unshift(node.name());
  return names.join(".");
}

// Keep the service's original plan token for the apply call. A token alone
// may be identical on two installations or for two different callers.
export async function confirmationId(
  ctx: Context,
  supplied: string | undefined,
  action: string,
  request: unknown,
  serverPlan?: string,
) {
  const id = createHmac("sha256", await ctx.credentialScope())
    .update(
      JSON.stringify([
        await ctx.apiUrl(),
        (await ctx.spaceInfo()).id,
        action,
        request,
        serverPlan,
      ]),
    )
    .digest("hex");
  if (supplied !== undefined && supplied !== id)
    throw new CliError(
      "PLAN_CHANGED",
      t("预检结果已变化，请重新执行 --dry-run"),
      6,
    );
  return id;
}

// Normalize only explicit plans. Read commands can still return ordinary data.
export async function preflight(
  ctx: Context,
  cmd: Command,
  value: unknown,
  workspace?: string,
) {
  if (!value || typeof value !== "object" || Array.isArray(value)) return value;
  const plan = value as Fields;
  if (plan.dry_run !== true && plan.dryRun !== true) return value;
  const command = commandId(cmd);
  const local = command.startsWith("config.") || command === "ws.use";
  const api = local ? undefined : await ctx.apiUrl();
  const instance = api
    ? safeInstance(
        api,
        ctx.env.DECKFLOW_TOKEN || (await ctx.localAccount(api))?.token,
      )
    : undefined;
  const workspace_id =
    local || command.startsWith("auth.")
      ? undefined
      : (plan.spaceId ?? plan.workspace_id ?? workspace ?? null);
  const member = ["ws.invite", "ws.role", "ws.remove"].includes(command);
  const paid =
    plan.costStatus === "unknown" ||
    /^(app\.(create|batch|convert|render)|new|put|get|view|ask|cp)$/.test(
      command,
    );
  const free =
    local ||
    member ||
    ["auth.logout", "auth.login", "mkdir", "mv", "trash"].includes(command);
  // Do not echo argv, inputs, URLs or credentials. Only reuse non-secret output fields.
  const target = plan.target ?? {
    workspace_id,
    id: plan.id ?? plan.albumId,
    item_id: plan.itemId,
    request_id: plan.requestId,
    key: plan.key,
    title: plan.title,
    path: plan.path,
    member_id: plan.userId,
    email: plan.email,
    mobile: plan.mobile,
    folder_id: plan.folderId,
    file_id: plan.fileId ?? plan.file_id,
    revision_id: plan.revisionId ?? plan.to,
    name: plan.name,
    account_id: plan.account_id,
    method: plan.method,
  };
  const cost = plan.cost ?? { status: free && !paid ? "free" : "unknown" };
  const impact = plan.impact ?? {
    action: command,
    role: plan.role,
    files: Array.isArray(plan.files) ? plan.files.length : undefined,
    may_charge: paid || !free,
    ...(local && { configuration_changed: false }),
    ...(member && { membership_changed: false }),
  };
  const unverified = local
    ? []
    : [
        "authorization_at_execution",
        ...(command === "ws.edit" ? ["target_state", "final_charge"] : []),
        ...(member ? ["member_eligibility"] : []),
        ...(paid ? ["final_charge"] : []),
        ...(/^app\.(create|batch)$/.test(command)
          ? ["input_availability", "task_execution"]
          : []),
      ];
  return {
    ...plan,
    ...(instance && { instance }),
    ...(instance && typeof plan.apiUrl === "string" && { apiUrl: instance }),
    ...(workspace_id !== undefined && { workspace_id }),
    ...(instance &&
      typeof plan.text === "string" && {
        text: [
          t("API 实例  {0}", [instance]),
          t("工作空间  {0}", [workspace_id ?? t("未设置")]),
          plan.text,
        ].join("\n"),
      }),
    dry_run: true,
    dryRun: true,
    command,
    action: plan.action ?? command,
    operation: plan.operation ?? command,
    target,
    impact,
    cost,
    verified: plan.verified ?? ["arguments"],
    unverified: plan.unverified ?? unverified,
    submitted: false,
  };
}
