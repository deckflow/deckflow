// One local probe per size. No user endpoints or profiles.
import { createServer } from "node:http";
import { createHash } from "node:crypto";
import { createReadStream, createWriteStream } from "node:fs";
import { mkdtemp, readFile, rm, stat, statfs } from "node:fs/promises";
import { once } from "node:events";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { pipeline } from "node:stream/promises";
import { Readable } from "node:stream";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import assert from "node:assert/strict";

if (!process.argv[2]) throw Error("bench-transfer.mjs <cli.js>");
const bin = resolve(process.argv[2]);
const hash = createHash("sha256")
  .update(await readFile(bin))
  .digest("hex");
const disk = await statfs(tmpdir());
if (disk.bavail * disk.bsize < 3e9)
  throw Error("Needs at least 3 GB free temporary space");
const home = await mkdtemp(join(tmpdir(), "deckflow-transfer-"));
const output = join(home, "report.bin");
const buffer = Buffer.alloc(1e6, 0x61);
let bytes, sha256, root, counts;
const server = createServer(async (req, res) => {
  const id = "f1",
    revisionId = "r1",
    path = req.url;
  if (path === "/object") {
    counts.downloads++;
    if (req.headers.authorization) return res.writeHead(403).end();
    res.writeHead(200, {
      "content-length": bytes,
      "content-type": "application/octet-stream",
    });
    return pipeline(
      Readable.from(
        (function* () {
          for (let i = 0; i < bytes; i += buffer.length) yield buffer;
        })(),
      ),
      res,
    ).catch(() => res.destroy());
  }
  counts.api++;
  const prefix = "/api/spaces/ws/files/f1";
  if (req.headers.authorization !== "Bearer local-only")
    return res.writeHead(403).end();
  const send = (body) =>
    res
      .writeHead(200, { "content-type": "application/json" })
      .end(JSON.stringify(body));
  if (path === prefix)
    return send({
      id,
      spaceId: "ws",
      currentRevisionId: revisionId,
      format: "binary",
      name: "report.bin",
      rowVersion: 1,
    });
  if (path === prefix + "/revisions/r1/content")
    return send({
      fileId: id,
      revisionId,
      bytes,
      sha256,
      url: root + "/object",
      mediaType: "application/octet-stream",
    });
  if (path === prefix + "/download")
    return send({
      downloadId: "local",
      fileId: id,
      revisionId,
      url: root + "/object",
    });
  res.writeHead(404).end();
});
const probe = async (mode) => {
  counts = { api: 0, downloads: 0 };
  const start = performance.now();
  if (mode === "direct") {
    const response = await fetch(root + "/object");
    assert.equal(response.status, 200);
    await pipeline(response.body, createWriteStream(output, { flags: "wx" }));
  } else {
    const { stdout } = await promisify(execFile)(
      process.execPath,
      [bin, "get", "id:f1", output, "--json", "--no-input"],
      {
        cwd: home,
        env: {
          HOME: home,
          USERPROFILE: home,
          XDG_CONFIG_HOME: home,
          DECKFLOW_TOKEN: "local-only",
          DECKFLOW_WORKSPACE: "ws",
          DECKFLOW_API_URL: root + "/api",
        },
        timeout: 120000,
      },
    );
    assert.equal(JSON.parse(stdout).data.bytes, bytes);
  }
  const ms = Math.round((performance.now() - start) * 100) / 100;
  assert.equal((await stat(output)).size, bytes);
  const digest = createHash("sha256");
  for await (const block of createReadStream(output)) digest.update(block);
  assert.equal(digest.digest("hex"), sha256);
  assert.equal(counts.downloads, 1);
  await rm(output);
  return { mode, bytes, sha256, ms, ...counts };
};
try {
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  root = "http://127.0.0.1:" + server.address().port;
  const samples = [];
  for (const n of [100, 1000]) {
    bytes = n * buffer.length;
    const digest = createHash("sha256");
    for (let i = 0; i < n; i++) digest.update(buffer);
    sha256 = digest.digest("hex");
    samples.push(await probe("direct"), await probe("cli"));
  }
  console.log(
    JSON.stringify({ hash, node: process.version, at: new Date(), samples }),
  );
} finally {
  server.close();
  server.closeAllConnections();
  await rm(home, { recursive: true, force: true });
}
