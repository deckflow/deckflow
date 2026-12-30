// Usage: node r5.mjs /absolute/old/cli.js /absolute/new/cli.js [--probe]
// Both clients get identical documents and hits. The newer response also includes
// the scoped metadata returned by search.query. No real accounts or remote APIs.
import assert from "node:assert/strict";
import { execFile } from "node:child_process";
import { createHash } from "node:crypto";
import { once } from "node:events";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { createServer } from "node:http";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { setTimeout as sleep } from "node:timers/promises";
import { promisify } from "node:util";
const [oldPath, newPath] = process.argv.slice(2);
assert(oldPath && newPath);
const programs = { baseline: resolve(oldPath), candidate: resolve(newPath) };
const sha = async (file) =>
  createHash("sha256")
    .update(await readFile(file))
    .digest("hex");
const home = await mkdtemp(join(tmpdir(), "df-r5-"));
const rounds = process.argv.includes("--probe") ? 1 : 5;
const pages = Array.from({ length: 200 }, (_, i) => ({
  page: i + 1,
  text:
    "Page " +
    (i + 1) +
    (i % 2 ? " 到期重新签署 " : " 自动续约 ") +
    "x".repeat(4000),
}));
const index = Array.from({ length: 10000 }, (_, i) => ({
  id: i,
  score: 10000 - i,
  term: i % 37 ? "手动通知" : "自动续约",
}));
const file = (id) => ({
  id,
  spaceId: "ws",
  currentRevisionId: "r1",
  name: id + ".pdf",
  folderId: null,
  format: "pdf",
  rowVersion: 1,
  status: "active",
});
let state;
const server = createServer(async (req, res) => {
  const u = new URL(req.url, "http://127.0.0.1");
  const path = u.pathname.replace(/^\/api\/spaces\/ws/, "");
  const chunks = [];
  for await (const chunk of req) chunks.push(chunk);
  const raw = Buffer.concat(chunks);
  let payload;
  if (req.headers.authorization === "Bearer synthetic") {
    const body = raw.length ? JSON.parse(raw.toString()) : {};
    const id = path.split("/")[2];
    if (/^\/files\/f\d+$/.test(path)) payload = file(id);
    if (path === "/files/f0/revisions/r1")
      payload = { id: "r1", fileId: "f0", spaceId: "ws", format: "pdf" };
    if (path === "/files/f0/revisions/r1/parsed") {
      const offset = Number(u.searchParams.get("cursor") || 0);
      const limit = Math.min(20, Number(u.searchParams.get("limit") || 20));
      const items = pages.slice(offset, offset + limit);
      const end = offset + items.length;
      state.chunks.push([offset, items.length]);
      payload = {
        fileId: "f0",
        revisionId: "r1",
        source: "parse",
        status: "ready",
        snapshot: "s",
        items,
        coverage: { total: 200, returned: items.length, offset },
        missing: [],
        nextCursor: end < 200 ? String(end) : null,
      };
    }
    if (
      path === "/search/query" &&
      body.query === "自动续约" &&
      body.limit === 10
    ) {
      const hits = index
        .filter((row) => row.term === body.query)
        .sort((a, b) => b.score - a.score)
        .slice(0, 10)
        .map(({ id, term }, i) => {
          const fileId = "f" + (state.scenario === "many" ? id : 0);
          return {
            fileId,
            hitId: "hit" + i,
            revisionId: "r1",
            location: { page: i + 1 },
            kind: "document",
            ref: "deckflow://ws/" + fileId + "/r1/page/" + (i + 1),
            evidence: {
              snippet: "第 " + id + " 条自动续约",
              matchedText: term,
            },
          };
        });
      const searchFiles = Array.from(
        new Set(hits.map((h) => h.fileId)),
        (id) => ({
          id,
          spaceId: "ws",
          currentRevisionId: "r1",
          format: "pdf",
          path: "/" + id + ".pdf",
        }),
      );
      payload = {
        requestedMode: "fulltext",
        executedModes: ["fulltext"],
        status: "complete",
        hits,
        coverage: {
          completeness: "complete",
          eligibleFiles: 10000,
          searchedFiles: 10000,
        },
        ...(state.metadata ? { searchFiles } : {}),
      };
    }
  }
  if (!payload) state.unexpected++;
  const reply = JSON.stringify(payload ?? {});
  const size = Buffer.byteLength(reply);
  state.requests++;
  state.bodyBytes += size;
  if (state.slow) await sleep(150 + ((size + raw.length) * 8) / 10000);
  res
    .writeHead(payload ? 200 : 404, { "content-type": "application/json" })
    .end(reply);
});
const rows = [];
const report = { node: process.version, rounds, hashes: {}, rows };
try {
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  const env = {
    HOME: home,
    USERPROFILE: home,
    XDG_CONFIG_HOME: home,
    DECKFLOW_LANG: "en",
    DECKFLOW_API_URL: "http://127.0.0.1:" + server.address().port + "/api",
    DECKFLOW_TOKEN: "synthetic",
    DECKFLOW_WORKSPACE: "ws",
  };
  async function run(
    version,
    scenario,
    slow,
    round,
    metadata = version === "candidate",
  ) {
    let cursor;
    for (let n = 0; n < (scenario === "grep" ? 3 : 1); n++) {
      state = {
        version,
        scenario,
        slow,
        round,
        metadata,
        page: n + 1,
        requests: 0,
        bodyBytes: 0,
        chunks: [],
        unexpected: 0,
      };
      const args =
        scenario === "grep"
          ? ["grep", "自动续约", "id:f0", "--revision", "r1", "--literal"]
          : ["search", "自动续约", "--mode", "lexical"];
      const start = performance.now();
      const child = await promisify(execFile)(
        process.execPath,
        [
          programs[version],
          ...args,
          "--limit",
          "10",
          "--json",
          "--no-input",
          ...(cursor ? ["--cursor", cursor] : []),
        ],
        { env, cwd: home, timeout: 20000 },
      );
      state.ms = +(performance.now() - start).toFixed(2);
      const { ok, data } = JSON.parse(child.stdout);
      assert(ok && !child.stderr && state.unexpected === 0);
      assert.equal(data.items.length, 10);
      assert.equal(
        state.requests,
        scenario === "grep"
          ? version === "candidate"
            ? 4
            : 12
          : metadata
            ? 1
            : scenario === "many"
              ? 11
              : 2,
      );
      if (scenario === "grep") {
        cursor = data.next_cursor;
        assert(cursor);
        if (version === "candidate")
          assert.deepEqual(state.chunks, [
            [20 * n, 20],
            [20 * (n + 1), 1],
          ]);
        assert(
          data.items.every(
            (x, i) =>
              x.location.page === n * 20 + 2 * i + 1 &&
              x.matched_text === "自动续约" &&
              x.ref.includes("/f0/r1/page/" + x.location.page + "?"),
          ),
        );
      } else
        for (const [i, item] of data.items.entries()) {
          const id = "f" + (scenario === "many" ? 37 * i : 0);
          assert.equal(item.path, "/" + id + ".pdf");
          assert.equal(item.file_id, id);
          assert.equal(item.revision_status, "current");
          assert(item.ref.includes("/" + id + "/r1/page/" + (i + 1)));
        }
      rows.push(state);
    }
  }
  for (const v in programs) report.hashes[v] = await sha(programs[v]);
  for (const slow of [false, true]) {
    for (let round = 0; round < rounds; round++) {
      const versions = Object.keys(programs);
      if (round % 2) versions.reverse();
      for (const scenario of ["grep", "many", "single"])
        for (const version of versions)
          await run(version, scenario, slow, round);
      console.error("slow", slow, "round", round + 1);
    }
  }
  await run("candidate", "many", false, "legacy", false);
  for (const v in programs)
    assert.equal(report.hashes[v], await sha(programs[v]));
  console.log(JSON.stringify(report));
} finally {
  server.close();
  await rm(home, { recursive: true, force: true });
}
