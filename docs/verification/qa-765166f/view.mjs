// From the repository root on macOS:
// node docs/verification/qa-765166f/view.mjs /path/to/installed/cli.js > view.json
// Use --probe for one trial per input and --fixture for the codec check alone.
import assert from "node:assert/strict";
import { execFile } from "node:child_process";
import { createHash } from "node:crypto";
import { once } from "node:events";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { createServer } from "node:http";
import { createRequire } from "node:module";
import { loadavg, tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { promisify } from "node:util";

assert(process.argv[2], "Supply a trusted DeckFlow CLI path");
const binary = resolve(process.argv[2]);
const probe = process.argv[3] === "--probe";
const req = createRequire(resolve("packages/cli/package.json"));
const load = (path) =>
  import(pathToFileURL(req.resolve("@jsquash/webp/" + path)).href);
const codec = async (key) => {
  const path = "codec/" + key + "/webp_" + key;
  const wasmBinary = await readFile(
    req.resolve("@jsquash/webp/" + path + ".wasm"),
  );
  return (await load(path + ".js")).default({ noInitialRun: true, wasmBinary });
};
const sha = (bytes) => createHash("sha256").update(bytes).digest("hex");
const width = 1280,
  height = 720,
  page = 87;
const pixels = new Uint8Array(width * height * 4).fill(255);
// A page number and a deterministic colour test region. No padding or metadata blobs.
let seed = 765166;
function next() {
  seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
  return seed >>> 24;
}
function rect(x, y, w, h) {
  for (let row = y; row < y + h; row++)
    for (let col = x; col < x + w; col++)
      pixels.set([17, 68, 98, 255], 4 * (row * width + col));
}
rect(68, 60, 1144, 12);
for (const [d, matrix] of [
  [0, [7, 5, 7, 5, 7]],
  [1, [7, 1, 2, 2, 2]],
]) {
  for (let y = 0; y < 5; y++)
    for (let x = 0; x < 3; x++)
      if (matrix[y] & (4 >> x))
        rect(140 + (4 * d + x) * 45, 240 + y * 45, 45, 45);
}
for (let y = 200; y < 520; y++)
  for (let x = 750; x < 1070; x++)
    pixels.set([next(), next(), next(), 255], 4 * (y * width + x));
const { defaultOptions } = await load("meta.js");
const encoder = await codec("enc"),
  decoder = await codec("dec");
const image = Buffer.from(
  encoder.encode(pixels, width, height, { ...defaultOptions, lossless: 1 }),
);
function decode(bytes) {
  const decoded = decoder.decode(new Uint8Array(bytes));
  return (
    !!decoded &&
    decoded.width === width &&
    decoded.height === height &&
    Buffer.from(decoded.data).equals(pixels)
  );
}
const codecVersion = req("@jsquash/webp/package.json").version;
const fixture = {
  codecVersion,
  width,
  height,
  page,
  webpBytes: image.length,
  webpSHA256: sha(image),
  rgbaSHA256: sha(pixels),
};
assert(decode(image));
console.error(JSON.stringify(fixture));
assert(Math.abs(image.length - 300 * 1024) < 10 * 1024);
assert.equal(image.toString("ascii", 12, 16), "VP8L");
const bad = Buffer.from(image);
bad.fill(0, 25);
assert(!decoder.decode(new Uint8Array(bad)));
if (process.argv[3] === "--fixture") process.exit(0);
const home = await mkdtemp(join(tmpdir(), "df-qa-view-"));
const outfile = join(home, "page-87.webp");
const framePath = "/frame/87";
const count = 200;
const apiPath = "/api/spaces/ws/files/report";
const payloads = { ready: image, undecodable: bad, mismatched: bad };
const small = 10000000,
  large = 300000000;
const sizes = [small, large];
const args = [
  "view",
  "id:report",
  "--revision",
  "R1",
  "--page",
  "87",
  "--output",
  "page-87.webp",
  "--json",
  "--no-input",
];
const report = {
  args,
  fixture,
  node: process.version,
  cliSHA256: sha(await readFile(binary)),
  columns: [
    "cli_ms",
    "verified_ms",
    "cli_rss_bytes",
    "stdout_bytes",
    "metadata_body_bytes",
    "webp_body_bytes",
    "http_requests",
  ],
  windows: [],
  controls: [],
};
let base, sourceBytes, mode, trace, metadata, frameBytes, unexpected;
const server = createServer((request, response) => {
  const url = new URL(request.url, base);
  const path = url.pathname;
  const payload = payloads[mode];
  const itemSHA = mode === "undecodable" ? sha(bad) : fixture.webpSHA256;
  function send(object) {
    const body = JSON.stringify(object);
    metadata += Buffer.byteLength(body);
    response.writeHead(200, { "content-type": "application/json" }).end(body);
  }
  if (
    request.method === "GET" &&
    path === framePath &&
    !request.headers.authorization
  ) {
    trace.push("image-87");
    frameBytes += payload.length;
    return response
      .writeHead(200, {
        "content-type": "image/webp",
        "content-length": payload.length,
      })
      .end(payload);
  }
  if (
    request.method === "GET" &&
    request.headers.authorization === "Bearer synthetic"
  ) {
    if (path === apiPath) {
      trace.push("file");
      return send({
        id: "report",
        spaceId: "ws",
        name: "Report.pdf",
        format: "pdf",
        currentRevisionId: "R2",
        bytes: sourceBytes,
      });
    }
    if (path === apiPath + "/revisions/R1") {
      trace.push("revision-R1");
      return send({
        id: "R1",
        fileId: "report",
        spaceId: "ws",
        format: "pdf",
        name: "Report.pdf",
        bytes: sourceBytes,
      });
    }
    if (
      path === apiPath + "/previews" &&
      url.searchParams.get("revisionId") === "R1" &&
      url.searchParams.get("mode") === "detail"
    ) {
      const offset = Number(url.searchParams.get("offset"));
      const limit = Number(url.searchParams.get("limit"));
      trace.push(["previews", offset, limit]);
      const items = Array.from(
        { length: Math.max(0, Math.min(limit, count - offset)) },
        (_, i) => {
          const ordinal = offset + i,
            p = ordinal + 1;
          return {
            ordinal,
            artifactId: "saved-R1",
            itemId: "image-" + p,
            locator: { page: p, width, height },
            url: base + "/frame/" + p,
            mediaType: "image/webp",
            bytes: payload.length,
            sha256: itemSHA,
          };
        },
      );
      return send({
        operationId: "saved-preview",
        revisionId: "R1",
        status: "ready",
        count,
        sourcePageCount: count,
        partial: false,
        items,
      });
    }
  }
  unexpected = true;
  response.writeHead(404).end();
});
const execute = promisify(execFile);
try {
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  base = "http://127.0.0.1:" + server.address().port;
  const env = {
    HOME: home,
    USERPROFILE: home,
    XDG_CONFIG_HOME: home,
    DECKFLOW_API_URL: base + "/api",
    DECKFLOW_WORKSPACE: "ws",
    DECKFLOW_LANG: "en",
    DECKFLOW_TOKEN: "synthetic",
    DECKFLOW_WEB_URL: base + "/web",
  };
  async function trial(size, kind) {
    sourceBytes = size;
    mode = kind;
    trace = [];
    metadata = 0;
    frameBytes = 0;
    unexpected = false;
    const start = performance.now();
    const child = await execute(
      "/usr/bin/time",
      ["-l", process.execPath, binary, ...args],
      { cwd: home, env, timeout: 10000 },
    ).catch((e) => e);
    const cliMs = performance.now() - start;
    const bytes = await readFile(outfile).catch((err) => {
      if (err.code !== "ENOENT") throw err;
      return null;
    });
    const verified = bytes ? decode(bytes) : false;
    const verifiedMs = performance.now() - start;
    const rss = Number(
      /(\d+)\s+maximum resident set size/.exec(child.stderr)?.[1],
    );
    const { ok, data, error } = JSON.parse(child.stdout);
    assert(!unexpected);
    assert.equal(frameBytes, image.length);
    if (bytes) {
      assert(bytes.equals(payloads[mode]));
      await rm(outfile);
    }
    if (kind !== "ready") {
      const control = {
        kind,
        exit: child.code ?? 0,
        ok,
        status: data?.status ?? null,
        error: error?.code ?? null,
        saved: !!bytes,
        verified,
        trace,
      };
      console.error(control);
      report.controls.push(control);
      return;
    }
    assert(ok && !child.code && rss > 0 && verified);
    assert.equal(data.file_id, "report");
    assert.equal(data.revision, "R1");
    assert.equal(data.status, "ready");
    assert.deepEqual(data.coverage, [87]);
    assert.equal(data.pages.length, 1);
    assert.equal(data.pages[0].page, 87);
    assert.equal(data.pages[0].item_id, "image-87");
    assert.equal(data.pages[0].bytes, image.length);
    assert(data.ref.includes("/report/R1/page/87"));
    report.trace ??= trace;
    assert.deepEqual(trace, report.trace);
    return [
      +cliMs.toFixed(2),
      +verifiedMs.toFixed(2),
      rss,
      Buffer.byteLength(child.stdout),
      metadata,
      frameBytes,
      trace.length,
    ];
  }
  for (let i = 0; i < (probe ? 1 : 3); i++) {
    const window = {
      start: new Date(),
      load: loadavg().map((n) => +n.toFixed(2)),
      groups: [],
    };
    for (const size of sizes) {
      const rows = [];
      for (let j = probe ? 0 : -10; j < (probe ? 1 : 67); j++) {
        const row = await trial(size, "ready");
        if (j >= 0) rows.push(row);
      }
      window.groups.push({ sourceBytes: size, rows });
      console.error(i + 1, size, rows.length, rows[0]);
    }
    sizes.reverse();
    window.end = new Date();
    report.windows.push(window);
  }
  for (let i = 0; i < (probe ? 1 : 5); i++) {
    await trial(large, "mismatched");
    await trial(large, "undecodable");
  }
  assert.equal(report.cliSHA256, sha(await readFile(binary)));
  console.log(JSON.stringify(report));
} finally {
  server.close();
  await rm(home, { recursive: true, force: true });
}
