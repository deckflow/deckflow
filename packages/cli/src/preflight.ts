import type { Command } from "commander";

type Fields = Record<string, unknown>;
function commandId(cmd: Command) {
  const names: string[] = [];
  for (let node: Command | null = cmd; node?.parent; node = node.parent)
    names.unshift(node.name());
  return names.join(".");
}

// Normalize only explicit plans. Read commands can still return ordinary data.
export function preflight(cmd: Command, value: unknown, workspace?: string) {
  if (!value || typeof value !== "object" || Array.isArray(value)) return value;
  const plan = value as Fields;
  if (plan.dry_run !== true && plan.dryRun !== true) return value;
  const command = commandId(cmd);
  const local = command.startsWith("config.") || command === "ws.use";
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
    ...(!local && {
      workspace_id: plan.spaceId ?? plan.workspace_id ?? workspace,
    }),
    key: plan.key,
    path: plan.path,
    member_id: plan.userId,
    email: plan.email,
    mobile: plan.mobile,
    folder_id: plan.folderId,
    file_id: plan.fileId ?? plan.file_id,
    revision_id: plan.revisionId,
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
        ...(member ? ["member_eligibility"] : []),
        ...(paid ? ["final_charge"] : []),
        ...(/^app\.(create|batch)$/.test(command)
          ? ["input_availability", "task_execution"]
          : []),
      ];
  return {
    ...plan,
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
