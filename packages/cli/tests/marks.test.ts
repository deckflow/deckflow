import { afterEach, beforeEach, expect, it } from "vitest";
import { formatReference } from "@deckflow/sdk/reference";
import { objectCLI } from "./object-cli.js";

const file = {
  id: "f1",
  spaceId: "ws",
  name: "Report.pptx",
  format: "pptx",
  rowVersion: 4,
  currentRevisionId: "r2",
  folderId: null,
};
const folder = {
  id: "d1",
  spaceId: "ws",
  name: "Finance",
  rowVersion: 2,
  parentId: null,
};
let cli: Awaited<ReturnType<typeof objectCLI>>;
let manage = true;
let canEdit = true;
beforeEach(async () => {
  manage = true;
  canEdit = true;
  const tags = [
    { id: "tag1", name: "Finance", color: "red", rowVersion: 1 },
    { id: "tag2", name: "法务 待审", color: "red", rowVersion: 1 },
  ];
  const marks = {
    d1: { tagIds: ["tag1"], starred: false },
    f1: { tagIds: [] as string[], starred: false },
  };
  cli = await objectCLI(({ route, body }) => {
    const record = { ...file, canEdit, ...marks.f1 };
    const container = { ...folder, canEdit, ...marks.d1 };
    if (route === "/files") return { rows: [record], count: 1 };
    if (route === "/folders") return { rows: [container], count: 1 };
    if (route === "/files/f1") return record;
    if (route === "/folders/d1") return container;
    if (route === "/tags")
      return { rows: tags, count: tags.length, canManage: manage };
    if (route.endsWith("/star")) {
      const target = route.includes("folder") ? marks.d1 : marks.f1;
      const changed = target.starred !== body.starred;
      target.starred = !!body.starred;
      return { starred: target.starred, changed };
    }
    if (!route.endsWith("/tags")) return;
    const target = route.includes("folder") ? marks.d1 : marks.f1;
    const before = JSON.stringify(target.tagIds);
    const ids = new Set(target.tagIds);
    for (const id of (body.addTagIds as string[]) ?? []) ids.add(id);
    for (const id of (body.removeTagIds as string[]) ?? []) ids.delete(id);
    for (const draft of (body.createTags as { name: string }[]) ?? []) {
      const id = "tag" + (tags.length + 1);
      tags.push({ ...draft, id, rowVersion: 1, color: "" });
      ids.add(id);
    }
    target.tagIds = [...ids];
    return {
      tagIds: target.tagIds,
      changed: before !== JSON.stringify(target.tagIds),
    };
  });
});
afterEach(async () => cli.close());

it("previews reuse and creation then adds, removes and clears only the target associations", async () => {
  const add = [
    "tag",
    "/Report.pptx",
    "Finance",
    "Important",
    "法务 待审",
    "Finance",
  ];
  const draft = await cli.data(...add, "--dry-run");
  expect(draft.impact).toMatchObject({
    create: ["Important"],
    reuse: ["Finance", "法务 待审"],
    recursive: false,
  });
  expect(cli.calls.every((c) => c.method === "GET")).toBe(true);
  expect(await cli.data(...add, "--plan", draft.action_id)).toMatchObject({
    changed: true,
    tag_ids: ["tag1", "tag2", "tag3"],
  });
  expect(cli.calls.find((c) => c.method === "PUT")!.body).toEqual({
    addTagIds: ["tag1", "tag2"],
    createTags: [{ name: "Important" }],
    expectedRowVersion: 4,
    expectedRevisionId: "r2",
  });
  expect((await cli.data(...add)).changed).toBe(false);
  expect((await cli.data("tag", "id:f1", "Finance", "--off")).tag_ids).toEqual([
    "tag2",
    "tag3",
  ]);
  expect((await cli.data("tag", "id:f1", "id:tag2", "--off")).tag_ids).toEqual([
    "tag3",
  ]);
  expect((await cli.data("tag", "id:f1", "--off")).tag_ids).toEqual([]);
  expect((await cli.data("tag", "/Finance")).tags).toEqual([
    { id: "tag1", name: "Finance", color: "red" },
  ]);
  expect((await cli.data("tag", "--list")).items).toHaveLength(3);
});
it("denies missing names without creation rights and never creates on removal", async () => {
  manage = false;
  expect((await cli.run("tag", "id:f1", "New", "--json")).code).not.toBe(0);
  expect(cli.calls.every((c) => c.method === "GET")).toBe(true);
  expect((await cli.data("tag", "id:f1", "New", "--off")).changed).toBe(false);
  expect(cli.calls.find((c) => c.method === "PUT")!.body).not.toHaveProperty(
    "createTags",
  );
  canEdit = false;
  expect((await cli.run("tag", "id:f1", "Finance", "--json")).code).not.toBe(0);
  expect(
    (await cli.run("tag", "id:f1", "--color", "red", "--json")).code,
  ).not.toBe(0);
  expect(cli.calls.filter((c) => c.method === "PUT")).toHaveLength(1);
});
it("rejects star and tag plans issued by a different service for the same object IDs", async () => {
  const other = await objectCLI(({ route }) => {
    if (route === "/files/f1") return { ...file, starred: false, tagIds: [] };
    if (route === "/tags")
      return {
        rows: [{ id: "tag1", name: "Finance", color: "red", rowVersion: 1 }],
        count: 1,
        canManage: true,
      };
  });
  try {
    for (const args of [
      ["star", "id:f1"],
      ["tag", "id:f1", "Finance"],
    ]) {
      const plan = await cli.data(...args, "--dry-run");
      const result = await other.run(
        ...args,
        "--plan",
        plan.action_id,
        "--json",
      );
      expect(result.stdout + result.stderr).toContain("PLAN_CHANGED");
    }
    expect(other.calls.every((c) => c.method === "GET")).toBe(true);
  } finally {
    await other.close();
  }
});
it("sets and unsets a private star deterministically by reference, path, and ID", async () => {
  canEdit = false;
  const ref = formatReference({
    version: 1,
    instance: cli.api,
    spaceId: "ws",
    fileId: "f1",
  });
  const plan = await cli.data("star", ref, "--dry-run");
  expect(plan).toMatchObject({
    changed: true,
    starred: true,
    impact: { recursive: false, personal: true },
  });
  expect(cli.calls.every((c) => c.method === "GET")).toBe(true);
  expect(
    (await cli.data("star", "id:f1", "--plan", plan.action_id)).changed,
  ).toBe(true);
  expect((await cli.data("star", "/Report.pptx")).changed).toBe(false);
  expect(
    (await cli.run("star", ref, "--plan", plan.action_id, "--json")).stdout,
  ).toContain("PLAN_CHANGED");
  expect((await cli.data("star", "/Finance")).starred).toBe(true);
  for (const changed of [true, false])
    expect(await cli.data("star", ref, "--off")).toMatchObject({
      changed,
      starred: false,
    });
  expect(cli.calls.filter((c) => c.route.endsWith("/tags"))).toHaveLength(0);
});
