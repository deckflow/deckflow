// macOS: node daily.mjs /absolute/path/to/installed/cli.js > daily.json
// Use --probe after the CLI path for one correctness check per scenario.
// Use --cursor-check to run five successive three-page grep trials.
// --slow models 150 ms per request and a 10 Mbit/s body budget.
// --ranked selects a controlled local keyword index of 10,000 documents.
import { setTimeout as sleep } from "node:timers/promises";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { execFile } from "node:child_process";
import { once } from "node:events";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { createServer } from "node:http";
import { loadavg, tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { promisify } from "node:util";

assert(process.argv[2], "Missing CLI binary");
const binary = resolve(process.argv[2]);
const probe = process.argv[3] === "--probe";
const cursorCheck = process.argv[3] === "--cursor-check";
const hash = async () =>
  createHash("sha256")
    .update(await readFile(binary))
    .digest("hex");
const files = Array.from({ length: 205 }, (_, i) => ({
  id: "f" + i,
  name: "Doc" + String(i).padStart(3, "0") + ".pdf",
  spaceId: "ws",
  folderId: null,
  currentRevisionId: "r" + i,
  rowVersion: 1,
  format: "pdf",
  status: "active",
  updatedAt: new Date(Date.UTC(2026, 10, 30 - i)).toISOString(),
}));
const pages = Array.from({ length: 200 }, (_, i) => ({
  page: i + 1,
  text:
    "Page " +
    (i + 1) +
    (i % 2 === 0 ? " 自动续约 " : " 到期重新签署 ") +
    "x".repeat(4000),
}));
const slow = process.argv.includes("--slow");
const ranked = process.argv.includes("--ranked");
const localIndex = ranked
  ? Array.from({ length: 10000 }, (_, i) => ({
      i,
      term: i % 37 === 0 ? "自动续约" : "手动通知",
      score: 10000 - i,
    }))
  : null;
const scenarios = ranked
  ? { rank: ["search", "自动续约", "--mode", "lexical", "--limit", "10"] }
  : {
      info: ["info", "id:f0"],
      ls: ["ls", "/", "--limit", "20"],
      find: ["find", "/", "--name", "*.pdf", "--limit", "20"],
      recent: ["find", "/", "--sort", "updatedAt", "--limit", "20"],
      grep: [
        "grep",
        "自动续约",
        "id:f0",
        "--revision",
        "r0",
        "--literal",
        "--limit",
        "10",
      ],
      open: ["open", "id:f0", "--revision", "r0", "--page", "18"],
    };
function respond(path, query, body) {
  if (ranked && /^\/files\/f[0-9]+$/.test(path)) {
    const id = path.split("/")[2];
    return { ...files[0], id, name: id + ".pdf", currentRevisionId: "r1" };
  }
  switch (path) {
    case "/search/query": {
      if (!ranked || body.limit !== 10 || body.query !== "自动续约") return;
      const matches = localIndex
        .filter((x) => x.term === body.query)
        .sort((a, b) => b.score - a.score);
      const hits = matches.slice(0, body.limit).map(({ i, term }) => ({
        hitId: "h" + i,
        kind: "page",
        fileId: "f" + i,
        revisionId: "r1",
        ref: "deckflow://ws/f" + i + "/r1/page/1",
        location: { page: 1 },
        evidence: {
          snippet: "条款 " + i + " 涉及" + term,
          matchedText: term,
        },
      }));
      return {
        coverage: {
          completeness: "complete",
          eligibleFiles: 10000,
          searchedFiles: 10000,
        },
        status: "complete",
        hits,
        requestedMode: body.mode,
        executedModes: ["fulltext"],
        nextCursor: "row10",
      };
    }
    case "/folders":
      return { rows: [], count: 0 };
    case "/files": {
      const start = Number(query.get("_startIndex") ?? 0);
      const size = Number(query.get("_limit") ?? 100);
      return { rows: files.slice(start, start + size), count: files.length };
    }
    case "/resource-capabilities":
      return {
        resourceType: "file",
        resourceId: "f0",
        revisionId: "r0",
        format: "pdf",
        pageCount: 200,
        bytes: 300000000,
        role: "reader",
        capabilities: {
          cat: {
            supported: true,
            state: "ready",
            access: "allowed",
            source: "parse",
            selectors: ["page"],
          },
        },
      };
    case "/files/f0":
      return files[0];
    case "/files/f0/revisions/r0":
      return {
        id: "r0",
        fileId: "f0",
        spaceId: "ws",
        format: "pdf",
        name: files[0].name,
      };
    case "/discovery": {
      const entries = files.slice(0, body.limit ?? 20);
      return {
        items: entries.map((f) => ({ ...f, kind: "file", path: "/" + f.name })),
        snapshot: "stable",
        sortBy: body.sortBy ?? "name",
        nextCursor: "next",
      };
    }
    case "/files/f0/revisions/r0/parsed": {
      const offset = Number(query.get("cursor") ?? 0);
      const size = Math.min(20, Number(query.get("limit") ?? 20));
      const items = pages.slice(offset, offset + size);
      const end = offset + items.length;
      return {
        fileId: "f0",
        revisionId: "r0",
        source: "parse",
        status: "ready",
        snapshot: "stable",
        items,
        coverage: { total: 200, offset, returned: items.length },
        missing: [],
        nextCursor: end < 200 ? String(end) : null,
      };
    }
  }
}
let requestBytes, responseBytes, routes, unexpected;
const server = createServer(async (req, res) => {
  const url = new URL(req.url, "http://127.0.0.1");
  const path = url.pathname.replace(/^\/api\/spaces\/ws/, "");
  const chunks = [];
  for await (const chunk of req) chunks.push(chunk);
  const raw = Buffer.concat(chunks);
  requestBytes += raw.length;
  routes.push(req.method + " " + path);
  const body = raw.length ? JSON.parse(raw.toString()) : {};
  const payload =
    req.headers.authorization === "Bearer synthetic"
      ? respond(path, url.searchParams, body)
      : undefined;
  if (!payload && path !== "/folders/f0") unexpected = true;
  const json = JSON.stringify(payload ?? {});
  responseBytes += Buffer.byteLength(json);
  if (slow)
    await sleep(150 + ((Buffer.byteLength(json) + raw.length) * 8) / 10000);
  res
    .writeHead(payload ? 200 : 404, { "content-type": "application/json" })
    .end(json);
});
const home = await mkdtemp(join(tmpdir(), "df-daily-"));
const result = {
  ...(slow || ranked ? { slow, ranked } : {}),
  cursorCheck,
  hash: await hash(),
  node: process.version,
  scenarios,
  columns: [
    "ms",
    "rss_B",
    "stdout_B",
    "http_count",
    "request_body_B",
    "response_body_B",
  ],
  windows: [],
};
const run = promisify(execFile);
try {
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  const base = "http://127.0.0.1:" + server.address().port;
  const env = {
    HOME: home,
    XDG_CONFIG_HOME: home,
    USERPROFILE: home,
    DECKFLOW_LANG: "en",
    DECKFLOW_WORKSPACE: "ws",
    DECKFLOW_TOKEN: "synthetic",
    DECKFLOW_API_URL: base + "/api",
    DECKFLOW_WEB_URL: base + "/web",
  };
  const names = cursorCheck ? ["grep"] : Object.keys(scenarios);
  for (let w = 0; w < (probe ? 1 : cursorCheck || slow ? 5 : 3); w++) {
    const window = {
      start: new Date(),
      load: loadavg().map((n) => +n.toFixed(2)),
      commands: {},
    };
    for (const key of names) {
      const rows = [];
      let trace, cursor;
      for (
        let i = probe || cursorCheck || slow ? 0 : -10;
        i < (probe || slow ? 1 : cursorCheck ? 3 : 67);
        i++
      ) {
        requestBytes = 0;
        responseBytes = 0;
        routes = [];
        unexpected = false;
        const start = performance.now();
        const p = await run(
          "/usr/bin/time",
          [
            "-l",
            process.execPath,
            binary,
            ...scenarios[key],
            ...(cursor ? ["--cursor", cursor] : []),
            "--no-input",
            "--json",
          ],
          { cwd: home, env, timeout: 10000 },
        ).catch((e) => e);
        const ms = +(performance.now() - start).toFixed(2);
        const rss = Number(
          /(\d+)\s+maximum resident set size/.exec(p.stderr)?.[1],
        );
        const { ok, data, error } = JSON.parse(p.stdout);
        if (probe)
          console.error(
            key,
            routes,
            ok,
            error?.code,
            data?.items?.length,
            data?.page_count,
            data?.items?.[0]?.location?.page,
          );
        assert(ok && !p.code && !unexpected && rss > 0, key);
        if (key === "rank") {
          assert.equal(data.items.length, 10);
          assert(
            data.items.every((item, j) =>
              item.ref.includes("/f" + j * 37 + "/r1/page/1"),
            ),
          );
        }
        if (key === "info")
          assert(
            data.id === "f0" &&
              data.page_count === 200 &&
              data.capabilities.cat.state === "ready",
          );
        if (key === "ls" || key === "find" || key === "recent") {
          assert.deepEqual(
            data.items.map((x) => x.id),
            files.slice(0, 20).map((x) => x.id),
          );
          assert(data.next_cursor);
        }
        if (key === "grep") {
          assert.equal(data.items.length, 10);
          if (cursorCheck) {
            assert(data.next_cursor);
            cursor = data.next_cursor;
          }
          assert(
            data.items.every(
              (x, j) =>
                x.matched_text === "自动续约" &&
                x.location.page === (cursorCheck ? 20 * i : 0) + j * 2 + 1 &&
                x.ref.includes("/f0/r0/page/" + x.location.page),
            ),
          );
        }
        if (key === "open")
          assert.equal(
            data.url,
            base + "/web/s/ws/files/f0?revision=r0&page=18",
          );
        trace ??= routes;
        assert.deepEqual(trace, routes);
        if (i >= 0)
          rows.push([
            ms,
            rss,
            Buffer.byteLength(p.stdout),
            routes.length,
            requestBytes,
            responseBytes,
          ]);
      }
      window.commands[key] = { trace, rows };
      console.error(w + 1, key, rows.length);
    }
    window.end = new Date();
    result.windows.push(window);
    names.push(...names.splice(0, 2));
  }
  assert.equal(result.hash, await hash());
  console.log(JSON.stringify(result));
} finally {
  server.close();
  await rm(home, { recursive: true, force: true });
}
