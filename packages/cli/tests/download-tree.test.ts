import { createHash } from "node:crypto";
import { writeFileSync } from "node:fs";
import { mkdir, readFile, readdir, symlink, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { unzipSync } from "fflate";
import { beforeEach, afterEach, describe, expect, it } from "vitest";
import { loopback, resource } from "./fixed-fixture.js";

type Tree = ReturnType<typeof resource> & { extension?: string };
let mock: Awaited<ReturnType<typeof loopback>>;
let extensions: Record<string, string>, details: string[];
let rows: Tree[],
  denied: string,
  broken: string,
  raced: boolean,
  calls: { file: string; request: unknown }[];
const root = resource("rootFolder", "项目", null, true);
const files: Record<string, Buffer> = {
  first: Buffer.from("a PDF"),
  other: Buffer.from("另一个"),
  empty: Buffer.alloc(0),
  extra: Buffer.from("untouched"),
};
const dir = ["get", "id:rootFolder", "Reports", "--recursive"];
beforeEach(async () => {
  rows = [
    root,
    resource("first", "a.pdf", root.id),
    resource("sub", "运营 部", root.id, true),
    resource("second", "深层", "sub", true),
    resource("other", "a.pdf", "second"),
    resource("empty", "空文件", "sub"),
    resource("blank", "空目录", root.id, true),
  ];
  denied = broken = "";
  raced = false;
  calls = [];
  extensions = {};
  details = [];
  function full(row: Tree): string {
    return row.parentId
      ? full(rows.find((r) => r.id === row.parentId)!) + "/" + row.name
      : "/" + row.name;
  }
  mock = await loopback(({ url, path, method, body, send, raw }) => {
    if (path === "/discovery") {
      expect(body).toMatchObject({ folderId: root.id, recursive: true });
      return send({
        snapshot: "tree",
        items: rows.slice(1).map((r) => ({ ...r, path: full(r) })),
        nextCursor: null,
      });
    }
    const [kind, id, action, revision, content] = path.slice(1).split("/");
    if (kind === "raw")
      return raw(id === broken ? Buffer.from("short") : files[id]);
    const row = rows.find((x) => x.id === id);
    if (!row || kind !== (row.kind === "directory" ? "folders" : "files"))
      return send({}, 404);
    if (!action) return send(row);
    if (action === "revisions") {
      expect(revision).toBe("rev_" + id);
      if (!content) {
        details.push(id);
        return send({
          id: revision,
          name: row.name,
          fileId: id,
          spaceId: "ws",
          extension: extensions[id] ?? "",
        });
      }
      const bytes = files[id];
      return send({
        fileId: id,
        revisionId: revision,
        bytes: bytes.length,
        sha256: createHash("sha256").update(bytes).digest("hex"),
      });
    }
    if (action === "download" && method === "POST") {
      calls.push({ file: id, request: body.requestId });
      if (denied === id) return send({ code: "denied" }, 403);
      if (raced && id === "first")
        writeFileSync(join(mock.home, "Reports", "a.pdf"), "local edit");
      return send({
        revisionId: "rev_" + id,
        downloadId: "download-" + id,
        url: url.origin + "/raw/" + id + "?signature=fixture",
      });
    }
  });
});
afterEach(async () => mock.close());
describe("issue 186: local multi-file downloads", () => {
  it("uses the pinned extension once, including an explicitly empty suffix, without per-file inspection during discovery", async () => {
    Object.assign(rows[1], { name: "a.PDF", extension: "pdf" });
    Object.assign(rows[4], { name: "a", extension: ".pdf" });
    rows[5].extension = "";
    const preview = await mock.run([...dir, "--dry-run"]);
    expect(details).toEqual([]);
    expect(
      preview.items.map((i: { relative_path: string }) => i.relative_path),
    ).toEqual(
      expect.arrayContaining(["a.PDF", "运营 部/深层/a.pdf", "运营 部/空文件"]),
    );
    delete rows[4].extension;
    extensions.other = "pdf";
    const saved = await mock.run(dir);
    expect(
      await readFile(join(saved.path, "运营 部", "深层", "a.pdf")),
    ).toEqual(files.other);
    extensions.other = "changed";
    await mock.run([...dir, "--resume", saved.manifest_id]);
    expect(await readdir(join(saved.path, "运营 部", "深层"))).toEqual([
      "a.pdf",
    ]);
  });
  it("validates the complete path after adding an extension and refuses collisions", async () => {
    rows[1].extension = "../outside";
    expect((await mock.run(dir, 2)).code).toBe("INVALID_ARGUMENT");
    rows[1].extension = "pdf";
    rows.push({ ...resource("extra", "a", root.id), extension: ".PDF" });
    expect((await mock.run(dir, 2)).code).toBe("INVALID_ARGUMENT");
    expect(calls).toEqual([]);
  });
  it("allocates one new tree, preserves empty directories and files, and resumes at the recorded target", async () => {
    const { run, home } = mock;
    await mkdir(join(home, "Reports"));
    await mkdir(join(home, "Reports 2"));
    await writeFile(join(home, "Reports", "a.pdf"), "existing");
    const preview = await run([...dir, "--dry-run"]);
    expect(preview.path).toBe(join(home, "Reports 3"));
    expect(calls).toEqual([]);
    expect(await readdir(home)).not.toContain("Reports 3");
    broken = "other";
    const err = await run(dir, 10);
    const tree = join(home, "Reports 3");
    expect(err.details.path).toBe(tree);
    expect(await readFile(join(tree, "a.pdf"))).toEqual(files.first);
    expect(await readdir(join(tree, "空目录"))).toEqual([]);
    expect(await readFile(join(tree, "运营 部", "空文件"))).toEqual(
      files.empty,
    );
    expect(await readdir(join(tree, "运营 部", "深层"))).toEqual([]);
    expect(await readFile(join(home, "Reports", "a.pdf"), "utf8")).toBe(
      "existing",
    );
    const id = err.details.manifest_id;
    const resume = ["get", "id:rootFolder", "Reports", "--resume", id];
    expect(
      await readFile(join(home, "deckflow", "downloads", id + ".json"), "utf8"),
    ).not.toMatch(/signature|fixture/);
    expect((await run(resume, 2, "different")).code).toBe("INVALID_ARGUMENT");
    broken = "";
    expect((await run(resume)).complete).toBe(true);
    expect(await readFile(join(tree, "运营 部", "深层", "a.pdf"))).toEqual(
      files.other,
    );
    expect(await readdir(home)).not.toContain("Reports 4");
    expect(calls.filter((c) => c.file === "first")).toHaveLength(1);
    const retries = calls.filter((c) => c.file === "other");
    expect(retries).toHaveLength(2);
    expect(retries[0].request).toBe(retries[1].request);
    await writeFile(join(tree, "a.pdf"), "edited");
    expect((await run(resume, 10)).details.complete).toBe(false);
    expect(await readFile(join(tree, "a.pdf"), "utf8")).toBe("edited");
  });
  it("deduplicates the selection and keeps the relative paths of only those files", async () => {
    await mock.run([
      "get",
      "id:first",
      "Chosen",
      "--include",
      "id:other",
      "--include",
      "id:first",
    ]);
    expect(calls.map((c) => c.file)).toEqual(["first", "other"]);
    expect(await readdir(join(mock.home, "Chosen", "运营 部"))).toEqual([
      "深层",
    ]);
  });
  it("recovers an interrupted publish only when the local bytes match the verified download", async () => {
    raced = true;
    const failed = await mock.run(dir, 10);
    const resume = [
      "get",
      "id:rootFolder",
      "Reports",
      "--resume",
      failed.details.manifest_id,
    ];
    const path = join(mock.home, "Reports", "a.pdf");
    expect((await mock.run(resume, 10)).details.complete).toBe(false);
    expect(await readFile(path, "utf8")).toBe("local edit");
    await writeFile(path, files.first);
    const recovered = await mock.run(resume);
    expect(recovered.complete).toBe(true);
    expect(recovered.results[0]).toMatchObject({
      status: "verified",
      id: "first",
    });
    expect(calls.filter((c) => c.file === "first")).toHaveLength(1);
  });
  it("publishes only a verified local ZIP and reuses staged files after permission repair", async () => {
    const { run, home } = mock;
    const args = ["get", "id:rootFolder", "Folder.zip", "--zip"];
    denied = "other";
    const err = await run(args, 10);
    expect(await readdir(home)).not.toContain("Folder.zip");
    denied = "";
    const result = await run([...args, "--resume", err.details.manifest_id]);
    expect(result.complete).toBe(true);
    const zip = unzipSync(await readFile(join(home, "Folder.zip")));
    expect(Buffer.from(zip["运营 部/深层/a.pdf"])).toEqual(files.other);
    expect(Buffer.from(zip["a.pdf"])).toEqual(files.first);
    expect(zip["空目录/"]).toHaveLength(0);
    expect(zip["运营 部/空文件"]).toHaveLength(0);
    expect(calls.filter((c) => c.file === "first")).toHaveLength(1);
    const again = await run([...args, "--resume", err.details.manifest_id]);
    expect(again.archive).toEqual(result.archive);
    expect(await readdir(home)).not.toContain("Folder 2.zip");
  });
  it("blocks traversal supplied by remote names", async () => {
    rows[1].name = "../outside";
    expect((await mock.run(dir, 2)).code).toBe("INVALID_ARGUMENT");
    expect(calls).toEqual([]);
  });
  it.skipIf(process.platform === "win32")(
    "rejects a symlink at the requested parent",
    async () => {
      await mkdir(join(mock.home, "real"));
      await symlink(join(mock.home, "real"), join(mock.home, "alias"), "dir");
      expect(
        (
          await mock.run(
            ["get", "id:rootFolder", "alias/file", "--recursive"],
            2,
          )
        ).code,
      ).toBe("INVALID_ARGUMENT");
      expect(await readdir(join(mock.home, "real"))).toEqual([]);
    },
  );
});
