import { afterEach, beforeEach, expect, it } from "vitest";
import { objectCLI } from "./object-cli.js";
let cli: Awaited<ReturnType<typeof objectCLI>>;
const originals = [
  ["notes", "text", ".txt"],
  ["notes", "text", ".md"],
  ["finance", "pdf", ".pdf"],
  ["via-cli.txt", "text", ".txt"],
  ["file.v2", "text", "txt"],
  ["other", "text", ".csv"],
  ["readme.md", "text", ".md"],
  ["typed.TXT", "text", ".txt"],
  ["finance.v2", "pdf", ".PDF"],
  ["notes.pdf", "pdf", ".PDF"],
];
const rows = originals.map(([name, format], i) => ({
  name,
  format,
  id: "f" + i,
  currentRevisionId: "r" + i,
  spaceId: "ws",
  folderId: null,
  rowVersion: 1,
}));
beforeEach(async () => {
  cli = await objectCLI(({ route, method, body }) => {
    if (route === "/files") return { rows, count: rows.length };
    if (route === "/folders") return { rows: [], count: 0 };
    if (route === "/search/capabilities")
      return { enabled: true, filters: { collection: ["format"] } };
    if (route === "/discovery") {
      // Like file.discover, apply the case-sensitive glob to both the
      // title and title + original suffix, even for a title ending in it.
      const glob = new RegExp(
        "^" +
          String(body.name)
            .replaceAll(".", "\\.")
            .replaceAll("*", ".*")
            .replaceAll("?", ".") +
          "$",
        "u",
      );
      const items = rows
        .filter((r, i) => {
          const ext = originals[i][2].replace(/^\./, "");
          return (
            ext.toLowerCase() === body.format &&
            (glob.test(r.name) || glob.test(r.name + "." + ext))
          );
        })
        .map((r) => ({ ...r, kind: "file", path: "/" + r.name }));
      return { items, snapshot: "s", nextCursor: null };
    }
    const m = route.match(/^\/files\/f(\d+)(?:\/revisions\/r(\d+))?$/);
    if (!m) return;
    const i = Number(m[1]),
      r = rows[i];
    if (m[2])
      return {
        id: "r" + i,
        fileId: r.id,
        format: r.format,
        extension: originals[i][2],
      };
    if (method === "PUT") return { ...r, name: body.name };
    return r;
  });
});
afterEach(async () => cli.close());
it("does not inspect the versions of unrelated titles", async () => {
  expect(await cli.data("find", "--name", "no-match-*")).toMatchObject({
    items: [],
  });
  expect(cli.calls.map((c) => c.route)).toEqual([
    "/search/capabilities",
    "/folders",
    "/files",
  ]);
});
it.each([
  ["txt", ["f0", "f3", "f4", "f7"]],
  ["md", ["f1", "f6"]],
  ["pdf", ["f2", "f9"]],
])(
  "retains all %s objects when a matching filter is removed",
  async (ext, expected) => {
    const args = ["find", "--name", "*." + ext];
    for (const flags of [[], ["--format", ext]]) {
      const result = await cli.data(...args, ...flags);
      expect(result.items.map((r: { id: string }) => r.id).sort()).toEqual(
        expected,
      );
    }
    expect(cli.calls.some((c) => c.route.endsWith("/content"))).toBe(false);
  },
);
it.each([
  ["*.PDF", "pdf", ["f8", "f9"]],
  ["*.txt.txt", "txt", ["f3"]],
  ["*.TXT", "txt", ["f7"]],
])(
  "respects the original suffix and title in %s",
  async (glob, format, expected) => {
    for (const flags of [[], ["--format", format]]) {
      const result = await cli.data("find", "--name", glob, ...flags);
      expect(result.items.map((r: { id: string }) => r.id).sort()).toEqual(
        expected,
      );
    }
  },
);
it("uses the exact version, never substitutes txt for the text family", async () => {
  expect((await cli.data("find", "--name", "*.PDF")).items).toMatchObject([
    { id: "f8", name: "finance.v2", extension: ".PDF" },
    { id: "f9", name: "notes.pdf", extension: ".PDF" },
  ]);
  const result = await cli.data("find", "--name", "file.v?.txt");
  expect(result.items).toMatchObject([
    { id: "f4", name: "file.v2", path: "/file.v2", extension: ".txt" },
  ]);
  expect((await cli.run("info", "/notes.txt", "--json")).code).toBe(4);
  expect((await cli.run("info", "/notes", "--json")).code).toBe(4);
});
it("previews and commits the actual title, keeping the original extension", async () => {
  const args = ["mv", "id:f0", "/new-notes.TXT"];
  const plan = await cli.data(...args, "--dry-run");
  expect(plan.destination).toBe("/new-notes");
  expect(cli.calls.every((c) => c.method === "GET")).toBe(true);
  const renamed = await cli.data(...args, "--plan", plan.action_id);
  expect(renamed).toMatchObject({ name: "new-notes", path: "/new-notes" });
  expect(cli.calls.filter((c) => c.method === "PUT")).toMatchObject([
    { route: "/files/f0", body: { name: "new-notes", expectedRowVersion: 1 } },
  ]);
});
it("rejects changed extensions and conflicts at both supplied and normalized destinations", async () => {
  for (const [name, code] of [
    ["x.md", "INVALID_ARGUMENT"],
    ["finance.txt", "OBJECT_EXISTS"],
    ["via-cli.txt", "OBJECT_EXISTS"],
    ["x.md.txt", "INVALID_ARGUMENT"],
  ]) {
    const r = await cli.run("mv", "id:f0", "/" + name, "--dry-run", "--json");
    expect(JSON.parse(r.stdout).error.code).toBe(code);
  }
  expect(cli.calls.every((c) => c.method === "GET")).toBe(true);
});
it("marks unavailable extension metadata partial and rejects mismatched revision identities", async () => {
  for (const denied of [true, false]) {
    const test = await objectCLI(({ route }) => {
      if (route === "/files") return { rows: rows.slice(0, 1), count: 1 };
      if (route === "/folders") return { rows: [], count: 0 };
      if (!denied && route.endsWith("/r0"))
        return { id: "r1", fileId: "f0", extension: ".txt" };
    });
    try {
      const r = await test.run("find", "--name", "*.txt", "--json");
      const out = JSON.parse(r.stdout);
      if (denied)
        expect(out.data).toMatchObject({
          items: [],
          partial: true,
          unavailable_items: [{ id: "f0", status: 404 }],
        });
      else expect(out.error.code).toBe("REVISION_MISMATCH");
    } finally {
      await test.close();
    }
  }
});
