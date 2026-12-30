// Run with node load.mjs /absolute/path/to/installed/cli.js > load.jsonl
// 60 staggered bursts per cohort. This is a process and HTTP isolation check, not a remote benchmark.
import { execFile } from "node:child_process";
import { createServer } from "node:http";
import { mkdtemp, mkdir, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { promisify } from "node:util";
import { setTimeout as sleep } from "node:timers/promises";
import assert from "node:assert/strict";
const bin = resolve(process.argv[2]);
const home = await mkdtemp(join(tmpdir(), "qa-local-load-"));
let requests = 0,
  wrong = 0;
const server = createServer(async (req, res) => {
  let raw = "";
  for await (let c of req) raw += c;
  requests++;
  const key = /^Bearer fixture-(u\d+_\d+)$/.exec(
    req.headers.authorization ?? "",
  )?.[1];
  if (
    !key ||
    req.url !== "/api/spaces/" + key + "/discovery" ||
    JSON.parse(raw).limit !== 20
  ) {
    wrong++;
    res.writeHead(400).end("{}");
    return;
  }
  const items = Array.from({ length: 20 }, (_, i) => ({
    id: key + "_" + i,
    name: key + "_" + i + ".pptx",
    path: "/" + key + "_" + i + ".pptx",
    spaceId: key,
    kind: "file",
    currentRevisionId: "r1",
    format: "pptx",
    parentId: null,
    updatedAt: new Date(Date.UTC(2026, 10, 30 - i)).toISOString(),
  }));
  res.writeHead(200, { "content-type": "application/json" }).end(
    JSON.stringify({
      items,
      sortBy: "updatedAt",
      snapshot: "s",
      nextCursor: null,
    }),
  );
});
await new Promise((yes, no) =>
  server.on("error", no).listen(0, "127.0.0.1", yes),
);
const endpoint = "http://127.0.0.1:" + server.address().port + "/api";
const sizes = [1, 5, 20],
  hist = {},
  begin = performance.now();
async function invoke(n, i) {
  const key = "u" + n + "_" + i,
    dir = join(home, key);
  await mkdir(dir, { recursive: true });
  const start = performance.now();
  try {
    const { stdout, stderr } = await promisify(execFile)(
      process.execPath,
      [
        bin,
        "find",
        "/",
        "--sort",
        "updatedAt",
        "--limit",
        "20",
        "--json",
        "--no-input",
      ],
      {
        env: {
          HOME: dir,
          USERPROFILE: dir,
          PATH: process.env.PATH,
          DECKFLOW_TOKEN: "fixture-" + key,
          DECKFLOW_WORKSPACE: key,
          DECKFLOW_API_URL: endpoint,
        },
        cwd: dir,
        timeout: 8000,
      },
    );
    const r = JSON.parse(stdout);
    assert(
      r.ok &&
        !stderr &&
        r.data.workspace_id === key &&
        r.meta.workspace_id === key,
    );
    assert.equal(r.data.items.length, 20);
    assert(
      r.data.items.every(
        (x, j) =>
          x.id === key + "_" + j &&
          x.workspace_id === key &&
          x.ref.includes("://" + key + "/"),
      ),
    );
    return Math.round((performance.now() - start) * 100) / 100;
  } catch (e) {
    return { error: e.code || e.name };
  }
}
async function group(n, delay) {
  hist[n] = [];
  for (let k = 0; k < 60; k++) {
    await sleep(Math.max(0, begin + 10000 * k + delay - performance.now()));
    const row = await Promise.all(
      Array.from({ length: n }, (_, i) => invoke(n, i)),
    );
    hist[n].push(...row);
    console.log(JSON.stringify({ n, k, ms: row }));
  }
}
try {
  await Promise.all(sizes.map((s, i) => group(s, 3000 * i)));
  await sleep(Math.max(0, begin + 600000 - performance.now()));
  let summary = { requests, wrong };
  for (const n of sizes) {
    let a = hist[n].filter((x) => typeof x === "number").sort((x, y) => x - y),
      p = (q) => a[Math.ceil(q * a.length) - 1];
    summary[n] = {
      runs: hist[n].length,
      ok: a.length,
      p50: p(0.5),
      p95: p(0.95),
      p99: p(0.99),
      max: a.at(-1),
    };
  }
  console.log(JSON.stringify({ summary }));
} finally {
  server.close();
  await rm(home, { recursive: true, force: true });
}
