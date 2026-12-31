import { createHash } from "node:crypto";
import { spawn } from "node:child_process";
import {
  mkdtemp,
  mkdir,
  readFile,
  readdir,
  rm,
  stat,
  truncate,
  writeFile,
} from "node:fs/promises";
import {
  createServer,
  type IncomingMessage,
  type ServerResponse,
} from "node:http";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

const binary = resolve(process.env.DECKFLOW_TEST_BINARY || "dist/cli.js");
const node = process.env.DECKFLOW_TEST_NODE || process.execPath;
type Handler = (
  req: IncomingMessage,
  res: ServerResponse,
  path: string,
  body: Buffer,
) => unknown;
let temp: string;
let base: string;
let requests: { method?: string; path: string; auth?: string }[];
let handler: Handler;
let server: ReturnType<typeof createServer>;
let serverErrors: unknown[];

const json = (res: ServerResponse, body: unknown, status = 200) => {
  res
    .writeHead(status, { "content-type": "application/json" })
    .end(JSON.stringify(body));
};
const hash = (body: string | Buffer) =>
  createHash("sha256").update(body).digest("hex");
const sampleFile = {
  id: "f1",
  name: "示例 file.pdf",
  rowVersion: 8,
  currentRevisionId: "r1",
  spaceId: "ws",
  status: "active",
};
beforeEach(async () => {
  temp = await mkdtemp(join(tmpdir(), "deckflow-test-"));
  requests = [];
  serverErrors = [];
  handler = (_, res) => json(res, {}, 404);
  server = createServer(async (req, res) => {
    try {
      const parts = [];
      for await (const part of req) parts.push(part);
      const path = req.url!;
      requests.push({
        method: req.method,
        path,
        auth: req.headers.authorization,
      });
      await handler(req, res, path, Buffer.concat(parts));
      if (!res.writableEnded) json(res, {}, 404);
    } catch (error) {
      serverErrors.push(error);
      if (!res.headersSent) json(res, {}, 500);
      else res.end();
    }
  });
  await new Promise<void>((done) => server.listen(0, "127.0.0.1", done));
  const address = server.address();
  if (!address || typeof address === "string")
    throw Error("test server not listening");
  base = `http://127.0.0.1:${address.port}`;
});
afterEach(async () => {
  await new Promise<void>((done, fail) =>
    server.close((error) => (error ? fail(error) : done())),
  );
  await rm(temp, { recursive: true, force: true });
  expect(serverErrors).toEqual([]);
});
async function cli(
  args: string[],
  env: NodeJS.ProcessEnv = {},
  cwd = temp,
  stdin?: string,
  onSpawn?: (child: ReturnType<typeof spawn>) => void,
) {
  return new Promise<{ code: number | null; stdout: string; stderr: string }>(
    (done, fail) => {
      const child = spawn(node, [binary, ...args], {
        cwd,
        env: {
          ...process.env,
          DECKFLOW_LANG: "zh",
          DECKFLOW_API_URL: base + "/api",
          DECKFLOW_WEB_URL: base + "/web",
          DECKFLOW_WORKSPACE: "ws",
          DECKFLOW_TOKEN: "test-token",
          HOME: temp,
          USERPROFILE: temp,
          XDG_CONFIG_HOME: temp,
          ...env,
        },
        stdio: ["pipe", "pipe", "pipe"],
      });
      let stdout = "",
        stderr = "";
      child.stdout.on("data", (data) => (stdout += data));
      child.stderr.on("data", (data) => (stderr += data));
      child.on("error", fail);
      child.on("close", (code) => done({ code, stdout, stderr }));
      onSpawn?.(child);
      child.stdin.end(stdin);
    },
  );
}
function result(run: Awaited<ReturnType<typeof cli>>, code = 0) {
  expect(run.code, run.stderr).toBe(code);
  const envelope = JSON.parse(run.stdout);
  expect(envelope.ok).toBe(code === 0);
  expect(envelope.meta.request_id).toBeTruthy();
  return code === 0 ? envelope.data : envelope.error;
}
describe("issue 202: installed process contract", () => {
  for (const lang of ["en", "zh"])
    it(`matches ${lang} schema to exit status, envelope and stream`, async () => {
      const run = (args: string[], env?: NodeJS.ProcessEnv) =>
        cli(["--lang", lang, "--json", "--no-input", ...args], env);
      const schema = result(await run(["schema"]));
      const entry = (name: string) =>
        schema.commands.find((c: { id: string }) => c.id === name);
      const assertOutput = async (
        args: string[],
        status: number,
        ok: boolean,
        env?: NodeJS.ProcessEnv,
      ) => {
        const output = await run(args, env);
        const channel: "stdout" | "stderr" = entry(args[0]).channels.json[
          ok ? "success" : "failure"
        ];
        expect(output.code).toBe(status);
        expect(output[channel === "stdout" ? "stderr" : "stdout"]).toBe("");
        const envelope = JSON.parse(output[channel]);
        expect(envelope.ok).toBe(ok);
        return ok ? envelope.data : envelope.error;
      };
      const doctor = entry("doctor");
      const report = await assertOutput(
        ["doctor"],
        doctor.exit_codes.unhealthy,
        true,
        { DECKFLOW_TOKEN: "" },
      );
      expect(report).toMatchObject({ healthy: false, exit_code: 1 });
      expect(Object.keys(report)).toEqual(
        expect.arrayContaining(doctor.result.required),
      );
      const checks = doctor.result.properties.checks.items;
      expect(report.checks.length).toBeGreaterThan(0);
      for (const check of report.checks) {
        expect(Object.keys(check)).toEqual(
          expect.arrayContaining(checks.required),
        );
        expect(checks.properties.status.enum).toContain(check.status);
      }
      const status = schema.exit_codes;
      expect(
        await assertOutput(
          ["find", "--limit", "0"],
          status.invalid_argument_or_unsupported,
          false,
        ),
      ).toMatchObject({ code: "INVALID_ARGUMENT" });
      expect(
        await assertOutput(
          ["share", "id:f1", "--off", "--ttl", "3h"],
          status.invalid_argument_or_unsupported,
          false,
        ),
      ).toMatchObject({ code: "INVALID_ARGUMENT" });
      handler = (_, res) => json(res, {}, 403);
      expect(
        await assertOutput(
          ["info", "id:f1"],
          status.authentication_or_permission,
          false,
        ),
      ).toMatchObject({ code: "PERMISSION_DENIED" });
      handler = (req, res, path) => {
        const id = /\/files\/(f[12])$/.exec(path)?.[1];
        if (id)
          return json(res, { ...sampleFile, id, name: id, starred: false });
        if (req.method === "PUT" && path.endsWith("/star"))
          return json(
            res,
            { starred: true, changed: true },
            path.includes("/f2/") ? 403 : 200,
          );
      };
      const batch = entry("batch");
      const prepare = async (both: boolean) => {
        const plan = await assertOutput(
          ["batch", "id:f1", "--star", ...(both ? ["--include", "id:f2"] : [])],
          status.success,
          true,
        );
        expect(plan).toMatchObject({ dry_run: true, submitted: false });
        expect(Object.keys(plan)).toEqual(
          expect.arrayContaining(schema.preflight.required),
        );
        expect(Object.keys(plan)).toEqual(
          expect.arrayContaining(batch.result.oneOf[0].required),
        );
        return ["batch", "--plan", plan.plan_id, "--yes"];
      };
      const done = await assertOutput(
        await prepare(false),
        batch.exit_codes.success,
        true,
      );
      expect(Object.keys(done)).toEqual(
        expect.arrayContaining(batch.result.oneOf[1].required),
      );
      expect(done.results[0].ok).toBe(true);
      expect(batch.exit_codes.partial_success).toBe(10);
      const error = await assertOutput(
        await prepare(true),
        batch.exit_codes.partial_success,
        false,
      );
      expect(error).toMatchObject({
        code: "BATCH_FAILED",
        details: { results: [{ ok: true }, { ok: false }] },
      });
      expect(
        batch.error.properties.details.properties.results.items.required,
      ).toContain("ok");
    }, 30000);
});
describe("v0.3 contract", () => {
  it("exposes the new tree without authentication or legacy verbs", async () => {
    const run = await cli(["--help"], { DECKFLOW_TOKEN: "" });
    expect(run.code).toBe(0);
    for (const name of [
      "ls",
      "info",
      "cat",
      "view",
      "cp",
      "mv",
      "trash",
      "mkdir",
      "new",
      "put",
      "get",
      "find",
      "grep",
      "search",
      "ask",
      "ws",
      "open",
      "jobs",
      "version",
      "share",
      "app",
      "album",
      "page",
    ])
      expect(run.stdout).toMatch(new RegExp("\\n  " + name + "[ \\[]"));
    for (const name of [
      "file",
      "folder",
      "space",
      "upload",
      "download",
      "tool",
      "temp-link",
      "api",
      "ops",
      "pptx",
      "docx",
    ])
      expect(run.stdout).not.toMatch(new RegExp("\\n  " + name + "[ \\[]"));
    expect(requests).toEqual([]);
  });
  it("emits failures on stdout and rejects old parameters", async () => {
    handler = (_, res, path) =>
      path.endsWith("/my/spaces") ? json(res, []) : json(res, {}, 404);
    expect(result(await cli(["ls", "--space", "ws", "--json"]), 2).code).toBe(
      "INVALID_ARGUMENT",
    );
    expect(
      result(await cli(["ls", "--timeout", "30s", "--json"]), 2).code,
    ).toBe("INVALID_ARGUMENT");
    expect(
      result(
        await cli(["ls", "--json"], {
          DECKFLOW_WORKSPACE: "",
          DECKFLOW_SPACE: "ignored",
        }),
        2,
      ).code,
    ).toBe("WORKSPACE_REQUIRED");
  });
  it("uses the persisted default when --ws is omitted and keeps overrides temporary", async () => {
    handler = (_req, res, path) => {
      if (path.includes("/folders") || path.includes("/files"))
        return json(res, { rows: [], count: 0 });
      if (path.startsWith("/api/spaces/"))
        return json(res, { id: path.split("/").at(-1), name: "Default" });
    };
    const env = { DECKFLOW_WORKSPACE: "" };
    result(await cli(["ws", "use", "saved", "--json"], env));
    const saved = JSON.parse(
      await readFile(join(temp, ".deckflow", "credentials"), "utf8"),
    );
    expect(Object.values(saved.workspaceDefaults)).toEqual(["saved"]);
    expect(JSON.stringify(saved)).not.toContain("test-token");
    requests = [];
    const first = await cli(["ls", "/", "--json"], env);
    expect(result(first).items).toEqual([]);
    expect(JSON.parse(first.stdout).meta.workspace_id).toBe("saved");
    expect(
      requests.every(
        (r) =>
          r.path === "/api/spaces/saved" || r.path.includes("/spaces/saved/"),
      ),
    ).toBe(true);
    requests = [];
    result(
      await cli(["ls", "/", "--json"], { DECKFLOW_WORKSPACE: "environment" }),
    );
    expect(requests.every((r) => r.path.includes("/spaces/environment/"))).toBe(
      true,
    );
    requests = [];
    result(
      await cli(["ls", "/", "--ws", "explicit", "--json"], {
        DECKFLOW_WORKSPACE: "environment",
      }),
    );
    expect(requests.every((r) => r.path.includes("/spaces/explicit/"))).toBe(
      true,
    );
    requests = [];
    result(await cli(["ls", "/", "--json"], env));
    expect(
      requests.every(
        (r) =>
          r.path === "/api/spaces/saved" ||
          r.path.startsWith("/api/spaces/saved/"),
      ),
    ).toBe(true);
  });
  it("reads defaults saved through config set without requiring --ws", async () => {
    handler = (_req, res, path) =>
      path.includes("/folders") || path.includes("/files")
        ? json(res, { rows: [], count: 0 })
        : json(res, { id: "configured" });
    const env = { DECKFLOW_WORKSPACE: "" };
    result(await cli(["config", "set", "space", "configured", "--json"], env));
    requests = [];
    result(await cli(["ls", "/", "--json"], env));
    expect(requests.length).toBeGreaterThan(0);
    expect(
      requests.every(
        (r) =>
          r.path === "/api/spaces/configured" ||
          r.path.startsWith("/api/spaces/configured/"),
      ),
    ).toBe(true);
  });
  it("registers strict discoverable unsupported capabilities", async () => {
    for (const args of [
      ["app", "extract", "/x", "--type", "text"],
      ["jobs", "cancel", "x"],
      ["pptx", "info", "/x"],
      ["ws", "new", "alpha"],
    ])
      expect(result(await cli([...args, "--json"]), 2).code).toBe(
        "NOT_IMPLEMENTED",
      );
    expect(
      result(await cli(["search", "hello", "--typo", "--json"]), 2).code,
    ).toBe("INVALID_ARGUMENT");
    expect(requests).toEqual([]);
  });
  it("rejects removed rm and root deletion without requests", async () => {
    expect(result(await cli(["rm", "/x", "--json"]), 2).message).toContain(
      "trash",
    );
    expect(
      result(await cli(["rm", "/", "--permanent", "--yes", "--json"]), 2).code,
    ).toBe("INVALID_ARGUMENT");
    expect(requests).toEqual([]);
  });
  it.each(["/", "/A", "/" + sampleFile.name])(
    "omits internal version tokens from info output for %s",
    async (target) => {
      let revision: string | null = "r1";
      let contentAvailable = true;
      handler = (_, res, path) => {
        if (path.includes("/folders"))
          return json(res, {
            rows: [{ id: "d1", name: "A", parentId: null, rowVersion: 1 }],
            count: 1,
          });
        if (path.endsWith("/content"))
          return contentAvailable
            ? json(res, { mediaType: "application/pdf", bytes: 100 })
            : json(res, {}, 404);
        return json(res, {
          rows: [{ ...sampleFile, currentRevisionId: revision }],
          count: 1,
        });
      };
      for (const state of ["available", "unavailable", "no_revision"]) {
        revision = state === "no_revision" ? null : "r1";
        contentAvailable = state === "available";
        expect(
          result(await cli(["info", target, "--json"])),
        ).not.toHaveProperty("version");
        const plain = await cli(["info", target]);
        expect(plain.code).toBe(0);
        expect(plain.stdout).not.toContain("version:");
      }
    },
  );
  it("lists mixed objects with bound continuation cursors", async () => {
    const listedFile = {
      ...sampleFile,
      format: "pdf",
      updatedAt: "2026-11-24T11:53:35.424Z",
      description: null,
      source: {},
      extra: { large: "metadata" },
      creatorId: "creator",
    };
    handler = (_, res, path) => {
      if (path.includes("/folders"))
        return json(res, {
          rows: [{ id: "d1", name: "A", parentId: null, rowVersion: 1 }],
          count: 1,
        });
      if (path.includes("/files"))
        return json(res, { rows: [listedFile], count: 1 });
    };
    const first = result(
      await cli(["--ws", "selected", "ls", "/", "--limit", "1", "--json"]),
    );
    expect(first.items[0].kind).toBe("directory");
    expect(first.items[0].path).toBe("/A");
    expect(Object.keys(first.items[0]).sort()).toEqual(
      ["id", "name", "kind", "path", "ref", "parent_ref", "enumerable"].sort(),
    );
    const instance = encodeURIComponent(base + "/api");
    expect(first.items[0].ref).toBe(
      "deckflow://selected/@folder/d1?instance=" + instance,
    );
    expect(first.next_cursor).toBeTruthy();
    const second = result(
      await cli([
        "ls",
        "/",
        "--ws",
        "selected",
        "--limit",
        "1",
        "--cursor",
        first.next_cursor,
        "--json",
      ]),
    );
    expect(second.items[0].id).toBe("f1");
    expect(second.items[0]).toEqual({
      id: listedFile.id,
      name: listedFile.name,
      kind: "file",
      path: "/" + listedFile.name,
      ref: "deckflow://selected/f1/r1?instance=" + instance,
      parent_ref: first.parent_ref,
      enumerable: true,
      format: listedFile.format,
      updatedAt: listedFile.updatedAt,
    });
    const plain = await cli(["ls", "/", "--ws", "selected"]);
    expect(plain.code).toBe(0);
    expect(plain.stdout).toContain(listedFile.updatedAt);
    for (const field of [
      "version",
      "rowVersion",
      "currentRevisionId",
      "creatorId",
      "extra",
    ])
      expect(plain.stdout).not.toContain(field + ":");
    expect(second.next_cursor).toBeNull();
    expect(requests.every((r) => r.path.includes("/selected/"))).toBe(true);
    expect(
      result(await cli(["ls", "/", "--cursor", first.next_cursor, "--json"]), 2)
        .code,
    ).toBe("INVALID_ARGUMENT");
  });
  it("preserves text exactly without generic redaction", async () => {
    const text = "dbk_example https://example.com/?token=literal\n";
    handler = (_, res, path) => {
      if (path.startsWith("/content")) return res.end(text);
      if (path.endsWith("/content"))
        return json(res, {
          mediaType: "text/plain",
          url: base + "/content",
          bytes: Buffer.byteLength(text),
        });
      if (path.includes("/folders")) return json(res, { rows: [], count: 0 });
      if (path.includes("/files"))
        return json(res, {
          rows: [{ ...sampleFile, name: "text.txt" }],
          count: 1,
        });
    };
    expect((await cli(["cat", "/text.txt"])).stdout).toBe(text);
    expect(result(await cli(["cat", "/text.txt", "--json"])).text).toBe(text);
    expect(requests.every((r) => r.method === "GET")).toBe(true);
  });
  it("returns missing previews without scheduling processing", async () => {
    handler = (_, res, path) => {
      if (path.includes("/conversions")) return json(res, { items: [] });
      if (path.includes("/folders")) return json(res, { rows: [], count: 0 });
      if (path.includes("/files"))
        return json(res, { rows: [sampleFile], count: 1 });
    };
    expect(
      result(await cli(["view", "/示例 file.pdf", "--json"]), 2).code,
    ).toBe("PREVIEW_NOT_AVAILABLE");
    expect(requests.every((r) => r.method === "GET")).toBe(true);
  });
  it("rejects traversal and invalid page combinations before requests", async () => {
    for (const path of ["relative", "/a/../b", "/a//b"])
      expect(result(await cli(["info", path, "--json"]), 2).code).toBe(
        "INVALID_ARGUMENT",
      );
    expect(
      result(
        await cli(["view", "/x", "--page", "1", "--pages", "1-3", "--json"]),
        2,
      ).code,
    ).toBe("INVALID_ARGUMENT");
    expect(requests).toEqual([]);
  });
  it("maps permissions and diagnostics without leaking tokens", async () => {
    handler = (_, res) =>
      json(res, { code: "notAllowed", message: "test-token" }, 403);
    const run = await cli(["ws", "info", "ws", "--json"]);
    expect(result(run, 3).code).toBe("PERMISSION_DENIED");
    expect(run.stdout + run.stderr).not.toContain("test-token");
  });
  it("returns declared capabilities as standard lists", async () => {
    const caps = result(await cli(["app", "capabilities", "--json"]));
    expect(caps.items).toHaveLength(2);
    expect(caps.availability).toBe("unknown");
    expect(
      result(await cli(["docx", "capabilities", "--json"])).implemented,
    ).toBe(false);
  });
});

describe("transfer regressions", () => {
  it("issue 93: resume rejects explicit upload inputs and new uploads require both paths", async () => {
    const id = "12345678-1234-1234-1234-123456789abc";
    for (const args of [
      ["missing.txt", "/Unrelated.txt", "--resume", id],
      ["missing.txt", "/Unrelated.txt", "--resume", id, "--dry-run"],
      ["missing.txt", "--resume", id],
      ["--resume", id, "--force"],
      ["--resume", id, "--idempotency-key", "a-new-key"],
      ["missing.txt", "/Unrelated.txt", "--resume", ""],
      ["missing.txt"],
      [],
    ]) {
      expect(result(await cli(["put", ...args, "--json"]), 2).code).toBe(
        "INVALID_ARGUMENT",
      );
    }
    expect(requests).toHaveLength(0);
  });

  it("does not resume an expiring library upload as a permanent file", async () => {
    const id = "c18567e3-b37a-4a22-bf73-03d6f2953aac";
    const dir = join(temp, "deckflow", "operations");
    await mkdir(dir, { recursive: true });
    await writeFile(
      join(dir, id + ".json"),
      JSON.stringify({
        kind: "upload",
        endpoint: base + "/api",
        spaceId: "ws",
        ttlSeconds: 86400,
      }),
    );
    const run = await cli(["put", "--resume", id, "--json"]);
    expect(result(run, 2).message).toContain("已移除有效期");
    expect(requests).toEqual([]);
  });

  it("streams empty and Unicode files through signed storage and commits idempotently", async () => {
    await writeFile(join(temp, "空 文件.pdf"), "");
    let committed = false;
    handler = (req, res, path, body) => {
      if (
        req.method === "GET" &&
        (path.includes("/folders") || path.includes("/files?"))
      )
        return json(res, { rows: [], count: 0 });
      if (path === "/api/spaces/ws") return json(res, { regionId: "region" });
      if (path.startsWith("/api/regions"))
        return json(res, {
          rows: [{ id: "region", capabilities: {} }],
          count: 1,
        });
      if (path.endsWith("/upload-sessions")) {
        expect(JSON.parse(body.toString())).toMatchObject({
          name: "空 文件.pdf",
          documentMetadata: {
            version: 1,
            collector: "browser",
            status: "unavailable",
            reason: "probeFailed",
            report: { status: "error" },
          },
          bytes: 0,
          sha256: hash(""),
          expectedCurrentRevisionId: null,
        });
        return json(res, {
          id: "up",
          status: "pending",
          upload: {
            url: base + "/signed?secret=abc",
            method: "PUT",
            headers: {},
          },
        });
      }
      if (path.startsWith("/signed")) {
        expect(req.headers.authorization).toBeUndefined();
        expect(body.length).toBe(0);
        return res.writeHead(200).end();
      }
      if (path.endsWith("/complete"))
        return json(res, { id: "up", status: "verified" });
      if (path.endsWith("/files") && req.method === "POST") {
        expect(JSON.parse(body.toString())).toMatchObject({
          source: { type: "upload", uploadId: "up" },
          idempotencyKey: expect.stringMatching(/:commit$/),
        });
        committed = true;
        return json(res, sampleFile, 201);
      }
      if (path.endsWith("/upload-sessions/up") && committed)
        return json(res, {
          id: "up",
          status: "committed",
          targetFileId: "f1",
          committedRevisionId: "r1",
        });
    };
    const uploaded = result(
      await cli(["put", "空 文件.pdf", "/空 文件.pdf", "--json"]),
    );
    const saved = JSON.parse(
      await readFile(
        join(temp, "deckflow", "operations", uploaded.operationId + ".json"),
        "utf8",
      ),
    );
    expect(saved.documentMetadata).toMatchObject({
      reason: "probeFailed",
      report: { status: "error" },
    });
    expect(uploaded).toMatchObject({
      fileId: "f1",
      revisionId: "r1",
      bytes: 0,
    });
    expect(
      result(await cli(["put", "--resume", uploaded.operationId, "--json"])),
    ).toMatchObject({ fileId: "f1", revisionId: "r1" });
    expect(
      requests.filter((r) => r.path === "/api/spaces/ws/files"),
    ).toHaveLength(1);
    await writeFile(join(temp, "空 文件.pdf"), "changed");
    expect(
      result(await cli(["put", "--resume", uploaded.operationId, "--json"]), 4)
        .code,
    ).toBe("SOURCE_CHANGED");
    expect(
      result(
        await cli([
          "put",
          "--resume",
          uploaded.operationId,
          "--dry-run",
          "--json",
        ]),
        4,
      ).code,
    ).toBe("SOURCE_CHANGED");
    await rm(join(temp, "空 文件.pdf"));
    expect(
      result(
        await cli([
          "put",
          "--resume",
          uploaded.operationId,
          "--dry-run",
          "--json",
        ]),
        2,
      ).code,
    ).toBe("ENOENT");
  });
});

describe("transfer recovery and integrity", () => {
  it("resumes a failed multipart upload using completed part ETags", async () => {
    const size = 32 * 1024 ** 2;
    await writeFile(join(temp, "big.pptx"), "");
    await truncate(join(temp, "big.pptx"), size);
    const uploaded = new Map<number, string>();
    let failed = false;
    handler = (req, res, path, body) => {
      if (
        req.method === "GET" &&
        (path.includes("/folders") || path.includes("/files?"))
      )
        return json(res, { rows: [], count: 0 });
      const session = { id: "up", status: "pending", multipart: true };
      if (path === "/api/spaces/ws") return json(res, { regionId: "region" });
      if (path.startsWith("/api/regions"))
        return json(res, {
          rows: [{ id: "region", capabilities: { maxParts: 2 } }],
          count: 1,
        });
      if (path.endsWith("/upload-sessions")) {
        expect(JSON.parse(body.toString())).toMatchObject({
          multipart: true,
          bytes: size,
        });
        return json(res, session);
      }
      if (path.endsWith("/upload-sessions/up"))
        return json(res, {
          ...session,
          parts: [...uploaded].map(([number, etag]) => ({ number, etag })),
        });
      if (path.endsWith("/parts")) {
        const number = JSON.parse(body.toString()).partNumbers[0];
        return json(res, {
          parts: [
            {
              number,
              url: base + "/part/" + number,
              method: "PUT",
              headers: {},
            },
          ],
        });
      }
      if (path.startsWith("/part/")) {
        const number = Number(path.split("/").at(-1));
        expect(body.length).toBe(size / 2);
        expect(req.headers.authorization).toBeUndefined();
        if (number === 2 && !failed) {
          failed = true;
          return res.writeHead(503).end();
        }
        uploaded.set(number, `"${number}"`);
        return res.writeHead(200, { etag: `"${number}"` }).end();
      }
      if (path.endsWith("/complete")) {
        expect(JSON.parse(body.toString()).parts).toEqual([
          { number: 1, etag: '"1"' },
          { number: 2, etag: '"2"' },
        ]);
        return json(res, { ...session, status: "verified" });
      }
      if (path.endsWith("/files")) return json(res, sampleFile, 201);
    };
    const first = result(
      await cli(["put", "big.pptx", "/big.pptx", "--json"]),
      5,
    );
    expect(first.details.operationId).toBeTruthy();
    expect(
      result(
        await cli(["put", "--resume", first.details.operationId, "--json"]),
      ).fileId,
    ).toBe("f1");
    expect(requests.filter((r) => r.path === "/part/1")).toHaveLength(1);
    expect(requests.filter((r) => r.path === "/part/2")).toHaveLength(2);
  }, 20000);
  it("checks download integrity and leaves existing files untouched", async () => {
    let corrupt = false;
    handler = (req, res, path) => {
      if (path.endsWith("/download"))
        return json(res, {
          downloadId: "audit",
          revisionId: "r1",
          url: base + "/api/content/ticket/f",
        });
      if (path.endsWith("/files/f1")) return json(res, sampleFile);
      if (path.endsWith("/content"))
        return json(res, {
          revisionId: "r1",
          bytes: 3,
          sha256: hash("pdf"),
          url: "/content/ticket/f",
        });
      if (path.includes("/content/ticket")) {
        expect(req.headers.authorization).toBeUndefined();
        return res
          .writeHead(302, { location: base + "/bytes?signature=secret" })
          .end();
      }
      if (path.startsWith("/bytes")) {
        expect(req.headers.authorization).toBeUndefined();
        return res.end(corrupt ? "bad" : "pdf");
      }
    };
    const args = ["get", "id:f1", "本地 file.pdf", "--json"];
    expect(result(await cli(args)).bytes).toBe(3);
    const target = join(temp, "本地 file.pdf");
    expect(await readFile(target, "utf8")).toBe("pdf");
    const conflict = result(await cli(args), 4);
    expect(conflict.code).toBe("OBJECT_EXISTS");
    expect(conflict.message).toContain("--force");
    expect(conflict.message).not.toContain("--overwrite");
    corrupt = true;
    expect(result(await cli([...args, "--force"]), 5).code).toBe(
      "DOWNLOAD_INTEGRITY_FAILED",
    );
    expect(await readFile(target, "utf8")).toBe("pdf");
    expect(
      requests.filter(
        (r) => r.path === "/api/spaces/ws/files/f1/revisions/r1/content",
      ),
    ).toHaveLength(2);
  });
});

describe("processing adapters", () => {
  it("requests the public SDK screenshot resolution for WebP rendering", async () => {
    handler = (req, res, path, body) => {
      if (path.includes("/folders")) return json(res, { rows: [], count: 0 });
      if (path.includes("/conversions") && req.method === "POST") {
        expect(JSON.parse(body.toString())).toEqual({
          target: "screenshots",
          options: { resolution: 1280 },
        });
        return json(res, { operationId: "op", status: "queued", outputs: [] });
      }
      if (path.includes("/files"))
        return json(res, { rows: [sampleFile], count: 1 });
    };
    const task = result(
      await cli([
        "app",
        "render",
        "/" + sampleFile.name,
        "--to",
        "webp",
        "--json",
      ]),
    );
    expect(task.state).toBe("queued");
    expect(requests.filter((r) => r.method === "POST")).toHaveLength(1);
  });
  it("submits derivatives without creating managed files", async () => {
    handler = (req, res, path, body) => {
      if (path.includes("/folders")) return json(res, { rows: [], count: 0 });
      if (path.includes("/conversions") && req.method === "POST") {
        expect(JSON.parse(body.toString()).target).toBe("pdf");
        return json(res, { operationId: "op", status: "queued", outputs: [] });
      }
      if (path.includes("/files"))
        return json(res, {
          rows: [{ ...sampleFile, name: "示例 file.docx" }],
          count: 1,
        });
    };
    const task = result(
      await cli(["app", "convert", "/示例 file.docx", "--to", "pdf", "--json"]),
    );
    expect(task.job_id).toMatch(/^dfj1\./);
    expect(task.state).toBe("queued");
    expect(requests.filter((r) => r.method === "POST")).toHaveLength(1);
    expect(
      result(
        await cli(["jobs", "status", task.job_id, "--ws", "other", "--json"]),
        2,
      ).code,
    ).toBe("INVALID_ARGUMENT");
  });
  it("persists only explicitly requested output and retains source provenance", async () => {
    handler = (req, res, path, body) => {
      if (path.includes("/folders")) return json(res, { rows: [], count: 0 });
      if (path.includes("/conversions/op"))
        return json(res, {
          operationId: "op",
          status: "succeeded",
          outputs: [
            {
              artifactId: "a1",
              ordinal: 0,
              format: "pdf",
              mediaType: "application/pdf",
            },
          ],
        });
      if (path.includes("/conversions"))
        return json(res, { operationId: "op", status: "queued", outputs: [] });
      if (path.endsWith("/files") && req.method === "POST") {
        expect(JSON.parse(body.toString())).toMatchObject({
          folderId: null,
          name: "export.pdf",
          source: { type: "artifact", sourceArtifactId: "a1" },
        });
        return json(res, { ...sampleFile, id: "export" });
      }
      if (path.includes("/files"))
        return json(res, {
          rows: [{ ...sampleFile, name: "示例 file.docx" }],
          count: 1,
        });
    };
    const done = result(
      await cli([
        "app",
        "convert",
        "/示例 file.docx",
        "--to",
        "pdf",
        "--output",
        "/export.pdf",
        "--json",
      ]),
    );
    expect(done.output[0].id).toBe("export");
  });
  it("keeps regex and semantic retrieval distinct", async () => {
    handler = (_, res, path, body) => {
      const p = JSON.parse(body.toString());
      if (path.endsWith("/find")) {
        expect(p.mode).toBe("regex");
        expect(p.caseSensitive).toBe(false);
      } else {
        expect(p.rewrite).toBe(false);
        expect(p.mode).toBeUndefined();
      }
      return json(res, { hits: [], nextCursor: null });
    };
    expect(
      result(await cli(["grep", "ARR.*", "--ignore-case", "--json"]))
        .retrieval_mode,
    ).toBe("regex");
    expect(
      result(await cli(["search", "concept", "--mode", "semantic", "--json"]))
        .retrieval_mode,
    ).toBe("semantic");
  });
});

describe("issue regressions: configuration and object identity", () => {
  it("rejects empty workspace flags and empty URL delimiters", async () => {
    expect(
      result(await cli(["ws", "info", "--ws", "", "--json"]), 2).code,
    ).toBe("INVALID_ARGUMENT");
    for (const value of [base + "/api?", base + "/api#"]) {
      expect(
        result(await cli(["config", "set", "apiUrl", value, "--json"]), 2).code,
      ).toBe("INVALID_ARGUMENT");
    }
    expect(
      result(
        await cli([
          "put",
          "missing",
          "/file",
          "--idempotency-key",
          "",
          "--json",
        ]),
        2,
      ).code,
    ).toBe("INVALID_ARGUMENT");
    expect(requests).toEqual([]);
  });
  it("rejects malformed credential shapes instead of reporting a saved value", async () => {
    await mkdir(join(temp, ".deckflow"), { recursive: true });
    await writeFile(join(temp, ".deckflow", "credentials"), "[]");
    expect(
      result(await cli(["config", "set", "webUrl", base, "--json"]), 2).code,
    ).toBe("INVALID_ARGUMENT");
    expect(await readFile(join(temp, ".deckflow", "credentials"), "utf8")).toBe(
      "[]",
    );
  });
  it("reports whether endpoint-bound credentials were actually removed", async () => {
    await mkdir(join(temp, ".deckflow"), { recursive: true });
    await writeFile(
      join(temp, ".deckflow", "credentials"),
      JSON.stringify({ token: "synthetic", tokenApiRoot: base + "/other" }),
    );
    expect(
      result(await cli(["auth", "logout", "--json"])).localCredentialRemoved,
    ).toBe(false);
    await writeFile(
      join(temp, ".deckflow", "credentials"),
      JSON.stringify({ token: "synthetic", tokenApiRoot: base + "/api" }),
    );
    expect(
      result(await cli(["auth", "logout", "--json"])).localCredentialRemoved,
    ).toBe(true);
  });
  it("uses the queried workspace in response metadata and binary GB quotas", async () => {
    handler = (_, res, path) =>
      path.includes("/billing")
        ? json(res, {
            plan: { storageGB: 5 },
            storage_bytes: "5100000000",
            egress_used_bytes: "0",
            period: {},
          })
        : json(res, { id: "other" });
    for (const action of ["info", "usage", "quota", "use"]) {
      const run = await cli(["ws", action, "other", "--ws", "ws", "--json"]);
      const data = result(run);
      expect(JSON.parse(run.stdout).meta.workspace_id).toBe("other");
      if (action === "quota")
        expect(data.storage_bytes).toEqual({
          limit: "5368709120",
          used: "5100000000",
          remaining: "268709120",
        });
    }
  });
  it("retains known billing codes on forbidden responses", async () => {
    handler = (_, res) => json(res, { code: "STORAGE_WRITE_RESTRICTED" }, 403);
    expect(result(await cli(["ws", "info", "--json"]), 5).code).toBe(
      "STORAGE_WRITE_RESTRICTED",
    );
  });
  it("binds directory versions to object IDs and rejects empty mutation guards", async () => {
    let id = "old";
    handler = (_, res, path) =>
      path.includes("/folders")
        ? json(res, { rows: [{ id, name: "A", rowVersion: 1 }], count: 1 })
        : json(res, { rows: [], count: 0 });
    const old = Buffer.from(
      JSON.stringify({ id, row: 1, revision: null }),
    ).toString("base64url");
    id = "new";
    expect(result(await cli(["info", "/A", "--json"]))).not.toHaveProperty(
      "version",
    );
    expect(
      result(
        await cli(["trash", "/A", "--yes", "--if-version", old, "--json"]),
        4,
      ).code,
    ).toBe("VERSION_CONFLICT");
    expect(
      result(
        await cli(["trash", "/A", "--yes", "--if-version", "", "--json"]),
        2,
      ).code,
    ).toBe("INVALID_ARGUMENT");
    expect(requests.every((r) => r.method === "GET")).toBe(true);
  });
  it("rejects oversized directory components before any writes", async () => {
    for (const flags of [[], ["--dry-run"]]) {
      expect(
        result(
          await cli([
            "mkdir",
            "/new/" + "x".repeat(256),
            "--parents",
            ...flags,
            "--json",
          ]),
          2,
        ).code,
      ).toBe("INVALID_ARGUMENT");
    }
    expect(requests).toEqual([]);
  });
  it("does not interpret a literal --json after the argument separator as an output option", async () => {
    const run = await cli(["grep", "--", "--json"]);
    expect(run.code).not.toBe(0);
    expect(run.stdout).toBe("");
    expect(run.stderr).toBeTruthy();
  });
});

describe("issue regressions: content and list scopes", () => {
  function objects() {
    handler = (_, res, path, body) => {
      if (path.endsWith("/search/capabilities"))
        return json(res, { filters: { collection: ["createdBefore"] } });
      if (path.endsWith("/discovery")) {
        const { createdBefore } = JSON.parse(body.toString());
        const createdAt = "2026-01-01T00:00:00Z";
        return json(res, {
          items:
            Date.parse(createdAt) < Date.parse(createdBefore)
              ? [
                  {
                    ...sampleFile,
                    createdAt,
                    kind: "file",
                    path: "/" + sampleFile.name,
                  },
                ]
              : [],
          snapshot: "files",
          nextCursor: null,
        });
      }
      if (path.includes("/folders")) return json(res, { rows: [], count: 0 });
      if (path.includes("/files"))
        return json(res, {
          rows: [{ ...sampleFile, createdAt: "2026-01-01T00:00:00Z" }],
          count: 1,
        });
    };
  }
  it("keeps a UTF-8 BOM and rejects mismatching content hashes and delivery 404s", async () => {
    const text = "\ufefforiginal\n";
    let sha256 = hash(text),
      status = 200;
    handler = (_, res, path) => {
      if (path === "/bytes") {
        res.writeHead(status);
        return res.end(text);
      }
      if (path.endsWith("/content"))
        return json(res, {
          url: base + "/bytes",
          mediaType: "text/plain",
          bytes: Buffer.byteLength(text),
          sha256,
        });
      if (path.includes("/folders")) return json(res, { rows: [], count: 0 });
      if (path.includes("/files"))
        return json(res, { rows: [sampleFile], count: 1 });
    };
    expect((await cli(["cat", "/" + sampleFile.name])).stdout).toBe(text);
    expect(
      result(await cli(["cat", "/" + sampleFile.name, "--json"])).text,
    ).toBe(text);
    sha256 = hash("wrong");
    expect(
      result(await cli(["cat", "/" + sampleFile.name, "--json"]), 5).code,
    ).toBe("DOWNLOAD_INTEGRITY_FAILED");
    status = 404;
    const error = result(
      await cli(["cat", "/" + sampleFile.name, "--json"]),
      4,
    );
    expect(error.code).toBe("OBJECT_NOT_FOUND");
    expect(error.details.status).toBe(404);
    expect(error.retryable).toBe(false);
  });
  it("rejects nonexistent dates and excludes exact before boundaries", async () => {
    objects();
    expect(
      result(await cli(["find", "/", "--after", "2026-02-30", "--json"]), 2)
        .code,
    ).toBe("INVALID_ARGUMENT");
    expect(
      result(
        await cli(["find", "/", "--before", "2026-01-01T00:00:00Z", "--json"]),
      ).items,
    ).toEqual([]);
    expect(
      result(await cli(["find", "/", "--before", "2026-01-02", "--json"]))
        .items,
    ).toHaveLength(1);
  });
  it("compares MIME types without case and rejects invalid types", async () => {
    objects();
    const list = handler;
    handler = (req, res, path, body) =>
      path.endsWith("/content")
        ? json(res, { mediaType: "Image/PNG" })
        : list(req, res, path, body);
    for (const type of ["image/png", "IMAGE/PNG", "image"]) {
      expect(
        result(await cli(["find", "/", "--type", type, "--json"])).items,
      ).toHaveLength(1);
    }
    expect(
      result(await cli(["find", "/", "--type", "invalid", "--json"]), 2).code,
    ).toBe("INVALID_ARGUMENT");
  });
  it("rejects cursors from replaced directory objects and different API roots", async () => {
    let id = "old";
    handler = (_, res, path) => {
      if (path.includes("/folders"))
        return json(res, {
          rows: path.includes("parentId=")
            ? []
            : [{ id, name: "Target", rowVersion: 1 }],
          count: path.includes("parentId=") ? 0 : 1,
        });
      if (path.includes("/files"))
        return json(res, {
          rows: [
            { ...sampleFile, id: "one", name: "one" },
            { ...sampleFile, id: "two", name: "two" },
          ],
          count: 2,
        });
    };
    for (const cmd of ["ls", "find"]) {
      id = "old";
      const cursor = result(
        await cli([cmd, "/Target", "--limit", "1", "--json"]),
      ).next_cursor;
      expect(cursor).toBeTruthy();
      id = "new";
      expect(
        result(await cli([cmd, "/Target", "--cursor", cursor, "--json"]), 2)
          .code,
      ).toBe("INVALID_ARGUMENT");
      id = "old";
      expect(
        result(
          await cli([cmd, "/Target", "--cursor", cursor, "--json"], {
            DECKFLOW_API_URL: base + "/another",
          }),
          2,
        ).code,
      ).toBe("INVALID_ARGUMENT");
    }
  });
  it("supports the root ID emitted by info", async () => {
    objects();
    const id = result(await cli(["info", "/", "--json"])).id;
    expect(result(await cli(["ls", "id:" + id, "--json"])).items).toHaveLength(
      1,
    );
  });
  it("creates normalized directories with trailing separators and rejects directory file targets", async () => {
    let name: string | undefined;
    handler = (req, res, path, body) => {
      if (path.includes("/folders") && req.method === "POST") {
        name = JSON.parse(body.toString()).name;
        return json(res, { id: "created", name });
      }
      if (path.includes("/folders"))
        return json(res, {
          rows: name ? [{ id: "created", name, rowVersion: 1 }] : [],
          count: name ? 1 : 0,
        });
      if (path.includes("/files")) return json(res, { rows: [], count: 0 });
    };
    expect(result(await cli(["mkdir", "/Cafe\u0301/", "--json"])).path).toBe(
      "/Café",
    );
    expect(name).toBe("Café");
    expect(
      result(await cli(["new", "/Café", "--content", "test", "--json"]), 2)
        .code,
    ).toBe("TYPE_MISMATCH");
  });
});

describe("issue regressions: upload inputs", () => {
  it("uploads a directory like the WebUI and probes each session", async () => {
    const root = join(temp, "Reports");
    for (const sub of ["nested", "empty", ".secret", "~temp"])
      await mkdir(join(root, sub), { recursive: true });
    for (const name of [
      "a.txt",
      ".hidden",
      "~lock.docx",
      ".secret/file",
      "~temp/file",
      "nested/b.txt",
    ])
      await writeFile(join(root, name), "abc");
    await writeFile(
      join(root, "nested", "paper.PDF"),
      `%PDF-1.4
1 0 obj
<< /Type /Catalog /Pages 2 0 R >>
endobj
2 0 obj
<< /Type /Pages /Kids [3 0 R] /Count 1 >>
endobj
3 0 obj
<< /Type /Page /Parent 2 0 R /MediaBox [0 0 100 100] >>
endobj
trailer
<< /Root 1 0 R /Size 4 >>
%%EOF`,
    );
    const folders: unknown[] = [],
      files: unknown[] = [],
      sessions: unknown[] = [];
    handler = (req, res, path, body) => {
      if (path === "/api/spaces/ws") return json(res, { regionId: "reg" });
      if (path.startsWith("/api/regions"))
        return json(res, { rows: [{ id: "reg", capabilities: {} }], count: 1 });
      if (req.method === "GET") return json(res, { rows: [], count: 0 });
      const input = JSON.parse(body.toString());
      if (path.endsWith("/folders")) {
        folders.push(input);
        return json(res, { id: input.name });
      }
      if (path.endsWith("/upload-sessions")) {
        sessions.push(input);
        return json(res, { id: input.name, status: "verified" });
      }
      if (path.endsWith("/files")) {
        files.push(input);
        return json(res, sampleFile);
      }
    };
    const args = ["put", "Reports", "/", "--json"];
    expect(result(await cli([...args, "--dry-run"]))).toMatchObject({
      impact: { files: 3 },
      relativeFolders: ["Reports", "Reports/nested"],
    });
    expect(requests.every((r) => r.method === "GET")).toBe(true);
    expect(result(await cli([...args, "--yes"])).results).toHaveLength(3);
    expect(folders).toEqual([
      { name: "Reports", parentId: null },
      { name: "nested", parentId: "Reports" },
    ]);
    expect(files).toMatchObject([
      { name: "a.txt", folderId: "Reports" },
      { name: "b.txt", folderId: "nested" },
      { name: "paper.PDF", folderId: "nested" },
    ]);
    expect(sessions).toMatchObject([
      { documentMetadata: { reason: "unsupported" } },
      { documentMetadata: { reason: "unsupported" } },
      {
        documentMetadata: {
          version: 1,
          collector: "browser",
          report: {
            input: { display_name: "paper.PDF" },
            results: { "pdf.page_count": { value: 1 } },
          },
        },
      },
    ]);
  });
  it("caches failed folder creation and continues sibling uploads", async () => {
    await mkdir(join(temp, "tree", "broken"), { recursive: true });
    for (const name of ["broken/a", "broken/b", "good"])
      await writeFile(join(temp, "tree", name), "abc");
    handler = (req, res, path, body) => {
      if (path === "/api/spaces/ws") return json(res, { regionId: "reg" });
      if (path.startsWith("/api/regions"))
        return json(res, { rows: [{ id: "reg", capabilities: {} }], count: 1 });
      if (path.endsWith("/folders")) {
        const { name } = JSON.parse(body.toString());
        return json(res, { id: name }, name === "broken" ? 403 : 200);
      }
      if (path.endsWith("/upload-sessions"))
        return json(res, {
          id: "ok",
          status: "committed",
          targetFileId: "f",
          committedRevisionId: "r",
        });
    };
    const error = result(
      await cli(["put", "tree", "/", "--yes", "--json"]),
      10,
    );
    expect(error.details.results).toMatchObject([
      { ok: false },
      { ok: false },
      { ok: true },
    ]);
    expect(requests.filter((r) => r.path.endsWith("/folders"))).toHaveLength(2);
  });
  it("creates cloud names longer than the local filesystem basename limit", async () => {
    const name = "🙂".repeat(130) + ".txt";
    handler = (req, res, path, body) => {
      if (
        req.method === "GET" &&
        (path.includes("/folders") || path.includes("/files?"))
      )
        return json(res, { rows: [], count: 0 });
      if (path === "/api/spaces/ws") return json(res, { regionId: "region" });
      if (path.startsWith("/api/regions"))
        return json(res, {
          rows: [{ id: "region", capabilities: {} }],
          count: 1,
        });
      if (path.endsWith("/upload-sessions")) {
        expect(JSON.parse(body.toString())).toMatchObject({ name, bytes: 7 });
        return json(res, {
          id: "up",
          status: "pending",
          upload: { url: base + "/signed", method: "PUT", headers: {} },
        });
      }
      if (path === "/signed") {
        expect(body.toString()).toBe("fixture");
        return res.end();
      }
      if (path.endsWith("/complete"))
        return json(res, { id: "up", status: "verified" });
      if (path.endsWith("/files") && req.method === "POST")
        return json(res, { ...sampleFile, name }, 201);
      if (path.endsWith("/upload-sessions/up"))
        return json(res, {
          id: "up",
          status: "committed",
          targetFileId: "f1",
          committedRevisionId: "r1",
        });
    };
    expect(
      result(await cli(["new", "/" + name, "--content", "fixture", "--json"]))
        .fileId,
    ).toBe("f1");
  });
});

describe("issue regressions: operations and preflight", () => {
  const row = { ...sampleFile, name: "draft.docx" };
  const handle =
    "dfj1." +
    Buffer.from(
      JSON.stringify({
        type: "conversion",
        spaceId: "ws",
        fileId: "f1",
        revisionId: "r1",
        operationId: "op",
      }),
    ).toString("base64url");
  function setup(
    task = {
      operationId: "op",
      status: "succeeded",
      outputs: [] as unknown[],
      errorCode: "CONVERTER_FAILED",
      retryable: false,
    },
  ) {
    handler = (req, res, path) => {
      if (path.includes("/conversions"))
        return json(
          res,
          req.method === "POST" ? { ...task, status: "queued" } : task,
        );
      if (path.includes("/folders")) return json(res, { rows: [], count: 0 });
      if (path.includes("/files"))
        return json(
          res,
          path.endsWith("/files/f1") ? row : { rows: [row], count: 1 },
        );
    };
  }
  it("rejects unsupported inputs, absent revisions, empty outputs and unsupported idempotency", async () => {
    setup();
    expect(
      result(
        await cli([
          "app",
          "convert",
          "/draft.docx",
          "--to",
          "pdf",
          "--idempotency-key",
          "key",
          "--json",
        ]),
        2,
      ).code,
    ).toBe("UNSUPPORTED_OPERATION");
    expect(
      result(
        await cli([
          "app",
          "render",
          "/draft.docx",
          "--to",
          "webp",
          "--output",
          "",
          "--json",
        ]),
        2,
      ).code,
    ).toBe("INVALID_ARGUMENT");
    const prior = handler;
    handler = (req, res, path, body) =>
      path.includes("/files")
        ? json(res, { rows: [{ ...row, currentRevisionId: null }], count: 1 })
        : prior(req, res, path, body);
    for (const flags of [[], ["--dry-run"]])
      expect(
        result(
          await cli([
            "app",
            "render",
            "/draft.docx",
            "--to",
            "webp",
            ...flags,
            "--json",
          ]),
          4,
        ).code,
      ).toBe("CONTENT_NOT_AVAILABLE");
    handler = (req, res, path, body) =>
      path.includes("/files")
        ? json(res, { rows: [{ ...row, name: "notes.txt" }], count: 1 })
        : prior(req, res, path, body);
    for (const flags of [[], ["--dry-run"]])
      expect(
        result(
          await cli([
            "app",
            "convert",
            "/notes.txt",
            "--to",
            "pdf",
            ...flags,
            "--json",
          ]),
          2,
        ).code,
      ).toBe("UNSUPPORTED_FORMAT");
    expect(requests.every((r) => r.method === "GET")).toBe(true);
  });
  it("distinguishes empty and failed results from pending jobs", async () => {
    setup();
    expect(result(await cli(["jobs", "status", handle, "--json"])).state).toBe(
      "succeeded",
    );
    expect(
      result(await cli(["jobs", "result", handle, "--json"]), 4).code,
    ).toBe("RESULT_NOT_AVAILABLE");
    expect(
      result(
        await cli([
          "app",
          "render",
          "/draft.docx",
          "--to",
          "webp",
          "--output",
          "/",
          "--json",
        ]),
        4,
      ).code,
    ).toBe("RESULT_NOT_AVAILABLE");
    setup({
      operationId: "op",
      status: "failed",
      outputs: [],
      errorCode: "CONVERTER_FAILED",
      retryable: false,
    });
    const failed = result(await cli(["jobs", "result", handle, "--json"]), 5);
    expect(failed.code).toBe("JOB_FAILED");
    expect(failed.details.serverCode).toBe("CONVERTER_FAILED");
    const waiting = result(
      await cli([
        "app",
        "render",
        "/draft.docx",
        "--to",
        "webp",
        "--output",
        "/",
        "--json",
      ]),
      5,
    );
    expect(waiting.code).toBe("JOB_FAILED");
    expect(waiting.details.serverCode).toBe("CONVERTER_FAILED");
    expect(waiting.retryable).toBe(false);
    const prior = handler;
    handler = (req, res, path, body) =>
      path.includes("/conversions")
        ? json(res, {
            operationId: "op",
            status: "failed",
            outputs: [],
            errorCode: "CONVERTER_FAILED",
            retryable: false,
          })
        : prior(req, res, path, body);
    const immediate = result(
      await cli(["app", "render", "/draft.docx", "--to", "webp", "--json"]),
      5,
    );
    expect(immediate.code).toBe("JOB_FAILED");
    expect(immediate.details.serverCode).toBe("CONVERTER_FAILED");
    expect(immediate.retryable).toBe(false);
  });
  it("preserves output persistence HTTP conflicts with the task handle", async () => {
    setup({
      operationId: "op",
      status: "succeeded",
      outputs: [{ artifactId: "a", ordinal: 0, format: "webp" }],
      errorCode: "",
      retryable: false,
    });
    const prior = handler;
    handler = (req, res, path, body) =>
      req.method === "POST" && path.endsWith("/files")
        ? json(res, { code: "resourceDuplicateAdd" }, 409)
        : prior(req, res, path, body);
    const error = result(
      await cli([
        "app",
        "render",
        "/draft.docx",
        "--to",
        "webp",
        "--output",
        "/",
        "--json",
      ]),
      4,
    );
    expect(error.details.status).toBe(409);
    expect(
      JSON.parse(
        Buffer.from(error.details.job_id.slice(5), "base64url").toString(),
      ),
    ).toEqual(JSON.parse(Buffer.from(handle.slice(5), "base64url").toString()));
    expect(error.retryable).toBe(false);
  });
  it("preflights missing local directories and unavailable restore revisions", async () => {
    setup();
    expect(
      result(
        await cli([
          "get",
          "/draft.docx",
          "missing/file",
          "--dry-run",
          "--json",
        ]),
        2,
      ).code,
    ).toBe("ENOENT");
    const prior = handler;
    handler = (req, res, path, body) =>
      path.includes("/revisions/missing")
        ? json(res, {}, 404)
        : prior(req, res, path, body);
    expect(
      result(
        await cli([
          "version",
          "restore",
          "/draft.docx",
          "--to",
          "missing",
          "--dry-run",
          "--json",
        ]),
        4,
      ).code,
    ).toBe("OBJECT_NOT_FOUND");
    expect(requests.every((r) => r.method === "GET")).toBe(true);
  });
  it("does not fetch raw bytes or print text during cat preflight", async () => {
    setup();
    const prior = handler;
    handler = (req, res, path, body) =>
      path.endsWith("/content")
        ? json(res, {
            url: base + "/raw-secret",
            mediaType: "text/plain",
            bytes: 123,
          })
        : prior(req, res, path, body);
    const data = result(
      await cli(["cat", "/draft.docx", "--dry-run", "--json"]),
    );
    expect(data.dry_run).toBe(true);
    expect(data.text).toBeUndefined();
    expect(requests.some((r) => r.path.includes("raw-secret"))).toBe(false);
  });
  it("guards root copies and nonrecursive nonempty directory removal", async () => {
    setup();
    expect(
      result(
        await cli(["cp", "/", "/Clone", "--recursive", "--dry-run", "--json"]),
        2,
      ).code,
    ).toBe("INVALID_ARGUMENT");
    const prior = handler;
    handler = (req, res, path, body) =>
      path.includes("/folders")
        ? json(res, {
            rows: path.includes("parentId=")
              ? []
              : [{ id: "d", name: "Outputs", rowVersion: 1 }],
            count: path.includes("parentId=") ? 0 : 1,
          })
        : prior(req, res, path, body);
    const error = result(
      await cli(["trash", "/Outputs", "--dry-run", "--json"]),
      4,
    );
    expect(error.code).toBe("DIRECTORY_NOT_EMPTY");
    expect(error.message).toContain("--recursive");
    expect(requests.every((r) => r.method === "GET")).toBe(true);
  });
});

it("copies child paths, bounded stable keys and the selected source revision", async () => {
  const keys: string[] = [];
  handler = (req, res, path, body) => {
    if (req.method === "POST" && path.endsWith("/folders"))
      return json(res, { id: "copydir", name: "Copied" });
    if (req.method === "POST" && path.endsWith("/files")) {
      const params = JSON.parse(body.toString());
      expect(params.source.sourceRevisionId).toBe("r1");
      expect(params.refs[0].sourceRevisionId).toBe("r1");
      expect(params.idempotencyKey.length).toBeLessThanOrEqual(128);
      keys.push(params.idempotencyKey);
      return json(res, { ...sampleFile, id: "copied", name: "inside.txt" });
    }
    if (path.includes("/folders"))
      return json(res, {
        rows: path.includes("parentId=")
          ? []
          : [{ id: "source", name: "Outputs", rowVersion: 1 }],
        count: path.includes("parentId=") ? 0 : 1,
      });
    if (path.includes("/files"))
      return json(res, {
        rows: path.includes("folderId=source")
          ? [{ ...sampleFile, name: "inside.txt" }]
          : [],
        count: path.includes("folderId=source") ? 1 : 0,
      });
  };
  for (let i = 0; i < 2; i++) {
    const data = result(
      await cli([
        "cp",
        "/Outputs",
        "/Copied",
        "--recursive",
        "--idempotency-key",
        "k".repeat(128),
        "--json",
      ]),
    );
    expect(data.items[1].path).toBe("/Copied/inside.txt");
    expect(data.items[1].result.id).toBe("copied");
  }
  expect(keys).toHaveLength(2);
  expect(keys[0]).toBe(keys[1]);
});

describe("issue regressions: selectors, previews and credentials", () => {
  it("validates API keys through supported workspace discovery when identity is forbidden", async () => {
    let valid = true;
    handler = (_, res, path) => {
      if (path.includes("/user")) return json(res, {}, 403);
      return json(res, { rows: [], count: 0 }, valid ? 200 : 401);
    };
    expect(
      result(
        await cli(
          ["auth", "login", "--token-stdin", "--json"],
          { DECKFLOW_TOKEN: "" },
          temp,
          "synthetic",
        ),
      ).authenticated,
    ).toBe(true);
    expect(result(await cli(["auth", "status", "--json"])).authenticated).toBe(
      true,
    );
    valid = false;
    expect(result(await cli(["auth", "status", "--json"]), 3).code).toBe(
      "UNAUTHENTICATED",
    );
  });
  it("reads explicit file IDs without depending on the directory service", async () => {
    handler = (_, res, path) => {
      if (path.includes("/folders")) return json(res, {}, 503);
      if (path.endsWith("/content"))
        return json(res, {
          url: base + "/bytes",
          mediaType: "text/plain",
          bytes: 2,
        });
      if (path === "/bytes") return res.end("ok");
      return json(res, { ...sampleFile, folderId: null });
    };
    expect(result(await cli(["cat", "id:f1", "--json"])).text).toBe("ok");
    expect(requests.some((r) => r.path.includes("/folders"))).toBe(false);
  });
  it("reuses resolved files across many search hits and rejects unsupported semantic case options", async () => {
    handler = (_, res, path) =>
      path.endsWith("/find")
        ? json(res, {
            hits: Array.from({ length: 50 }, () => ({ fileId: "f1" })),
          })
        : json(res, { ...sampleFile, folderId: null });
    expect(result(await cli(["grep", "query", "--json"])).items).toHaveLength(
      50,
    );
    expect(requests.filter((r) => r.path.endsWith("/files/f1"))).toHaveLength(
      1,
    );
    const count = requests.length;
    expect(
      result(
        await cli([
          "search",
          "query",
          "--mode",
          "semantic",
          "--ignore-case",
          "--json",
        ]),
        2,
      ).code,
    ).toBe("INVALID_ARGUMENT");
    expect(requests).toHaveLength(count);
  });
  it("binds image retrieval to its revision and validates all view parameters", async () => {
    handler = (_, res, path) => {
      if (path.endsWith("/content"))
        return json(res, { mediaType: "image/webp", revisionId: "r1" });
      if (path.includes("/folders")) return json(res, { rows: [], count: 0 });
      return json(res, { rows: [sampleFile], count: 1 });
    };
    const data = result(await cli(["view", "/" + sampleFile.name, "--json"]));
    expect(data.image.retrieval).toMatchObject({
      method: "revision.content",
      params: { fileId: "f1", revisionId: "r1" },
    });
    for (const flags of [
      ["--limit", "0"],
      ["--cursor", "bogus"],
      ["--url", "--page", "2"],
      ["--url", "--pages", "1-2"],
    ])
      expect(
        result(
          await cli(["view", "/" + sampleFile.name, ...flags, "--json"]),
          2,
        ).code,
      ).toBe("INVALID_ARGUMENT");
  });
  it("skips unavailable preview tasks and rejects a cursor after task replacement", async () => {
    let op = "new",
      oldOnly = false;
    const task = () => ({
      operationId: op,
      target: "screenshots",
      status: "succeeded",
      outputs: [
        { ordinal: 0, artifactId: "a", mediaType: "image/webp" },
        { ordinal: 1, artifactId: "b", mediaType: "image/webp" },
      ],
    });
    handler = (_, res, path) => {
      if (path.endsWith("/revisions/r1"))
        return json(res, { id: "r1", fileId: "f1", format: "pdf" });
      if (path.endsWith("/content"))
        return json(res, { mediaType: "application/pdf", revisionId: "r1" });
      if (path.includes("/conversions"))
        return json(res, {
          items: oldOnly
            ? [{ ...task(), outputs: [] }]
            : [{ ...task(), operationId: "old", outputs: [] }, task()],
        });
      if (path.endsWith("/revisions") || path.includes("/revisions?"))
        return json(res, { rows: [{ id: "r0" }], count: 1 });
      if (path.includes("/folders")) return json(res, { rows: [], count: 0 });
      return json(
        res,
        path.endsWith("/files/f1")
          ? sampleFile
          : { rows: [sampleFile], count: 1 },
      );
    };
    const first = result(
      await cli(["view", "/" + sampleFile.name, "--limit", "1", "--json"]),
    );
    expect(first.pages[0].retrieval.params.operationId).toBe("new");
    op = "replacement";
    expect(
      result(
        await cli([
          "view",
          "/" + sampleFile.name,
          "--cursor",
          first.next_cursor,
          "--json",
        ]),
        2,
      ).code,
    ).toBe("INVALID_ARGUMENT");
    oldOnly = true;
    expect(
      result(await cli(["view", "/" + sampleFile.name, "--json"]), 2).code,
    ).toBe("PREVIEW_NOT_AVAILABLE");
  });
  it("enforces guarded uploads, ID destinations and explicit directory targets", async () => {
    await writeFile(join(temp, "local"), "body");
    let exists = true;
    handler = (req, res, path, body) => {
      if (path.endsWith("/upload-sessions")) {
        expect(JSON.parse(body.toString()).expectedCurrentRevisionId).toBe(
          "r1",
        );
        return json(res, {}, 409);
      }
      if (path === "/api/spaces/ws") return json(res, { regionId: "reg" });
      if (path.startsWith("/api/regions"))
        return json(res, { rows: [{ id: "reg", capabilities: {} }], count: 1 });
      if (path.endsWith("/folders/f1")) return json(res, {}, 404);
      if (path.includes("/folders")) return json(res, { rows: [], count: 0 });
      if (path.endsWith("/files/f1"))
        return json(res, {
          ...sampleFile,
          currentRevisionId: "r2",
          folderId: null,
        });
      return json(res, {
        rows: exists ? [sampleFile] : [],
        count: exists ? 1 : 0,
      });
    };
    const token = Buffer.from(
      JSON.stringify({
        id: sampleFile.id,
        row: sampleFile.rowVersion,
        revision: sampleFile.currentRevisionId,
      }),
    ).toString("base64url");
    expect(
      result(
        await cli([
          "put",
          "local",
          "/" + sampleFile.name,
          "--force",
          "--if-version",
          token,
          "--json",
        ]),
        4,
      ).code,
    ).toBe("VERSION_CONFLICT");
    expect(requests.some((r) => r.path.endsWith("/upload-sessions"))).toBe(
      true,
    );
    expect(
      result(
        await cli(["put", "local", "id:f1", "--force", "--dry-run", "--json"]),
      ).dryRun,
    ).toBe(true);
    exists = false;
    expect(
      result(
        await cli([
          "put",
          "local",
          "/missing",
          "--force",
          "--if-version",
          token,
          "--json",
        ]),
        4,
      ).code,
    ).toBe("VERSION_CONFLICT");
    for (const cmd of ["put", "cp", "mv"]) {
      exists = true;
      expect(
        result(
          await cli([
            cmd,
            cmd === "put" ? "local" : "/" + sampleFile.name,
            "/missing/",
            "--json",
          ]),
          4,
        ).code,
      ).toBe("OBJECT_NOT_FOUND");
    }
    expect(
      result(
        await cli(["put", "--resume", "fake", "--if-version", token, "--json"]),
        2,
      ).code,
    ).toBe("INVALID_ARGUMENT");
    expect(
      result(
        await cli([
          "new",
          "/x",
          "--type",
          "text/plain",
          "--content",
          "x",
          "--json",
        ]),
        2,
      ).code,
    ).toBe("UNSUPPORTED_OPERATION");
  });
});

it("marks temporary storage failures retryable and respects quiet upload progress", async () => {
  await writeFile(join(temp, "local"), "fixture");
  handler = (_, res, path) => {
    if (path.endsWith("/download"))
      return json(res, {
        downloadId: "audit",
        revisionId: "r1",
        url: base + "/signed",
      });
    if (path === "/signed") return res.writeHead(503).end();
    if (path.endsWith("/files/f1")) return json(res, sampleFile);
    if (path.endsWith("/content"))
      return json(res, {
        revisionId: "r1",
        bytes: 7,
        sha256: hash("fixture"),
        url: base + "/signed",
      });
    if (path.endsWith("/upload-sessions"))
      return json(res, {
        id: "up",
        status: "pending",
        upload: { url: base + "/signed", method: "PUT", headers: {} },
      });
    if (path === "/api/spaces/ws") return json(res, { regionId: "reg" });
    if (path.startsWith("/api/regions"))
      return json(res, { rows: [{ id: "reg", capabilities: {} }], count: 1 });
    return json(res, { rows: [], count: 0 });
  };
  const upload = await cli([
    "put",
    "local",
    "/target",
    "--verbose",
    "--quiet",
    "--json",
  ]);
  const error = result(upload, 5);
  expect(error.details.status).toBe(503);
  expect(error.retryable).toBe(true);
  expect(error.details.operationId).toBeTruthy();
  expect(upload.stderr).not.toContain("操作 ID");
  const download = result(await cli(["get", "id:f1", "target", "--json"]), 5);
  expect(download.details.status).toBe(503);
  expect(download.retryable).toBe(true);
});

it("issue 89: rejects unsupported deletion and move idempotency before writes", async () => {
  for (const args of [
    ["trash", "/x", "--yes"],
    ["mv", "/x", "/y"],
  ]) {
    expect(
      result(await cli([...args, "--idempotency-key", "same", "--json"]), 2)
        .code,
    ).toBe("UNSUPPORTED_OPERATION");
  }
  expect(requests).toEqual([]);
});

it("issue 103: rejects restore conditions the backend cannot enforce atomically", async () => {
  expect(
    result(
      await cli([
        "version",
        "restore",
        "/file",
        "--to",
        "r0",
        "--if-version",
        "old",
        "--yes",
        "--json",
      ]),
      2,
    ).code,
  ).toBe("UNSUPPORTED_OPERATION");
  expect(requests).toEqual([]);
});

it("issue 49: local capabilities never create authentication state", async () => {
  expect(
    result(await cli(["app", "capabilities", "--json"], { DECKFLOW_TOKEN: "" }))
      .items.length,
  ).toBeGreaterThan(0);
  await expect(stat(join(temp, ".deckflow"))).rejects.toMatchObject({
    code: "ENOENT",
  });
  expect(requests).toEqual([]);
});

it("issue 42: missing subcommands use the unified JSON error contract", async () => {
  for (const command of ["config", "auth", "ws", "app", "jobs", "version"]) {
    const error = result(await cli([command, "--json"]), 2);
    expect(error.code).toBe("INVALID_ARGUMENT");
    expect(error.message).toContain(command + " 需要子命令");
  }
  expect((await cli(["config", "--help"])).stdout).toContain("用法：");
  expect(requests).toEqual([]);
});

async function scriptRun(
  path: string,
  env: NodeJS.ProcessEnv = {},
  cwd = temp,
) {
  return new Promise<{ code: number | null; stdout: string; stderr: string }>(
    (done, fail) => {
      const child = spawn(node, [path], {
        cwd,
        env: {
          ...process.env,
          DECKFLOW_LANG: "zh",
          HOME: temp,
          USERPROFILE: temp,
          ...env,
        },
        stdio: ["ignore", "pipe", "pipe"],
      });
      let stdout = "",
        stderr = "";
      child.stdout.on("data", (d) => (stdout += d));
      child.stderr.on("data", (d) => (stderr += d));
      child.on("error", fail);
      child.on("close", (code) => done({ code, stdout, stderr }));
    },
  );
}
it("issue 67: failed release typechecking prevents packing or publishing", async () => {
  await mkdir(join(temp, "scripts"));
  await writeFile(
    join(temp, "scripts", "release.mjs"),
    (await readFile(resolve("scripts/release.mjs"), "utf8")).replace(
      "../src/i18n.mjs",
      new URL("../src/i18n.mjs", import.meta.url).href,
    ),
  );
  await writeFile(
    join(temp, "package.json"),
    JSON.stringify({ name: "deckflow" }),
  );
  const stub = join(temp, "pnpm.mjs");
  await writeFile(
    stub,
    'console.log("CHECK " + process.argv.slice(2).join(" ")); process.exit(1);',
  );
  const run = await scriptRun(join(temp, "scripts", "release.mjs"), {
    npm_execpath: stub,
  });
  expect(run.code).not.toBe(0);
  expect(run.stdout).toContain("CHECK typecheck");
  expect(run.stdout).not.toContain("CHECK build");
  expect(run.stdout).not.toContain("CHECK pack");
});

it("issue 2: preserves safe backend reasons for disabled content search", async () => {
  handler = (_, res) =>
    json(
      res,
      {
        code: "notAllowed",
        message: "No access",
        data: ["Content search is not enabled"],
      },
      403,
    );
  for (const command of ["grep", "search", "ask"]) {
    const error = result(await cli([command, "query", "--json"]), 3);
    expect(error.details.server_code).toBe("notAllowed");
    expect(error.details.server_reason).toEqual([
      "Content search is not enabled",
    ]);
  }
});

it("issue 92: keeps search index profile conflicts distinct from file version conflicts", async () => {
  for (const payload of [
    { code: "INDEX_PROFILE_MISMATCH" },
    { code: "resourceDuplicateAdd", data: ["INDEX_PROFILE_MISMATCH"] },
  ]) {
    handler = (_, res) => json(res, payload, 409);
    const error = result(
      await cli(["search", "query", "--mode", "semantic", "--json"]),
      4,
    );
    expect(error.code).toBe("INDEX_PROFILE_MISMATCH");
    expect(error.retryable).toBe(false);
  }
});

it("issue 110: API redirects are actionable configuration errors without retries", async () => {
  handler = (_, res) =>
    res.writeHead(308, { location: base + "/new-api" }).end();
  const error = result(await cli(["ws", "info", "--json"]), 2);
  expect(error.code).toBe("INVALID_API_ENDPOINT");
  expect(error.details.status).toBe(308);
  expect(error.retryable).toBe(false);
  expect(requests).toHaveLength(1);
});

it("issue 120: honors marked transient API errors within safe read retries", async () => {
  let recover = true;
  handler = (_, res) => {
    if (recover && requests.length === 2) return json(res, { id: "ws" });
    res.setHeader("X-Transient-Network-Error", "1");
    return json(res, { code: "temporaryFailure" }, 500);
  };
  expect(result(await cli(["ws", "info", "--json"])).id).toBe("ws");
  expect(requests).toHaveLength(2);
  recover = false;
  requests = [];
  expect(result(await cli(["ws", "info", "--json"]), 5).retryable).toBe(true);
  expect(requests).toHaveLength(2);
  requests = [];
  result(await cli(["ask", "query", "--json"]), 5);
  expect(requests).toHaveLength(1);
});

it("issue 63: exposes the exact answer idempotency key for safe replay", async () => {
  const keys: string[] = [];
  handler = (_, res, _path, body) => {
    keys.push(JSON.parse(body.toString()).idempotencyKey);
    return keys.length === 1
      ? json(res, {}, 504)
      : json(res, { answer: "done", citations: [] });
  };
  const error = result(await cli(["ask", "query", "--json"]), 5);
  expect(error.details.idempotency_key).toBe(keys[0]);
  expect(
    result(
      await cli([
        "ask",
        "query",
        "--idempotency-key",
        error.details.idempotency_key,
        "--json",
      ]),
    ).answer,
  ).toBe("done");
  expect(keys[0]).toBe(keys[1]);
});

it("issue 45: retains paid answers and raw evidence when citation lookup fails", async () => {
  handler = (_, res, path) =>
    path.endsWith("/answer")
      ? json(res, {
          answer: "paid answer",
          cost: 42,
          citations: ["c1"],
          hits: [{ hitId: "c1", fileId: "f1", location: { page: 1 } }],
        })
      : json(res, {}, 404);
  const data = result(await cli(["ask", "query", "--json"]));
  expect(data.answer).toBe("paid answer");
  expect(data.cost).toBe(42);
  expect(data.raw_citations).toEqual(["c1"]);
  expect(data.citation_status).toBe("partial");
  expect(data.citations[0]).toMatchObject({
    file_id: "f1",
    path: null,
    path_status: "unavailable",
  });
});

it("issue 85: direct file permissions do not require readable parent directories", async () => {
  handler = (_, res, path) => {
    if (path.endsWith("/download"))
      return json(res, {
        downloadId: "audit",
        revisionId: "r1",
        url: base + "/raw",
      });
    if (path.includes("/folders")) return json(res, {}, 404);
    if (path === "/raw") return res.end("shared");
    if (path.endsWith("/content"))
      return json(res, {
        url: base + "/raw",
        mediaType: "text/plain",
        revisionId: "r1",
        bytes: 6,
        sha256: hash("shared"),
      });
    return json(res, { ...sampleFile, folderId: "secret" });
  };
  const data = result(await cli(["info", "id:f1", "--json"]));
  expect(data.id).toBe("f1");
  expect(data.path_status).toBe("unavailable");
  expect(result(await cli(["get", "id:f1", "shared", "--json"])).bytes).toBe(6);
  expect(await readFile(join(temp, "shared"), "utf8")).toBe("shared");
});

it("issue 36: info metadata belongs to the same immutable revision snapshot", async () => {
  handler = (_, res, path) => {
    if (path.includes("/folders")) return json(res, { rows: [], count: 0 });
    if (path.includes("/resource-capabilities?")) {
      const params = new URL(path, base).searchParams;
      expect(params.get("revisionId")).toBe("r1");
      return json(res, {
        resourceType: "file",
        resourceId: "f1",
        revisionId: "r1",
        bytes: 100,
        mediaType: "image/webp",
      });
    }
    return json(res, { rows: [sampleFile], count: 1 });
  };
  const data = result(await cli(["info", "/" + sampleFile.name, "--json"]));
  expect(data.currentRevisionId).toBe("r1");
  expect(data.size_bytes).toBe(100);
  expect(requests.some((r) => r.path.endsWith("/content"))).toBe(false);
});

describe("issue 168: read-only capability discovery", () => {
  let current: string | null;
  let state: Record<string, unknown>;
  let status: number;
  beforeEach(() => {
    current = "r1";
    status = 200;
    state = {
      resourceType: "file",
      resourceId: "f1",
      revisionId: "r1",
      format: "pptx",
      bytes: 0,
      pageCount: 20,
      sheetCount: null,
      durationSeconds: null,
      subsets: ["references", "slides"],
      defaultSubset: "slides",
      role: "reader",
      capabilities: {
        cat: {
          supported: true,
          access: "allowed",
          state: "ready",
          source: "parse",
          selectors: ["page", "pages"],
        },
        view: {
          supported: true,
          access: "allowed",
          state: "partial",
          selectors: ["page"],
        },
        get: {
          supported: true,
          access: "denied",
          state: "unavailable",
          reason: "read_only_key",
          selectors: [],
        },
        search: {
          supported: true,
          access: "allowed",
          state: "not_indexed",
          selectors: [],
        },
      },
      actions: {
        copy: { state: "requires_target", reason: "destination_required" },
        share: { state: "denied", reason: "manager_required" },
      },
    };
    handler = (req, res, path) => {
      const { pathname, searchParams } = new URL(path, base);
      expect(req.method).toBe("GET");
      const row = {
        ...sampleFile,
        name: "deck.pptx",
        currentRevisionId: current,
        format: "pptx",
      };
      if (pathname.endsWith("/folders"))
        return json(res, { rows: [], count: 0 });
      if (pathname.endsWith("/files"))
        return json(res, { rows: [row], count: 1 });
      if (pathname.endsWith("/files/f1")) return json(res, row);
      if (pathname.endsWith("/folders/f1")) return json(res, {}, 404);
      if (pathname.endsWith("/revisions/r1"))
        return json(res, { fileId: "f1", id: "r1", format: "pptx" });
      if (pathname.endsWith("/resource-capabilities")) {
        expect(searchParams.get("resourceType")).toBe("file");
        expect(searchParams.get("resourceId")).toBe("f1");
        expect(searchParams.get("revisionId")).toBe(current ? "r1" : null);
        return json(res, state, status);
      }
      throw Error("Unexpected probe " + pathname);
    };
  });

  it("pins the same zero-byte snapshot by path, ID and reference after a revision change", async () => {
    const byId = result(await cli(["info", "id:f1", "--json"]));
    expect(byId).toMatchObject({
      file_id: "f1",
      revision_id: "r1",
      page_count: 20,
      sheet_count: null,
      duration_seconds: null,
      size_bytes: 0,
      default_subset: "slides",
      capabilities: {
        ...(state.capabilities as object),
        open: { state: "unknown", reason: "metadata_unavailable" },
      },
      actions: state.actions,
    });
    const byPath = result(await cli(["info", "/deck.pptx", "--json"]));
    expect(byPath.ref).toBe(byId.ref);
    expect(byPath.capabilities).toEqual(byId.capabilities);
    current = "r2";
    for (const target of [[byId.ref], ["id:f1", "--revision", "r1"]]) {
      expect(result(await cli(["info", ...target, "--json"]))).toMatchObject({
        ref: byId.ref,
        currentRevisionId: "r2",
        revision_id: "r1",
        size_bytes: 0,
      });
    }
    expect(
      requests.filter((r) => r.path.includes("/resource-capabilities?")),
    ).toHaveLength(4);
  });
  it("never adopts a newer snapshot returned by the server", async () => {
    state.revisionId = "r2";
    expect(result(await cli(["info", "id:f1", "--json"]), 4).code).toBe(
      "REVISION_MISMATCH",
    );
  });
  it("reports files without revisions and does not request a version", async () => {
    current = null;
    state = {
      resourceType: "file",
      resourceId: "f1",
      revisionId: null,
      subsets: ["references"],
      defaultSubset: null,
    };
    expect(result(await cli(["info", "id:f1", "--json"]))).toMatchObject({
      content_status: "not_available",
      revision_id: null,
      default_subset: null,
    });
  });
  it.each([
    [404, "service_unsupported"],
    [500, "metadata_unavailable"],
  ] as const)(
    "retains identity and unknown access on a %i service",
    async (code, reason) => {
      state = {};
      status = code;
      const metadata = result(await cli(["info", "id:f1", "--json"]));
      expect(metadata).toMatchObject({
        revision_id: "r1",
        capabilities: { view: { access: "unknown", state: "unknown", reason } },
        actions: { share: { state: "unknown", reason } },
      });
    },
  );
  it.each([403, 404])(
    "does not mask an object access failure (%i)",
    async (code) => {
      status = code;
      state = { code: "notFound" };
      const reply = await cli(["info", "id:f1", "--json"]);
      expect(reply.code).not.toBe(0);
      expect(reply.stdout).not.toContain("deck.pptx");
    },
  );
});

it("issue 100: version pagination requests one bounded backend page", async () => {
  handler = (_, res, path) => {
    if (path.includes("/revisions")) {
      const params = new URL(base + path).searchParams;
      expect(params.get("_maxResults")).toBe("1");
      return json(res, {
        rows: [{ id: "r" + params.get("_startIndex") }],
        count: 1201,
      });
    }
    if (path.includes("/folders")) return json(res, { rows: [], count: 0 });
    return json(res, { rows: [sampleFile], count: 1 });
  };
  const first = result(
    await cli([
      "version",
      "ls",
      "/" + sampleFile.name,
      "--limit",
      "1",
      "--json",
    ]),
  );
  expect(first.items[0].id).toBe("r0");
  const second = result(
    await cli([
      "version",
      "ls",
      "/" + sampleFile.name,
      "--limit",
      "1",
      "--cursor",
      first.next_cursor,
      "--json",
    ]),
  );
  expect(second.items[0].id).toBe("r1");
  expect(requests.filter((r) => r.path.includes("/revisions"))).toHaveLength(2);
});

it("issue 99: current preview lookup never scans unrelated historical revisions", async () => {
  handler = (_, res, path) => {
    if (path.includes("/conversions")) return json(res, { items: [] });
    if (path.includes("/folders")) return json(res, { rows: [], count: 0 });
    if (path.endsWith("/content"))
      return json(res, { mediaType: "application/pdf", revisionId: "r1" });
    return json(res, { rows: [sampleFile], count: 1 });
  };
  expect(
    result(await cli(["view", "/" + sampleFile.name, "--json"]), 2).code,
  ).toBe("PREVIEW_NOT_AVAILABLE");
  expect(requests.filter((r) => r.path.includes("/conversions"))).toHaveLength(
    1,
  );
  expect(requests.some((r) => /\/revisions(?:\?|$)/.test(r.path))).toBe(false);
});

it("issue 94: returns the committed move response without a fallible readback", async () => {
  handler = (req, res, path) => {
    if (req.method !== "GET")
      return json(res, { ...sampleFile, name: "renamed.pdf", rowVersion: 9 });
    if (path.endsWith("/files/f1")) return json(res, {}, 503);
    if (path.includes("/folders")) return json(res, { rows: [], count: 0 });
    return json(res, { rows: [sampleFile], count: 1 });
  };
  const data = result(
    await cli(["mv", "/" + sampleFile.name, "/renamed.pdf", "--json"]),
  );
  expect(data).not.toHaveProperty("version");
  expect(data).toMatchObject({
    id: "f1",
    path: "/renamed.pdf",
    name: "renamed.pdf",
    rowVersion: 9,
  });
  expect(
    requests.some((r) => r.method === "GET" && r.path.endsWith("/files/f1")),
  ).toBe(false);
});

it("issue 87: nested mkdir traverses each parent only once", async () => {
  const folders: {
    id: string;
    parentId: string | null;
    name: string;
    rowVersion: number;
  }[] = [];
  handler = (req, res, path, body) => {
    if (req.method === "POST") {
      const p = JSON.parse(body.toString());
      const row = { ...p, id: "d" + folders.length, rowVersion: 1 };
      folders.push(row);
      return json(res, row);
    }
    if (path.includes("/folders")) {
      const parent = new URL(base + path).searchParams.get("parentId");
      const rows = folders.filter((f) => f.parentId === parent);
      return json(res, { rows, count: rows.length });
    }
    return json(res, { rows: [], count: 0 });
  };
  const path = "/" + Array.from({ length: 12 }, (_, i) => "d" + i).join("/");
  const created = result(await cli(["mkdir", path, "--parents", "--json"]));
  expect(created.path).toBe(path);
  expect(created).not.toHaveProperty("version");
  expect(created.rowVersion).toBe(1);
  expect(folders).toHaveLength(12);
  expect(requests.filter((r) => r.method === "GET")).toHaveLength(24);
});

it("omits internal tokens from existing mkdir results and copy previews", async () => {
  handler = (_, res, path) => {
    if (path.includes("/folders")) {
      const parent = new URL(base + path).searchParams.get("parentId");
      const rows =
        parent === "d1"
          ? [{ id: "child", name: "Child", parentId: "d1", rowVersion: 2 }]
          : parent
            ? []
            : [{ id: "d1", name: "Source", parentId: null, rowVersion: 1 }];
      return json(res, { rows, count: rows.length });
    }
    return json(res, { rows: [], count: 0 });
  };
  expect(
    result(await cli(["mkdir", "/Source", "--parents", "--json"])),
  ).not.toHaveProperty("version");
  const plain = await cli(["mkdir", "/Source", "--parents"]);
  expect(plain.code).toBe(0);
  expect(plain.stdout).not.toContain("version:");
  const preview = result(
    await cli([
      "cp",
      "/Source",
      "/Target",
      "--recursive",
      "--dry-run",
      "--json",
    ]),
  );
  expect(preview.items).toHaveLength(1);
  expect(preview.items[0]).not.toHaveProperty("version");
  expect(preview.items[0].rowVersion).toBe(2);
  const found = result(await cli(["find", "/Source", "--json"]));
  expect(found.items).toHaveLength(1);
  expect(found.items[0]).not.toHaveProperty("version");
  expect(requests.every((r) => r.method === "GET")).toBe(true);
});

it("issue 86: mkdir parents recovers a concurrently created parent", async () => {
  let raced = false,
    child = false;
  handler = (req, res, path, body) => {
    if (req.method === "POST") {
      const p = JSON.parse(body.toString());
      if (p.name === "Race") {
        raced = true;
        return json(res, {}, 409);
      }
      expect(p).toMatchObject({ name: "Child", parentId: "race" });
      child = true;
      return json(res, { ...p, id: "child", rowVersion: 1 });
    }
    const rows =
      path.includes("/folders") && !path.includes("parentId=") && raced
        ? [{ id: "race", name: "Race", rowVersion: 1 }]
        : [];
    return json(res, { rows, count: rows.length });
  };
  expect(
    result(await cli(["mkdir", "/Race/Child", "--parents", "--json"])).path,
  ).toBe("/Race/Child");
  expect(child).toBe(true);
});

it("issue 107: known nonmatching formats do not trigger content lookups", async () => {
  const rows = [
    ...Array.from({ length: 120 }, (_, i) => ({
      ...sampleFile,
      id: "p" + i,
      name: i + ".pdf",
      format: "pdf",
    })),
    { ...sampleFile, id: "image", name: "art.webp", format: "webp" },
  ];
  handler = (_, res, path) => {
    if (path.endsWith("/content"))
      return json(res, { mediaType: "image/webp" });
    if (path.includes("/folders")) return json(res, { rows: [], count: 0 });
    const offset = Number(
      new URL(base + path).searchParams.get("_startIndex") ?? 0,
    );
    return json(res, {
      rows: rows.slice(offset, offset + 100),
      count: rows.length,
    });
  };
  expect(
    result(await cli(["find", "/", "--type", "image", "--json"])).items[0].id,
  ).toBe("image");
  expect(requests.filter((r) => r.path.endsWith("/content"))).toHaveLength(0);
});

it("issue 18: inaccessible content does not erase readable metadata or other matches", async () => {
  handler = (_, res, path) => {
    if (path.includes("/folders")) return json(res, { rows: [], count: 0 });
    if (path.includes("/f1/") && path.endsWith("/content"))
      return json(res, {}, 404);
    if (path.endsWith("/content"))
      return json(res, { mediaType: "image/webp", bytes: 1 });
    return json(res, {
      rows: [
        { ...sampleFile, name: "cold.webp" },
        { ...sampleFile, id: "warm", name: "warm.webp" },
      ],
      count: 2,
    });
  };
  const info = result(await cli(["info", "/cold.webp", "--json"]));
  expect(info.id).toBe("f1");
  expect(info.content_status).toBe("unavailable");
  const found = result(await cli(["find", "/", "--type", "image", "--json"]));
  expect(found.items.map((r: { id: string }) => r.id)).toEqual(["warm"]);
  expect(found.partial).toBe(true);
  expect(found.unavailable_items[0].id).toBe("f1");
});

it("issue 48: partial recursive copies retain the failing child HTTP reason", async () => {
  handler = (req, res, path) => {
    if (req.method === "POST")
      return path.endsWith("/folders")
        ? json(res, { id: "dest" })
        : json(
            res,
            { code: "notAllowed", data: ["No file creation permission"] },
            403,
          );
    if (path.includes("/folders"))
      return json(res, {
        rows: path.includes("parentId=")
          ? []
          : [{ id: "src", name: "Source", rowVersion: 1 }],
        count: path.includes("parentId=") ? 0 : 1,
      });
    return json(res, {
      rows: path.includes("folderId=src") ? [sampleFile] : [],
      count: path.includes("folderId=src") ? 1 : 0,
    });
  };
  const error = result(
    await cli(["cp", "/Source", "/Copy", "--recursive", "--json"]),
    5,
  );
  expect(error.code).toBe("PARTIAL_FAILURE");
  expect(error.details.results[1].error).toMatchObject({
    code: "notAllowed",
    status: 403,
  });
  expect(error.details.cause).not.toBe("BACKEND_UNAVAILABLE");
});

it("issue 53: a closed stdout reader exits cleanly without an EPIPE stack", async () => {
  const run = await new Promise<{ code: number | null; stderr: string }>(
    (done, fail) => {
      const child = spawn(node, [binary, "app", "capabilities", "--json"], {
        env: { ...process.env, HOME: temp },
        stdio: ["ignore", "pipe", "pipe"],
      });
      let stderr = "";
      child.stderr.on("data", (d) => (stderr += d));
      child.stdout.destroy();
      child.on("error", fail);
      child.on("close", (code) => done({ code, stderr }));
    },
  );
  expect(run.code).toBe(0);
  expect(run.stderr).toBe("");
});

it("issue 95: generated render names remain within the backend Unicode name limit", async () => {
  const source = { ...sampleFile, name: "x".repeat(251) + ".pdf" };
  handler = (req, res, path, body) => {
    if (path.includes("/conversions"))
      return json(res, {
        operationId: "op",
        status: "succeeded",
        outputs: [{ artifactId: "a", ordinal: 0, format: "webp" }],
      });
    if (req.method === "POST") {
      const p = JSON.parse(body.toString());
      expect(Array.from(p.name).length).toBe(255);
      expect(p.name).toMatch(/-1\.webp$/);
      return json(res, { ...sampleFile, id: "out" });
    }
    if (path.includes("/folders")) return json(res, { rows: [], count: 0 });
    return json(res, { rows: [source], count: 1 });
  };
  expect(
    result(
      await cli([
        "app",
        "render",
        "/" + source.name,
        "--to",
        "webp",
        "--output",
        "/",
        "--json",
      ]),
    ).output[0].id,
  ).toBe("out");
});

it("issue 90: refuses saving into a replaced output directory after waiting", async () => {
  let replaced = false;
  handler = (req, res, path) => {
    if (path.includes("/conversions")) {
      if (req.method === "GET") replaced = true;
      return json(res, {
        operationId: "op",
        status: req.method === "POST" ? "queued" : "succeeded",
        outputs: [{ artifactId: "a", ordinal: 0, format: "webp" }],
      });
    }
    if (path.includes("/folders"))
      return json(res, {
        rows: [
          { id: replaced ? "new" : "old", name: "Outputs", rowVersion: 1 },
        ],
        count: 1,
      });
    return json(res, { rows: [sampleFile], count: 1 });
  };
  const error = result(
    await cli([
      "app",
      "render",
      "/" + sampleFile.name,
      "--to",
      "webp",
      "--output",
      "/Outputs",
      "--json",
    ]),
    4,
  );
  expect(error.code).toBe("OUTPUT_TARGET_CHANGED");
  expect(error.details.job_id).toBeTruthy();
  expect(
    requests.some((r) => r.method === "POST" && r.path.endsWith("/files")),
  ).toBe(false);
});

async function smokeFixture(
  stub: string,
  fast = false,
  env: NodeJS.ProcessEnv = {},
) {
  await mkdir(join(temp, "dist"));
  await writeFile(join(temp, "dist", "cli.js"), stub);
  let source = (
    await readFile(resolve("scripts/live-smoke.mjs"), "utf8")
  ).replace(
    "../src/i18n.mjs",
    new URL("../src/i18n.mjs", import.meta.url).href,
  );
  if (fast)
    source = source.replace("await sleep(1000)", "await Promise.resolve()");
  const script = join(temp, "smoke.mjs");
  await writeFile(script, source);
  return scriptRun(script, {
    DECKFLOW_SMOKE_SPACE: "ws",
    DECKFLOW_API_URL: base + "/api",
    DECKFLOW_TOKEN: "synthetic",
    ...env,
  });
}
it("issue 114: cleanup timeout includes the exact job handle and resource path", async () => {
  const run = await smokeFixture(
    `const a = process.argv[2];if(a === "put") {console.error("UPLOAD_FAIL");process.exit(5);}console.log(JSON.stringify({ok:true,data:a==="trash"&&process.argv[3]!=="delete"?{targetId:"folder"}:a==="trash"? {job_id:"dfj1.cleanup"} : a === "jobs" ? {state:"running"} : {}}));`,
    true,
  );
  expect(run.code).not.toBe(0);
  expect(run.stderr).toContain("dfj1.cleanup");
  expect(run.stderr).toContain("/deckflow-smoke-");
  expect(run.stderr).toContain("--ws ws");
});

it("issue 113: smoke CLI state stays inside the disposable smoke home", async () => {
  const log = join(temp, "env.log");
  const run = await smokeFixture(
    `require("fs").appendFileSync(process.env.SMOKE_LOG, JSON.stringify({home:process.env.HOME,xdg:process.env.XDG_CONFIG_HOME})+"\\n");const a=process.argv[2];if(a==="put")process.exit(5);console.log(JSON.stringify({ok:true,data:a==="trash"&&process.argv[3]!=="delete"?{targetId:"folder"}:a==="trash"?{job_id:"cleanup"}:a==="jobs"?{state:"succeeded"}:{}}));`,
    false,
    { SMOKE_LOG: log },
  );
  expect(run.code).not.toBe(0);
  const entries = (await readFile(log, "utf8"))
    .trim()
    .split("\n")
    .map((s) => JSON.parse(s));
  expect(entries.length).toBeGreaterThan(2);
  for (const entry of entries) {
    expect(entry.home).not.toBe(temp);
    expect(entry.home).toBe(entry.xdg);
  }
  await expect(stat(entries[0].home)).rejects.toMatchObject({ code: "ENOENT" });
});

it("issue 66: smoke diagnostics retain both primary and cleanup failures", async () => {
  const run = await smokeFixture(
    `const a=process.argv[2];if(a==="put"||a==="trash"){console.log(JSON.stringify({ok:false,error:{code:a==="put"?"UPLOAD_503":"CLEANUP_403",message:"synthetic failure"}}));process.exit(5);}console.log(JSON.stringify({ok:true,data:{}}));`,
  );
  expect(run.code).not.toBe(0);
  expect(run.stderr).toContain("UPLOAD_503");
  expect(run.stderr).toContain("CLEANUP_403");
});

it("issue 65: smoke checks uncertain creation and cleans the committed directory", async () => {
  const log = join(temp, "commands");
  const run = await smokeFixture(
    `const a=process.argv[2];require("fs").appendFileSync(process.env.SMOKE_LOG,a+"\\n");if(a==="mkdir"){console.log(JSON.stringify({ok:false,error:{code:"BACKEND_UNAVAILABLE"}}));process.exit(5);}console.log(JSON.stringify({ok:true,data:a==="info"?{kind:"directory"}:a==="trash"&&process.argv[3]!=="delete"?{targetId:"folder"}:a==="trash"?{job_id:"cleanup"}:a==="jobs"?{state:"succeeded"}:{}}));`,
    false,
    { SMOKE_LOG: log },
  );
  expect(run.code).not.toBe(0);
  expect((await readFile(log, "utf8")).trim().split("\n")).toEqual([
    "mkdir",
    "info",
    "trash",
    "trash",
    "jobs",
  ]);
});

it("never resumes a legacy limited-retention upload as a permanent file", async () => {
  const id = "12345678-1234-1234-1234-123456789abc";
  const path = join(temp, "source");
  await writeFile(path, "fixture");
  await mkdir(join(temp, "deckflow", "operations"), { recursive: true });
  await writeFile(
    join(temp, "deckflow", "operations", id + ".json"),
    JSON.stringify({
      kind: "upload",
      endpoint: base + "/api",
      spaceId: "ws",
      path,
      bytes: 7,
      sha256: hash("fixture"),
      ttlSeconds: 86400,
      expectedCurrentRevisionId: null,
      maxParts: 10000,
    }),
  );
  const error = result(await cli(["put", "--resume", id, "--json"]), 2);
  expect(error.code).toBe("UNSUPPORTED_OPERATION");
  expect(requests).toEqual([]);
});

it("issue 62: expired upload sessions require restarting instead of resuming", async () => {
  const id = "12345678-1234-1234-1234-123456789abc";
  await writeFile(join(temp, "source"), "fixture");
  await mkdir(join(temp, "deckflow", "operations"), { recursive: true });
  await writeFile(
    join(temp, "deckflow", "operations", id + ".json"),
    JSON.stringify({
      kind: "upload",
      endpoint: base + "/api",
      spaceId: "ws",
      path: join(temp, "source"),
      bytes: 7,
      sha256: hash("fixture"),
      expectedCurrentRevisionId: null,
      maxParts: 10000,
      sessionId: "expired",
    }),
  );
  handler = (_, res) =>
    json(res, {
      id: "expired",
      status: "expired",
      errorCode: "SESSION_EXPIRED",
    });
  const error = result(await cli(["put", "--resume", id, "--json"]), 4);
  expect(error.details.restart_required).toBe(true);
  expect(error.details.resume).toBeUndefined();
});

it("issue 6: failed new retains the exact source bytes required by its resume command", async () => {
  let fail = true;
  handler = (req, res, path) => {
    if (path === "/signed") return res.writeHead(fail ? 503 : 200).end();
    if (path.includes("/upload-sessions"))
      return json(res, {
        id: "up",
        status: path.endsWith("/complete") ? "verified" : "pending",
        upload: { url: base + "/signed", method: "PUT", headers: {} },
      });
    if (req.method === "POST" && path.endsWith("/files"))
      return json(res, sampleFile);
    if (path === "/api/spaces/ws") return json(res, { regionId: "reg" });
    if (path.startsWith("/api/regions"))
      return json(res, { rows: [{ id: "reg", capabilities: {} }], count: 1 });
    return json(res, { rows: [], count: 0 });
  };
  const error = result(
    await cli(["new", "/fresh.txt", "--content", "fixture", "--json"]),
    5,
  );
  expect(error.details.source_retained).toBe(true);
  expect(error.details.resume).toBe(
    `deckflow put --resume ${error.details.operationId}`,
  );
  const state = JSON.parse(
    await readFile(
      join(temp, "deckflow", "operations", error.details.operationId + ".json"),
      "utf8",
    ),
  );
  try {
    expect(await readFile(state.path, "utf8")).toBe("fixture");
    fail = false;
    expect(
      result(
        await cli(["put", "--resume", error.details.operationId, "--json"]),
      ).fileId,
    ).toBe("f1");
  } finally {
    await rm(resolve(state.path, ".."), { recursive: true, force: true });
  }
});

it("issue 47: same upload key in distinct API environments retains separate state", async () => {
  await writeFile(join(temp, "source"), "fixture");
  handler = (_, res, path) => {
    if (path === "/signed") return res.writeHead(503).end();
    if (path.includes("/upload-sessions"))
      return json(res, {
        id: path.startsWith("/one") ? "one" : "two",
        status: "pending",
        upload: { url: base + "/signed", method: "PUT", headers: {} },
      });
    if (path.endsWith("/spaces/ws")) return json(res, { regionId: "reg" });
    if (path.includes("/regions"))
      return json(res, { rows: [{ id: "reg", capabilities: {} }], count: 1 });
    return json(res, { rows: [], count: 0 });
  };
  const first = result(
    await cli(
      ["put", "source", "/target", "--idempotency-key", "same", "--json"],
      { DECKFLOW_API_URL: base + "/one" },
    ),
    5,
  );
  const second = result(
    await cli(
      ["put", "source", "/target", "--idempotency-key", "same", "--json"],
      { DECKFLOW_API_URL: base + "/two" },
    ),
    5,
  );
  expect(first.details.operationId).not.toBe(second.details.operationId);
  const resumed = result(
    await cli(["put", "--resume", first.details.operationId, "--json"], {
      DECKFLOW_API_URL: base + "/one",
    }),
    5,
  );
  expect(resumed.details.uploadSessionId).toBe("one");
});

it("issue 104: distinct upload credentials cannot overwrite or resume each other's state", async () => {
  await writeFile(join(temp, "source"), "fixture");
  handler = (req, res, path) => {
    if (path === "/signed") return res.writeHead(503).end();
    if (path.includes("/upload-sessions"))
      return json(res, {
        id: req.headers.authorization === "Bearer member-one" ? "one" : "two",
        status: "pending",
        upload: { url: base + "/signed", method: "PUT", headers: {} },
      });
    if (path.endsWith("/spaces/ws")) return json(res, { regionId: "reg" });
    if (path.includes("/regions"))
      return json(res, { rows: [{ id: "reg", capabilities: {} }], count: 1 });
    return json(res, { rows: [], count: 0 });
  };
  const errors = [];
  for (const token of ["member-one", "member-two"])
    errors.push(
      result(
        await cli(
          ["put", "source", "/target", "--idempotency-key", "same", "--json"],
          { DECKFLOW_TOKEN: token },
        ),
        5,
      ),
    );
  expect(errors[0].details.operationId).not.toBe(errors[1].details.operationId);
  expect(
    result(
      await cli(["put", "--resume", errors[0].details.operationId, "--json"], {
        DECKFLOW_TOKEN: "member-two",
      }),
      2,
    ).code,
  ).toBe("INVALID_ARGUMENT");
});

it("issue 72: conflicting uploads never overwrite an existing resumable request", async () => {
  await writeFile(join(temp, "one"), "first");
  await writeFile(join(temp, "two"), "second");
  handler = (_, res, path) => {
    if (path === "/signed") return res.writeHead(503).end();
    if (path.includes("/upload-sessions"))
      return json(res, {
        id: "original",
        status: "pending",
        upload: { url: base + "/signed", method: "PUT", headers: {} },
      });
    if (path.endsWith("/spaces/ws")) return json(res, { regionId: "reg" });
    if (path.includes("/regions"))
      return json(res, { rows: [{ id: "reg", capabilities: {} }], count: 1 });
    return json(res, { rows: [], count: 0 });
  };
  const first = result(
    await cli(["put", "one", "/one", "--idempotency-key", "same", "--json"]),
    5,
  );
  const path = join(
    temp,
    "deckflow",
    "operations",
    first.details.operationId + ".json",
  );
  const before = await readFile(path, "utf8");
  expect(
    result(
      await cli(["put", "two", "/two", "--idempotency-key", "same", "--json"]),
      4,
    ).code,
  ).toBe("IDEMPOTENCY_CONFLICT");
  expect(await readFile(path, "utf8")).toBe(before);
  expect(
    requests.filter(
      (r) => r.method === "POST" && r.path.endsWith("/upload-sessions"),
    ),
  ).toHaveLength(1);
});

it("issue 78: discovers paginated upload regions before enforcing their limits", async () => {
  await writeFile(join(temp, "source"), "too large");
  handler = (_, res, path) => {
    if (path.endsWith("/spaces/ws")) return json(res, { regionId: "target" });
    if (path.includes("/regions")) {
      const offset = Number(
        new URL(base + path).searchParams.get("_startIndex"),
      );
      return json(res, {
        rows:
          offset === 0
            ? Array.from({ length: 100 }, (_, i) => ({
                id: "r" + i,
                capabilities: {},
              }))
            : [{ id: "target", capabilities: { maxUploadBytes: 4 } }],
        count: 101,
      });
    }
    return json(res, { rows: [], count: 0 });
  };
  expect(
    result(await cli(["put", "source", "/target", "--json"]), 2).code,
  ).toBe("INVALID_ARGUMENT");
  expect(requests.filter((r) => r.path.includes("/regions"))).toHaveLength(2);
  expect(requests.some((r) => r.method === "POST")).toBe(false);
});

it("issue 77: upload dry-run checks the same known regional file-size limit", async () => {
  await writeFile(join(temp, "source"), "too large");
  handler = (_, res, path) =>
    path.endsWith("/spaces/ws")
      ? json(res, { regionId: "reg" })
      : path.includes("/regions")
        ? json(res, {
            rows: [{ id: "reg", capabilities: { maxUploadBytes: 4 } }],
            count: 1,
          })
        : json(res, { rows: [], count: 0 });
  expect(
    result(await cli(["put", "source", "/target", "--dry-run", "--json"]), 2)
      .code,
  ).toBe("INVALID_ARGUMENT");
  expect(requests.some((r) => r.method === "POST")).toBe(false);
});

it("issue 81: a concurrently committed multipart session returns its original result", async () => {
  const id = "12345678-1234-1234-1234-123456789abc",
    bytes = 32 * 1024 ** 2;
  const path = join(temp, "source");
  await writeFile(path, "");
  await truncate(path, bytes);
  await mkdir(join(temp, "deckflow", "operations"), { recursive: true });
  await writeFile(
    join(temp, "deckflow", "operations", id + ".json"),
    JSON.stringify({
      kind: "upload",
      endpoint: base + "/api",
      spaceId: "ws",
      path,
      bytes,
      sha256: hash(Buffer.alloc(bytes)),
      expectedCurrentRevisionId: null,
      maxParts: 10000,
      sessionId: "up",
    }),
  );
  let reads = 0;
  handler = (_, res, path) =>
    path.endsWith("/parts")
      ? json(res, {}, 409)
      : json(
          res,
          ++reads === 1
            ? { id: "up", status: "uploading", multipart: true, parts: [] }
            : {
                id: "up",
                status: "committed",
                targetFileId: "f1",
                committedRevisionId: "r1",
              },
        );
  expect(result(await cli(["put", "--resume", id, "--json"]))).toMatchObject({
    fileId: "f1",
    revisionId: "r1",
    status: "committed",
  });
  expect(reads).toBe(2);
});

it("issue 122: SIGINT download cancellation removes partial temporary files", async () => {
  handler = async (_, res, path) => {
    if (path.endsWith("/download"))
      return json(res, {
        downloadId: "audit",
        revisionId: "r1",
        url: base + "/slow",
      });
    if (path === "/slow") {
      res.write(Buffer.alloc(65536));
      await new Promise<void>((done) => res.once("close", done));
      res.end();
      return;
    }
    if (path.endsWith("/content"))
      return json(res, {
        bytes: 200000,
        sha256: hash("unused"),
        url: base + "/slow",
        revisionId: "r1",
      });
    return json(res, { ...sampleFile, folderId: null });
  };
  const child = spawn(node, [binary, "get", "id:f1", "out", "--json"], {
    cwd: temp,
    env: {
      ...process.env,
      HOME: temp,
      XDG_CONFIG_HOME: temp,
      DECKFLOW_API_URL: base + "/api",
      DECKFLOW_TOKEN: "synthetic",
      DECKFLOW_WORKSPACE: "ws",
    },
    stdio: ["ignore", "pipe", "pipe"],
  });
  let stdout = "";
  child.stdout.on("data", (d) => (stdout += d));
  child.stderr.resume();
  const finished = new Promise<number | null>((done) =>
    child.on("close", done),
  );
  try {
    for (let i = 0; i < 100; i++) {
      if (
        (await readdir(temp)).some(
          (n) => n.startsWith(".deckflow-") && n.endsWith(".tmp"),
        )
      )
        break;
      await new Promise((done) => setTimeout(done, 10));
    }
    expect(
      (await readdir(temp)).some(
        (n) => n.startsWith(".deckflow-") && n.endsWith(".tmp"),
      ),
    ).toBe(true);
    child.kill("SIGINT");
    expect(await finished).toBe(2);
    expect(JSON.parse(stdout).error.code).toBe("CANCELLED");
    expect(
      (await readdir(temp)).some(
        (n) => n.startsWith(".deckflow-") && n.endsWith(".tmp"),
      ),
    ).toBe(false);
    await expect(stat(join(temp, "out"))).rejects.toMatchObject({
      code: "ENOENT",
    });
  } finally {
    if (child.exitCode === null) child.kill("SIGKILL");
  }
});

it("issue 121: chunked text decoding preserves UTF-8 sequences across decode boundaries", async () => {
  const text =
    "\ufeff" + "a".repeat(1024 * 1024 - 4) + "€" + "z".repeat(1024 * 1024);
  handler = (_, res, path) =>
    path === "/large"
      ? res.end(text)
      : path.endsWith("/content")
        ? json(res, {
            mediaType: "text/plain",
            url: base + "/large",
            bytes: Buffer.byteLength(text),
            sha256: hash(text),
          })
        : json(res, { ...sampleFile, folderId: null });
  expect((await cli(["cat", "id:f1"])).stdout).toBe(text);
  expect(result(await cli(["cat", "id:f1", "--json"])).text).toBe(text);
});

it("rejects a truncated render before saving the first page", async () => {
  let writes = 0;
  handler = (req, res, path) => {
    if (path.includes("/conversions"))
      return json(res, {
        operationId: "op",
        target: "screenshots",
        status: "succeeded",
        truncated: { pages: 101, kept: 100 },
        outputs: [{ artifactId: "a", ordinal: 0, format: "webp" }],
      });
    if (req.method === "POST" && path.endsWith("/files")) writes++;
    if (path.includes("/folders")) return json(res, { rows: [], count: 0 });
    return json(
      res,
      path.endsWith("/files/f1")
        ? sampleFile
        : { rows: [sampleFile], count: 1 },
    );
  };
  expect(
    result(
      await cli([
        "app",
        "render",
        "/" + sampleFile.name,
        "--to",
        "webp",
        "--output",
        "/",
        "--json",
      ]),
      5,
    ).code,
  ).toBe("RENDER_INCOMPLETE");
  expect(writes).toBe(0);
});
it("issue 73: preview and persisted renders enumerate all screenshot pages", async () => {
  const pages = Array.from({ length: 101 }, (_, ordinal) => ({
    artifactId: "a",
    itemId: "i" + ordinal,
    ordinal,
    mediaType: "image/webp",
    format: "webp",
    url: base + "/unused",
    bytes: 1,
    sha256: "unused",
  }));
  let stored = 0;
  handler = (req, res, path) => {
    if (path.endsWith("/screenshots"))
      return json(res, { operationId: "op", revisionId: "r1", pages });
    if (path.includes("/conversions")) {
      const task = {
        operationId: "op",
        target: "screenshots",
        status: "succeeded",
        outputs: pages.slice(0, 100),
      };
      return json(
        res,
        /\/conversions(?:\?|$)/.test(path) && req.method === "GET"
          ? { items: [task] }
          : task,
      );
    }
    if (req.method === "POST" && path.endsWith("/files"))
      return json(res, { ...sampleFile, id: "out" + ++stored });
    if (path.endsWith("/content"))
      return json(res, { mediaType: "application/pdf", revisionId: "r1" });
    if (path.includes("/folders")) return json(res, { rows: [], count: 0 });
    return json(
      res,
      path.endsWith("/files/f1")
        ? sampleFile
        : { rows: [sampleFile], count: 1 },
    );
  };
  expect(
    result(
      await cli(["view", "/" + sampleFile.name, "--page", "101", "--json"]),
    ).pages[0].page,
  ).toBe(101);
  expect(
    result(
      await cli([
        "app",
        "render",
        "/" + sampleFile.name,
        "--to",
        "webp",
        "--output",
        "/",
        "--json",
      ]),
    ).output,
  ).toHaveLength(101);
  expect(stored).toBe(101);
}, 20000);

it("issue 21: render persistence safely replays saved pages and resumes missing ones", async () => {
  const stored = new Map<string, typeof sampleFile>();
  let failSecond = true;
  const outputs = [0, 1].map((ordinal) => ({
    artifactId: "a",
    itemId: "i" + ordinal,
    ordinal,
    format: "webp",
    mediaType: "image/webp",
  }));
  handler = (req, res, path, body) => {
    if (path.includes("/conversions"))
      return json(res, { operationId: "op", status: "succeeded", outputs });
    if (req.method === "POST" && path.endsWith("/files")) {
      const p = JSON.parse(body.toString());
      if (p.name.endsWith("-2.webp") && failSecond) {
        failSecond = false;
        return json(res, {}, 503);
      }
      if (!stored.has(p.idempotencyKey))
        stored.set(p.idempotencyKey, {
          ...sampleFile,
          id: "out" + stored.size,
          name: p.name,
        });
      return json(res, stored.get(p.idempotencyKey));
    }
    if (path.includes("/folders")) return json(res, { rows: [], count: 0 });
    return json(res, {
      rows: [sampleFile, ...stored.values()],
      count: stored.size + 1,
    });
  };
  const args = [
    "app",
    "render",
    "/" + sampleFile.name,
    "--to",
    "webp",
    "--output",
    "/",
    "--json",
  ];
  const failure = result(await cli(args), 5);
  expect(failure.details.results).toHaveLength(1);
  const success = result(await cli(args));
  expect(success.output).toHaveLength(2);
  expect(stored.size).toBe(2);
  expect(success.output[0].id).toBe(failure.details.results[0].id);
});

it("trash scopes entry IDs to the current workspace and checks confirmation before purging", async () => {
  for (const args of [
    ["trash", "delete", "id:f1"],
    ["trash", "empty"],
    ["rm", "/x", "--recursive", "--permanent", "--yes"],
    ["trash", "/"],
  ])
    result(await cli([...args, "--json"]), 2);
  expect(requests).toHaveLength(0);
  handler = (req, res, path, body) => {
    if (path.includes("/lifecycle/"))
      return json(res, {
        spaceId: "ws",
        operation: "restore",
        targetId: "f1",
        targetType: "file",
        name: "sample.pdf",
        entryId: "entry",
        rowVersion: 9,
        planId: "a".repeat(64),
        changed: true,
        fileCount: 1,
        folderCount: 0,
        requiresConfirmation: false,
        access: { gained: 0, lost: 0, upgraded: 0, downgraded: 0 },
      });
    if (req.method === "DELETE" && path.endsWith("/trash/entry")) {
      expect(JSON.parse(body.toString()).expectedRowVersion).toBe(9);
      return json(res, { id: "job", status: "running" });
    }
    if (req.method === "POST" && path.endsWith("/trash"))
      return json(res, {
        id: "entry",
        spaceId: "ws",
        targetId: "f1",
        targetType: "file",
        rowVersion: 9,
        originalPath: "/sample.pdf",
        trashedAt: new Date().toISOString(),
      });
    if (path.includes("/trash"))
      return json(res, {
        items: [
          {
            spaceId: path.split("/spaces/")[1].split("/")[0],
            id: "entry",
            targetType: "file",
            targetId: "f1",
            rowVersion: 9,
          },
        ],
        nextCursor: null,
      });
    if (req.method === "DELETE")
      return json(res, { id: "entry", targetId: "f1", rowVersion: 9 });
    if (path.includes("/folders")) return json(res, {}, 404);
    return json(res, { ...sampleFile, folderId: null });
  };
  expect(result(await cli(["trash", "id:f1", "--json"])).targetId).toBe("f1");
  expect(result(await cli(["trash", "ls", "--json"])).items).toHaveLength(1);
  expect(
    result(await cli(["trash", "restore", "id:f1", "--json"])).targetId,
  ).toBe("f1");
  expect(
    result(await cli(["trash", "delete", "id:f1", "--yes", "--json"])).job_id,
  ).toBeTruthy();
  expect(
    result(await cli(["trash", "empty", "--yes", "--json"])).jobs,
  ).toHaveLength(1);
});

it("issue 80: restore replays the original current-revision precondition", async () => {
  let current = "r1";
  const expected: string[] = [];
  handler = (req, res, path, body) => {
    if (req.method === "POST") {
      expected.push(JSON.parse(body.toString()).expectedCurrentRevisionId);
      current = "restored";
      return json(res, { id: "restored" });
    }
    if (path.includes("/folders")) return json(res, { rows: [], count: 0 });
    if (path.includes("/revisions/old")) return json(res, { id: "old" });
    return json(res, {
      rows: [{ ...sampleFile, currentRevisionId: current }],
      count: 1,
    });
  };
  const args = [
    "version",
    "restore",
    "/" + sampleFile.name,
    "--to",
    "old",
    "--yes",
    "--idempotency-key",
    "same",
    "--json",
  ];
  expect(result(await cli(args)).id).toBe("restored");
  expect(result(await cli(args)).id).toBe("restored");
  expect(expected).toEqual(["r1", "r1"]);
});

it.each([false, true])(
  "issues 27 and 145: completed keyed uploads replay with version guard: %s",
  async (guarded) => {
    await writeFile(join(temp, "source"), "fixture");
    let created = false;
    handler = (req, res, path) => {
      if (req.method === "GET" && path.endsWith("/files/f1"))
        return json(res, { ...sampleFile, name: "upload.txt" });
      if (path === "/signed") return res.end();
      if (path.includes("/upload-sessions"))
        return json(
          res,
          created
            ? {
                id: "up",
                status: "committed",
                targetFileId: "f1",
                committedRevisionId: "r2",
              }
            : {
                id: "up",
                status: path.endsWith("/complete") ? "verified" : "pending",
                upload: { url: base + "/signed", method: "PUT", headers: {} },
              },
        );
      if (
        req.method === "POST" &&
        (path.endsWith("/files") || path.endsWith("/revisions"))
      ) {
        created = true;
        return json(
          res,
          guarded
            ? { id: "r2" }
            : { ...sampleFile, name: "upload.txt", currentRevisionId: "r2" },
        );
      }
      if (path.endsWith("/spaces/ws")) return json(res, { regionId: "reg" });
      if (path.includes("/regions"))
        return json(res, { rows: [{ id: "reg", capabilities: {} }], count: 1 });
      if (path.includes("/folders")) return json(res, { rows: [], count: 0 });
      return json(res, {
        rows:
          created || guarded
            ? [
                {
                  ...sampleFile,
                  name: "upload.txt",
                  ...(created
                    ? { currentRevisionId: "r2", rowVersion: 99 }
                    : {}),
                },
              ]
            : [],
        count: created || guarded ? 1 : 0,
      });
    };
    let token: string | undefined;
    if (guarded) {
      const byPath = result(
        await cli(["version", "token", "/upload.txt", "--json"]),
      );
      expect(byPath).toMatchObject({
        file_id: "f1",
        version: expect.any(String),
      });
      const byId = result(await cli(["version", "token", "id:f1", "--json"]));
      expect(byId).toEqual(byPath);
      token = byPath.version;
    }
    const args = [
      "put",
      "source",
      "/upload.txt",
      "--idempotency-key",
      "same",
      "--json",
      ...(guarded ? ["--force", "--if-version", token!] : []),
    ];
    if (guarded) result(await cli([...args, "--dry-run"]));
    const first = result(await cli(args));
    const second = result(await cli(args));
    expect(first.fileId).toBe("f1");
    expect(second.fileId).toBe(first.fileId);
    expect(second.revisionId).toBe(first.revisionId);
    expect(
      requests.filter(
        (r) =>
          r.method === "POST" &&
          (r.path.endsWith("/files") || r.path.endsWith("/revisions")),
      ),
    ).toHaveLength(1);
    if (guarded) {
      const differentKey = args.map((arg) =>
        arg === "same" ? "new-key" : arg,
      );
      expect(result(await cli(differentKey), 4).code).toBe("VERSION_CONFLICT");
      const changedCondition = [...args];
      changedCondition[changedCondition.indexOf("--if-version") + 1] =
        "different-condition";
      expect(result(await cli(changedCondition), 4).code).toBe(
        "IDEMPOTENCY_CONFLICT",
      );
    }
  },
);
it.each([false, true])(
  "issue 142 new retries deduplicate bytes across temporary sources: stdin=%s",
  async (stdin) => {
    let created = false;
    let unavailable = false;
    handler = (req, res, path) => {
      if (path === "/signed") return res.end();
      if (unavailable && path.endsWith("/upload-sessions/up"))
        return json(res, {}, 503);
      if (path.includes("/upload-sessions"))
        return json(
          res,
          created
            ? {
                id: "up",
                status: "committed",
                targetFileId: "f1",
                committedRevisionId: "r1",
              }
            : {
                id: "up",
                status: path.endsWith("/complete") ? "verified" : "pending",
                upload: { url: base + "/signed", method: "PUT", headers: {} },
              },
        );
      if (
        req.method === "POST" &&
        (path.endsWith("/files") || path.endsWith("/revisions"))
      ) {
        created = true;
        return json(res, { ...sampleFile, name: "draft.txt" });
      }
      if (path.endsWith("/spaces/ws")) return json(res, { regionId: "reg" });
      if (path.includes("/regions"))
        return json(res, { rows: [{ id: "reg", capabilities: {} }], count: 1 });
      if (path.includes("/folders")) return json(res, { rows: [], count: 0 });
      return json(res, {
        rows: created
          ? [
              {
                ...sampleFile,
                name: "draft.txt",
                currentRevisionId: "r2",
                rowVersion: 99,
              },
            ]
          : [],
        count: created ? 1 : 0,
      });
    };

    const args = [
      "new",
      "/draft.txt",
      ...(stdin ? ["--from-stdin"] : ["--content", "fixture"]),
      "--idempotency-key",
      "new-replay",
      "--json",
    ];
    const first = result(await cli(args, {}, temp, "fixture"));
    const preview = await cli([...args, "--dry-run"], {}, temp, "fixture");
    expect(result(preview).target).toBe("/draft.txt");
    expect(preview.stdout).not.toContain("deckflow-new-");
    const second = result(await cli(args, {}, temp, "fixture"));
    expect(second.fileId).toBe(first.fileId);
    expect(second.revisionId).toBe(first.revisionId);
    unavailable = true;
    const failed = result(
      await cli(args, { TMPDIR: temp, TEMP: temp, TMP: temp }, temp, "fixture"),
      5,
    );
    expect(failed.details).toMatchObject({
      source_retained: true,
      resume: `deckflow put --resume ${first.operationId}`,
    });
    unavailable = false;
    const resumed = result(
      await cli(["put", "--resume", first.operationId, "--json"]),
    );
    expect(resumed.revisionId).toBe(first.revisionId);
    const changed = stdin
      ? args
      : args.map((x) => (x === "fixture" ? "changed" : x));
    expect(result(await cli(changed, {}, temp, "changed"), 4).code).toBe(
      "IDEMPOTENCY_CONFLICT",
    );
    expect(
      result(
        await cli(
          args.map((x) => (x === "/draft.txt" ? "/other.txt" : x)),
          {},
          temp,
          "fixture",
        ),
        4,
      ).code,
    ).toBe("IDEMPOTENCY_CONFLICT");
    expect(
      requests.filter((r) => r.method === "POST" && r.path.endsWith("/files")),
    ).toHaveLength(1);
  },
);

it("issue 27: keyed file copies reach backend replay despite existing targets", async () => {
  let created = false;
  const bodies: string[] = [];
  handler = (req, res, path, body) => {
    if (req.method === "POST") {
      if (bodies.length && body.toString() !== bodies[0])
        return json(res, {}, 409);
      bodies.push(body.toString());
      created = true;
      return json(res, { ...sampleFile, id: "copy", name: "copy.pdf" });
    }
    if (path.includes("/folders")) return json(res, { rows: [], count: 0 });
    return json(res, {
      rows: [
        sampleFile,
        ...(created ? [{ ...sampleFile, id: "copy", name: "copy.pdf" }] : []),
      ],
      count: created ? 2 : 1,
    });
  };
  const args = [
    "cp",
    "/" + sampleFile.name,
    "/copy.pdf",
    "--idempotency-key",
    "same",
    "--json",
  ];
  expect(result(await cli(args)).id).toBe("copy");
  expect(result(await cli(args)).id).toBe("copy");
  expect(bodies).toHaveLength(2);
  expect(bodies[0]).toBe(bodies[1]);
  expect(
    result(
      await cli([
        "cp",
        "/" + sampleFile.name,
        "/different.pdf",
        "--idempotency-key",
        "same",
        "--json",
      ]),
      4,
    ).code,
  ).toBe("VERSION_CONFLICT");
});

it("issue 5: get uses the metered download grant and keeps integrity and quota errors", async () => {
  let denied = false;
  let rawReads = 0;
  const grants: { revisionId: string; requestId: string }[] = [];
  handler = (_, res, path, body) => {
    if (path === "/raw") {
      rawReads++;
      return res.end("fixture");
    }
    if (path.endsWith("/download")) {
      grants.push(JSON.parse(body.toString()));
      return denied
        ? json(res, { code: "EGRESS_CREDIT_EXHAUSTED" }, 402)
        : json(res, {
            downloadId: "audit1",
            revisionId: "r1",
            url: base + "/raw",
          });
    }
    if (path.endsWith("/content"))
      return json(res, {
        revisionId: "r1",
        mediaType: "text/plain",
        bytes: 7,
        sha256: hash("fixture"),
      });
    return json(res, { ...sampleFile, folderId: null });
  };
  const downloaded = result(await cli(["get", "id:f1", "allowed", "--json"]));
  expect(downloaded.download_id).toBe("audit1");
  expect(await readFile(join(temp, "allowed"), "utf8")).toBe("fixture");
  expect(grants[0].revisionId).toBe("r1");
  expect(grants[0].requestId).toMatch(/^[a-f0-9-]{36}$/);
  denied = true;
  const error = result(await cli(["get", "id:f1", "denied", "--json"]), 5);
  expect(error.code).toBe("EGRESS_CREDIT_EXHAUSTED");
  expect(rawReads).toBe(1);
  await expect(stat(join(temp, "denied"))).rejects.toMatchObject({
    code: "ENOENT",
  });
});

describe("browser callback authorization", () => {
  for (const { source, preferredSpaceId, mode } of [
    { source: "exchange", preferredSpaceId: "selected_space", mode: undefined },
    { source: "exchange", preferredSpaceId: null, mode: undefined },
    {
      source: "user.self",
      preferredSpaceId: "selected_space",
      mode: undefined,
    },
    { source: "user.self", preferredSpaceId: null, mode: "token" },
  ])
    it(`saves the CLI token and handles ${preferredSpaceId} from ${source} after the local callback`, async () => {
      const env = { DECKFLOW_TOKEN: "", DECKFLOW_WORKSPACE: "" };
      const credentials = join(temp, ".deckflow", "credentials");
      await mkdir(join(temp, ".deckflow"), { recursive: true });
      await writeFile(
        credentials,
        JSON.stringify({
          token: "previous",
          tokenApiRoot: base + "/api",
          spaceId: "saved-space",
        }),
      );
      let exchanges = 0;
      let callbackUrl = "";
      let callbackTask: Promise<void> | undefined;
      handler = (req, res, path, body) => {
        if (path === "/api/user?_full=no") {
          expect(req.headers.authorization).toBe("Bearer cli_new-secret");
          expect(exchanges).toBe(1);
          return json(res, {
            id: "user1",
            preferredSpaceId,
          });
        }
        expect(req.headers.authorization).toBeUndefined();
        const data = JSON.parse(body.toString());
        if (path === "/api/cli/authorizations") {
          expect(data.mode).toBe("token");
          expect(data.state).toMatch(/^[\w-]{43}$/);
          callbackUrl = data.redirectUri + "?state=" + data.state;
          callbackTask = (async () => {
            const invalid = await fetch(data.redirectUri + "?state=wrong");
            expect(invalid.status).toBe(400);
            expect(exchanges).toBe(0);
            expect(JSON.parse(await readFile(credentials, "utf8")).token).toBe(
              "previous",
            );
            const response = await fetch(callbackUrl);
            expect(response.status).toBe(200);
          })();
          return json(res, {
            deviceCode: "d".repeat(43),
            userCode: "ABCDEF1234",
            verificationPath: "/cli/authorize?user_code=ABCDEF1234",
            expiresIn: 600,
            interval: 5,
          });
        }
        if (path === "/api/cli/authorizations/exchange") {
          exchanges++;
          expect(data.deviceCode).toBe("d".repeat(43));
          return json(res, {
            status: "redeemed",
            mode: "token",
            credential: "cli_new-secret",
            userId: "user1",
            ...(source === "exchange" ? { preferredSpaceId } : {}),
            expiredAt: null,
            keyId: "key1",
            scope: "read",
          });
        }
      };
      const run = await cli(
        [
          "auth",
          "login",
          "--no-browser",
          "--json",
          ...(mode ? ["--mode", mode] : []),
        ],
        env,
      );
      await callbackTask;
      expect(result(run)).toMatchObject({
        authenticated: true,
        mode: "token",
        user: { id: "user1" },
      });
      expect(exchanges).toBe(1);
      expect(
        requests.filter((r) => r.path.startsWith("/api/user")),
      ).toHaveLength(source === "exchange" ? 0 : 1);
      expect(run.stderr).toContain(
        preferredSpaceId
          ? "本地默认工作空间：" + preferredSpaceId
          : "尚未设置默认工作空间",
      );
      expect(requests.some((r) => r.path.endsWith("/cancel"))).toBe(false);
      expect(run.stderr).toContain(
        base + "/cli/authorize?user_code=ABCDEF1234",
      );
      expect(run.stdout + run.stderr).not.toContain("new-secret");
      expect(run.stdout + run.stderr).not.toContain("d".repeat(43));
      expect(JSON.parse(await readFile(credentials, "utf8"))).toMatchObject({
        token: "cli_new-secret",
        tokenApiRoot: base + "/api",
      });
      expect(
        result(await cli(["config", "get", "space", "--json"], env)).value,
      ).toBe(preferredSpaceId);
      if (preferredSpaceId) {
        handler = (req, res, path) => {
          expect(req.headers.authorization).toBe("Bearer cli_new-secret");
          expect(path).toMatch(/^\/api\/spaces\/selected_space(\/|$)/);
          if (path === "/api/spaces/selected_space")
            return json(res, { id: preferredSpaceId, name: "Selected" });
          return json(res, { rows: [], count: 0 });
        };
        const listing = await cli(["ls", "/", "--json"], env);
        expect(result(listing).items).toEqual([]);
        expect(JSON.parse(listing.stdout).meta.workspace_id).toBe(
          preferredSpaceId,
        );
      }
      expect((await stat(credentials)).mode & 0o777).toBe(0o600);
      await expect(fetch(callbackUrl)).rejects.toThrow();
    });

  for (const outcome of ["denied", "timeout", "pending", "unsafe-link"])
    it(`preserves credentials and cleans up on ${outcome}`, async () => {
      const credentials = join(temp, ".deckflow", "credentials");
      await mkdir(join(temp, ".deckflow"), { recursive: true });
      const previous = JSON.stringify({
        token: "previous",
        tokenApiRoot: base + "/api",
      });
      await writeFile(credentials, previous);
      let callbackUrl = "";
      let callbackTask: Promise<Response> | undefined;
      handler = (_, res, path, body) => {
        const data = JSON.parse(body.toString());
        if (path === "/api/cli/authorizations") {
          callbackUrl = data.redirectUri + "?state=" + data.state;
          if (outcome !== "timeout" && outcome !== "unsafe-link")
            callbackTask = fetch(callbackUrl);
          return json(res, {
            deviceCode: "d".repeat(43),
            userCode: "ABCDEF1234",
            verificationPath:
              outcome === "unsafe-link"
                ? "https://evil.example/authorize"
                : "/cli/authorize?user_code=ABCDEF1234",
            expiresIn: 600,
            interval: 5,
          });
        }
        if (path.endsWith("/exchange")) return json(res, { status: outcome });
        if (path.endsWith("/cancel")) return json(res, { status: "cancelled" });
      };
      const run = await cli(
        ["auth", "login", "--no-browser", "--json", "--wait-timeout", "500ms"],
        { DECKFLOW_TOKEN: "" },
      );
      await callbackTask;
      expect(result(run, outcome === "unsafe-link" ? 2 : 3).code).toBe(
        {
          denied: "AUTH_DENIED",
          timeout: "AUTH_EXPIRED",
          pending: "AUTH_CALLBACK_FAILED",
          "unsafe-link": "INVALID_AUTH_RESPONSE",
        }[outcome],
      );
      expect(requests.filter((r) => r.path.endsWith("/exchange"))).toHaveLength(
        outcome === "timeout" || outcome === "unsafe-link" ? 0 : 1,
      );
      expect(requests.filter((r) => r.path.endsWith("/cancel"))).toHaveLength(
        1,
      );
      expect(await readFile(credentials, "utf8")).toBe(previous);
      await expect(fetch(callbackUrl)).rejects.toThrow();
    });

  for (const signal of ["SIGINT", "SIGTERM"] as const)
    it(`cancels the remote request and closes its listener on ${signal}`, async () => {
      let callbackUrl = "";
      handler = (_, res, path, body) => {
        if (path.endsWith("/cancel")) return json(res, { status: "cancelled" });
        const data = JSON.parse(body.toString());
        callbackUrl = data.redirectUri + "?state=" + data.state;
        return json(res, {
          deviceCode: "d".repeat(43),
          userCode: "ABCDEF1234",
          verificationPath: "/cli/authorize?user_code=ABCDEF1234",
          expiresIn: 600,
          interval: 5,
        });
      };
      const run = await cli(
        ["auth", "login", "--no-browser", "--json"],
        { DECKFLOW_TOKEN: "" },
        temp,
        undefined,
        (child) => {
          child.stderr!.on("data", (chunk) => {
            if (String(chunk).includes("正在等待浏览器授权"))
              child.kill(signal);
          });
        },
      );
      expect(result(run, 2).code).toBe("CANCELLED");
      expect(requests.filter((r) => r.path.endsWith("/exchange"))).toHaveLength(
        0,
      );
      expect(requests.filter((r) => r.path.endsWith("/cancel"))).toHaveLength(
        1,
      );
      await expect(fetch(callbackUrl)).rejects.toThrow();
    });

  it("retries rate limited redemption after Retry-After without polling pending authorization", async () => {
    let exchanges = 0;
    let firstAttempt = 0;
    let callbackTask: Promise<Response> | undefined;
    handler = (_, res, path, body) => {
      if (path === "/api/cli/authorizations") {
        const data = JSON.parse(body.toString());
        callbackTask = fetch(data.redirectUri + "?state=" + data.state);
        return json(res, {
          deviceCode: "d".repeat(43),
          userCode: "ABCDEF1234",
          verificationPath: "/cli/authorize?user_code=ABCDEF1234",
          expiresIn: 600,
          interval: 5,
        });
      }
      if (path.endsWith("/exchange")) {
        if (++exchanges === 1) {
          firstAttempt = Date.now();
          res.setHeader("Retry-After", "1");
          return json(res, { message: "Limited" }, 429);
        }
        expect(Date.now() - firstAttempt).toBeGreaterThanOrEqual(990);
        return json(res, {
          status: "redeemed",
          mode: "token",
          credential: "cli_new-token",
          userId: "user1",
          expiredAt: "2099-01-01T00:00:00Z",
        });
      }
    };
    const run = await cli(
      ["auth", "login", "--mode", "token", "--no-browser", "--json"],
      { DECKFLOW_TOKEN: "" },
    );
    await callbackTask;
    expect(result(run).authenticated).toBe(true);
    expect(exchanges).toBe(2);
  });

  it("issue 190 keeps the preferred workspace with its original account", async () => {
    handler = (req, res, path) => {
      if (path === "/api/my/spaces") return json(res, []);
      expect(path).toBe("/api/user?_full=no");
      const selected = req.headers.authorization === "Bearer dbk_first";
      return json(
        res,
        selected ? { id: "a", preferredSpaceId: "from_key" } : { id: "b" },
      );
    };
    const env = { DECKFLOW_TOKEN: "", DECKFLOW_WORKSPACE: "" };
    for (const token of ["dbk_first", "dbk_legacy"]) {
      const run = await cli(
        ["auth", "login", "--with-token", "--json"],
        env,
        temp,
        token,
      );
      result(run);
      expect(JSON.parse(run.stdout).meta.workspace_id).toBe(
        token === "dbk_first" ? "from_key" : undefined,
      );
      expect(run.stdout + run.stderr).not.toContain(token);
    }
    expect(result(await cli(["ls", "--json"], env), 2).code).toBe(
      "WORKSPACE_REQUIRED",
    );
    const restored = await cli(
      ["auth", "switch", "--user", "a", "--json"],
      env,
    );
    result(restored);
    expect(JSON.parse(restored.stdout).meta.workspace_id).toBe("from_key");
    expect(requests.map((r) => r.path)).toEqual([
      "/api/user?_full=no",
      "/api/user?_full=no",
      "/api/my/spaces",
    ]);
  });

  it("validates mode options before creating an authorization", async () => {
    expect(
      result(
        await cli(["auth", "login", "--mode", "invalid", "--json"], {
          DECKFLOW_TOKEN: "",
        }),
        2,
      ).code,
    ).toBe("INVALID_ARGUMENT");
    expect(
      result(
        await cli(
          ["auth", "login", "--mode", "token", "--token-stdin", "--json"],
          { DECKFLOW_TOKEN: "" },
        ),
        2,
      ).code,
    ).toBe("INVALID_ARGUMENT");
    expect(requests).toHaveLength(0);
  });
});

it("issue 190 scopes legacy and environment defaults to one instance and identity", async () => {
  const api = base + "/api";
  const a = { DECKFLOW_TOKEN: "", DECKFLOW_WORKSPACE: "" };
  const b = { ...a, DECKFLOW_API_URL: base + "/b", DECKFLOW_TOKEN: "dbk_b" };
  const store = join(temp, ".deckflow", "credentials");
  await mkdir(join(temp, ".deckflow"));
  await writeFile(
    store,
    JSON.stringify({ apiRoot: api, spaceId: "ws_A", token: "dbk_a" }),
  );
  handler = (_, res, path) =>
    path.endsWith("/spaces/ws_A")
      ? json(res, { id: "ws_A" })
      : json(res, { rows: [], count: 0 });
  for (const env of [
    b,
    { ...a, DECKFLOW_TOKEN: "dbk_b" },
    { ...b, DECKFLOW_TOKEN: "dbk_a" },
  ]) {
    for (const args of [["ls"], ["mkdir", "/never"]]) {
      expect(result(await cli([...args, "--json"], env), 2).code).toBe(
        "WORKSPACE_REQUIRED",
      );
    }
  }
  expect(requests.map((r) => r.path)).toEqual([
    "/b/my/spaces",
    "/b/my/spaces",
    "/api/my/spaces",
    "/api/my/spaces",
    "/b/my/spaces",
    "/b/my/spaces",
  ]);
  requests = [];
  result(await cli(["ws", "use", "ws_A", "--json"], b));
  result(await cli(["ls", "--json"], b));
  expect(requests.every((r) => r.path.startsWith("/b/spaces/ws_A"))).toBe(true);
  requests = [];
  result(await cli(["ls", "--json"], a));
  expect(requests.length).toBeGreaterThan(0);
  expect(
    requests.every(
      (r) =>
        r.path === "/api/spaces/ws_A" || r.path.startsWith("/api/spaces/ws_A/"),
    ),
  ).toBe(true);
  const saved = await readFile(store, "utf8");
  expect(saved).not.toContain("dbk_b");
  expect(Object.keys(JSON.parse(saved).workspaceDefaults)).toHaveLength(2);
  await writeFile(store, JSON.stringify({ apiRoot: api, spaceId: "unowned" }));
  requests = [];
  expect(
    result(await cli(["ls", "--json"], { ...a, DECKFLOW_TOKEN: "dbk_new" }), 2)
      .code,
  ).toBe("WORKSPACE_REQUIRED");
  expect(requests.map((r) => r.path)).toEqual(["/api/my/spaces"]);
});

it("issue 217 keeps the switch selector distinct from the server user ID", async () => {
  const api = base + "/api";
  const id = "credential-local";
  const env = { DECKFLOW_TOKEN: "" };
  await mkdir(join(temp, ".deckflow"));
  const store = join(temp, ".deckflow", "credentials");
  const saved = JSON.stringify({
    apiRoot: api,
    accounts: {
      [api]: {
        [id]: { id, token: "dbk_local" },
        other: { id: "other", name: id, token: "dbk_other" },
      },
    },
    activeAccounts: { [api]: id },
  });
  await writeFile(store, saved);
  handler = (_, res) => json(res, { id: "remote-user" });
  const status = result(await cli(["auth", "status", "--json"], env));
  expect(status).toMatchObject({
    user: { id: "remote-user" },
    account_id: id,
    source: "credential-store",
  });
  expect(result(await cli(["auth", "accounts", "--json"], env))).toContainEqual(
    { id, active: true },
  );
  expect(
    result(
      await cli(
        ["auth", "switch", "--user", status.account_id, "--dry-run", "--json"],
        env,
      ),
    ).account_id,
  ).toBe(id);
  expect(
    result(
      await cli(["auth", "status", "--json"], { DECKFLOW_TOKEN: "dbk_env" }),
    ),
  ).toMatchObject({
    account_id: null,
    source: "environment",
    user: { id: "remote-user" },
  });
  expect(await readFile(store, "utf8")).toBe(saved);
});

describe("issue 125 account workflow", () => {
  it("imports, switches and isolates accounts while respecting environment overrides", async () => {
    handler = (req, res, path) => {
      const user = String(req.headers.authorization).replace("Bearer ", "");
      return json(
        res,
        path.includes("/user")
          ? { id: user, name: "Name-" + user }
          : { id: "ws", actor: user },
      );
    };
    const noEnv = { DECKFLOW_TOKEN: "" };
    for (const [flag, token] of [
      ["--with-token", "one"],
      ["--token-stdin", "two"],
    ])
      expect(
        result(await cli(["auth", "login", flag, "--json"], noEnv, temp, token))
          .user.id,
      ).toBe(token);
    expect(result(await cli(["auth", "status", "--json"], noEnv)).user.id).toBe(
      "two",
    );
    expect(
      result(await cli(["auth", "switch", "--user", "one", "--json"], noEnv))
        .account.id,
    ).toBe("one");
    expect(result(await cli(["ws", "info", "--json"], noEnv)).actor).toBe(
      "one",
    );
    const credentials = join(temp, ".deckflow", "credentials"),
      before = await readFile(credentials, "utf8");
    const env = { DECKFLOW_TOKEN: "env-account" };
    expect(result(await cli(["auth", "status", "--json"], env))).toMatchObject({
      source: "environment",
      user: { id: "env-account" },
    });
    expect(
      result(await cli(["auth", "switch", "--user", "two", "--json"], env), 2)
        .code,
    ).toBe("AUTH_ENV_OVERRIDE");
    expect(await readFile(credentials, "utf8")).toBe(before);
    expect(
      result(
        await cli(
          ["auth", "login", "--with-token", "--json"],
          { ...noEnv, DECKFLOW_API_URL: base + "/other" },
          temp,
          "other-account",
        ),
      ).user.id,
    ).toBe("other-account");
    expect(result(await cli(["auth", "status", "--json"], noEnv)).user.id).toBe(
      "one",
    );
    const accounts = await cli(["auth", "accounts", "--json"], noEnv);
    expect(result(accounts)).toHaveLength(2);
    expect(
      result(accounts).every((account: object) => !("token" in account)),
    ).toBe(true);
  });
  it("deprecates mode apikey without creating a key or starting browser authorization", async () => {
    const run = await cli(["auth", "login", "--mode", "apikey", "--json"], {
      DECKFLOW_TOKEN: "",
    });
    expect(result(run, 2).code).toBe("INVALID_ARGUMENT");
    expect(run.stderr).toContain("已弃用");
    expect(requests).toHaveLength(0);
  });
});
it.each([false, true])(
  "issue 125 preserves a legacy credential when adding an account on another instance: %s",
  async (otherInstance) => {
    handler = (req, res, path) => {
      const id = String(req.headers.authorization).replace("Bearer ", "");
      return json(
        res,
        path.includes("/user") ? { id, name: id } : { id: "ws", actor: id },
      );
    };
    await mkdir(join(temp, ".deckflow"), { recursive: true });
    await writeFile(
      join(temp, ".deckflow", "credentials"),
      JSON.stringify({
        apiRoot: base + "/api",
        tokenApiRoot: base + "/api",
        token: "legacy",
        spaceId: "saved",
      }),
    );
    result(
      await cli(
        ["auth", "login", "--with-token", "--json"],
        {
          DECKFLOW_TOKEN: "",
          ...(otherInstance ? { DECKFLOW_API_URL: base + "/other" } : {}),
        },
        temp,
        "new-account",
      ),
    );
    const accounts = result(
      await cli(["auth", "accounts", "--json"], { DECKFLOW_TOKEN: "" }),
    );
    expect(accounts).toHaveLength(otherInstance ? 1 : 2);
    if (otherInstance)
      expect(
        result(await cli(["auth", "status", "--json"], { DECKFLOW_TOKEN: "" }))
          .user.id,
      ).toBe("legacy");
    const old = accounts.find((a: { id: string }) => a.id != "new-account");
    result(
      await cli(["auth", "switch", "--user", old.id, "--json"], {
        DECKFLOW_TOKEN: "",
      }),
    );
    expect(
      result(await cli(["ws", "info", "--json"], { DECKFLOW_TOKEN: "" })).actor,
    ).toBe("legacy");
  },
);
it("issue 125 reports expiry and revokes the active CLI token before clearing it", async () => {
  let revoked = false;
  handler = (req, res, path) => {
    const token = req.headers.authorization;
    if (req.method === "DELETE") {
      revoked = true;
      return json(res, true);
    }
    if (token === "Bearer cli_test" && revoked) return json(res, {}, 401);
    return json(
      res,
      path.includes("/user")
        ? { id: "account", name: "Account" }
        : { expiredAt: "2099-01-01T00:00:00Z" },
    );
  };
  result(
    await cli(
      ["auth", "login", "--with-token", "--json"],
      { DECKFLOW_TOKEN: "" },
      temp,
      "cli_test",
    ),
  );
  expect(
    result(await cli(["auth", "status", "--json"], { DECKFLOW_TOKEN: "" }))
      .expiredAt,
  ).toBe("2099-01-01T00:00:00Z");
  result(
    await cli(["auth", "logout", "--revoke", "--json"], { DECKFLOW_TOKEN: "" }),
  );
  expect(revoked).toBe(true);
  expect(
    result(await cli(["auth", "status", "--json"], { DECKFLOW_TOKEN: "" }), 3)
      .code,
  ).toBe("UNAUTHENTICATED");
  const error = result(
    await cli(["auth", "status", "--json"], { DECKFLOW_TOKEN: "cli_test" }),
    3,
  );
  expect(error.message).toContain("auth login");
});
it("issue 125 never echoes a local opaque credential from backend error diagnostics", async () => {
  const secret = "opaque-private-credential";
  await mkdir(join(temp, ".deckflow"), { recursive: true });
  await writeFile(
    join(temp, ".deckflow", "credentials"),
    JSON.stringify({ token: secret, tokenApiRoot: base + "/api" }),
  );
  handler = (_, res) => json(res, { code: "notLoggedIn", data: [secret] }, 401);
  const run = await cli(["auth", "status", "--json"], { DECKFLOW_TOKEN: "" });
  expect(result(run, 3).code).toBe("UNAUTHENTICATED");
  expect(run.stdout + run.stderr).not.toContain(secret);
});
it("issue 125 refuses a legacy server's shared browser token without saving or exposing it", async () => {
  let callback: Promise<unknown> | undefined;
  handler = (_, res, path, body) => {
    if (path.endsWith("/exchange"))
      return json(res, {
        status: "redeemed",
        mode: "token",
        credential: "user_browser_secret",
        userId: "user",
        expiredAt: "2099-01-01T00:00:00Z",
      });
    const data = JSON.parse(body.toString());
    callback = fetch(data.redirectUri + "?state=" + data.state);
    return json(res, {
      deviceCode: "d".repeat(43),
      userCode: "ABCDEF1234",
      verificationPath: "/cli/authorize?user_code=ABCDEF1234",
      expiresIn: 600,
    });
  };
  const run = await cli(["auth", "login", "--no-browser", "--json"], {
    DECKFLOW_TOKEN: "",
  });
  await callback;
  expect(result(run, 3).code).toBe("UNSUPPORTED_AUTH_SERVER");
  expect(run.stdout + run.stderr).not.toContain("user_browser_secret");
  await expect(
    stat(join(temp, ".deckflow", "credentials")),
  ).rejects.toMatchObject({ code: "ENOENT" });
});

describe("issue 31: historical revisions", () => {
  it.each(["id:f1", "/old.txt"])(
    "reads and downloads the selected revision via %s",
    async (selector) => {
      handler = (req, res, path, body) => {
        if (path === "/bytes") return res.end("old");
        if (path.endsWith("/download")) {
          expect(JSON.parse(body.toString()).revisionId).toBe("r0");
          return json(res, {
            downloadId: "audit-old",
            revisionId: "r0",
            url: base + "/bytes",
          });
        }
        if (path.endsWith("/revisions/r0/content"))
          return json(res, {
            revisionId: "r0",
            mediaType: "text/plain",
            bytes: 3,
            sha256: hash("old"),
            url: base + "/bytes",
          });
        if (path.endsWith("/revisions/r0"))
          return json(res, { id: "r0", name: "old.txt" });
        if (path.endsWith("/files/f1"))
          return json(res, { ...sampleFile, name: "old.txt" });
        if (path.includes("/folders")) return json(res, { rows: [], count: 0 });
        if (path.includes("/files"))
          return json(res, {
            rows: [{ ...sampleFile, name: "old.txt" }],
            count: 1,
          });
      };
      const cat = result(
        await cli(["cat", selector, "--revision", "r0", "--json"]),
      );
      expect(cat.revision).toBe("r0");
      expect(cat.text).toBe("old");
      const get = result(
        await cli(["get", selector, "old-local", "--revision", "r0", "--json"]),
      );
      expect(get.revisionId).toBe("r0");
      expect(get.download_id).toBe("audit-old");
      expect(await readFile(join(temp, "old-local"), "utf8")).toBe("old");
    },
  );

  it("binds historical image previews to the selected revision", async () => {
    handler = (_, res, path) => {
      if (path.endsWith("/files/f1")) return json(res, sampleFile);
      if (path.endsWith("/revisions/r0")) return json(res, { id: "r0" });
      if (path.endsWith("/revisions/r0/content"))
        return json(res, { revisionId: "r0", mediaType: "image/png" });
    };
    const data = result(
      await cli(["view", "id:f1", "--revision", "r0", "--json"]),
    );
    expect(data.revision).toBe("r0");
    expect(data.image.retrieval.params.revisionId).toBe("r0");
    expect(requests.every((r) => r.method === "GET")).toBe(true);
    expect(
      result(
        await cli(["view", "id:f1", "--revision", "r0", "--url", "--json"]),
        2,
      ).code,
    ).toBe("UNSUPPORTED_OPERATION");
  });

  it("binds paginated document preview artifacts to a historical revision", async () => {
    handler = (_, res, path) => {
      if (path.endsWith("/files/f1")) return json(res, sampleFile);
      if (path.endsWith("/revisions/r0")) return json(res, { id: "r0" });
      if (path.endsWith("/revisions/r0/content"))
        return json(res, { revisionId: "r0", mediaType: "application/pdf" });
      if (path.includes("/conversions")) {
        expect(path).toContain("/revisions/r0/");
        return json(res, {
          items: [
            {
              operationId: "old-preview",
              target: "screenshots",
              status: "succeeded",
              outputs: [
                { ordinal: 0, artifactId: "a", mediaType: "image/webp" },
                { ordinal: 1, artifactId: "b", mediaType: "image/webp" },
              ],
            },
          ],
        });
      }
    };
    const data = result(
      await cli([
        "view",
        "id:f1",
        "--revision",
        "r0",
        "--limit",
        "1",
        "--json",
      ]),
    );
    expect(data.revision).toBe("r0");
    expect(data.pages).toHaveLength(1);
    expect(data.pages[0].retrieval.params.revisionId).toBe("r0");
    expect(data.next_cursor).toBeTruthy();
    expect(requests.every((r) => r.method === "GET")).toBe(true);
  });

  it("rejects mismatched revision content before reading bytes or billing a download", async () => {
    handler = (_, res, path) => {
      if (path.endsWith("/files/f1")) return json(res, sampleFile);
      if (path.endsWith("/revisions/r0")) return json(res, { id: "r0" });
      if (path.endsWith("/revisions/r0/content"))
        return json(res, {
          revisionId: "r1",
          mediaType: "text/plain",
          url: base + "/bytes",
        });
    };
    for (const args of [
      ["cat", "id:f1"],
      ["get", "id:f1", "target"],
      ["view", "id:f1"],
    ]) {
      expect(
        result(await cli([...args, "--revision", "r0", "--json"]), 4).code,
      ).toBe("REVISION_MISMATCH");
    }
    expect(
      requests.some((r) => r.path === "/bytes" || r.path.endsWith("/download")),
    ).toBe(false);
  });

  it.each([403, 404, 410])(
    "reports historical revision errors (%s) without falling back",
    async (status) => {
      handler = (_, res, path) => {
        if (path.endsWith("/files/f1")) return json(res, sampleFile);
        if (path.endsWith("/revisions/r0"))
          return json(res, { code: "REVISION_UNAVAILABLE" }, status);
      };
      for (const args of [
        ["cat", "id:f1"],
        ["get", "id:f1", "target"],
        ["view", "id:f1"],
      ]) {
        const run = await cli([...args, "--revision", "r0", "--json"]);
        expect(run.code).not.toBe(0);
        const error = JSON.parse(run.stdout).error;
        expect(error.details.status).toBe(status);
      }
      expect(
        requests.some(
          (r) => r.path.endsWith("/content") || r.path.endsWith("/download"),
        ),
      ).toBe(false);
    },
  );
});

describe("issue 32: diagnostics", () => {
  it("diagnoses identity route restrictions independently without writing state or exposing server responses", async () => {
    handler = (_, res, path) => {
      if (path.split("?")[0].endsWith("/user"))
        return json(
          res,
          {
            code: "forbidden",
            message: "test-token https://secret/?signature=secret",
          },
          403,
        );
      if (path.includes("/my/spaces")) return json(res, []);
      if (path.endsWith("/spaces/ws")) return json(res, { id: "ws" });
    };
    const run = await cli(["doctor", "--json"]);
    expect(run.code, run.stdout).toBe(0);
    const report = JSON.parse(run.stdout).data;
    expect(report.healthy).toBe(true);
    expect(
      report.checks.find((c: { id: string }) => c.id === "identity_api"),
    ).toMatchObject({ status: "warning", code: "IDENTITY_ROUTE_RESTRICTED" });
    expect(run.stdout).not.toContain("test-token");
    expect(run.stdout).not.toContain("signature");
    expect(requests.every((r) => r.method === "GET")).toBe(true);
    expect(await readdir(temp)).toEqual([]);
  });

  it("reports corrupt local configuration while still probing environment credentials", async () => {
    await mkdir(join(temp, ".deckflow"));
    await writeFile(
      join(temp, ".deckflow", "credentials"),
      "secret-invalid-json",
    );
    handler = (_, res) => json(res, {}, 401);
    const run = await cli(["doctor", "--json"]);
    expect(run.code).toBe(1);
    const report = JSON.parse(run.stdout).data;
    expect(report.checks).toHaveLength(8);
    expect(
      report.checks.find((c: { id: string }) => c.id === "config").code,
    ).toBe("CONFIG_UNREADABLE");
    expect(
      report.checks.find((c: { id: string }) => c.id === "identity_api").code,
    ).toBe("UNAUTHENTICATED");
    expect(run.stdout).not.toContain("secret-invalid-json");
  });

  it("reports unsupported APIs and missing workspace permissions independently", async () => {
    handler = (_, res, path) => {
      if (path.split("?")[0].endsWith("/user")) return json(res, {}, 501);
      if (path.includes("/my/spaces")) return json(res, []);
      if (path.endsWith("/spaces/ws")) return json(res, {}, 403);
    };
    const run = await cli(["doctor", "--json"]);
    expect(run.code).toBe(1);
    const checks = JSON.parse(run.stdout).data.checks;
    expect(
      checks.find((c: { id: string }) => c.id === "identity_api").code,
    ).toBe("NOT_IMPLEMENTED");
    expect(
      checks.find((c: { id: string }) => c.id === "workspaces_api").status,
    ).toBe("pass");
    expect(
      checks.find((c: { id: string }) => c.id === "workspace_api").code,
    ).toBe("PERMISSION_DENIED");
  });

  it("rejects unsafe endpoint configuration without making network requests", async () => {
    const run = await cli(["doctor", "--json"], {
      DECKFLOW_API_URL: "https://user:secret@example.com/api?signature=secret",
    });
    expect(run.code).toBe(1);
    expect(
      JSON.parse(run.stdout).data.checks.find(
        (c: { id: string }) => c.id === "api_url",
      ).code,
    ).toBe("INVALID_API_ENDPOINT");
    expect(run.stdout).not.toContain("secret");
    expect(requests).toHaveLength(0);
  });

  it("returns all diagnostic checks with missing endpoint, credentials and workspace", async () => {
    const run = await cli(["doctor", "--json"], {
      DECKFLOW_API_URL: "",
      DECKFLOW_TOKEN: "",
      DECKFLOW_WORKSPACE: "",
    });
    expect(run.code).toBe(1);
    const report = JSON.parse(run.stdout).data;
    expect(report.checks).toHaveLength(8);
    expect(
      report.checks.find((c: { id: string }) => c.id === "workspace").code,
    ).toBe("WORKSPACE_REQUIRED");
    expect(requests).toHaveLength(0);
    expect(await readdir(temp)).toEqual([]);
  });
});

it("issue 129 processing help and capabilities disclose unsupported flags", async () => {
  for (const lang of ["en", "zh"])
    for (const action of ["convert", "render"]) {
      const help = await cli(["--lang", lang, "app", action, "--help"]);
      expect(help.stdout).toContain(
        lang === "en" ? "Currently unsupported" : "当前不支持",
      );
    }
  const caps = result(await cli(["app", "capabilities", "--json"]));
  for (const item of caps.items) {
    expect(item.supports_page_range).toBe(false);
    expect(item.supports_idempotency_key).toBe(false);
  }
  for (const args of [
    ["--pages", "1-2"],
    ["--idempotency-key", "same"],
  ]) {
    handler = (_, res) =>
      json(res, { ...sampleFile, name: "slides.pptx", format: "pptx" });
    const run = await cli([
      "app",
      "render",
      "id:f1",
      "--to",
      "webp",
      ...args,
      "--dry-run",
      "--json",
    ]);
    expect(result(run, 2).code).toBe("UNSUPPORTED_OPERATION");
  }
});

it("manages a published share item using the current row version", async () => {
  handler = (req, res, path, body) => {
    if (path === "/api/spaces/ws/share-pages/page1" && req.method === "GET")
      return json(res, {
        page: { id: "page1", rowVersion: 7 },
        items: [],
        gates: [],
        hasGates: false,
      });
    if (
      path === "/api/spaces/ws/share-pages/page1/items" &&
      req.method === "POST"
    ) {
      expect(JSON.parse(body.toString())).toMatchObject({
        type: "section",
        title: "Overview",
        rowVersion: 7,
      });
      return json(res, { item: { id: "section1" }, rowVersion: 8 });
    }
  };
  expect(
    result(
      await cli([
        "page",
        "item",
        "add",
        "page1",
        "--type",
        "section",
        "--title",
        "Overview",
        "--yes",
        "--json",
      ]),
    ),
  ).toMatchObject({ rowVersion: 8 });
});

it("uploads a tool file and reuses its private task token across processes", async () => {
  const file = join(temp, "image.png");
  await writeFile(file, "image-content");
  let taskToken: string | undefined;
  handler = (req, res, path, body) => {
    if (path === "/api/tools/ocr-media/jobs" && req.method === "POST") {
      taskToken = String(req.headers["job-access-token"]);
      expect(taskToken.length).toBeGreaterThanOrEqual(43);
      expect(req.headers["idempotency-key"]).toBe("stable-key");
      expect(req.headers["content-type"]).toContain("multipart/form-data");
      expect(body.toString()).toContain("image-content");
      return json(
        res,
        {
          data: { job_id: "job1", status: "queued" },
          meta: { poll_after_ms: 2000 },
        },
        202,
      );
    }
    if (path === "/api/tools/ocr-media/jobs/job1") {
      expect(req.headers["job-access-token"]).toBe(taskToken);
      return json(res, {
        data: { job_id: "job1", status: "succeeded" },
        meta: { poll_after_ms: 2000 },
      });
    }
  };
  const created = await cli([
    "app",
    "create",
    "ocr-media",
    file,
    "--idempotency-key",
    "stable-key",
    "--yes",
    "--json",
  ]);
  expect(result(created)).toMatchObject({ data: { job_id: "job1" } });
  expect(created.stdout).not.toContain(taskToken);
  expect(
    result(await cli(["app", "get", "ocr-media", "job1", "--json"])),
  ).toMatchObject({ data: { status: "succeeded" } });
});

it("previews tool submissions without uploading files or saving task secrets", async () => {
  await writeFile(join(temp, "preview.png"), "fixture");
  const run = await cli([
    "app",
    "create",
    "ocr-media",
    "preview.png",
    "--dry-run",
    "--json",
  ]);
  expect(result(run)).toMatchObject({ dryRun: true, operation: "tool.create" });
  expect(requests).toEqual([]);
  expect(await readdir(temp)).not.toContain("deckflow");
});

it("issue 146 rejects explicitly empty app keys before any write or preview", async () => {
  for (const args of [
    ["app", "create", "ocr-media", "missing.png"],
    ["app", "batch", "ocr-media"],
    ["app", "delivery", "ocr-media", "job1"],
  ])
    for (const flag of ["--dry-run", "--yes"]) {
      expect(
        result(await cli([...args, "--idempotency-key=", flag, "--json"]), 2)
          .code,
      ).toBe("INVALID_ARGUMENT");
    }
  expect(requests).toEqual([]);
});

it("issues 144 and 147 validate explicit app inputs before confirmation", async () => {
  await writeFile(join(temp, "image.png"), "fixture");
  const input = JSON.stringify({
    jobs: [{ file: "image.png" }, { file: "missing.png" }],
  });
  await writeFile(join(temp, "jobs.json"), input);
  for (const flag of ["--dry-run", "--yes"]) {
    for (const args of [
      ["app", "create", "ocr-media", "missing.png"],
      ["--no-input", "app", "batch", "ocr-media", "--input", "jobs.json"],
      ["app", "batch", "ocr-media", "--input", "-", "--no-input"],
    ]) {
      const run = await cli([...args, flag, "--json"], {}, temp, input);
      expect(result(run, 2).code).toBe("ENOENT");
    }
    const directory = await cli([
      "app",
      "create",
      "ocr-media",
      ".",
      flag,
      "--json",
    ]);
    expect(result(directory, 2).code).toBe("INVALID_ARGUMENT");
  }
  expect(requests).toEqual([]);
  expect(await readdir(temp)).not.toContain("deckflow");
});

it("keeps task credentials stable when replaying the same submission", async () => {
  const file = join(temp, "image.png");
  await writeFile(file, "content");
  const tokens: unknown[] = [];
  handler = (req, res, path) => {
    if (path === "/api/tools/ocr-media/jobs") {
      tokens.push(req.headers["job-access-token"]);
      return json(
        res,
        {
          data: { job_id: "job1", status: "queued" },
          meta: { poll_after_ms: 2000 },
        },
        202,
      );
    }
  };
  const args = [
    "app",
    "create",
    "ocr-media",
    file,
    "--idempotency-key",
    "replay-key",
    "--yes",
    "--json",
  ];
  result(await cli(args));
  result(await cli(args));
  expect(tokens).toHaveLength(2);
  expect(tokens[0]).toBe(tokens[1]);
});

describe("document sharing", () => {
  const filePath = "/api/spaces/ws/files/f1";
  const links = "/api/spaces/ws/temporary-links";
  const planId = "a".repeat(64);
  const link = {
    id: "tl1",
    fileId: "f1",
    label: "张 总",
    url: "https://example.net/t/key1",
    expiresAt: "2027-01-01T00:00:00Z",
    allowDownload: true,
    allowFeedback: true,
    mine: true,
  };
  it("lists by default, creates by label and confirms scoped revocation without falling back to the old route", async () => {
    let rows = [
      { ...link, id: "other", mine: false },
      { ...link, id: "legacy", label: null as string | null },
    ];
    handler = (req, res, path, body) => {
      if (path === filePath) return json(res, sampleFile);
      expect(req.method).toBe("POST");
      expect([links + "/review", links + "/apply"]).toContain(path);
      const input = JSON.parse(body.toString());
      const applied = path.endsWith("/apply");
      const selected = rows.filter(
        (r) =>
          (input.scope === "all" || r.mine) &&
          (!input.id || input.id === r.id) &&
          (!input.label || input.label === r.label),
      );
      const requiresConfirmation =
        input.operation === "disable" && selected.length > 1;
      const response = {
        ...input,
        spaceId: "ws",
        planId,
        rows: selected,
        changed: false,
        requiresConfirmation,
      };
      if (applied) expect(input.planId).toBe(planId);
      if (input.operation === "list") {
        expect(applied).toBe(false);
        return json(res, response);
      }
      if (input.operation === "create") {
        expect(input).toMatchObject({
          scope: "mine",
          ttl: 3,
          label: "张 总",
          allowDownload: true,
          allowFeedback: true,
        });
        if (applied && !selected.length) rows.push(link);
        return json(res, {
          ...response,
          changed: !selected.length,
          rows: applied ? [link] : selected,
        });
      }
      if (applied) {
        expect(input.confirmed).toBe(requiresConfirmation);
        rows = rows.filter((r) => !selected.includes(r));
      }
      return json(res, {
        ...response,
        changed: !!selected.length,
        deletedCount: selected.length,
      });
    };
    expect(result(await cli(["share", "f1", "--json"]))).toMatchObject({
      operation: "temporaryLink.list",
      scope: "all",
      count: 2,
    });
    expect(result(await cli(["share", "--list", "--json"]))).toMatchObject({
      scope: "mine",
      count: 1,
    });
    const args = ["share", "id:f1", "--ttl", "3h", "--download", "--feedback"];
    expect(
      result(await cli([...args, "--label", "张 总", "--json"])),
    ).toMatchObject({
      operation: "temporaryLink.create",
      id: "tl1",
      doc_id: "f1",
      url: link.url,
      expires_at: link.expiresAt,
      label: "张 总",
      allow_download: true,
      allow_feedback: true,
      changed: true,
    });
    expect((await cli([...args, "张 总"])).stdout).toBe(link.url + "\n");
    const off = ["share", "f1", "--off"];
    expect(result(await cli([...off, "--dry-run", "--json"]))).toMatchObject({
      operation: "temporaryLink.disable",
      scope: "mine",
      requires_confirmation: true,
      impact: { count: 2 },
    });
    expect((await cli([...off, "--no-input"])).code).toBe(2);
    expect(rows).toHaveLength(3);
    for (const count of [1, 0]) {
      expect(
        result(await cli([...off, "--id", "legacy", "--json"])),
      ).toMatchObject({ scope: "mine", deleted_count: count });
    }
    expect(rows.map((r) => r.id)).toEqual(["other", "tl1"]);
    expect(result(await cli([...off, "张 总", "--json"]))).toMatchObject({
      deleted_count: 1,
    });
    expect(rows.map((r) => r.id)).toEqual(["other"]);
    expect(result(await cli([...off, "--json"]))).toMatchObject({
      deleted_count: 0,
    });
    const all = result(await cli([...off, "--all", "--dry-run", "--json"]));
    expect(
      result(
        await cli([
          ...off,
          "--all",
          "--yes",
          "--plan",
          all.action_id,
          "--json",
        ]),
      ),
    ).toMatchObject({ scope: "all", deleted_count: 1 });
    expect(rows).toHaveLength(0);
    expect(requests.some((r) => r.path.endsWith("/disable"))).toBe(false);
  });
  it("rejects invalid and conflicting flags locally and keeps stdout empty", async () => {
    for (const flags of [
      ["--ttl", "6h"],
      ["--label", "x".repeat(65)],
      ["--ttl", "0h"],
      ["--ttl", "24"],
      ["--off", "--ttl=24h"],
      ["--off", "--label", "x", "--id", "legacy"],
      ["--off", "--label", "x", "--all"],
      ["--ttl", "24h"],
      ["--download"],
      ["--feedback"],
      ["--list"],
      ["--id", "legacy"],
      ["--download", "--off"],
      ["--feedback", "--off"],
      ["--devices", "3"],
      ["--password", "private"],
      ["--all"],
      ["--revision", "1"],
      ["--reset"],
      ["--extend"],
      ["--renew"],
      ["f2", "f3"],
    ]) {
      const run = await cli(["share", "f1", ...flags, "--json"]);
      expect(run.code, flags.join(" ")).toBe(2);
      expect(run.stdout).toBe("");
      expect(JSON.parse(run.stderr).error.code).toBe("INVALID_ARGUMENT");
    }
    expect(requests).toEqual([]);
  });
  it("protects old commands including options before operands", async () => {
    for (const [args, hint] of [
      [["tool", "list"], "deckflow app"],
      [["temp-link", "delete", "f1", "t1"], "deckflow share"],
      [["share", "list"], "page ls"],
      [["share", "create", "--title", "X"], "page create"],
      [["--ws", "ws", "share", "--ttl", "3h", "item", "get", "x"], "page item"],
      [["share", "--", "get"], "page info"],
    ] as const) {
      const run = await cli([...args]);
      expect(run.code).toBe(2);
      expect(run.stderr).toContain(hint);
    }
    expect(requests).toEqual([]);
  });
  it("uses remote paths, previews without writes and supports reserved IDs via id:", async () => {
    handler = (_, res, path, body) => {
      if (path === links + "/review")
        return json(res, {
          ...JSON.parse(body.toString()),
          spaceId: "ws",
          planId,
          changed: true,
          requiresConfirmation: false,
          rows: [],
        });
      if (path.startsWith("/api/spaces/ws/folders?"))
        return json(res, { rows: [], count: 0 });
      if (path.startsWith("/api/spaces/ws/files?"))
        return json(res, { rows: [sampleFile], count: 1 });
      if (path.endsWith("/files/list"))
        return json(res, { ...sampleFile, id: "list" });
    };
    for (const [doc, id] of [
      ["/" + sampleFile.name, "f1"],
      ["id:list", "list"],
    ]) {
      expect(
        result(await cli(["share", doc, "private", "--dry-run", "--json"])),
      ).toMatchObject({ doc_id: id, dry_run: true, ttl: 24 });
    }
    expect(
      requests.every((r) => r.method === "GET" || r.path === links + "/review"),
    ).toBe(true);
  });
  it("does not retry an uncertain creation and redacts tokens in diagnostics", async () => {
    handler = (_, res, path, body) =>
      path === links + "/review"
        ? json(res, {
            ...JSON.parse(body.toString()),
            spaceId: "ws",
            planId,
            changed: true,
            requiresConfirmation: false,
            rows: [],
          })
        : path === filePath
          ? json(res, sampleFile)
          : json(
              res,
              {
                code: "FAILED",
                data: { message: "https://example.net/t/do-not-log" },
              },
              503,
            );
    const run = await cli(["share", "f1", "private", "--json"]);
    expect(run.code).toBe(5);
    expect(run.stdout).toBe("");
    expect(run.stderr).not.toContain("do-not-log");
    expect(JSON.parse(run.stderr).error.retryable).toBe(true);
    expect(JSON.parse(run.stderr).ok).toBe(false);
    expect(requests.filter((r) => r.path === links + "/apply")).toHaveLength(1);
  });
  it("reports permission and missing-document failures without a success URL", async () => {
    for (const status of [403, 404]) {
      handler = (_, res) => json(res, {}, status);
      const run = await cli(["share", "f1"]);
      expect(run.stdout).toBe("");
      expect(run.code).toBe(status === 403 ? 3 : 4);
    }
    expect(requests.every((r) => r.method === "GET")).toBe(true);
  });
});

describe("pages", () => {
  const path = "/api/spaces/ws/share-pages/p1";
  const page = {
    id: "p1",
    slug: "example",
    title: "Research",
    description: "Original",
    rowVersion: 7,
  };
  it("keeps draft status and carries forward versions when adding multiple files", async () => {
    let v = 1;
    handler = (req, res, url, body) => {
      if (req.method === "GET") return json(res, sampleFile);
      const obj = JSON.parse(body.toString());
      if (url === "/api/spaces/ws/share-pages") {
        expect(obj).toMatchObject({
          title: "AI Research",
          presentation: { theme: "#ffffff", lifecycle: "draft" },
        });
        return json(res, {
          ...page,
          rowVersion: v,
          presentation: obj.presentation,
        });
      }
      expect(url).toBe(path + "/items");
      expect(obj).toEqual({ type: "document", fileId: "f" + v, rowVersion: v });
      return json(res, { item: { id: "i" + v }, rowVersion: ++v });
    };
    const r = result(
      await cli(
        [
          "page",
          "create",
          "AI Research",
          "--files",
          "f1,f2,f1",
          "--input",
          "-",
          "--yes",
          "--json",
        ],
        {},
        temp,
        JSON.stringify({
          presentation: { theme: "#ffffff", lifecycle: "live" },
        }),
      ),
    );
    expect(r.presentation.lifecycle).toBe("draft");
    expect(r.results).toHaveLength(2);
    expect(v).toBe(3);
  });
  it("updates lifecycle, edits fields and manages document references using rowVersion", async () => {
    const writes: unknown[] = [];
    handler = (req, res, url, body) => {
      if (url.endsWith("/files/f1")) return json(res, sampleFile);
      if (req.method === "GET")
        return json(res, {
          page,
          items: [{ id: "it1", type: "document", fileId: "f1" }],
        });
      writes.push([req.method, url, JSON.parse(body.toString())]);
      return json(res, { ok: true });
    };
    for (const args of [
      ["add", "p1", "f1"],
      ["remove", "p1", "id:f1"],
      ["edit", "p1", "--title", "New"],
      ["publish", "p1"],
      ["unpublish", "p1"],
      ["item", "reorder", "p1", "--input", "-"],
      ["delete", "p1"],
    ]) {
      result(
        await cli(
          ["page", ...args, "--yes", "--json"],
          {},
          temp,
          '{"itemIds":["it1"]}',
        ),
      );
    }
    expect(writes).toEqual([
      [
        "POST",
        path + "/items",
        { type: "document", fileId: "f1", rowVersion: 7 },
      ],
      ["DELETE", path + "/items/it1", { rowVersion: 7 }],
      ["PUT", path, { title: "New", rowVersion: 7 }],
      ["PUT", path, { rowVersion: 7, presentation: { lifecycle: "live" } }],
      ["PUT", path, { rowVersion: 7, presentation: { lifecycle: "paused" } }],
      ["POST", path + "/items/reorder", { rowVersion: 7, itemIds: ["it1"] }],
      ["DELETE", path, { rowVersion: 7 }],
    ]);
  });
  it("supports page lookup, URL, list, item lookup and dry run", async () => {
    handler = (_, res, url) =>
      json(
        res,
        url === path
          ? { page, items: [{ id: "i1", title: "First" }] }
          : { rows: [page] },
      );
    const run = (...args: string[]) =>
      cli(["page", ...args, "--json"]).then((r) => result(r));
    expect((await run("info", "p1")).page).toEqual(page);
    expect((await run("open", "p1", "--url")).url).toBe(
      base + "/web/share/example",
    );
    expect((await run("ls")).rows).toHaveLength(1);
    expect((await run("item", "get", "p1", "i1")).title).toBe("First");
    expect(await run("item", "list", "p1")).toHaveLength(1);
    expect(
      (await run("edit", "p1", "--title", "new", "--dry-run")).dryRun,
    ).toBe(true);
    expect(requests.every((r) => r.method === "GET")).toBe(true);
  });
  it("preserves --input in either order with --no-input and reports version conflicts", async () => {
    let updates = 0;
    handler = (req, res, url, body) => {
      if (req.method === "GET") return json(res, { page, items: [] });
      expect(url).toBe(path);
      expect(JSON.parse(body.toString())).toEqual({
        title: "new",
        description: "test",
        rowVersion: 7,
      });
      updates++;
      return json(res, {}, 409);
    };
    for (const flags of [
      ["--input", "-", "--no-input"],
      ["--no-input", "--input", "-"],
    ]) {
      const run = await cli(
        ["page", "edit", "p1", ...flags, "--title", "new", "--yes", "--json"],
        {},
        temp,
        '{"title":"original","description":"test"}',
      );
      expect(result(run, 4).code).toBe("VERSION_CONFLICT");
    }
    expect(updates).toBe(2);
    result(
      await cli(
        ["page", "edit", "p1", "--input", "-", "--yes", "--json"],
        {},
        temp,
        "invalid",
      ),
      2,
    );
    expect(updates).toBe(2);
  });
  it("reports progress when a draft's batch is only partially added", async () => {
    let added = 0;
    handler = (req, res, url) => {
      if (req.method === "GET") return json(res, sampleFile);
      if (url.endsWith("/share-pages")) return json(res, page);
      return ++added === 1
        ? json(res, { item: { id: "i1" }, rowVersion: 8 })
        : json(res, {}, 409);
    };
    const error = result(
      await cli([
        "page",
        "create",
        "Draft",
        "--files",
        "f1,f2,f3",
        "--yes",
        "--json",
      ]),
      10,
    );
    expect(error.details.id).toBe("p1");
    expect(error.details.results).toMatchObject([
      { ok: true },
      { ok: false },
      { ok: false, error: { code: "NOT_ATTEMPTED" } },
    ]);
    expect(added).toBe(2);
  });
  it("avoids ambiguous removal, silent publication and waiting on stdin", async () => {
    handler = (_, res, url) =>
      json(res, url === path ? { page, items: [] } : sampleFile);
    result(await cli(["page", "edit", "p1", "--json"]), 2);
    expect(requests).toHaveLength(0);
    result(
      await cli(
        ["page", "edit", "p1", "--input", "-", "--json", "--yes"],
        {},
        temp,
        '{"status":"active"}',
      ),
      2,
    );
    result(await cli(["page", "remove", "p1", "f1", "--yes", "--json"]), 2);
    expect(requests.every((r) => r.method === "GET")).toBe(true);
  });
});

describe("workspace albums", () => {
  it("maps album and subscriber operations without changing access policy", async () => {
    handler = (_, res) => json(res, { title: "Weekly" });
    for (const args of [
      ["ls"],
      ["publish", "a1"],
      ["unpublish", "a1"],
      ["subscribe", "a1"],
      ["subscribers", "a1"],
      ["delete", "a1"],
    ]) {
      result(await cli(["album", ...args, "--yes", "--json"]));
    }
    expect(requests.map((r) => [r.method, r.path.split("?")[0]])).toEqual([
      ["GET", "/api/spaces/ws/albums"],
      ["POST", "/api/spaces/ws/albums/a1/resume"],
      ["POST", "/api/spaces/ws/albums/a1/pause"],
      ["POST", "/api/albums/a1/subscribe"],
      ["GET", "/api/spaces/ws/albums/a1/subscriptions"],
      ["GET", "/api/spaces/ws/albums/a1"],
      ["DELETE", "/api/spaces/ws/albums/a1"],
    ]);
  });
  it("validates remote sources and never substitutes active creation or administrator revocation", async () => {
    const folder = { id: "d1", name: "research", parentId: null };
    handler = (_, res, url) =>
      json(
        res,
        url.endsWith("/folders/d1")
          ? folder
          : url.includes("/folders?")
            ? { rows: [folder], count: 1 }
            : { rows: [sampleFile], count: 1 },
      );
    const create = [
      "album",
      "create",
      "AI Weekly",
      "--yes",
      "--json",
      "--source",
    ];
    result(await cli([...create, "./research"]), 2);
    expect(requests).toEqual([]);
    for (const source of ["/research", "id:d1"]) {
      expect(result(await cli([...create, source, "--dry-run"]))).toMatchObject(
        { folderId: "d1", draft: true, supported: false },
      );
    }
    expect(result(await cli([...create, "id:d1"]), 2).code).toBe(
      "UNSUPPORTED_OPERATION",
    );
    expect(
      result(await cli(["album", "unsubscribe", "a1", "--yes", "--json"]), 2)
        .code,
    ).toBe("UNSUPPORTED_OPERATION");
    expect(requests.every((r) => r.method === "GET")).toBe(true);
  });
});

it("discovers app IDs and capability examples from help without authentication", async () => {
  for (const [lang, heading, ocr, asr] of [
    ["zh", "可用的 app-id：", "图片和视频文字识别", "音频和视频语音转写"],
    [
      "en",
      "Available app IDs:",
      "Text recognition from images and videos",
      "Speech transcription from audio and videos",
    ],
  ]) {
    const run = await cli(["app", "--help", "--lang", lang], {
      DECKFLOW_TOKEN: "",
    });
    expect(run.code).toBe(0);
    for (const text of [
      heading,
      ocr,
      asr,
      "deckflow app capabilities ocr-media",
      "deckflow app capabilities asr-media",
    ])
      expect(run.stdout).toContain(text);
  }
  expect(requests).toHaveLength(0);
});

it("keeps the app SDK contract for capabilities, batch, list, delivery and format requests", async () => {
  const prefix = "/api/tools/ocr";
  const token = "private-job-token";
  await writeFile(join(temp, "a.png"), "sample-upload");
  handler = (req, res, url, body) => {
    if (url === prefix + "/jobs/batch") {
      expect(req.headers["job-access-token"]).toBe(token);
      expect(body.toString()).toContain("sample-upload");
      return json(res, { data: { job_ids: ["j1", "j2"] } });
    }
    if (url === prefix + "/jobs/j1/delivery") {
      expect(req.headers["job-access-token"]).toBe(token);
      return json(res, { data: { job_id: "j1" } });
    }
    if (url === prefix + "/format-interest") {
      expect(JSON.parse(body.toString())).toMatchObject({
        extension: ".abc",
        event: "unsupported_format_selected",
      });
      res.writeHead(204).end();
      return;
    }
    if (url === prefix) return json(res, { data: { tool_id: "ocr" } });
    if (url.startsWith(prefix + "/jobs?")) {
      const params = new URL(url, base).searchParams;
      expect(params.get("cursor")).toBe("next");
      expect(params.get("spaceId")).toBe("ws");
      return json(res, { data: [] });
    }
  };
  for (const args of [
    ["capabilities", "ocr"],
    ["batch", "ocr", "--input", "-", "--no-input"],
    ["list", "ocr", "--cursor", "next"],
    ["delivery", "ocr", "j1"],
    ["format-interest", "ocr", ".abc"],
  ]) {
    const run = await cli(
      ["app", ...args, "--yes", "--json"],
      args[0] === "batch" ? { DECKFLOW_JOB_TOKEN: token } : {},
      temp,
      '{"jobs":[{"file":"a.png"},{"file":"a.png"}]}',
    );
    result(run);
    expect(run.stdout + run.stderr).not.toContain(token);
  }
  expect(requests).toHaveLength(5);
});
it("previews workspace deletion by default and requires matching confirmation", async () => {
  const bodies: unknown[] = [];
  handler = (_req, res, _path, body) => {
    if (body.length) bodies.push(JSON.parse(body.toString()));
    if (_req.method === "POST" && _path.endsWith("/deletion"))
      return json(res, {
        spaceId: "ws",
        state: "pending_deletion",
        requestId: "req",
        deadline: "2027-01-15T00:00:00Z",
        blockers: [],
      });
    return json(res, { state: "active", blockers: [] });
  };
  result(await cli(["ws", "rm", "ws", "--json"]));
  for (const flags of [
    ["--yes"],
    ["--confirm", "ws"],
    ["--ws", "other", "--yes", "--confirm", "ws"],
    ["--confirm", "wrong", "--yes"],
  ]) {
    expect(
      (await cli(["ws", "rm", "ws", ...flags, "--no-input", "--json"])).code,
    ).toBe(2);
  }
  const mismatch = await cli([
    "ws",
    "rm",
    "ws",
    "--confirm",
    "another",
    "--json",
  ]);
  expect(mismatch.code).not.toBe(0);
  result(
    await cli([
      "ws",
      "rm",
      "ws",
      "--confirm",
      "ws",
      "--yes",
      "--waive-units",
      "7000",
      "--idempotency-key",
      "once",
      "--json",
    ]),
  );
  result(await cli(["ws", "deletion-status", "ws", "--json"]));
  result(await cli(["ws", "cancel-deletion", "ws", "req", "--json"]));
  expect(requests.map((r) => r.method + " " + r.path)).toEqual([
    "GET /api/spaces/ws/deletion/preflight",
    "POST /api/spaces/ws/deletion",
    "GET /api/spaces/ws/deletion",
    "POST /api/spaces/ws/deletion/cancel",
  ]);
  expect(bodies).toEqual([
    { requestKey: "once", waiveUnits: "7000" },
    { requestId: "req" },
  ]);
});

it.each(["file", "folder"])(
  "issue 149 trash never falls back to legacy deletion for %s",
  async (kind) => {
    let server = "legacy";
    handler = (req, res, path, body) => {
      if (req.method === "DELETE")
        throw Error("Legacy deletion must never be called");
      if (req.method === "POST") {
        expect(path).toBe("/api/spaces/ws/trash");
        if (server === "legacy") return json(res, {}, 404);
        if (server === "unknown")
          return json(res, { id: "old_job", status: "queued" });
        expect(JSON.parse(body.toString())).toMatchObject({
          targetType: kind,
          targetId: kind === "file" ? "f1" : "dir",
          expectedRowVersion: 1,
        });
        return json(res, {
          id: "entry",
          spaceId: "ws",
          targetId: kind === "file" ? "f1" : "dir",
          targetType: kind,
          originalPath: "/object",
          trashedAt: new Date().toISOString(),
        });
      }
      if (kind === "file" && path.includes("/folders/f1"))
        return json(res, {}, 404);
      if (kind === "folder" && path.includes("/files/dir"))
        return json(res, {}, 404);
      if (path.includes("/folders"))
        return json(
          res,
          kind === "folder"
            ? { id: "dir", name: "object", rowVersion: 1, parentId: null }
            : { rows: [], count: 0 },
        );
      return json(res, { ...sampleFile, rowVersion: 1, folderId: null });
    };
    const args = [
      "trash",
      kind === "file" ? "id:f1" : "id:dir",
      "--recursive",
      "--json",
    ];
    expect(result(await cli(args), 2).code).toBe("UNSUPPORTED_OPERATION");
    server = "unknown";
    expect(result(await cli(args), 5).code).toBe("INVALID_TRASH_RESPONSE");
    server = "new";
    expect(result(await cli(args)).id).toBe("entry");
    expect(requests.every((r) => r.method !== "DELETE")).toBe(true);
  },
);

describe("issue 152: preview coverage and snapshot pagination", () => {
  let ordinals: number[], active: string, known: boolean, denied: boolean;
  beforeEach(() => {
    ordinals = [0, 2];
    active = "r1";
    known = true;
    denied = false;
    handler = (req, res, path) => {
      if (denied && path.includes("/revisions/")) return json(res, {}, 403);
      if (path.endsWith("/content"))
        return json(res, {
          mediaType: "application/pdf",
          revisionId: path.includes("/revisions/r1/") ? "r1" : active,
        });
      if (path.includes("/conversions"))
        return json(res, {
          items: [
            {
              operationId: "op",
              revisionId: "r1",
              target: "screenshots",
              status: "succeeded",
              outputs: ordinals.map((ordinal) => ({
                ordinal,
                artifactId: "a" + ordinal,
                mediaType: "image/webp",
              })),
            },
          ],
        });
      if (path.endsWith("/revisions/r1"))
        return json(res, {
          id: "r1",
          documentMetadata: known
            ? {
                report: {
                  results: {
                    "pdf.page_count": { status: "resolved", value: 3 },
                  },
                },
              }
            : undefined,
        });
      if (path.includes("/folders")) return json(res, { rows: [], count: 0 });
      const row = { ...sampleFile, currentRevisionId: active };
      return json(
        res,
        path.endsWith("/files/f1") ? row : { rows: [row], count: 1 },
      );
    };
  });
  it("saves authorized WebP pages without overwriting existing targets", async () => {
    const prior = handler;
    const bytes = Buffer.from(
      "UklGRiIAAABXRUJQVlA4IBYAAAAwAQCdASoBAAEADsD+JaQAA3AAAAAA",
      "base64",
    );
    handler = (req, res, path, body) => {
      if (path === "/image") {
        res.end(bytes);
        return;
      }
      if (path.includes("/outputs/"))
        return json(res, {
          operationId: "op",
          revisionId: "r1",
          artifactId: path.split("/outputs/")[1].split("/")[0],
          url: base + "/image",
          mediaType: "image/webp",
          bytes: bytes.length,
          sha256: hash(bytes),
          deliveryStatus: { deliverable: true },
        });
      return prior(req, res, path, body);
    };
    const args = [
      "view",
      "id:f1",
      "--revision",
      "r1",
      "--page",
      "1",
      "--output",
      "p.webp",
      "--json",
    ];
    expect(result(await cli(args)).pages[0]).toMatchObject({
      width: 1,
      height: 1,
      local_path: expect.stringContaining(join(temp, "p.webp")),
    });
    await writeFile(join(temp, "p.webp"), "original");
    expect((await cli(args)).code).not.toBe(0);
    expect(await readFile(join(temp, "p.webp"), "utf8")).toBe("original");
    const group = result(
      await cli([
        "view",
        "id:f1",
        "--pages",
        "1-3",
        "--output",
        "pages",
        "--json",
      ]),
    );
    expect(group.coverage).toEqual([1, 3]);
    expect(await readFile(join(temp, "pages", "page-0003.webp"))).toEqual(
      bytes,
    );
  });
  for (const historical of [false, true]) {
    it(`reports missing first, middle and tail pages (${historical ? "historical" : "current"})`, async () => {
      const args = [
        "view",
        "/" + sampleFile.name,
        ...(historical ? ["--revision", "r1"] : []),
      ];
      for (const missing of [1, 2, 3]) {
        ordinals = [0, 1, 2].filter((x) => x + 1 !== missing);
        const data = result(await cli([...args, "--pages", "1-3", "--json"]));
        expect(data).toMatchObject({
          status: "partial",
          requested: { from: 1, to: 3 },
          coverage: ordinals.map((x) => x + 1),
          missing: [{ from: missing, to: missing }],
          total_pages: 3,
          next_cursor: null,
          revision: "r1",
        });
        expect(data.pages.map((x: { page: number }) => x.page)).toEqual(
          ordinals.map((x) => x + 1),
        );
        for (const page of data.pages)
          expect(page.retrieval.params.revisionId).toBe("r1");
        expect(
          result(await cli([...args, "--page", String(missing), "--json"]), 2)
            .code,
        ).toBe("PREVIEW_NOT_AVAILABLE");
      }
      expect(
        result(await cli([...args, "--page", "4", "--json"]), 2).code,
      ).toBe("INVALID_ARGUMENT");
      ordinals = [0, 1, 2];
      expect(
        result(await cli([...args, "--pages", "1-3", "--json"])),
      ).toMatchObject({ status: "ready", missing: [] });
      expect(requests.every((x) => x.method === "GET")).toBe(true);
      expect(requests.some((x) => /download|artifact/.test(x.path))).toBe(
        false,
      );
    });
  }
  it("keeps coverage separate from batches and pins the authorized revision", async () => {
    for (const group of [
      [0, 2],
      [0, 1, 2],
    ]) {
      ordinals = group;
      active = "r1";
      const args = [
        "view",
        "/" + sampleFile.name,
        "--pages",
        "1-3",
        "--limit",
        "1",
        "--json",
      ];
      let data = result(await cli(args));
      const observed = [];
      while (true) {
        expect(data.coverage).toEqual(group.map((x) => x + 1));
        expect(data.missing).toEqual(
          group.length === 3 ? [] : [{ from: 2, to: 2 }],
        );
        expect(data.status).toBe(group.length === 3 ? "ready" : "partial");
        expect(data.revision).toBe("r1");
        observed.push(data.pages[0].page);
        if (!data.next_cursor) break;
        active = "r2";
        data = result(await cli([...args, "--cursor", data.next_cursor]));
      }
      expect(observed).toEqual(group.map((x) => x + 1));
    }
  });
  it("rejects replaced outputs, changed selection, workspace, credential and revoked access", async () => {
    const args = [
      "view",
      "/" + sampleFile.name,
      "--pages",
      "1-3",
      "--limit",
      "1",
      "--json",
    ];
    const cursor = result(await cli(args)).next_cursor;
    const more = [...args, "--cursor", cursor];
    ordinals = [0, 1, 2];
    expect(result(await cli(more), 2).code).toBe("INVALID_ARGUMENT");
    ordinals = [0, 2];
    expect(
      result(await cli(more, { DECKFLOW_WORKSPACE: "other" }), 2).code,
    ).toBe("INVALID_ARGUMENT");
    expect(
      result(await cli(more, { DECKFLOW_TOKEN: "another-token" }), 2).code,
    ).toBe("INVALID_ARGUMENT");
    const changed = more.map((x) => (x === "1-3" ? "1-2" : x));
    expect(result(await cli(changed), 2).code).toBe("INVALID_ARGUMENT");
    denied = true;
    expect((await cli(more)).code).not.toBe(0);
  });
  it("does not infer total pages from available images and warns only in plain mode", async () => {
    known = false;
    expect(
      result(
        await cli(["view", "/" + sampleFile.name, "--page", "4", "--json"]),
        2,
      ).code,
    ).toBe("PREVIEW_NOT_AVAILABLE");
    const args = ["view", "/" + sampleFile.name, "--pages", "1-3"];
    const run = await cli([...args, "--json"]);
    expect(result(run)).toMatchObject({ total_pages: null, status: "partial" });
    expect(run.stderr).toBe("");
    const plain = await cli(args);
    expect(plain.code).toBe(0);
    expect(plain.stderr).toContain("缺页");
  });
});

const pendingParse = (fileId: string) => ({
  fileId,
  revisionId: "r1",
  source: "parse",
  status: "not_ready",
  snapshot: "pending",
  coverage: { total: 0, returned: 0, offset: 0 },
  items: [],
  missing: [{ reason: "not_generated" }],
  nextCursor: null,
});
describe("document access and migration", () => {
  const body = "a\r\n\n\tb";
  beforeEach(() => {
    handler = (_, res, path) => {
      if (path.endsWith("/revisions/r1"))
        return json(res, { id: "r1", fileId: "f2", format: "pdf" });
      if (path.includes("/revisions/r1/parsed"))
        return json(res, pendingParse("f2"));
      if (path === "/raw") {
        res.end(body);
        return;
      }
      if (path.endsWith("/content"))
        return json(res, {
          mediaType: path.includes("/f2/") ? "application/pdf" : "text/plain",
          revisionId: "r1",
          url: base + "/raw",
          bytes: body.length,
          sha256: hash(body),
        });
      if (path.endsWith("/f3")) return json(res, {}, 404);
      return json(
        res,
        path.endsWith("/f2")
          ? { ...sampleFile, id: "f2", format: "pdf" }
          : sampleFile,
      );
    };
  });
  it("opens the current document without sharing or silently ignoring locators", async () => {
    const url = base + "/web/s/ws/files/f1?revision=r1";
    expect((await cli(["open", "id:f1"])).stdout).toBe(url + "\n");
    expect(result(await cli(["open", "id:f1", "--json"]))).toMatchObject({
      document_id: "f1",
      revision_id: "r1",
      locator: null,
      url,
    });
    expect((await cli(["open", "id:f1", "--page", "3"])).code).toBe(2);
    expect(requests.every((x) => x.method === "GET")).toBe(true);
  });
  it("checks readability before dry-run and never fetches PDF bytes", async () => {
    for (const flags of [
      [],
      ["--dry-run"],
      ["--revision", "r1", "--dry-run"],
    ]) {
      expect(
        result(await cli(["cat", "id:f2", ...flags, "--json"]), 2).code,
      ).toBe("PARSE_NOT_READY");
    }
    expect(requests.some((r) => r.path === "/raw")).toBe(false);
    expect(requests.some((r) => r.path.endsWith("/content"))).toBe(false);
  });
  it("preserves duplicate inputs, failures and line endings", async () => {
    const partial = await cli(["cat", "id:f1", "id:f3", "id:f1"]);
    expect(partial.stdout).toBe(body + body);
    expect(partial.code).toBe(10);
    expect((await cli(["cat", "id:f1", "--lines", "2-3", "-T"])).stdout).toBe(
      "\n^Ib",
    );
    const page = result(await cli(["cat", "id:f1", "--limit", "1", "--json"]));
    expect(page.content).toBe("a\r\n");
    expect(
      result(
        await cli(["cat", "id:f1", "--cursor", page.next_cursor, "--json"]),
      ).content,
    ).toBe("\n\tb");
  });
  it("rejects ops locally with a migration hint", async () => {
    const old = await cli(["ops", "convert", "id:f1", "--to", "pdf", "--json"]);
    expect(old.code).toBe(2);
    expect(old.stdout).toContain("deckflow app");
    expect(requests).toEqual([]);
  });
  it("previews a fully confirmed deletion without committing", async () => {
    result(
      await cli([
        "ws",
        "rm",
        "ws",
        "--confirm",
        "ws",
        "--yes",
        "--dry-run",
        "--json",
      ]),
    );
    expect(requests.map((r) => r.method)).toEqual(["GET"]);
  });
});

it("reports blockers added after preflight without retrying or accepting an ambiguous response", async () => {
  const blockers = [
    { code: "RUNNING_TASKS", count: 1, category: "jobs", advice: "wait" },
  ];
  handler = (req, res) =>
    json(res, {
      spaceId: "ws",
      state: "active",
      blockers: req.method === "GET" ? [] : blockers,
    });
  const args = ["ws", "rm", "ws", "--json"];
  expect(result(await cli(args)).can_delete).toBe(true);
  const apply = [...args, "--confirm", "ws", "--yes"];
  expect(result(await cli(apply), 4)).toMatchObject({
    code: "WORKSPACE_DELETE_BLOCKED",
    details: { blockers },
  });
  expect(requests.map((r) => r.method)).toEqual(["GET", "POST"]);
  handler = (_, res) => json(res, { state: "active", blockers: [] });
  expect(result(await cli(apply), 4).code).toBe("WORKSPACE_DELETE_UNCONFIRMED");
});
it("preserves the converter failure for the textutil case and submits the same target for control DOCX", async () => {
  const targets: unknown[] = [];
  handler = (req, res, path, body) => {
    if (req.method === "POST") {
      targets.push(JSON.parse(body.toString()));
      return json(
        res,
        {
          operationId: "op",
          outputs: [],
          ...(path.includes("/f1/")
            ? {
                status: "failed",
                errorCode: "slaveConversionFailed",
                retryable: true,
              }
            : { status: "queued" }),
        },
        202,
      );
    }
    const id = path.split("/").at(-1);
    return json(res, {
      ...sampleFile,
      id,
      name: id === "f1" ? "conversion-source.docx" : "conversion-control.docx",
    });
  };
  const args = (id: string) => [
    "app",
    "convert",
    "id:" + id,
    "--to",
    "pdf",
    "--json",
  ];
  expect(result(await cli(args("f1")), 5)).toMatchObject({
    code: "JOB_FAILED",
    details: { serverCode: "slaveConversionFailed", retryable: true },
  });
  expect(result(await cli(args("f2"))).state).toBe("queued");
  expect(targets).toEqual([
    { target: "pdf", options: {} },
    { target: "pdf", options: {} },
  ]);
});

describe("deckflow app jobs", () => {
  const uploads = [
    ["convert-docs", ["report.docx"], { target: "pdf" }],
    ["render-docs", ["slides.pptx"], { pages: "1-2" }],
    ["split-docs", ["a.pdf"], { mode: "per-page" }],
    ["merge-docs", ["z.pdf", "a.pdf"], { bookmarks: false }],
    ["compress-docs", ["a.pdf"], { quality: "small" }],
    ["extract-docs", ["a.xlsx"], { target: "tables" }],
    ["pdf-ocr", ["scan.pdf"], { language: "zh-hans" }],
    ["convert-media", ["a.png"], { target: "webp" }],
    ["compress-media", ["a.mp4"], { quality: "detail" }],
    ["resize-media", ["a.jpg"], { width: 800, height: 600 }],
    ["office-to-html", ["a.pptx"], { packaging: "zip" }],
    ["html-to-office", ["2.html", "1.htm"], { office_format: "pptx" }],
    ["html-to-office", ["site.ZIP"], {}],
  ] as const;

  it("lists the full catalog offline alongside the workspace conversion capabilities", async () => {
    const caps = result(
      await cli(["app", "capabilities", "--json"], { DECKFLOW_TOKEN: "" }),
    );
    const ids = new Set([
      ...uploads.map(([id]) => id),
      "clip-web",
      "render-web",
      "ocr-media",
      "asr-media",
      "extract",
      "compress",
    ]);
    expect(caps.app_ids.sort()).toEqual([...ids].sort());
    expect(requests).toEqual([]);
  });

  it("reports missing files before submitting or saving a task token", async () => {
    const run = await cli([
      "app",
      "create",
      "convert-docs",
      "missing.docx",
      "--yes",
      "--json",
    ]);
    expect(result(run, 2).code).toBe("ENOENT");
    expect(requests).toEqual([]);
    expect(await readdir(temp)).not.toContain("deckflow");
  });

  it("rejects misplaced options instead of submitting a job with defaults", async () => {
    const run = await cli(
      [
        "app",
        "create",
        "render-web",
        "https://example.org",
        "--input",
        "-",
        "--yes",
        "--json",
      ],
      {},
      temp,
      '{"format":"pdf"}',
    );
    expect(result(run, 2).code).toBe("INVALID_ARGUMENT");
    expect(requests).toEqual([]);
  });

  it.each(uploads)(
    "creates %s from ordered local files",
    async (id, files, params) => {
      for (const file of files)
        await writeFile(join(temp, file), "bytes-" + file);
      handler = async (req, res, path, body) => {
        expect(path).toBe("/api/tools/" + id + "/jobs");
        expect(req.method).toBe("POST");
        const form = await new Response(new Uint8Array(body), {
          headers: { "content-type": req.headers["content-type"]! },
        }).formData();
        const zip = files[0] === "site.ZIP";
        expect(JSON.parse(String(form.get("payload")))).toEqual({
          spaceId: "chosen",
          input_mode: zip ? "upload_zip" : "upload_files",
          inputs: zip
            ? { package: 0 }
            : { source: files.map((_, index) => index) },
          params,
        });
        expect(
          await Promise.all(
            form
              .getAll("files")
              .map(async (file) =>
                typeof file === "string"
                  ? file
                  : [file.name, await file.text()],
              ),
          ),
        ).toEqual(files.map((file) => [file, "bytes-" + file]));
        return json(res, { data: { job_id: "new", status: "queued" } }, 202);
      };
      const run = await cli(
        [
          "app",
          "create",
          id,
          ...files,
          "--input",
          "-",
          "--ws",
          "chosen",
          "--yes",
          "--json",
        ],
        {},
        temp,
        JSON.stringify({ params }),
      );
      expect(result(run).data.job_id).toBe("new");
      expect(requests).toHaveLength(1);
    },
  );

  it.each(["clip-web", "render-web"])(
    "submits %s as JSON and reuses the task token for deletion",
    async (id) => {
      const url = "https://example.org/page?lang=en#section";
      const params =
        id === "clip-web"
          ? { scope: "selection", selector: "main" }
          : { capture: "full" };
      let token: string | undefined;
      handler = (req, res, path, body) => {
        if (req.method === "POST") {
          expect(path).toBe("/api/tools/" + id + "/jobs");
          expect(req.headers["content-type"]).toBe("application/json");
          expect(JSON.parse(body.toString())).toEqual({
            spaceId: "ws",
            input_mode: "url",
            inputs: { url },
            params,
          });
          token = String(req.headers["job-access-token"]);
          expect(token).toMatch(/^[\w-]{43}$/);
          return json(res, { data: { job_id: "j3", status: "queued" } }, 202);
        }
        expect(req.method).toBe("DELETE");
        expect(path).toBe("/api/tools/" + id + "/jobs/j3");
        expect(req.headers["job-access-token"]).toBe(token);
        res.writeHead(204).end();
      };
      result(
        await cli(
          ["app", "create", id, url, "--input", "-", "--yes", "--json"],
          {},
          temp,
          JSON.stringify({ params }),
        ),
      );
      const args = ["app", "delete", id, "j3", "--json"];
      expect(result(await cli([...args, "--dry-run"]))).toMatchObject({
        operation: "tool.delete",
        dryRun: true,
      });
      expect(result(await cli([...args, "--no-input"]), 2).code).toBe(
        "INVALID_ARGUMENT",
      );
      expect(requests).toHaveLength(1);
      const run = await cli([...args, "--yes"]);
      expect(result(run)).toBeNull();
      expect(run.stdout + run.stderr).not.toContain(token);
      expect(requests).toHaveLength(2);
    },
  );

  it("submits independent compression jobs with per-file parameters", async () => {
    const jobs = [
      { file: "a.pdf", params: { quality: "small" } },
      { file: "b.docx", params: { quality: "detail" } },
    ];
    for (const { file } of jobs) await writeFile(join(temp, file), file);
    handler = async (req, res, path, body) => {
      expect(path).toBe("/api/tools/compress-docs/jobs/batch");
      const form = await new Response(new Uint8Array(body), {
        headers: { "content-type": req.headers["content-type"]! },
      }).formData();
      expect(form.getAll("files")).toHaveLength(2);
      expect(JSON.parse(String(form.get("payload")))).toEqual({
        spaceId: "ws",
        jobs: jobs.map(({ params }) => ({
          file_count: 1,
          payload: {
            input_mode: "upload_files",
            inputs: { source: [0] },
            params,
          },
        })),
      });
      return json(res, { data: { job_ids: ["one", "two"] } }, 202);
    };
    result(
      await cli(
        ["app", "batch", "compress-docs", "--input", "-", "--yes", "--json"],
        {},
        temp,
        JSON.stringify({ jobs }),
      ),
    );
  });

  it.each([
    ["merge-docs", "only.pdf"],
    ["merge-docs", "a.pdf", "b.pptx"],
    ["html-to-office", "a.html", "b.zip"],
    ["clip-web", "local.html"],
    ["render-web", "https://user:pass@example.org/"],
    ["resize-media", "a.jpg", "b.jpg"],
  ])("rejects invalid %s inputs before upload", async (...args) => {
    expect(
      result(await cli(["app", "create", ...args, "--yes", "--json"]), 2).code,
    ).toBe("INVALID_ARGUMENT");
    expect(requests).toEqual([]);
  });
});

it("issue 134 new previews expose a stable remote target without temporary paths", async () => {
  handler = (_, res, path) => {
    if (path.endsWith("/spaces/ws")) return json(res, { regionId: "reg" });
    if (path.includes("/regions"))
      return json(res, { rows: [{ id: "reg", capabilities: {} }], count: 1 });
    if (path.includes("/folders"))
      return json(res, {
        rows: [{ id: "reports", name: "Reports" }],
        count: 1,
      });
    return json(res, { rows: [], count: 0 });
  };
  for (const target of ["/report.txt", "/Reports/check.txt"])
    for (const flags of [
      [],
      ["--content", "hello"],
      ["--from-stdin"],
      ["--idempotency-key", "preview-key"],
    ]) {
      const args = ["new", target, ...flags, "--dry-run", "--json"];
      const first = result(await cli(args, {}, temp, "hello"));
      const second = result(await cli(args, {}, temp, "hello"));
      expect(first.target).toBe(target);
      expect(first).toEqual(second);
      expect(JSON.stringify(first)).not.toContain("deckflow-new-");
      expect(first).not.toHaveProperty("files");
    }
  expect(requests.every((r) => r.method === "GET")).toBe(true);
});

it("issue 143 cat previews check the parse when only MIME is known, without fetching bytes", async () => {
  let mime = "application/pdf";
  handler = (_, res, path) => {
    if (path.endsWith("/files/f1")) return json(res, sampleFile);
    if (path.endsWith("/revisions/r1")) return json(res, { id: "r1" });
    if (path.includes("/revisions/r1/parsed"))
      return json(res, pendingParse("f1"));
    return json(res, {
      revisionId: "r1",
      mediaType: mime,
      url: base + "/bytes",
      bytes: 5,
    });
  };
  for (const revision of [[], ["--revision", "r1"]])
    for (const dry of [[], ["--dry-run"]])
      expect(
        result(await cli(["cat", "id:f1", ...revision, ...dry, "--json"]), 2)
          .code,
      ).toBe("PARSE_NOT_READY");
  mime = "text/plain";
  result(await cli(["cat", "id:f1", "--dry-run", "--json"]));
  expect(requests.some((r) => r.path === "/bytes")).toBe(false);
});

it("issue 157 scopes workspace pages to API and credential", async () => {
  handler = (_, res, path) =>
    json(
      res,
      [1, 2].map((i) => ({ id: (path.startsWith("/other/") ? "B" : "A") + i })),
    );
  const args = ["ws", "ls", "--limit", "1", "--json"];
  const first = result(await cli(args));
  expect(first.items[0].id).toBe("A1");
  const more = [...args, "--cursor", first.next_cursor];
  expect(result(await cli(more)).items[0].id).toBe("A2");
  for (const env of [
    { DECKFLOW_API_URL: base + "/other" },
    { DECKFLOW_TOKEN: "second" },
  ])
    expect(result(await cli(more, env), 2).code).toBe("INVALID_ARGUMENT");
});

it("issue 158 previews the workspace, member and requested role without writes", async () => {
  handler = (_, res, path) =>
    path.endsWith("/my/spaces") ? json(res, []) : json(res, {}, 404);
  for (const role of ["manager", "teammate"]) {
    for (const [action, member, flag] of [
      ["invite", "test@example.invalid", "--role"],
      ["role", "u1", "--set"],
    ]) {
      const args = ["ws", action, member, flag, role, "--dry-run", "--json"];
      expect(result(await cli(args))).toMatchObject({
        dry_run: true,
        operation: "ws " + action,
        spaceId: "ws",
        role,
        ...(action === "invite" ? { email: member } : { userId: member }),
      });
      expect(result(await cli(args, { DECKFLOW_WORKSPACE: "" }), 2).code).toBe(
        "WORKSPACE_REQUIRED",
      );
    }
  }
  expect(requests).toHaveLength(4);
  expect(
    requests.every((r) => r.method === "GET" && r.path === "/api/my/spaces"),
  ).toBe(true);
});

it("issue 159 rejects invalid pagination and dates before any request", async () => {
  handler = (_, res) => json(res, {}, 403);
  for (const cmd of [
    ["find", "/some"],
    ["ls", "/some"],
    ["ws", "ls"],
  ]) {
    for (const flags of [
      ["--limit", "0"],
      ["--limit", "101"],
      ["--cursor", "bad"],
      ...(cmd[0] === "find"
        ? [
            ["--after", "bogus"],
            ["--before", "2026-02-30"],
            ["--after", "2026-02-02", "--before", "2026-01-01"],
          ]
        : []),
    ]) {
      expect(result(await cli([...cmd, ...flags, "--json"]), 2).code).toBe(
        "INVALID_ARGUMENT",
      );
    }
  }
  expect(requests).toHaveLength(0);
});

it("issue 194 scopes invitations and app uploads before submitting anything", async () => {
  await writeFile(join(temp, "slides.pptx"), "fixture");
  const env = { DECKFLOW_API_URL: base + "/a/", DECKFLOW_WORKSPACE: "ws_B" };
  for (const args of [
    ["ws", "invite", "bob@example.invalid", "--role", "teammate"],
    ["app", "create", "compress-docs", "slides.pptx"],
  ]) {
    const plan = result(await cli([...args, "--dry-run", "--json"], env));
    expect(plan).toMatchObject({
      instance: base + "/a",
      workspace_id: "ws_B",
      submitted: false,
      target:
        args[0] === "ws"
          ? { workspace_id: "ws_B", email: "bob@example.invalid" }
          : "slides.pptx",
      action_id: expect.stringMatching(/^[a-f0-9]{64}$/),
      cost: { status: args[0] === "ws" ? "free" : "unknown" },
      unverified: expect.arrayContaining(["authorization_at_execution"]),
    });
    const same = [...args, "--plan", plan.action_id, "--json"];
    expect(result(await cli([...same, "--dry-run"], env)).action_id).toBe(
      plan.action_id,
    );
    expect(
      result(await cli([...same, "--yes", "--api-url", base + "/b"], env), 4)
        .code,
    ).toBe("PLAN_CHANGED");
    for (const other of [
      { DECKFLOW_API_URL: base + "/b" },
      { DECKFLOW_TOKEN: "dbk_other" },
      { DECKFLOW_WORKSPACE: "ws_C" },
    ]) {
      expect(
        result(await cli([...same, "--yes"], { ...env, ...other }), 4).code,
      ).toBe("PLAN_CHANGED");
    }
  }
  const run = await cli(
    ["ws", "edit", "selected", "--name", "new", "--dry-run", "--json"],
    {
      ...env,
      DECKFLOW_API_URL: base + "/token/dbk_secret",
    },
  );
  expect(run.stdout).not.toContain("dbk_secret");
  expect(result(run)).toMatchObject({
    instance: base + "/[REDACTED]",
    workspace_id: "selected",
    target: { name: "new", workspace_id: "selected" },
  });
  expect(JSON.parse(run.stdout).meta.workspace_id).toBe("selected");
  expect(requests).toEqual([]);
});

it("issue 194 rejects reused service plan IDs on another instance or account", async () => {
  const serviceId = "a".repeat(64);
  handler = (req, res, path, body) => {
    if (path.endsWith("/files/f1")) return json(res, sampleFile);
    if (path.endsWith("/folders/f1")) return json(res, {}, 404);
    if (path.includes("/access-grants/")) {
      const fields =
        req.method === "GET"
          ? Object.fromEntries(new URL(path, base).searchParams)
          : JSON.parse(body.toString());
      return json(res, {
        ...fields,
        planId: serviceId,
        userId: "bob",
        spaceId: "ws",
        rowVersion: 8,
        action: "grant",
        before: { directRole: null, sources: [] },
        after: { directRole: "reader", sources: [] },
        changed: true,
      });
    }
  };
  const args = [
    "grant",
    "id:f1",
    "--user",
    "bob",
    "--role",
    "reader",
    "--json",
  ];
  const plan = result(await cli([...args, "--dry-run"]));
  expect(plan.action_id).not.toBe(serviceId);
  const confirmed = [...args, "--plan", plan.action_id];
  for (const env of [
    { DECKFLOW_API_URL: base + "/other" },
    { DECKFLOW_TOKEN: "other" },
  ])
    expect(result(await cli(confirmed, env), 4).code).toBe("PLAN_CHANGED");
  expect(requests.every((r) => r.method === "GET")).toBe(true);
  expect(result(await cli(confirmed)).action_id).toBe(plan.action_id);
  expect(requests.filter((r) => r.method === "POST")).toHaveLength(1);
});

it("issue 195 rejects invalid pages and compression arguments before any request", async () => {
  handler = (_, res) => json(res, {}, 429);
  const ref =
    "deckflow://ws/f1/r1?instance=" + encodeURIComponent(base + "/api");
  const compress = [
    "app",
    "create",
    "compress",
    "--source-ref",
    ref,
    "--destination",
    "/dest",
    "--dry-run",
  ];
  const badKey = Buffer.from(
    JSON.stringify({ key: "bogus", offset: 1, snapshot: "a".repeat(64) }),
  ).toString("base64url");
  const cases = [
    ["ws", "members", "other", "--ws", "ws"],
    ["info", "id:f1", "--permissions", "--user", "x", "--limit", "2"],
    [...compress, "--target-size", "bad"],
    [...compress, "--target-size", "0.1B"],
    [...compress, "--input", "-"],
    [...compress, "--idempotency-key", "tiny"],
    [...compress, "--quality", "invalid"],
  ];
  for (const cmd of [
    ["ws", "members"],
    ["version", "ls", "id:f1"],
    ["info", "id:f1", "--permissions"],
  ])
    for (const flags of [
      ["--limit", "0"],
      ["--limit", "101"],
      ["--cursor", "bad"],
      ["--cursor", badKey],
    ])
      cases.push([...cmd, ...flags]);
  for (const args of cases) {
    expect(result(await cli([...args, "--json"]), 2).code).toBe(
      "INVALID_ARGUMENT",
    );
    expect(requests, args.join(" ")).toEqual([]);
  }
});

it("issue 160 stops at lookahead and skips consumed subtrees during sparse find", async () => {
  let sparse = false;
  handler = (_, res, path) => {
    if (path.endsWith("/search/capabilities"))
      return json(res, { enabled: false });
    const url = new URL(path, base);
    const parent =
      url.searchParams.get("parentId") || url.searchParams.get("folderId");
    const names = path.includes("/folders")
      ? parent
        ? []
        : ["folder1", "folder2", "folder3"]
      : !parent
        ? ["a1.pptx", "a2.pptx"]
        : sparse && parent !== "folder2"
          ? [parent + ".pptx"]
          : [];
    json(res, {
      rows: names.map((name) => ({ id: name, name })),
      count: names.length,
    });
  };
  const args = ["find", "--name", "*.pptx", "--json"];
  const first = result(await cli([...args, "--limit", "1"]));
  expect(first.items[0].name).toBe("a1.pptx");
  expect(first.discovery).toBe("legacy");
  expect(requests[0].path).toContain("/search/capabilities");
  expect(requests.slice(1)).toHaveLength(2);
  const second = result(
    await cli([...args, "--limit", "1", "--cursor", first.next_cursor]),
  );
  expect(second.items[0].name).toBe("a2.pptx");
  expect(second.next_cursor).toBeNull();
  expect(requests.slice(1).every((r) => !r.path.includes("capabilities"))).toBe(
    true,
  );
  expect(requests.slice(1).length).toBeLessThanOrEqual(10);
  sparse = true;
  const all = result(await cli(args)).items;
  const seen = [];
  let cursor;
  do {
    requests = [];
    const batch = result(
      await cli([
        ...args,
        "--limit",
        "1",
        ...(cursor ? ["--cursor", cursor] : []),
      ]),
    );
    seen.push(...batch.items);
    cursor = batch.next_cursor;
    if (seen.length === 4)
      expect(
        requests.some(
          (r) => r.path.includes("=folder1") || r.path.includes("=folder2"),
        ),
      ).toBe(false);
  } while (cursor && seen.length < 6);
  expect(seen).toEqual(all);
  expect(seen.map((x) => x.id)).toEqual([
    "a1.pptx",
    "a2.pptx",
    "folder1.pptx",
    "folder3.pptx",
  ]);
});

describe("issue 172: stable references across discovery and access", () => {
  it("localizes reference help using the explicit language override", async () => {
    const zh = await cli(["--lang", "zh", "open", "--help"], {
      DECKFLOW_LANG: "en",
    });
    const en = await cli(["--lang", "en", "view", "--help"], {
      DECKFLOW_LANG: "zh",
    });
    expect(zh.stdout).toContain("可复用 JSON 结果中的 deckflow:// 引用");
    expect(en.stdout).toContain("Reuse deckflow:// references");
  });
  const webp = Buffer.from(
    "UklGRiIAAABXRUJQVlA4IBYAAAAwAQCdASoBAAEADsD+JaQAA3AAAAAA",
    "base64",
  );
  const reference = (path: string) =>
    "deckflow://ws/" + path + "?instance=" + encodeURIComponent(base + "/api");
  const hit = {
    hitId: "h1",
    fileId: "f1",
    revisionId: "r1",
    location: { page: 18 },
  };
  const revision = { id: "r1", fileId: "f1", spaceId: "ws", format: "pptx" };
  const live = {
    ...sampleFile,
    currentRevisionId: "r2",
    name: "更名 & #.pptx",
    format: "pptx",
    folderId: "new_dir",
  };
  beforeEach(() => {
    handler = (_, res, path) => {
      if (path.endsWith("/find")) return json(res, { hits: [hit] });
      if (path.endsWith("/files/f1")) return json(res, live);
      if (path.endsWith("/folders/new_dir"))
        return json(res, { id: "new_dir", name: "变更", parentId: null });
      if (path.endsWith("/revisions/r1")) return json(res, revision);
      if (path === "/slide-18.webp") return res.end(webp);
      if (path.includes("/revisions/r1/conversions/old/outputs/a16"))
        return json(res, {
          operationId: "old",
          revisionId: "r1",
          artifactId: "a16",
          url: base + "/slide-18.webp",
          mediaType: "image/webp",
          bytes: webp.length,
          sha256: hash(webp),
          deliveryStatus: { deliverable: true },
        });
      if (path.endsWith("/revisions/r1/content"))
        return json(res, {
          fileId: "f1",
          revisionId: "r1",
          mediaType:
            "application/vnd.openxmlformats-officedocument.presentationml.presentation",
          bytes: 35,
        });
      if (path.includes("/resource-capabilities?"))
        return json(res, {
          resourceType: "file",
          resourceId: "f1",
          format: "pptx",
          revisionId: "r1",
          mediaType:
            "application/vnd.openxmlformats-officedocument.presentationml.presentation",
          bytes: 35,
        });
      if (path.includes("/revisions/r1/conversions"))
        return json(res, {
          items: [
            {
              operationId: "old",
              revisionId: "r1",
              target: "screenshots",
              status: "succeeded",
              outputs: [10, 15, 16].map((ordinal) => ({
                ordinal,
                locator: { page: ordinal + 2, total: 20 },
                artifactId: "a" + ordinal,
                mediaType: "image/webp",
              })),
            },
          ],
        });
    };
  });

  it("keeps the R1 slide after a rename, move and R2 switch, with no new processing", async () => {
    const item = result(await cli(["grep", "MARKER", "--json"])).items[0];
    const ref = reference("f1/r1/slide/18");
    expect(item).toMatchObject({
      path: "/变更/更名 & #.pptx",
      revision_id: "r1",
      ref,
      ref_status: "pinned",
      hit,
    });
    expect(item.ref).not.toContain("test-token");
    expect(result(await cli(["info", item.ref, "--json"]))).toMatchObject({
      currentRevisionId: "r2",
      revision_id: "r1",
      ref,
      revision_format: "pptx",
      size_bytes: 35,
    });
    const view = result(
      await cli(["view", item.ref, "--output", "slide.webp", "--json"]),
    );
    expect(await readFile(join(temp, "slide.webp"))).toEqual(webp);
    expect(view).toMatchObject({
      revision: "r1",
      ref,
      pages: [
        {
          page: 18,
          artifact_id: "a16",
          retrieval: { params: { revisionId: "r1" } },
        },
      ],
    });
    const range = result(
      await cli(["view", reference("f1/r1") + "#pages=17-18", "--json"]),
    );
    expect(range.pages.map((page: { page: number }) => page.page)).toEqual([
      17, 18,
    ]);
    expect(result(await cli(["open", item.ref, "--json"]))).toMatchObject({
      ref,
      revision_id: "r1",
      locator: { page: 18 },
      url: base + "/web/s/ws/files/f1?revision=r1&page=18",
    });
    expect(
      result(await cli(["view", reference("f1/r1/slide/19"), "--json"]), 2)
        .code,
    ).toBe("PREVIEW_NOT_AVAILABLE");
    expect(
      requests.filter((r) => r.method !== "GET").map((r) => r.path),
    ).toEqual([expect.stringMatching(/\/find$/)]);
    expect(
      requests.some(
        (r) => r.path.includes("/r2") || r.path.includes("/f1/content"),
      ),
    ).toBe(false);
  });

  it("round-trips the SDK examples through info with a locally bound instance", async () => {
    const examples = JSON.parse(
      await readFile(
        new URL("../../sdk/reference.examples.json", import.meta.url),
        "utf8",
      ),
    );
    for (const { canonical, ref, format } of examples.positive) {
      const { fileId, spaceId } = ref;
      const revisionId = ref.revisionId ?? "current";
      const uri = canonical.replace(
        encodeURIComponent(examples.binding.instance),
        encodeURIComponent(base + "/api"),
      );
      handler = (_, res, path) => {
        if (path.endsWith("/files/" + fileId))
          return json(res, {
            ...sampleFile,
            id: fileId,
            spaceId,
            format,
            currentRevisionId: "current",
          });
        if (path.endsWith("/revisions/" + revisionId))
          return json(res, { id: revisionId, spaceId, fileId, format });
        if (path.endsWith("/revisions/" + revisionId + "/content"))
          return json(res, {
            revisionId,
            fileId,
            mediaType: "application/octet-stream",
            bytes: 18,
          });
      };
      const actual = result(
        await cli(["info", uri, "--ws", spaceId, "--json"]),
      );
      expect(actual.ref, uri).toBe(
        ref.revisionId
          ? uri
          : uri.replace("/" + fileId, "/" + fileId + "/current"),
      );
    }
  }, 20000);

  it("scopes discovery to a folder ref even when names collide", async () => {
    const folder = reference("@folder/d-1");
    handler = (_, res, path, body) => {
      if (path.endsWith("/folders/d-1"))
        return json(res, {
          id: "d-1",
          spaceId: "ws",
          name: "同名",
          parentId: null,
        });
      if (path.endsWith("/find")) {
        expect(JSON.parse(body.toString()).scope).toEqual({
          type: "folder",
          folderId: "d-1",
        });
        return json(res, { hits: [] });
      }
      const url = new URL(path, base);
      if (
        url.pathname.endsWith("/folders") &&
        url.searchParams.get("parentId") === "d-1"
      )
        return json(res, { count: 0, rows: [] });
      if (
        url.pathname.endsWith("/files") &&
        url.searchParams.get("folderId") === "d-1"
      )
        return json(res, {
          count: 2,
          rows: [sampleFile, { ...sampleFile, id: "f2" }],
        });
    };
    expect(result(await cli(["info", folder, "--json"])).ref).toBe(folder);
    for (const command of ["find", "ls"])
      expect(
        result(await cli([command, folder, "--json"])).items.map(
          (item: { ref: string }) => item.ref,
        ),
      ).toEqual([reference("f1/r1"), reference("f2/r1")]);
    expect(
      result(await cli(["grep", "MARKER", folder, "--json"])).items,
    ).toEqual([]);
  });

  it("keeps a selected page in the returned ref and never guesses an unlocated slide", async () => {
    const file = reference("f1/r1");
    const selected = result(
      await cli(["view", file, "--page", "18", "--json"]),
    );
    expect(selected.ref).toBe(file + "#pages=18");
    expect(
      result(await cli(["open", selected.ref, "--json"])).locator.page,
    ).toBe(18);
    const count = requests.length;
    expect(
      result(await cli(["get", selected.ref, "bad", "--json"]), 2).code,
    ).toBe("UNSUPPORTED_OPERATION");
    expect(requests).toHaveLength(count);
    const fallback = handler;
    handler = (req, res, path, body) =>
      path.includes("/conversions")
        ? json(res, {
            items: [
              {
                operationId: "incomplete",
                revisionId: "r1",
                target: "screenshots",
                status: "succeeded",
                outputs: [
                  {
                    ordinal: 17,
                    artifactId: "different",
                    mediaType: "image/webp",
                  },
                ],
              },
            ],
          })
        : fallback(req, res, path, body);
    expect(result(await cli(["view", selected.ref, "--json"]), 2).code).toBe(
      "PREVIEW_LOCATION_UNAVAILABLE",
    );
  });

  it("uses one workspace and API configuration throughout a read even when defaults change", async () => {
    const directory = join(temp, ".deckflow");
    await mkdir(directory);
    const config = join(directory, "credentials");
    await writeFile(
      config,
      JSON.stringify({
        spaceId: "ws",
        token: "test-token",
        apiRoot: base + "/api",
        webRoot: base + "/web",
      }),
    );
    const fallback = handler;
    handler = async (req, res, path, body) => {
      if (path === "/api/spaces/ws") return json(res, { id: "ws" });
      if (path.endsWith("/files/f1"))
        await writeFile(
          config,
          JSON.stringify({
            spaceId: "other",
            apiRoot: base + "/elsewhere",
            webRoot: base + "/wrong",
          }),
        );
      return fallback(req, res, path, body);
    };
    const opened = await cli(["open", reference("f1/r1/slide/18"), "--json"], {
      DECKFLOW_API_URL: undefined,
      DECKFLOW_WEB_URL: undefined,
      DECKFLOW_WORKSPACE: "",
    });
    expect(result(opened).url).toBe(
      base + "/web/s/ws/files/f1?revision=r1&page=18",
    );
    expect(
      requests.every(
        (r) =>
          r.path === "/api/spaces/ws" || r.path.startsWith("/api/spaces/ws/"),
      ),
    ).toBe(true);
  });

  it("does not substitute a current version for missing or repeated answer evidence", async () => {
    const response = handler;
    handler = (req, res, path, body) =>
      path.endsWith("/answer")
        ? json(res, {
            answer: "ok",
            citations: ["h1", "h2", "h1", "missing"],
            hits: [hit, { ...hit, hitId: "h2", revisionId: undefined }],
          })
        : response(req, res, path, body);
    const answered = result(await cli(["ask", "question", "--json"]));
    expect(answered.citations).toMatchObject([
      { hit_id: "h1", ref: reference("f1/r1/slide/18"), revision_id: "r1" },
      {
        hit_id: "h2",
        ref: null,
        revision_id: null,
        ref_status: "missing_revision",
      },
      { hit_id: "h1", ref: reference("f1/r1/slide/18") },
      { hit_id: "missing", ref: null, ref_status: "missing_evidence" },
    ]);
    expect(requests.filter((r) => r.path.endsWith("/files/f1"))).toHaveLength(
      1,
    );
    expect(answered.raw_citations).toEqual(["h1", "h2", "h1", "missing"]);
  });

  it("pins an unversioned reference and consumes an exact line range or whole-file grant", async () => {
    const body = "第一行\n表格 ✓\nend";
    handler = (_, res, path, request) => {
      if (path.endsWith("/files/f1"))
        return json(res, { ...sampleFile, format: "txt" });
      if (path.endsWith("/revisions/r1"))
        return json(res, { ...revision, format: "txt" });
      if (path.endsWith("/revisions/r1/content"))
        return json(res, {
          fileId: "f1",
          revisionId: "r1",
          bytes: Buffer.byteLength(body),
          mediaType: "text/plain",
          sha256: hash(body),
          url: base + "/bytes",
        });
      if (path.endsWith("/download")) {
        expect(JSON.parse(request.toString()).revisionId).toBe("r1");
        return json(res, {
          downloadId: "audit",
          revisionId: "r1",
          url: base + "/bytes",
        });
      }
      if (path === "/bytes") return res.end(body);
    };
    const text = result(
      await cli(["cat", reference("f1") + "#lines=2", "--json"]),
    );
    expect(text).toMatchObject({
      text: "表格 ✓\n",
      ref: reference("f1/r1") + "#lines=2",
      revision: "r1",
    });
    const line = result(
      await cli(["cat", reference("f1/r1"), "--line", "2", "--json"]),
    );
    expect(line.ref).toBe(text.ref);
    expect(
      result(await cli(["cat", reference("f1/r1") + "#lines=5", "--json"]), 2)
        .code,
    ).toBe("INVALID_ARGUMENT");
    const lookups = requests.filter((r) => r.path.endsWith("/files/f1")).length;
    expect(
      result(await cli(["get", reference("f1"), "output", "--json"])),
    ).toMatchObject({
      revisionId: "r1",
      download_id: "audit",
      ref: reference("f1/r1"),
    });
    expect(requests.filter((r) => r.path.endsWith("/files/f1"))).toHaveLength(
      lookups + 1,
    );
    expect(await readFile(join(temp, "output"), "utf8")).toBe(body);
    expect(requests.filter((r) => r.path.endsWith("/download"))).toHaveLength(
      1,
    );
    expect(requests.some((r) => r.path.endsWith("/f1/content"))).toBe(false);
  });

  it("rejects conflicts, unsupported selectors and foreign identities before any remote action", async () => {
    const slide = reference("f1/r1/slide/18");
    for (const [args, code] of [
      [
        ["info", slide.replace("//ws/", "//other/")],
        "REFERENCE_SPACE_MISMATCH",
      ],
      [
        ["view", slide.replace("%2Fapi", "%2Fforeign")],
        "REFERENCE_INSTANCE_MISMATCH",
      ],
      [["open", slide, "--page", "1"], "REFERENCE_CONFLICT"],
      [["info", slide, "--revision", "r2"], "REFERENCE_CONFLICT"],
      [
        ["cat", reference("f1/r1") + "#lines=4-5", "--line", "3"],
        "REFERENCE_CONFLICT",
      ],
      [["info", reference("f1/r1/slide/18/table/2")], "INVALID_REFERENCE"],
      [["info", reference("f1/r1/entry/123/page/2")], "INVALID_REFERENCE"],
      [["info", "deckflow://ws/f1/r1?v=2"], "INVALID_REFERENCE"],
      [["open", slide + "#table=2&cell=B3"], "UNSUPPORTED_OPERATION"],
      [["view", slide, "--url"], "UNSUPPORTED_OPERATION"],
      [["get", slide, "forbidden"], "UNSUPPORTED_OPERATION"],
      [["cat", reference("f1/r1/master/M1")], "UNSUPPORTED_OPERATION"],
      [["cat", slide, "--pages", "1-3"], "REFERENCE_CONFLICT"],
      [["ask", "question", reference("@folder/root")], "INVALID_REFERENCE"],
      [["ls", reference("@folder/root")], "INVALID_REFERENCE"],
    ] as const) {
      expect(
        result(await cli([...args, "--json"]), 2).code,
        args.join(" "),
      ).toBe(code);
    }
    expect(requests).toEqual([]);
  });

  it.each([403, 410])(
    "does not fall back to R2 when R1 is unavailable (%i)",
    async (status) => {
      handler = (_, res, path) => {
        if (path.endsWith("/files/f1"))
          return json(res, { ...live, folderId: null });
        if (path.endsWith("/revisions/r1"))
          return json(res, { code: "REVISION_UNAVAILABLE" }, status);
      };
      for (const command of ["info", "open", "view"]) {
        const run = await cli([command, reference("f1/r1/slide/18"), "--json"]);
        expect(run.code).not.toBe(0);
        expect(JSON.parse(run.stdout).error.details.status).toBe(status);
      }
      expect(
        requests.every(
          (r) =>
            r.path.endsWith("/files/f1") || r.path.endsWith("/revisions/r1"),
        ),
      ).toBe(true);
    },
  );
});

describe("issue 155 ranked retrieval", () => {
  it("retires seek locally, including JSON, without registering a second entry", async () => {
    for (const flags of [[], ["--help"], ["--mode", "hybrid"]]) {
      const err = result(await cli(["seek", "reports", ...flags, "--json"]), 2);
      expect(err.message).toContain(
        "deckflow search <query> [scope] --mode semantic",
      );
    }
    expect((await cli(["--help"])).stdout).not.toMatch(/\bseek\b/);
    expect(requests).toEqual([]);
  });
  it("keeps the exact semantic payload, real revision, modes and opaque server cursor", async () => {
    const received: Record<string, unknown>[] = [];
    handler = (_, res, path, body) => {
      if (path.endsWith("/files/f1"))
        return json(res, {
          ...sampleFile,
          format: "pptx",
          currentRevisionId: "r2",
        });
      const params = JSON.parse(body.toString());
      received.push(params);
      const hit = {
        fileId: "f1",
        revisionId: "r1",
        location: { page: 18 },
        ranking: { rank: 1, score: 2, scoreType: "z", matchedBy: ["vector"] },
        evidence: { snippet: "sample" },
      };
      return json(res, {
        hits: [hit],
        requestedMode:
          params.mode === "lexical" ? "fulltext" : (params.mode ?? "vector"),
        nextCursor: "opaque",
        status: "complete",
        coverage: {
          searchedFiles: 1,
          eligibleFiles: 1,
          completeness: "complete",
        },
      });
    };
    for (const mode of ["lexical", "semantic", "hybrid"]) {
      const flags = [
        "search",
        "Sample 词",
        "--json",
        "--limit",
        "5",
        ...(mode === "lexical" ? [] : ["--mode", mode]),
      ];
      const data = result(await cli(flags));
      expect(received.at(-1)).toEqual({
        scope: { type: "space" },
        query: "Sample 词",
        rewrite: false,
        limit: 5,
        ...(mode === "semantic" ? {} : { mode }),
      });
      expect(data.items[0]).toMatchObject({
        rank: 1,
        mode,
        revision_id: "r1",
        revision_status: "stale",
        snippet: "sample",
        location: { page: 18 },
      });
      expect(data.items[0].ref).toContain("r1");
      expect(data.items[0].ref).toContain("/slide/18");
      result(await cli([...flags, "--cursor", data.next_cursor]));
      expect(received.at(-1)?.cursor).toBe("opaque");
      const count = requests.length;
      result(
        await cli([
          "search",
          "different",
          "--cursor",
          data.next_cursor,
          "--json",
        ]),
        2,
      );
      result(
        await cli([...flags, "--cursor", data.next_cursor], {
          DECKFLOW_TOKEN: "other-account",
        }),
        2,
      );
      expect(requests).toHaveLength(count);
    }
  });
  it("distinguishes unavailable modes and missing indices from a complete empty scope", async () => {
    handler = (_, res) => json(res, { hits: [], requestedMode: "vector" });
    expect(result(await cli(["search", "a", "--json"]), 3).code).toBe(
      "MODE_UNAVAILABLE",
    );
    handler = (_, res) =>
      json(res, {
        hits: [],
        requestedMode: "fulltext",
        coverage: { eligibleFiles: 1, searchedFiles: 0 },
      });
    expect(result(await cli(["search", "a", "--json"]), 3).code).toBe(
      "INDEX_NOT_READY",
    );
    handler = (_, res) =>
      json(res, {
        hits: [],
        requestedMode: "fulltext",
        coverage: {
          eligibleFiles: 0,
          searchedFiles: 0,
          completeness: "complete",
        },
      });
    expect(result(await cli(["search", "a", "--json"]))).toMatchObject({
      items: [],
      index_status: "complete",
    });
  });
});

describe("issues 191 and 193: safe first use", () => {
  const blank = {
    DECKFLOW_API_URL: undefined,
    DECKFLOW_WEB_URL: undefined,
    DECKFLOW_TOKEN: undefined,
    DECKFLOW_WORKSPACE: undefined,
  };
  const unbound = { DECKFLOW_WORKSPACE: undefined };
  it("diagnoses both official endpoints offline and requests sign-in before selection", async () => {
    const report = await cli(["doctor", "--json"], blank);
    expect(report.code).toBe(1);
    expect(JSON.parse(report.stdout).data.checks).toEqual(
      expect.arrayContaining(
        ["api_url", "web_url"].map((id) =>
          expect.objectContaining({ id, status: "pass", source: "official" }),
        ),
      ),
    );
    expect(await readdir(temp)).toEqual([]);
    const error = result(await cli(["ls", "/", "--json"], blank), 3);
    expect(error.code).toBe("UNAUTHENTICATED");
    expect(error.message).toContain("auth login");
    expect(requests).toEqual([]);
  });
  it("never adopts an unbound legacy credential when configuring another instance", async () => {
    const conf = join(temp, ".deckflow", "credentials");
    await mkdir(join(temp, ".deckflow"));
    for (const entry of [
      { token: "orphan" },
      { apiRoot: base + "/api", token: "orphan", tokenApiRoot: "" },
    ]) {
      const stored = JSON.stringify(entry);
      await writeFile(conf, stored);
      for (const command of [
        ["config", "set", "apiUrl", base + "/other"],
        ["ws", "ls", "--api-url", base + "/api"],
      ]) {
        const run = await cli([...command, "--json"], blank);
        expect(result(run, 2).code).toBe("INVALID_ARGUMENT");
        expect(run.stdout).not.toContain("orphan");
        expect(await readFile(conf, "utf8")).toBe(stored);
      }
    }
    expect(requests).toEqual([]);
  });
  it("uses per-call endpoints, keeps saved Web roots isolated and rejects explicit blanks", async () => {
    handler = (_, res) => json(res, sampleFile);
    const api = base + "/stored";
    result(await cli(["config", "set", "apiUrl", api, "--json"], blank));
    result(
      await cli(["config", "set", "webUrl", base + "/viewer", "--json"], blank),
    );
    const args = ["open", "id:f1", "--json"];
    const local = { DECKFLOW_API_URL: undefined, DECKFLOW_WEB_URL: undefined };
    expect(result(await cli(args, local)).url).toContain(
      base + "/viewer/s/ws/",
    );
    expect(requests.at(-1)?.path).toContain("/stored/");
    expect(result(await cli(args)).url).toContain(base + "/web/s/ws/");
    expect(requests.at(-1)?.path).toContain("/api/");
    expect(
      result(
        await cli([
          ...args,
          "--api-url",
          base + "/override",
          "--web-url",
          base + "/here",
        ]),
      ).url,
    ).toContain(base + "/here/s/ws/");
    expect(requests.at(-1)?.path).toContain("/override/");
    requests = [];
    for (const variable of ["DECKFLOW_API_URL", "DECKFLOW_WEB_URL"])
      expect(
        result(await cli(args, { ...local, [variable]: "" }), 2).code,
      ).toBe("INVALID_ARGUMENT");
    for (const flag of ["--api-url", "--web-url"])
      expect(result(await cli([...args, flag, ""]), 2).code).toBe(
        "INVALID_ARGUMENT",
      );
    expect(requests).toEqual([]);
    const privateEnv = { ...local, DECKFLOW_API_URL: base + "/private" };
    expect(result(await cli(args, privateEnv), 2).message).toContain(
      "DECKFLOW_WEB_URL",
    );
    const d = await cli(["doctor", "--json"], privateEnv);
    expect(JSON.parse(d.stdout).data.checks).toContainEqual(
      expect.objectContaining({ id: "web_url", code: "WEB_URL_REQUIRED" }),
    );
    expect(requests.every((x) => x.path.startsWith("/private/"))).toBe(true);
    expect(result(await cli(args, local)).url).toContain(
      base + "/viewer/s/ws/",
    );
  });
  it("chooses the sole accessible workspace once and returns all seven files without persisting it", async () => {
    const rows = Array.from({ length: 7 }, (_, i) => ({
      ...sampleFile,
      id: "doc" + i,
      name: "Doc " + i,
    }));
    handler = (_, res, path) => {
      if (path.endsWith("/my/spaces"))
        return json(res, [
          { id: "blocked", status: "disabled" },
          { id: "former", memberStatus: "suspended" },
          { id: "ws", memberStatus: "activated", status: "enabled" },
        ]);
      if (path.endsWith("/spaces/ws")) return json(res, { id: "ws" });
      if (path.includes("/spaces/ws/files"))
        return json(res, { rows, count: rows.length });
      if (path.includes("/spaces/ws/folders"))
        return json(res, { rows: [], count: 0 });
    };
    const ls = await cli(["ls", "/", "--json"], unbound);
    expect(result(ls).items).toHaveLength(7);
    expect(JSON.parse(ls.stdout).meta.workspace_id).toBe("ws");
    expect(requests.filter((x) => x.path.endsWith("/my/spaces"))).toHaveLength(
      1,
    );
    expect(requests.filter((x) => x.path.endsWith("/spaces/ws"))).toHaveLength(
      1,
    );
    expect(await readdir(join(temp, ".deckflow"))).not.toContain("credentials");
  });
  it("stops before upload for ambiguous, empty and partial authorized lists", async () => {
    await writeFile(join(temp, "note.txt"), "local sample");
    const candidates = ["a", "b"].map((id) => ({
      id,
      name: "同名",
      role: "restricted",
      inviteCode: "HIDDEN",
      ownerId: "HIDDEN",
    }));
    for (const [list, reason] of [
      [candidates, "multiple_workspaces"],
      [[], "no_accessible_workspace"],
      [{ rows: [candidates[0]], count: 2 }, "incomplete_list"],
    ] as const) {
      handler = (_, res, path) =>
        path.endsWith("/my/spaces") ? json(res, list) : undefined;
      const run = await cli(
        ["put", "note.txt", "/note.txt", "--yes", "--json"],
        unbound,
      );
      expect(result(run, 2)).toMatchObject({
        code: "WORKSPACE_REQUIRED",
        details: { reason },
      });
      expect(run.stdout).not.toContain("HIDDEN");
      if (list === candidates)
        expect(result(run, 2).details.candidates).toEqual(
          candidates.map(({ id, name, role }) => ({ id, name, role })),
        );
    }
    expect(requests.map((r) => r.path)).toEqual(
      Array(3).fill("/api/my/spaces"),
    );
  });
  it("never substitutes a different workspace after losing the saved one", async () => {
    handler = (_, res) => json(res, { id: "former" });
    result(await cli(["ws", "use", "former", "--json"], unbound));
    requests = [];
    for (const status of [403, 404, 200]) {
      handler = (_, res, path) =>
        path.endsWith("/my/spaces")
          ? json(res, [{ id: "other" }])
          : json(res, { id: "former", status: "disabled" }, status);
      expect(
        result(await cli(["mkdir", "/new", "--yes", "--json"], unbound), 3),
      ).toMatchObject({
        code: "WORKSPACE_UNAVAILABLE",
        details: { reason: "default_unavailable" },
      });
    }
    expect(requests.map((x) => [x.method, x.path])).toEqual(
      Array(3).fill(["GET", "/api/spaces/former"]),
    );
  });
});
