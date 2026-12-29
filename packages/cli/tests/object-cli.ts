import { execFile } from "node:child_process";
import { mkdtemp, rm } from "node:fs/promises";
import { createServer } from "node:http";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { expect } from "vitest";

type Query = {
  method: string;
  route: string;
  params: Record<string, string>;
  body: Record<string, unknown>;
};
export async function objectCLI(
  handle: (query: Query) => unknown,
  token = "fixture",
) {
  const home = await mkdtemp(join(tmpdir(), "object-cli-"));
  const calls: Query[] = [];
  const server = createServer(async (req, res) => {
    const url = new URL(req.url!, "http://localhost");
    const parts: Buffer[] = [];
    for await (const part of req) parts.push(part);
    const query = {
      method: req.method!,
      route: url.pathname.replace(/^\/api\/spaces\/ws/, ""),
      params: Object.fromEntries(url.searchParams),
      body: parts.length ? JSON.parse(Buffer.concat(parts).toString()) : {},
    };
    calls.push(query);
    const response =
      req.headers.authorization === "Bearer fixture"
        ? handle(query)
        : undefined;
    res
      .writeHead(response === undefined ? 404 : 200, {
        "content-type": "application/json",
      })
      .end(JSON.stringify(response ?? {}));
  });
  await new Promise<void>((ok, fail) =>
    server.once("error", fail).listen(0, "127.0.0.1", ok),
  );
  const address = server.address();
  if (!address || typeof address === "string")
    throw Error("Missing loopback port");
  const api = "http://127.0.0.1:" + address.port + "/api";
  function run(...args: string[]) {
    return new Promise<{
      code: number | string;
      stdout: string;
      stderr: string;
    }>((done) => {
      execFile(
        process.env.DECKFLOW_TEST_NODE || process.execPath,
        [
          resolve(process.env.DECKFLOW_TEST_BINARY || "dist/cli.js"),
          ...args,
          "--no-input",
        ],
        {
          cwd: home,
          env: {
            ...process.env,
            HOME: home,
            USERPROFILE: home,
            XDG_CONFIG_HOME: home,
            DECKFLOW_API_URL: api,
            DECKFLOW_TOKEN: token,
            DECKFLOW_WORKSPACE: "ws",
            DECKFLOW_LANG: "en",
          },
        },
        (err, stdout, stderr) => done({ code: err?.code ?? 0, stdout, stderr }),
      );
    });
  }
  async function data(...args: string[]) {
    const result = await run(...args, "--json");
    expect(result.code, result.stderr + result.stdout).toBe(0);
    expect(result.stdout).not.toContain("fixture");
    return JSON.parse(result.stdout).data;
  }
  return {
    calls,
    api,
    run,
    data,
    close: async () => {
      await new Promise<void>((done) => server.close(() => done()));
      await rm(home, { recursive: true, force: true });
    },
  };
}
