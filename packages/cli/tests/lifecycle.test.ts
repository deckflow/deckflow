import { afterEach, beforeEach, expect, it } from "vitest";
import { objectCLI } from "./object-cli.js";

const planId = "d".repeat(64);
const file = {
  spaceId: "ws",
  id: "f1",
  name: "final.pptx",
  rowVersion: 3,
  currentRevisionId: "r2",
  folderId: null,
  canEdit: true,
  avatar: "https://example.invalid/preview?signature=old",
};
const folder = {
  spaceId: "ws",
  id: "d1",
  name: "Reports",
  rowVersion: 5,
  parentId: null,
};
let cli: Awaited<ReturnType<typeof objectCLI>>;
beforeEach(async () => {
  cli = await objectCLI(({ route, params, body }) => {
    if (route === "/files")
      return params.folderId
        ? { rows: [], count: 0 }
        : { rows: [file], count: 1 };
    if (route === "/folders")
      return params.parentId
        ? { rows: [], count: 0 }
        : { rows: [folder], count: 1 };
    if (route === "/files/f1") return file;
    if (route === "/folders/d1") return folder;
    if (route === "/trash")
      return {
        items: [
          {
            id: "entry",
            spaceId: "ws",
            targetId: file.id,
            targetType: "file",
            name: file.name,
            originalPath: "/final.pptx",
            rowVersion: 4,
          },
        ],
        nextCursor: null,
      };
    if (!route.startsWith("/lifecycle/")) return;
    const duplicate = body.operation === "duplicate";
    const trash = body.operation === "trash";
    const applied = route === "/lifecycle/apply";
    const dir = body.targetType === "folder";
    return {
      ...body,
      spaceId: "ws",
      planId,
      changed: true,
      rowVersion:
        Number(body.expectedRowVersion) + (applied && !duplicate ? 1 : 0),
      revisionId: dir ? undefined : "r2",
      fileCount: 1,
      folderCount: dir ? 3 : 0,
      name:
        duplicate && applied
          ? dir
            ? "Reports 副本"
            : "final 副本.pptx"
          : (body.name ?? (dir ? folder.name : file.name)),
      requiresConfirmation: !duplicate && !trash,
      access: {
        gained: trash ? 0 : 1,
        lost: duplicate ? 0 : 2,
        upgraded: 0,
        downgraded: 0,
      },
      ...(duplicate && applied ? { createdId: "copy" } : {}),
      ...(trash && applied ? { entryId: "entry" } : {}),
    };
  });
});
afterEach(async () => cli.close());
const applies = () => cli.calls.filter((c) => c.route === "/lifecycle/apply");
it("requires explicit consent for expanded access and commits a move and rename in one request", async () => {
  const args = ["mv", "/final.pptx", "/Reports/2026 年报.pptx"];
  const plan = await cli.data(...args, "--dry-run");
  expect(plan).toMatchObject({
    action_id: expect.stringMatching(/^[a-f0-9]{64}$/),
    operation: "move",
    requires_confirmation: true,
    impact: {
      identity: "preserved",
      tags: "preserved",
      other_members: { gained: 1, lost: 2 },
    },
  });
  expect((await cli.run(...args, "--json")).code).not.toBe(0);
  expect(
    (await cli.run(...args, "--yes", "--plan", "e".repeat(64), "--json"))
      .stdout,
  ).toContain("PLAN_CHANGED");
  expect(applies()).toHaveLength(0);
  expect(plan.action_id).not.toBe(planId);
  const moved = await cli.data(...args, "--yes", "--plan", plan.action_id);
  expect(moved).not.toHaveProperty("avatar");
  expect(moved).not.toHaveProperty("canEdit");
  expect(moved).toMatchObject({
    id: "f1",
    currentRevisionId: "r2",
    rowVersion: 4,
    name: "2026 年报.pptx",
    folderId: "d1",
  });
  expect(applies()).toHaveLength(1);
  expect(applies()[0]!.body).toMatchObject({
    operation: "move",
    targetId: "f1",
    parentId: "d1",
    name: "2026 年报.pptx",
    confirmed: true,
    planId,
  });
  expect(cli.calls.some((c) => c.method === "PUT")).toBe(false);
});
it("binds trash and restore to the current subtree and entry", async () => {
  const remove = await cli.data("trash", "/final.pptx", "--dry-run");
  expect(remove.impact.temporary_links).toContain("sessions_revoked");
  expect(
    await cli.data("trash", "/final.pptx", "--plan", remove.action_id),
  ).toMatchObject({ entryId: "entry", targetId: "f1" });
  const restore = ["trash", "restore", "id:f1"];
  expect(
    (await cli.data(...restore, "--dry-run")).impact.temporary_links,
  ).toContain("may_reopen");
  expect((await cli.run(...restore, "--json")).code).not.toBe(0);
  expect(applies()).toHaveLength(1);
  await cli.data(...restore, "--yes");
  expect(applies()[1]!.body).toMatchObject({
    operation: "restore",
    entryId: "entry",
    targetId: "f1",
    expectedRowVersion: 4,
    confirmed: true,
  });
});
it("uses automatic sibling names and stable keys for in-place copies, including recursive copies", async () => {
  const args = ["cp", "id:f1", "--idempotency-key", "retry-1"];
  expect((await cli.data(...args, "--dry-run")).impact).toMatchObject({
    tags: "not_copied",
    temporary_links: "not_copied",
    personal_stars: "not_copied",
  });
  const receipt = await cli.data(...args);
  expect(receipt).toMatchObject({
    id: "copy",
    source_id: "f1",
    name: "final 副本.pptx",
    source_revision_id: "r2",
  });
  await cli.data(...args);
  expect(applies()[0]!.body).toEqual(applies()[1]!.body);
  expect(applies()[0]!.body).toMatchObject({
    idempotencyKey: "retry-1",
    operation: "duplicate",
  });
  expect((await cli.run("cp", "/Reports", "--json")).code).not.toBe(0);
  expect(await cli.data("cp", "/Reports", "--recursive")).toMatchObject({
    id: "copy",
    folders: 3,
    files: 1,
    path: "/Reports 副本",
  });
});
it("keeps named copy and rename previews distinct and makes unverified rights explicit", async () => {
  const copy = await cli.data(
    "cp",
    "/final.pptx",
    "/ReportCopy.pptx",
    "--dry-run",
  );
  expect(copy.target.revision_id).toBe("r2");
  expect(copy.impact).toMatchObject({
    identity: "new",
    direct_grants: "not_copied",
    permissions: "destination_and_creator",
  });
  expect(copy.unverified).toContain("destination_inheritance");
  const rename = await cli.data(
    "mv",
    "/final.pptx",
    "/ReportCopy.pptx",
    "--dry-run",
  );
  expect(rename.impact.identity).toBe("preserved");
  expect(copy.action_id).not.toBe(rename.action_id);
  expect(cli.calls.every((c) => c.method === "GET")).toBe(true);
});
