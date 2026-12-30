// macOS · node jobs.mjs /absolute/path/to/installed/cli.js [--probe] > jobs.json
// Use --progress for an independent known-job probe of an older CLI.
// Use --merge <full.json> <progress.json> to combine the two result files.
import { createServer } from "node:http";
import { once } from "node:events";
import { createHash } from "node:crypto";
import { tmpdir, loadavg, release, cpus } from "node:os";
import { mkdtemp, rm, readFile, stat } from "node:fs/promises";
import { join, resolve, dirname } from "node:path";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { setTimeout as sleep } from "node:timers/promises";
import assert from "node:assert/strict";
if (process.argv[2] === "--merge") {
  const full = JSON.parse(await readFile(process.argv[3]));
  const baseline = JSON.parse(await readFile(process.argv[4]));
  assert.equal(full.source, baseline.source);
  assert.equal(full.node, baseline.node);
  assert.deepEqual(full.traces.progress, baseline.traces.progress);
  assert.equal(full.summary.progress.n, baseline.summary.progress.n);
  assert.equal(baseline.mode, "progress");
  await new Promise((done) =>
    process.stdout.write(JSON.stringify({ ...full, baseline }) + "\n", done),
  );
  process.exit(0);
}
const progressOnly = process.argv.includes("--progress");
const binary = resolve(process.argv[2]),
  probe = process.argv.includes("--probe"),
  timeout = 10000;
const sha = (x) => createHash("sha256").update(x).digest("hex");
const home = await mkdtemp(join(tmpdir(), "df-jobs-"));
const source = "deckflow://ws/f/R1",
  action = "compress",
  prefix = "/api/spaces/ws/library/archive";
const report = {
  fixture: "jobs-v1",
  source,
  probe,
  timeout,
  sha256: sha(await readFile(binary)),
  ...(progressOnly
    ? { mode: "progress" }
    : {
        version: JSON.parse(
          await readFile(join(dirname(binary), "../package.json")),
        ).version,
      }),
  node: process.version,
  os: [process.platform, release(), process.arch, cpus()[0].model],
  columns: [
    "ms",
    "rss_B",
    "stdout_B",
    "requests",
    "reqBody_B",
    "respBody_B",
    "reqHTTP_B",
    "respHTTP_B",
    "retries",
    "success",
    "receipt_B",
  ],
  traces: {},
  windows: [],
  failures: [],
};
let job,
  traffic,
  seq = 0;
function respond(p, b) {
  const { operationId } = job;
  if (p === "/api/user") return { id: "author", preferredSpaceId: null };
  if (p === "/api/spaces/ws/files/f")
    return { id: "f", name: "source", currentRevisionId: "R2", format: "pptx" };
  if (p === prefix + "-preview" || p === prefix) {
    assert.deepEqual(b.sources, [{ type: "file", id: "f", revisionId: "R1" }]);
    assert.equal(b.targetBytes, 10000000);
    assert.equal(b.action, action);
    if (p !== prefix)
      return {
        action,
        planId: "stable",
        ready: true,
        folderId: "root",
        entries: [],
        estimatedUnits: "100",
        name: b.name,
        inputBytes: 20000000,
      };
    assert.equal(b.idempotencyKey, job.key);
    assert.equal(b.planId, "stable");
    job.writeCount++;
    job.digest = sha(
      JSON.stringify(["library.archive", { ...b, spaceId: "ws" }], (_, x) =>
        x && typeof x === "object" && !Array.isArray(x)
          ? Object.fromEntries(
              Object.keys(x)
                .sort()
                .map((k) => [k, x[k]]),
            )
          : x,
      ),
    );
    return { operationId };
  }
  assert.equal(job.writeCount, 1);
  if (p === prefix + "-jobs/" + operationId) {
    if (!job.lookup)
      return {
        action,
        operationId,
        status: "running",
        folderId: "root",
        entries: [],
      };
    return {
      action,
      operationId,
      status: "succeeded",
      folderId: "root",
      entries: [
        {
          directory: false,
          fileId: "result",
          revisionId: "out",
          path: "result",
          bytes: 9000000,
        },
      ],
      inputBytes: 20000000,
      outputBytes: 9000000,
      targetMet: true,
      chargedUnits: "100",
    };
  }
  if (p === prefix + "-lookup") {
    assert.deepEqual(b, {
      creatorId: "author",
      action,
      requestDigest: job.digest,
    });
    job.lookup = true;
    return {
      action,
      operationId,
      status: "succeeded",
      submissionStatus: "submitted",
      billingStatus: "charged",
      chargedUnits: "100",
      nextStep: "inspect_outputs",
    };
  }
  throw Error("Unexpected path " + p);
}
const server = createServer(async (req, res) => {
  const socket = req.socket;
  const initial = socket.bytesWritten,
    stats = traffic;
  const path = new URL(req.url, "http://127.0.0.1").pathname;
  stats.routes.push(req.method + " " + path.replace(job.operationId, "{job}"));
  const chunks = [];
  for await (const c of req) chunks.push(c);
  const raw = Buffer.concat(chunks);
  stats.sent += raw.length;
  let payload;
  try {
    assert.equal(req.headers.authorization, "Bearer synthetic");
    const body = raw.length ? JSON.parse(raw) : {};
    if (probe) console.error(path, body);
    payload = respond(path, body);
  } catch (e) {
    stats.failure = e.message;
    payload = { code: "INVALID_PARAMETER" };
  }
  const json = JSON.stringify(payload);
  stats.received += Buffer.byteLength(json);
  res
    .writeHead(stats.failure ? 400 : 200, {
      "content-type": "application/json",
    })
    .end(json);
  stats.down += socket.bytesWritten - initial;
});
server.on("connection", (s) =>
  s.on("data", (chunk) => {
    traffic.up += chunk.length;
  }),
);
const run = promisify(execFile);
const phases = progressOnly
  ? ["progress"]
  : ["submit", "progress", "recover", "result"];
try {
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  const base = "http://127.0.0.1:" + server.address().port;
  const env = {
    HOME: home,
    USERPROFILE: home,
    XDG_CONFIG_HOME: home,
    DECKFLOW_API_URL: base + "/api",
    DECKFLOW_WEB_URL: base + "/web",
    DECKFLOW_TOKEN: "synthetic",
    DECKFLOW_WORKSPACE: "ws",
    DECKFLOW_LANG: "en",
  };
  if (progressOnly) {
    const p = await run(
      process.execPath,
      [binary, "recover", "receipt.json", "--no-input", "--json"],
      { env, cwd: home, timeout },
    ).catch((e) => e);
    const { error } = JSON.parse(p.stdout);
    report.recoverCheck = {
      exit: p.code ?? 0,
      error: error?.code,
      message: error?.message,
    };
  }
  for (let w = 0; w < (probe ? 1 : 3); w++) {
    if (w) await sleep(1200);
    const group = {
      start: new Date(),
      load: loadavg(),
      warmup: [],
      measured: [],
    };
    report.windows.push(group);
    for (let i = probe ? 0 : -10; i < (probe ? 1 : 67); i++) {
      const id = String(++seq).padStart(5, "0");
      job = {
        operationId: "job" + id,
        key: "trial-" + id,
        writeCount: progressOnly ? 1 : 0,
      };
      const sample = { id };
      (i < 0 ? group.warmup : group.measured).push(sample);
      const overallStart = performance.now();
      for (const phase of phases) {
        traffic = { up: 0, down: 0, sent: 0, received: 0, routes: [] };
        const args =
          phase === "submit"
            ? [
                "app",
                "create",
                action,
                "--source-ref",
                source,
                "--target-size",
                "10MB",
                "--yes",
                "--idempotency-key",
                job.key,
              ]
            : phase === "recover"
              ? ["recover", job.path ?? join(home, "missing")]
              : ["app", "get", action, job.operationId];
        const start = performance.now();
        const p = await run(
          "/usr/bin/time",
          ["-l", process.execPath, binary, ...args, "--no-input", "--json"],
          { env, cwd: home, timeout },
        ).catch((e) => e);
        const end = performance.now();
        const ms = p.killed ? timeout : +(end - start).toFixed(2);
        if (phase === "progress" && !progressOnly)
          sample.firstProgressMs = +(end - overallStart).toFixed(2);
        if (phase === "result")
          sample.resultMs = +(end - overallStart).toFixed(2);
        const rss = Number(
          /(\d+)\s+maximum resident set size/.exec(p.stderr)?.[1],
        );
        let success = 0,
          bytes = 0;
        const { routes, up, down, sent, received, failure } = traffic;
        if (probe) console.error(phase, traffic, p.stdout);
        try {
          assert(!failure, failure);
          const { ok, data, meta } = JSON.parse(p.stdout);
          assert.equal(meta.workspace_id, "ws");
          assert(!p.code && ok && rss > 0);
          assert.equal(data.action, action);
          assert.equal(data.job_id, job.operationId);
          assert.equal(job.writeCount, 1);
          if (phase === "submit") {
            assert.equal(data.status, "submitted");
            assert.equal(data.idempotency_key, job.key);
            assert(data.recovery_file.startsWith(home + "/"));
            job.path = data.recovery_file;
            const receipt = JSON.parse(await readFile(job.path));
            const s = await stat(job.path);
            bytes = s.size;
            assert.equal(s.mode & 0o777, 0o600);
            assert.deepEqual(receipt, {
              version: 1,
              instance: sha(env.DECKFLOW_API_URL),
              spaceId: "ws",
              creatorId: "author",
              action,
              requestDigest: job.digest,
              phase: "dispatching",
            });
          } else if (phase === "progress") assert.equal(data.status, "running");
          else if (phase === "recover") {
            assert.equal(data.status, "succeeded");
            assert.equal(data.submission_status, "submitted");
            assert.equal(data.billing_status, "charged");
            assert.equal(data.charged_units, "100");
            assert.equal(data.next_step, "inspect_outputs");
          } else {
            assert.equal(data.status, "succeeded");
            assert.equal(data.entries[0].fileId, "result");
            assert.equal(data.entries[0].revisionId, "out");
            assert.equal(
              data.entries[0].ref,
              "deckflow://ws/result/out?instance=" +
                encodeURIComponent(env.DECKFLOW_API_URL),
            );
            assert.equal(data.chargedUnits, "100");
          }
          report.traces[phase] ??= routes;
          assert.deepEqual(routes, report.traces[phase]);
          success = 1;
        } catch (e) {
          report.failures.push({
            id,
            phase,
            error: e.message.replaceAll(home, "<home>"),
            timeout: !!p.killed,
            routes,
          });
          if (probe) console.error(e);
        }
        sample[phase] = [
          ms,
          rss,
          Buffer.byteLength(p.stdout ?? ""),
          routes.length,
          sent,
          received,
          up,
          down,
          routes.length - new Set(routes).size,
          success,
          bytes,
        ];
      }
    }
    group.end = new Date();
  }
  const measured = report.windows.flatMap((x) => x.measured);
  function quantiles(values) {
    values.sort((a, b) => a - b);
    return [0.5, 0.95, 0.99, 1].map(
      (p) => values[Math.ceil(p * values.length) - 1],
    );
  }
  report.summary = {};
  for (const phase of phases) {
    const rows = measured.map((s) => s[phase]);
    report.summary[phase] = {
      n: rows.length,
      ms_p50_p95_p99_max: quantiles(rows.map((r) => r[0])),
      rssMax: Math.max(...rows.map((r) => r[1])),
      ...Object.fromEntries(
        report.columns
          .slice(2)
          .map((k, i) => [k, rows.reduce((a, r) => a + r[i + 2], 0)]),
      ),
    };
  }
  if (!progressOnly)
    for (const key of ["firstProgressMs", "resultMs"])
      report.summary[key] = quantiles(measured.map((x) => x[key]));
  assert.equal(sha(await readFile(binary)), report.sha256);
  console.log(JSON.stringify(report));
  if (report.failures.length) process.exitCode = 1;
} finally {
  server.close();
  await rm(home, { recursive: true, force: true });
}
