import { afterEach, expect, it } from "vitest";
import { loopback } from "./fixed-fixture.js";

let cli: Awaited<ReturnType<typeof loopback>>;
afterEach(async () => cli?.close());

async function parsed(records: string[], capacity = 20) {
  const state = {
    current: "r1",
    snapshot: "s1",
    denied: false,
    interrupted: false,
    changedOffset: false,
    stale: false,
    duplicate: false,
    expired: false,
  };
  const pages: { offset: number; limit: number }[] = [];
  const calls: string[] = [];
  cli = await loopback(({ path, url, send }) => {
    calls.push(path);
    if (path === "/files/f")
      return send({
        id: "f",
        spaceId: "ws",
        name: "Doc",
        format: "pdf",
        currentRevisionId: state.current,
        folderId: null,
      });
    if (path === "/folders/f") return send({}, 404);
    const m = path.match(/^\/files\/f\/revisions\/(r\d+)(\/parsed)?$/);
    if (!m) return;
    if (!m[2])
      return send({ id: m[1], fileId: "f", spaceId: "ws", format: "pdf" });
    const offset = Number(url.searchParams.get("cursor") || 0);
    const limit = Math.min(
      capacity,
      Number(url.searchParams.get("limit") || capacity),
    );
    pages.push({ offset, limit });
    if (state.denied) return send({}, 403);
    if (state.expired && offset) return send({}, 400);
    if (offset && state.interrupted)
      return send({}, 200, { "content-length": "200", connection: "close" });
    const items = records.slice(offset, offset + limit).map((text, i) => ({
      page: offset + i + 1 - (state.duplicate && offset ? 1 : 0),
      text,
    }));
    const end = offset + items.length;
    return send({
      fileId: "f",
      revisionId: m[1],
      source: "parse",
      status: "ready",
      snapshot: offset && state.stale ? "s9" : state.snapshot,
      items,
      coverage: {
        total: records.length,
        returned: items.length,
        offset: offset && state.changedOffset ? offset - 1 : offset,
      },
      missing: [],
      nextCursor: end < records.length ? String(end) : null,
    });
  });
  return { state, pages, calls };
}
const documents = () =>
  Array.from({ length: 200 }, (_, i) => (i % 2 === 0 ? "文😀自动续约" : "x"));
const cmd = ["grep", "自动续约", "id:f", "--literal", "--limit", "10"];
it("gets thirty dense matches in three pages, reading one lookahead item and no consumed prefixes", async () => {
  const { pages } = await parsed(documents());
  let cursor: string | undefined;
  const seen: number[] = [];
  for (let n = 0; n < 3; n++) {
    const page = await cli.run([
      ...cmd,
      ...(cursor ? ["--cursor", cursor] : []),
    ]);
    expect(page.items).toHaveLength(10);
    expect(page.coverage.scan).toMatchObject({
      offset: 20 * n,
      fetched: 21,
      inspected: 21,
      match_scope: "within_item",
    });
    for (const item of page.items) {
      expect(item.ref).toContain("/r1/page/" + item.location.page + "?");
      expect(item.location.span).toMatchObject({ start: 2, end: 6 });
      seen.push(item.location.page);
    }
    cursor = page.next_cursor;
    expect(cursor).toBeTruthy();
    const decoded = Buffer.from(cursor!, "base64url").toString();
    const state = JSON.parse(decoded);
    const nested = Buffer.from(
      state.seek.parsed.cursor,
      "base64url",
    ).toString();
    expect(decoded + nested).not.toMatch(
      /自动续约|文😀|fixture|Bearer|https?:/,
    );
    expect(JSON.parse(nested).cursor).toBe(String(20 * (n + 1)));
  }
  expect(seen).toEqual(Array.from({ length: 30 }, (_, i) => i * 2 + 1));
  expect(pages).toEqual(
    [0, 20, 40].flatMap((offset) => [
      { offset, limit: 20 },
      { offset: offset + 20, limit: 1 },
    ]),
  );
});
it("keeps multiline matches in one item and resumes Unicode spans within the same chunk", async () => {
  const rows = Array.from({ length: 25 }, () => "");
  rows[21] = "📈零\n尾 x 😀零\n尾";
  const { pages } = await parsed(rows);
  const args = ["grep", "零\\n尾", "id:f", "--regex", "--limit", "1"];
  const one = await cli.run(args);
  expect(one.items[0].location).toMatchObject({
    page: 22,
    span: { start: 1, end: 4 },
  });
  const two = await cli.run([...args, "--cursor", one.next_cursor]);
  expect(two.items[0].location).toMatchObject({
    page: 22,
    span: { start: 8, end: 11 },
  });
  expect(two.next_cursor).toBeNull();
  expect(pages.map((p) => p.offset)).toEqual([0, 20, 20]);
});
it("handles late and absent matches without fabricating a continuation", async () => {
  const rows = Array.from({ length: 200 }, () => "x");
  const { pages } = await parsed(rows);
  expect((await cli.run(cmd)).items).toEqual([]);
  expect(pages).toHaveLength(10);
  rows[199] = "自动续约";
  const last = await cli.run(cmd);
  expect(last.items).toHaveLength(1);
  expect(last.items[0].location.page).toBe(200);
  expect(last.next_cursor).toBeNull();
});
it("does not fuse text across physical pages or drop whole matches at a boundary", async () => {
  const rows = Array.from({ length: 42 }, () => "");
  rows[19] = "前自动";
  rows[20] = "续约后";
  rows[39] = "自动续约";
  rows[40] = "自动续约";
  await parsed(rows);
  const out = await cli.run(cmd);
  expect(
    out.items.map((x: { location: { page: number } }) => x.location.page),
  ).toEqual([40, 41]);
  expect(out.next_cursor).toBeNull();
});
it("widens sparse scans and resumes deep in an unfinished server page", async () => {
  const rows = Array.from({ length: 200 }, () => "");
  rows[90] = "自动续约 自动续约";
  rows[198] = "自动续约";
  const { pages } = await parsed(rows, 100);
  const args = ["grep", "自动续约", "id:f", "--limit", "1"];
  const first = await cli.run(args);
  expect(first.items[0].location.page).toBe(91);
  const second = await cli.run([...args, "--cursor", first.next_cursor]);
  expect(second.items[0].location.span.start).toBe(5);
  const third = await cli.run([...args, "--cursor", second.next_cursor]);
  expect(third.items[0].location.page).toBe(199);
  expect(third.next_cursor).toBeNull();
  expect(pages.filter((p) => !p.offset)).toHaveLength(1);
  expect(pages[1]).toEqual({ offset: 20, limit: 100 });
});
it("rejects cursor, query, snapshot, offset, body and version changes and rechecks access on resume", async () => {
  const rows = documents();
  const { state, pages } = await parsed(rows);
  const { next_cursor: token } = await cli.run(cmd);
  const args = [...cmd, "--cursor", token];
  const modified = JSON.parse(Buffer.from(token, "base64url").toString());
  expect(modified.seek.parsed).toBeDefined();
  modified.seek.parsed.offset++;
  await cli.run(
    [
      ...cmd,
      "--cursor",
      Buffer.from(JSON.stringify(modified)).toString("base64url"),
    ],
    2,
  );
  await cli.run([...args, "--ignore-case"], 2);
  state.current = "r2";
  await cli.run(args, 2);
  expect(pages.length).toBe(2);
  state.current = "r1";
  state.expired = true;
  expect((await cli.run(args, 2)).code).toBe("INVALID_ARGUMENT");
  state.expired = false;
  state.snapshot = "s2";
  await cli.run(args, 2);
  state.snapshot = "s1";
  state.changedOffset = true;
  await cli.run(args, 2);
  state.changedOffset = false;
  rows[20] += " changed";
  await cli.run(args, 2);
  state.denied = true;
  await cli.run(args, 3);
  expect(cli.outputs.at(-1)).not.toContain("自动续约");
});
it("rejects inconsistent pages even across chunks and retries a dropped read from the caller's cursor", async () => {
  const { state } = await parsed(documents());
  state.stale = true;
  await cli.run(cmd, 2);
  state.stale = false;
  state.duplicate = true;
  expect((await cli.run(cmd, 4)).code).toBe("PARSE_COVERAGE_MISMATCH");
  state.duplicate = false;
  const first = await cli.run(cmd);
  const args = [...cmd, "--cursor", first.next_cursor];
  state.interrupted = true;
  await cli.run(args, 5);
  expect(cli.outputs.at(-1)).not.toContain("自动续约");
  state.interrupted = false;
  expect((await cli.run(args)).items[0].location.page).toBe(21);
}, 15000);
function sample(distinct: boolean) {
  const hits = Array.from({ length: 10 }, (_, i) => ({
    fileId: "f" + (distinct ? i : 0),
    revisionId: "r1",
    kind: "document",
    location: { page: i + 1 },
    evidence: { snippet: "evidence " + i },
    ref: "deckflow://ws/f" + (distinct ? i : 0) + "/r1/page/" + (i + 1),
  }));
  const searchFiles = Array.from(new Set(hits.map((h) => h.fileId)), (id) => ({
    id,
    spaceId: "ws",
    format: "pdf",
    currentRevisionId: id === "f1" ? "r2" : "r1",
    path: id === "f2" ? null : "/Data/" + id,
  }));
  return {
    hits,
    searchFiles,
    requestedMode: "fulltext",
    executedModes: ["fulltext"],
  };
}
it.each([true, false])(
  "joins authorized search paths once per result page (distinct files %s)",
  async (distinct) => {
    const result = sample(distinct);
    result.searchFiles.reverse();
    let calls = 0;
    cli = await loopback(({ path, send }) => {
      calls++;
      if (path === "/search/query") return send(result);
    });
    const page = await cli.run(["search", "term", "--limit", "10"]);
    expect(calls).toBe(1);
    expect(page.items).toHaveLength(10);
    expect(page.items[0]).toMatchObject({
      file_id: "f0",
      revision_status: "current",
      path: "/Data/f0",
    });
    expect(page.provenance).not.toHaveProperty("searchFiles");
    if (distinct) {
      expect(page.items[1]).toMatchObject({
        revision_status: "stale",
        current_revision_id: "r2",
        revision_id: "r1",
      });
      expect(page.items[2]).toMatchObject({
        path: null,
        path_status: "unavailable",
      });
    }
  },
);
it("rejects mismatched or incomplete search metadata and never retries after denial", async () => {
  const result = sample(false);
  let denied = false;
  const paths: string[] = [];
  cli = await loopback(({ path, send }) => {
    paths.push(path);
    if (path === "/search/query") return denied ? send({}, 403) : send(result);
  });
  const command = ["search", "term"];
  result.searchFiles[0].spaceId = "other";
  expect((await cli.run(command, 4)).code).toBe("REFERENCE_MISMATCH");
  result.searchFiles = [];
  await cli.run(command, 4);
  denied = true;
  await cli.run(command, 3);
  expect(paths).toEqual(Array(3).fill("/search/query"));
  for (const output of cli.outputs) expect(output).not.toContain("evidence ");
});
