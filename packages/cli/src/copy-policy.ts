import type { Result } from "@deckflow/sdk";
import { posix } from "node:path";
import type { ApiCall } from "./core.js";

// A truncated or changing list cannot establish an inheritance snapshot.
async function list<T extends { id: string }>(
  read: (offset: number) => Promise<{ count: number; rows: T[] }>,
) {
  const rows = new Map<string, T>();
  let count: number | undefined;
  do {
    const page = await read(rows.size);
    if (
      !Number.isSafeInteger(page?.count) ||
      (count !== undefined && page.count !== count) ||
      !Array.isArray(page.rows) ||
      (!page.rows.length && rows.size !== page.count) ||
      rows.size + page.rows.length > page.count
    )
      return;
    count = page.count;
    for (const row of page.rows) {
      if (typeof row?.id !== "string" || !row.id || rows.has(row.id)) return;
      rows.set(row.id, row);
    }
  } while (rows.size < count);
  return [...rows.values()].sort((a, b) =>
    a.id < b.id ? -1 : a.id > b.id ? 1 : 0,
  );
}

async function grants(
  api: ApiCall,
  spaceId: string,
  resourceType: "space" | "folder",
  resourceId: string,
) {
  const rules = await list((_startIndex) =>
    api("accessGrant.list", {
      spaceId,
      resourceType,
      resourceId,
      _startIndex,
      _maxResults: 100,
    }),
  );
  if (
    !rules ||
    rules.some(
      (r) =>
        r.spaceId !== spaceId ||
        r.resourceType !== resourceType ||
        r.resourceId !== resourceId ||
        !Number.isSafeInteger(r.rowVersion) ||
        !r.role ||
        (!r.userId && !r.subjectRole) ||
        typeof r.appliesToDescendants !== "boolean" ||
        (r.expiredAt && !Number.isFinite(Date.parse(r.expiredAt))),
    )
  )
    return;
  return rules.map((r) => [
    r.id,
    r.rowVersion,
    r.userId,
    r.subjectRole,
    r.role,
    r.protected,
    r.appliesToDescendants,
    r.expiredAt,
    r.expiredAt ? Date.parse(r.expiredAt) <= Date.now() : false,
  ]);
}

// Keep member identities and rules inside the plan digest. No source rules
// are copied. Only the destination, its ancestors and workspace contribute.
export async function destinationPolicy(
  api: ApiCall,
  spaceId: string,
  parentId: string | null,
  path: string,
  space: Result<"space.detail">,
) {
  if (space?.id !== spaceId || !Number.isSafeInteger(space.rowVersion)) return;
  const chain = [];
  const seen = new Set<string>();
  let parent = parentId;
  let directory = posix.dirname(path);
  while (parent) {
    if (seen.has(parent) || directory === "/") return;
    seen.add(parent);
    const folder = await api("folder.detail", { spaceId, folderId: parent });
    if (
      folder?.id !== parent ||
      folder.spaceId !== spaceId ||
      folder.name !== posix.basename(directory) ||
      !Number.isSafeInteger(folder.rowVersion)
    )
      return;
    const rules = await grants(api, spaceId, "folder", parent);
    if (!rules) return;
    chain.push([folder.id, folder.rowVersion, folder.creatorId, rules]);
    directory = posix.dirname(directory);
    parent = folder.parentId ?? null;
  }
  if (directory !== "/") return;
  const rules = await grants(api, spaceId, "space", spaceId);
  if (!rules) return;
  const members = await list((_startIndex) =>
    api("space.users", { spaceId, _startIndex, _maxResults: 100 }),
  );
  if (
    !members?.length ||
    members.some(
      (m) => m.spaceId !== spaceId || !m.userId || !m.role || !m.status,
    )
  )
    return;
  return {
    workspace: [
      space.rowVersion,
      space.ownerId,
      space.role,
      space.libraryAccessV2,
    ],
    rules,
    chain,
    members: members.map((m) => [
      m.id,
      m.userId,
      m.role,
      m.status,
      m.deletedAt,
    ]),
  };
}
