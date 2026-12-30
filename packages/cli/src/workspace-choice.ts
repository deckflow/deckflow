import { CliError, type ApiCall } from "./core.js";
import { t } from "./i18n.mjs";

type Candidate = { id: string; name?: string; role?: string };

function required(reason: string, candidates: Candidate[] = []): never {
  throw new CliError(
    "WORKSPACE_REQUIRED",
    t("请用 ws use <id> 绑定工作空间，或指定 --ws"),
    2,
    {
      reason,
      candidates,
      next_command: "deckflow ws ls --json",
    },
  );
}

export function isActiveWorkspace(row: Record<string, unknown>) {
  return (
    (row.status === undefined || row.status === "enabled") &&
    (row.memberStatus === undefined || row.memberStatus === "activated") &&
    !row.deletedAt &&
    !row.pendingDeletion
  );
}

// Only a complete, authorized list can establish uniqueness. Do not expose
// owner, invitations, billing or storage fields from the list response.
export function chooseWorkspace(value: unknown): string {
  const rows = Array.isArray(value)
    ? value
    : value &&
        typeof value === "object" &&
        "rows" in value &&
        Array.isArray(value.rows) &&
        "count" in value &&
        value.count === value.rows.length &&
        !("nextCursor" in value && value.nextCursor) &&
        !("next_cursor" in value && value.next_cursor) &&
        !("hasMore" in value && value.hasMore) &&
        !("partial" in value && value.partial)
      ? value.rows
      : undefined;
  if (!rows) return required("incomplete_list");
  const candidates: Candidate[] = [];
  for (const row of rows) {
    if (!row || typeof row.id !== "string" || !row.id.trim())
      return required("incomplete_list");
    if (!isActiveWorkspace(row)) continue;
    candidates.push({
      id: row.id,
      ...(typeof row.name === "string" && { name: row.name }),
      ...(typeof row.role === "string" && { role: row.role }),
    });
  }
  if (candidates.length !== 1)
    return required(
      candidates.length ? "multiple_workspaces" : "no_accessible_workspace",
      candidates,
    );
  return candidates[0].id;
}

export async function verifyWorkspace(
  api: ApiCall,
  id: string,
  saved: boolean,
) {
  try {
    const detail = await api("space.detail", { id });
    if (detail?.id === id && isActiveWorkspace(detail)) return;
  } catch (error) {
    if (![403, 404].includes((error as { status?: number }).status ?? 0))
      throw error;
  }
  throw new CliError(
    "WORKSPACE_UNAVAILABLE",
    t("工作空间已不可用，请用 ws ls 重新选择工作空间"),
    3,
    {
      reason: saved ? "default_unavailable" : "selection_unavailable",
      next_command: "deckflow ws ls --json",
    },
  );
}
