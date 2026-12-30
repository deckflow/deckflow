import { expired } from "../src/fixed.js";
import { getEncoding } from "js-tiktoken";
import { createHash } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { loopback, resource } from "./fixed-fixture.js";

type Entry = ReturnType<typeof resource>;
let mock: Awaited<ReturnType<typeof loopback>>;
let rows: Entry[],
  replaced: Set<string>,
  denied: Set<string>,
  tagBlocked: Set<string>;
let writes: string[], pages: number, tree: string, created: boolean;
const move = [
  "batch",
  "/",
  "--name",
  "*.pptx",
  "--tag",
  "Finance",
  "--move",
  "id:archive",
];
const execute = (id: string) => ["batch", "--plan", id, "--yes"];
beforeEach(async () => {
  replaced = new Set();
  denied = new Set();
  tagBlocked = new Set();
  created = false;
  tree = "first";
  writes = [];
  pages = 0;
  rows = [
    resource("north", "北区", null, true),
    resource("south", "南区", null, true),
    resource("archive", "归档", null, true),
    ...Array.from({ length: 110 }, (_, i) =>
      resource(
        "file" + i,
        (i < 2 ? "同 名" : String(i)) + (i < 103 ? ".pptx" : ".txt"),
        i % 2 ? "north" : "south",
      ),
    ),
  ];
  function pathOf(row: Entry): string {
    return (
      (row.parentId ? pathOf(rows.find((r) => r.id === row.parentId)!) : "") +
      "/" +
      row.name
    );
  }
  mock = await loopback(({ path, method, body, send }) => {
    if (path === "/discovery") {
      pages++;
      const selected = rows.filter(
        (item) => item.name.endsWith(".pptx") && body.name === "*.pptx",
      );
      const offset = Number(body.cursor ?? 0);
      return send({
        snapshot: "selected",
        nextCursor:
          selected.length > offset + 100 ? String(offset + 100) : null,
        items: selected
          .slice(offset, offset + 100)
          .map((row) => ({ ...row, path: pathOf(row) })),
      });
    }
    if (path === "/tags") {
      const tags = created
        ? [{ id: "finance", name: "Finance", color: "red" }]
        : [];
      return send({ rows: tags, count: tags.length, canManage: true });
    }
    const [kind, id, objectId, operation] = path.slice(1).split("/");
    if (kind === "files" || kind === "folders") {
      const found = rows.find(
        (r) =>
          r.id === id && (r.kind === "file" ? "files" : "folders") === kind,
      );
      if (!found || replaced.has(id)) return send({}, 404);
      return send(found);
    }
    if (kind === "library" && method === "PUT") {
      const file = rows.find((r) => r.id === objectId)!;
      expect(body.expectedRowVersion).toBe(file.rowVersion);
      if (file.kind === "file")
        expect(body.expectedRevisionId).toBe(file.currentRevisionId);
      writes.push(operation + "-" + file.id);
      if (operation === "star") {
        file.starred = true;
        return send({ starred: true, changed: true });
      }
      if (tagBlocked.has(file.id)) return send({}, 403);
      if (!created) {
        expect(body.createTags).toEqual([{ name: "Finance" }]);
        created = true;
      } else expect(body.addTagIds).toEqual(["finance"]);
      file.tagIds = ["finance"];
      return send({ tagIds: file.tagIds, changed: true });
    }
    if (kind === "lifecycle") {
      const target = rows.find((r) => r.id === body.targetId)!;
      if (denied.has(target.id)) return send({}, 403);
      const planId = createHash("sha256")
        .update(
          JSON.stringify([
            tree,
            target.id,
            target.rowVersion,
            body.name,
            body.parentId,
          ]),
        )
        .digest("hex");
      const reply = {
        spaceId: "ws",
        targetType: body.targetType,
        targetId: target.id,
        operation: body.operation,
        planId,
        rowVersion: target.rowVersion,
        requiresConfirmation: true,
        access: { gained: 0, lost: 0, upgraded: 0, downgraded: 0 },
        ...(target.id === "file2"
          ? {
              accessDetails: {
                coverage: "restricted",
                hiddenMembers: 2,
                members: [],
              },
            }
          : {}),
        fileCount: 1,
        folderCount: 0,
        name: body.name ?? target.name,
        changed: true,
        revisionId: target.currentRevisionId,
      };
      if (id === "review") return send(reply);
      expect(id).toBe("apply");
      expect(body.planId).toBe(planId);
      expect(body.confirmed).toBe(true);
      writes.push(body.operation + "-" + target.id);
      if (body.operation === "move") {
        target.folderId = target.parentId = String(body.parentId);
        target.name = String(body.name);
        target.rowVersion++;
      }
      return send({
        ...reply,
        rowVersion: target.rowVersion,
        entryId: body.operation === "trash" ? "trash_" + target.id : undefined,
      });
    }
  });
});
afterEach(async () => mock.close());

describe("issue 187: fixed batch plans", () => {
  it("pins all 103 matches across pages, resolves duplicate names and retries only one denied move", async () => {
    denied.add("file7");
    const brief = await mock.run([
      ...move,
      "--include",
      "id:file2",
      "--summary",
    ]);
    expect(brief).toMatchObject({
      summary: true,
      conflicts: { renamed: 1 },
      blocked: { move: 1 },
      impact: {
        unknown_steps: 102,
        restricted_steps: 1,
        hidden_member_occurrences: 2,
      },
      omitted: 100,
    });
    expect(brief.items).toBeUndefined();
    const plan = await mock.run(["batch", "--details", brief.plan_id]);
    expect(plan.count).toBe(103);
    expect(pages).toBe(2);
    expect(writes).toEqual([]);
    expect(plan.items[0].destination.name).toBe("同 名.pptx");
    expect(plan.items[1].destination.name).toBe("同 名 2.pptx");
    expect(plan.items[7].steps[1].state).toBe("blocked");
    rows.push(resource("new", "新增.pptx", "south"));
    const first = await mock.run(execute(plan.plan_id), 10);
    expect(first.details.count).toBe(103);
    expect(first.details.results[7]).toMatchObject({
      ok: false,
      current_path: "/北区/7.pptx",
      steps: [{ state: "done" }, { state: "blocked" }],
    });
    expect(writes.filter((w) => w.startsWith("tags-"))).toHaveLength(103);
    expect(writes.filter((w) => w.startsWith("move-"))).toHaveLength(102);
    expect(
      writes.some((w) => w.endsWith("-new") || w.endsWith("-file106")),
    ).toBe(false);
    denied.clear();
    writes = [];
    const retry = await mock.run(["batch", "--plan", plan.plan_id]);
    expect(pages).toBe(2);
    expect(writes).toEqual([]);
    const done = await mock.run(execute(retry.plan_id));
    expect(done.results.every((v: { ok: boolean }) => v.ok)).toBe(true);
    expect(writes).toEqual(["move-file7"]);
    await mock.run(execute(retry.plan_id));
    expect(writes).toEqual(["move-file7"]);
  }, 45000);
  it("never substitutes a replacement at the same path and skips a dependent move after a failed tag", async () => {
    const plan = await mock.run([
      "batch",
      "id:file0",
      "--include",
      "id:file1",
      "--include",
      "id:file2",
      "--tag",
      "Finance",
      "--move",
      "id:archive",
    ]);
    replaced.add("file0");
    rows.push(resource("new", "同 名.pptx", "south"));
    tagBlocked.add("file1");
    const failed = await mock.run(execute(plan.plan_id), 10);
    expect(failed.details.results[0].ok).toBe(false);
    expect(failed.details.results[1].steps[1].state).toBe("skipped");
    expect(writes).toEqual(["tags-file1", "tags-file2", "move-file2"]);
  });
  it("keeps stars per selected resource but trashes one subtree, refusing a changed tree", async () => {
    const selection = [
      "batch",
      "id:north",
      "--include",
      "id:file1",
      "--include",
      "id:file1",
    ];
    const stars = await mock.run([...selection, "--star"]);
    await mock.run(execute(stars.plan_id));
    expect(writes).toEqual(["star-north", "star-file1"]);
    const first = await mock.run([...selection, "--trash"]);
    tree = "additional-child";
    writes = [];
    expect((await mock.run(execute(first.plan_id), 4)).code).toBe(
      "BATCH_FAILED",
    );
    expect(writes).toEqual([]);
    const fresh = await mock.run([...selection, "--trash"]);
    await mock.run(execute(fresh.plan_id));
    expect(writes).toEqual(["trash-north"]);
  });
  it("keeps the original subtree pinned across a temporary loss of access", async () => {
    const plan = await mock.run(["batch", "id:north", "--trash"]);
    replaced.add("north");
    const denied = await mock.run(["batch", "--plan", plan.plan_id]);
    expect(denied.items[0].steps[0].state).toBe("blocked");
    replaced.clear();
    tree = "changed-during-loss-of-access";
    const retry = await mock.run(["batch", "--plan", denied.plan_id]);
    expect(retry.items[0].steps[0]).toMatchObject({
      state: "blocked",
      reason: "PLAN_CHANGED",
    });
    expect(
      (await mock.run(execute(retry.plan_id), 4)).details.results[0].error.code,
    ).toBe("PLAN_CHANGED");
    expect(writes).toEqual([]);
  });
  it("allows a fresh confirmation of a repaired single-file policy but never a renamed destination", async () => {
    const plan = await mock.run([
      "batch",
      "id:file7",
      "--tag",
      "Finance",
      "--move",
      "id:archive",
    ]);
    denied.add("file7");
    await mock.run(execute(plan.plan_id), 10);
    denied.clear();
    tree = "policy-repaired";
    const destination = rows.find((r) => r.id === "archive")!;
    destination.name = "renamed";
    const blocked = await mock.run(["batch", "--plan", plan.plan_id]);
    expect(blocked.items[0].steps[1].state).toBe("blocked");
    destination.name = "归档";
    const retry = await mock.run(["batch", "--plan", blocked.plan_id]);
    expect(retry.items[0].steps[1].state).toBe("pending");
    expect(writes).toEqual(["tags-file7"]);
    await mock.run(execute(retry.plan_id));
    expect(writes).toEqual(["tags-file7", "move-file7"]);
  });
  it("does not write on a dry run, empty selection, altered local state or foreign credentials", async () => {
    const empty = await mock.run(["batch", "/", "--name", "none", "--trash"]);
    expect(empty.count).toBe(0);
    expect(empty.plan_id).toBeUndefined();
    const preview = await mock.run([
      "batch",
      "id:file1",
      "--star",
      "--dry-run",
    ]);
    expect(preview.plan_id).toBeUndefined();
    expect(
      (await mock.run(["batch", "id:file1", "--trash", "--yes"], 2)).code,
    ).toBe("INVALID_ARGUMENT");
    const plan = await mock.run(["batch", "id:file1", "--star"]);
    expect((await mock.run(execute(plan.plan_id), 2, "foreign")).code).toBe(
      "INVALID_ARGUMENT",
    );
    const path = join(mock.home, "deckflow", "batches", plan.plan_id + ".json");
    const content = await readFile(path, "utf8");
    expect(content).not.toContain("fixture");
    await writeFile(path, content.replace("file1", "file2"));
    expect((await mock.run(execute(plan.plan_id), 2)).code).toBe(
      "INVALID_ARGUMENT",
    );
    expect(writes).toEqual([]);
  });
});
it("keeps two complete JSON reviews of 1000 pinned targets within 2000 tokens", async () => {
  rows.push(
    ...Array.from({ length: 897 }, (_, i) =>
      resource("extra" + i, i + "x.pptx"),
    ),
  );
  const plan = await mock.run([
    "batch",
    "/",
    "--name",
    "*.pptx",
    "--star",
    "--summary",
  ]);
  expect(plan).toMatchObject({
    count: 1000,
    omitted: 997,
    selection: { scope: "/", conditions: { name: "*.pptx" } },
    steps: { "star.pending": 1000 },
  });
  expect(Date.parse(plan.expires_at)).toBeGreaterThan(Date.now());
  expect(pages).toBe(10);
  rows.push(resource("new", "latest.pptx"));
  const review = await mock.run(["batch", "--plan", plan.plan_id, "--summary"]);
  expect(review.count).toEqual(1000);
  const encoder = getEncoding("o200k_base");
  const tokens = mock.outputs.reduce((n, x) => n + encoder.encode(x).length, 0);
  console.log("1000 objects, two envelopes", tokens);
  expect(tokens).toBeLessThanOrEqual(2000);
  const details = await mock.run(["batch", "--details", review.plan_id]);
  expect(details.items).toHaveLength(1000);
  expect(details.saved_snapshot).toEqual(true);
  expect(pages).toBe(10);
  expect(writes).toEqual([]);
}, 60000);
it("never applies a saved snapshot through the detail or summary switch", async () => {
  const preview = await mock.run([
    "batch",
    "id:file1",
    "--star",
    "--summary",
    "--dry-run",
  ]);
  expect(preview.plan_id).toBeUndefined();
  const p = await mock.run(["batch", "id:file1", "--star", "--summary"]);
  for (const a of [
    ["--details", p.plan_id, "--yes"],
    ["--plan", p.plan_id, "--summary", "--yes"],
    ["/", "--star", "--summary"],
  ])
    await mock.run(["batch", ...a], 2);
  await mock.run(["batch", "--details", p.plan_id], 2, "foreign");
  expect(writes).toEqual([]);
});
it("requires fresh confirmation at expiry or for older undated plans", () => {
  const date = "2026-12-30T06:00:00Z";
  expect(expired(date, Date.parse(date) - 1)).toBe(false);
  expect(expired(date, Date.parse(date))).toBe(true);
  expect(expired("malformed")).toBe(true);
  expect(expired()).toBe(true);
});
