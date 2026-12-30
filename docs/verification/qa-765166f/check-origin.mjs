// Run with Node and a trusted installed DeckFlow CLI. Two isolated HTTP fixtures.
// The process exits 1 if changing output fields loses the reference's origin.
import assert from "node:assert/strict";
import { execFile } from "node:child_process";
import { mkdtemp, rm } from "node:fs/promises";
import { createServer } from "node:http";
import { once } from "node:events";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { promisify } from "node:util";

assert(process.argv[2], "node check-origin.mjs /path/to/deckflow/dist/cli.js");
const cli = resolve(process.argv[2]);
const home = await mkdtemp(join(tmpdir(), "df-origin-"));
const servers = [];

async function fixture(name) {
  const file = {
    id: "f0",
    name,
    spaceId: "ws",
    currentRevisionId: "r0",
    rowVersion: 1,
    folderId: null,
    format: "text",
  };
  const revision = {
    id: "r0",
    fileId: "f0",
    spaceId: "ws",
    name,
    format: "text",
  };
  const discovery = {
    sortBy: "name",
    snapshot: "stable",
    nextCursor: null,
    items: [{ ...file, kind: "file", path: "/" + name }],
  };
  let calls = 0;
  const server = createServer((req, res) => {
    calls++;
    req.resume();
    const route = req.url.split("?")[0].replace(/^\/api\/spaces\/ws/, "");
    const body = new Map([
      ["/discovery", discovery],
      ["/files/f0", file],
      ["/files/f0/revisions/r0", revision],
    ]).get(route);
    res.writeHead(body ? 200 : 404, { "content-type": "application/json" });
    res.end(JSON.stringify(body ?? {}));
  });
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  servers.push(server);
  const env = {
    HOME: home,
    XDG_CONFIG_HOME: home,
    USERPROFILE: home,
    DECKFLOW_WORKSPACE: "ws",
    DECKFLOW_TOKEN: "synthetic",
    DECKFLOW_API_URL: "http://127.0.0.1:" + server.address().port + "/api",
  };
  return async (...args) => {
    const before = calls;
    const p = await promisify(execFile)(
      process.execPath,
      [cli, ...args, "--json", "--no-input"],
      { env, cwd: home, timeout: 15000 },
    ).catch((err) => err);
    return {
      exit: p.code ?? 0,
      requests: calls - before,
      ...JSON.parse(p.stdout),
    };
  };
}

try {
  const a = await fixture("Doc000.txt");
  const b = await fixture("Other.txt");
  for (const flags of [[], ["--compact"], ["--fields", "name"]]) {
    const list = await a("ls", "/", "--limit", "20", ...flags);
    assert.equal(list.exit, 0);
    const reference = list.data.items[0].ref;
    const same = await a("info", reference);
    assert.equal(same.data?.name, "Doc000.txt");
    const other = await b("info", reference);
    const refused =
      other.exit === 2 &&
      other.error?.code === "REFERENCE_INSTANCE_MISMATCH" &&
      other.requests === 0;
    console.log(
      JSON.stringify({
        flags,
        same: same.data.name,
        other: other.data?.name ?? null,
        exit: other.exit,
        error: other.error?.code ?? null,
        requests: other.requests,
        refused,
      }),
    );
    if (!refused) process.exitCode = 1;
  }
} finally {
  for (const server of servers) server.close();
  await rm(home, { recursive: true, force: true });
}
