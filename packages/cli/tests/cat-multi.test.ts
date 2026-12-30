import { afterEach, beforeEach, expect, it } from "vitest";
import { objectCLI } from "./object-cli.js";

let cli: Awaited<ReturnType<typeof objectCLI>>;
const missing = [{ page: 2, reason: "page_missing" }];
beforeEach(async () => {
  cli = await objectCLI(({ route, params }) => {
    if (route === "/files/table/revisions/r1")
      return { id: "r1", fileId: "table", spaceId: "ws", format: "pdf" };
    const match =
      /^\/files\/(a|b|empty|gap|denied|duplicate|reverse|overlap|repeatedMissing|split|table|docx)(\/revisions\/r1\/parsed)?$/.exec(
        route,
      );
    if (!match) return;
    const [, id, parsed] = match;
    const format = id === "docx" ? "docx" : "pdf";
    if (!parsed)
      return {
        id,
        spaceId: "ws",
        name: id + "." + format,
        format,
        currentRevisionId: "r1",
      };
    if (id === "denied") return;
    const pages: Record<string, number[]> = {
      a: [1, 3],
      empty: [1],
      duplicate: [1, 1, 3],
      reverse: [1, 3, 2],
      overlap: [1, 2],
      repeatedMissing: [1],
      split: [1, 2, 2],
      table: [1, 1, 1],
      docx: [1, 1, 3],
    };
    const records = pages[id] ?? [1, 2, 3];
    const offset = params.cursor ? 2 : 0;
    const end = id === "split" && !offset ? 2 : records.length;
    const text =
      id === "a" ? ["甲😀", "丙"] : id === "empty" ? [""] : ["X", "Y", "Z"];
    const items = records
      .map((page, i) => ({ page, text: text[i] }))
      .slice(offset, end);
    const gaps =
      id === "repeatedMissing"
        ? [...missing, ...missing]
        : id === "a" || id === "overlap"
          ? missing
          : [];
    return {
      fileId: id,
      revisionId: "r1",
      snapshot: "s",
      source: "parse",
      status: gaps.length ? "partial" : id === "empty" ? "empty" : "ready",
      missing: gaps,
      items: params.dryRun ? [] : items,
      coverage: {
        total: id === "gap" ? 4 : records.length + gaps.length,
        returned: items.length,
        offset,
      },
      nextCursor: end < records.length ? "next" : null,
    };
  });
});
afterEach(async () => cli.close());
it.each(["text", "markdown"])(
  "keeps ordered, independently attributable coverage in %s",
  async (format) => {
    for (const order of [
      ["a", "b"],
      ["b", "a"],
    ]) {
      const r = await cli.run(
        "cat",
        ...order.map((id) => "id:" + id),
        "--format",
        format,
        "--json",
      );
      expect(r.code).toBe(10);
      expect(r.stderr).toBe("");
      const { ok, data } = JSON.parse(r.stdout);
      expect(ok).toBe(true);
      expect(data).toMatchObject({
        partial: true,
        status: "partial",
        errors: [],
      });
      expect(data.items).toHaveLength(2);
      for (const [i, id] of order.entries()) {
        const item = data.items[i];
        expect(item).toMatchObject({
          input: "id:" + id,
          file_id: id,
          revision_id: "r1",
          source: "parse",
          status: id === "a" ? "partial" : "ready",
          coverage: { total: 3, returned: id === "a" ? 2 : 3, offset: 0 },
          missing: id === "a" ? missing : [],
          span: { unit: "utf16" },
        });
        expect(item.ref).toContain("/" + id + "/r1?instance=");
        expect(data.text.slice(item.span.start, item.span.end)).toBe(
          id === "a" ? "甲😀\n丙" : "X\nY\nZ",
        );
        expect(item).not.toHaveProperty("text_chunks");
      }
    }
  },
);
it("retains empty and repeated inputs, including after global line formatting", async () => {
  const d = await cli.data("cat", "id:b", "id:empty", "id:b", "-n");
  expect(d.text).toBe("     1\tX\n     2\tY\n     3\tZX\n     4\tY\n     5\tZ");
  expect(d.status).toBe("ready");
  expect(d.items.map((x: { status: string }) => x.status)).toEqual([
    "ready",
    "empty",
    "ready",
  ]);
  const [a, e, b] = d.items.map(
    (x: { span: { start: number; end: number } }) => x.span,
  );
  expect(a.end).toBe(e.start);
  expect(e.end).toBe(b.start);
  expect(d.text.slice(e.start, e.end)).toBe("");
  expect(d.text.slice(b.start, b.end)).toBe("X\n     4\tY\n     5\tZ");
});
it("identifies a missing page on stderr while retaining literal concatenation", async () => {
  const r = await cli.run("cat", "id:a", "id:b");
  expect(r.code).toBe(10);
  expect(r.stdout).toBe("甲😀\n丙X\nY\nZ");
  expect(r.stderr).toContain('"file_id":"a"');
  expect(r.stderr).toContain('"page":2');
});
it("reports known gaps on preflight without returning body text", async () => {
  const r = await cli.run("cat", "id:a", "id:b", "--dry-run", "--json");
  expect(r.code).toBe(10);
  const { data } = JSON.parse(r.stdout);
  expect(data).toMatchObject({
    dry_run: true,
    partial: true,
    items: [{ missing }, { status: "ready" }],
  });
  expect(data).not.toHaveProperty("text");
  expect(data.items[0]).not.toHaveProperty("span");
});
it("preserves unsuccessful input positions and fails if none succeeded", async () => {
  const one = await cli.run("cat", "id:denied", "id:b", "--json");
  expect(one.code).toBe(10);
  expect(JSON.parse(one.stdout).data).toMatchObject({
    status: "partial",
    errors: [{ path: "id:denied" }],
    items: [{ input: "id:denied", status: "failed" }, { file_id: "b" }],
  });
  const none = await cli.run("cat", "id:unknown", "id:denied", "--json");
  expect(none.code).toBe(4);
  expect(JSON.parse(none.stdout)).toMatchObject({
    ok: false,
    error: {
      code: "OBJECT_NOT_FOUND",
      details: { errors: [{ path: "id:unknown" }, { path: "id:denied" }] },
    },
  });
});
it("does not accept unaccounted gaps or emit that file's bytes", async () => {
  const r = await cli.run("cat", "id:gap", "--json");
  expect(r.code).not.toBe(0);
  expect(JSON.parse(r.stdout).error.code).toBe("PARSE_COVERAGE_MISMATCH");
  const mixed = await cli.run("cat", "id:gap", "id:b");
  expect(mixed.code).toBe(10);
  expect(mixed.stdout).toBe("X\nY\nZ");
});
it("validates counts and continuation on preflight even without bodies", async () => {
  const r = await cli.run("cat", "id:gap", "--dry-run", "--json");
  expect(r.code).toBe(4);
  expect(JSON.parse(r.stdout).error.code).toBe("PARSE_COVERAGE_MISMATCH");
  expect(
    await cli.data("cat", "id:split", "--limit", "2", "--dry-run"),
  ).toMatchObject({
    dry_run: true,
    coverage: { total: 3, returned: 2, offset: 0 },
  });
});
it.each(["duplicate", "reverse", "overlap", "repeatedMissing", "split"])(
  "rejects inconsistent PDF page identities for %s",
  async (id) => {
    const r = await cli.run("cat", "id:" + id, "--json");
    expect(r.code).toBe(4);
    expect(JSON.parse(r.stdout).error.code).toBe("PARSE_COVERAGE_MISMATCH");
  },
);
it("allows repeated page numbers for table rows and DOCX paragraphs", async () => {
  const table =
    "deckflow://ws/table/r1/page/1?instance=" +
    encodeURIComponent(cli.api) +
    "#table=1";
  expect((await cli.data("cat", table)).content).toBe("X\nY\nZ");
  expect((await cli.data("cat", "id:docx")).content).toBe("X\nY\nZ");
});
it("explains pinned inputs without suggesting an incompatible format", async () => {
  const r = await cli.run(
    "cat",
    "deckflow://ws/a/r1",
    "deckflow://ws/b/r1",
    "--format",
    "text",
    "--json",
  );
  expect(r.code).toBe(2);
  expect(JSON.parse(r.stdout).error.message).toMatch(/separately/);
  expect(cli.calls).toEqual([]);
});
