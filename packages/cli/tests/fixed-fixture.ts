import { execFile } from "node:child_process";
import { mkdtemp, realpath, rm } from "node:fs/promises";
import { createServer } from "node:http";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { expect } from "vitest";
const binary = resolve(process.env.DECKFLOW_TEST_BINARY || "dist/cli.js");
const node = process.env.DECKFLOW_TEST_NODE || process.execPath;

export function resource(
  id: string,
  name: string,
  parentId: string | null = null,
  folder = false,
) {
  return {
    id,
    name,
    spaceId: "ws",
    kind: folder ? "directory" : "file",
    rowVersion: 1,
    currentRevisionId: folder ? null : "rev_" + id,
    parentId,
    folderId: parentId,
    tagIds: [] as string[],
    starred: false,
  };
}
type Mock = {
  method: string;
  url: URL;
  path: string;
  body: Record<string, unknown>;
  send: (
    body: unknown,
    status?: number,
    headers?: Record<string, string>,
  ) => void;
  raw: (bytes: Buffer) => void;
};
export async function loopback(handler: (req: Mock) => void) {
  const home = await realpath(await mkdtemp(join(tmpdir(), "deckflow-fixed-")));
  let base: string;
  const errors: unknown[] = [];
  const server = createServer(async (req, res) => {
    const send = (
      data: unknown,
      status = 200,
      headers?: Record<string, string>,
    ) => {
      res
        .writeHead(status, { "content-type": "application/json", ...headers })
        .end(JSON.stringify(data));
    };
    try {
      const url = new URL(req.url!, base),
        path = url.pathname.replace(/^\/api\/spaces\/ws/, "");
      if (!url.pathname.startsWith("/api/"))
        expect(req.headers.authorization).toBeUndefined();
      const bytes = [];
      for await (const chunk of req) bytes.push(chunk);
      const body = bytes.length
        ? JSON.parse(Buffer.concat(bytes).toString())
        : {};
      handler({
        method: req.method!,
        url,
        path,
        body,
        send,
        raw: (bytes) => {
          res.end(bytes);
        },
      });
      if (!res.writableEnded) throw Error(req.method + " " + url.pathname);
    } catch (error) {
      errors.push(error);
      if (!res.headersSent) send({}, 500);
      else res.end();
    }
  });
  await new Promise<void>((done, fail) =>
    server.once("error", fail).listen(0, "127.0.0.1", done),
  );
  const address = server.address();
  if (!address || typeof address === "string") throw Error("No loopback port");
  base = "http://127.0.0.1:" + address.port;
  const outputs: string[] = [];
  async function run(args: string[], status = 0, token = "fixture") {
    const r = await new Promise<{
      code: number | string;
      stdout: string;
      stderr: string;
    }>((resolve) => {
      execFile(
        node,
        [binary, ...args, "--json", "--no-input"],
        {
          cwd: home,
          maxBuffer: 16 * 1024 * 1024,
          env: {
            ...process.env,
            HOME: home,
            USERPROFILE: home,
            XDG_CONFIG_HOME: home,
            DECKFLOW_API_URL: base + "/api",
            DECKFLOW_WORKSPACE: "ws",
            DECKFLOW_TOKEN: token,
            DECKFLOW_LANG: "en",
          },
        },
        (err, stdout, stderr) =>
          resolve({ code: err?.code ?? 0, stdout, stderr }),
      );
    });
    expect(r.code, r.stdout.slice(0, 1300) + r.stderr).toBe(status);
    expect(r.stdout).not.toContain("fixture");
    outputs.push(r.stdout);
    const result = JSON.parse(r.stdout);
    return status ? result.error : result.data;
  }
  async function close() {
    await new Promise<void>((done) => server.close(() => done()));
    await rm(home, { recursive: true, force: true });
    expect(errors).toEqual([]);
  }
  return { home, run, close, outputs };
}
