import { spawn } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdtemp, rm } from "node:fs/promises";
import { createServer } from "node:http";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

const binary = resolve(process.env.DECKFLOW_TEST_BINARY || "dist/cli.js");
const node = process.env.DECKFLOW_TEST_NODE || process.execPath;
const space = "/api/spaces/ws";
const file = space + "/files/f1";
const original = "\uFEFF第一行\r\n末行\r\n";
const marker = "竞品分析 · 帆桥 Atlas";
const slide = { page: 18, text: marker };

let home: string;
let base: string;
let server: ReturnType<typeof createServer>;
let format: string;
let current: string;
let response: Record<string, unknown>;
let continuation: Record<string, unknown> | undefined;
let raw: string;
let includeDigest: boolean;
let responseStatus: number;
let requests: URL[];
let ranges: (string | undefined)[];
let transferred: number;
let rangeResponse: "valid" | "wrong" | "ignore" | "corrupt";
let revoked: boolean;
let declaredBytes: number | undefined;
let unexpected: string[];

function parsedQueries() {
  return requests
    .filter((url) => url.pathname.endsWith("/parsed"))
    .map((url) => Object.fromEntries(url.searchParams));
}

function ref(path: string) {
  return (
    "deckflow://ws/f1/r1/" +
    path +
    "?instance=" +
    encodeURIComponent(base + "/api")
  );
}

beforeEach(async () => {
  home = await mkdtemp(join(tmpdir(), "deckflow-cat-"));
  format = "pptx";
  current = "r1";
  response = {};
  raw = original;
  includeDigest = true;
  continuation = undefined;
  responseStatus = 200;
  requests = [];
  ranges = [];
  transferred = 0;
  revoked = false;
  declaredBytes = undefined;
  rangeResponse = "valid";
  unexpected = [];
  server = createServer((req, res) => {
    const url = new URL(req.url!, base);
    requests.push(url);
    const path = url.pathname;
    const send = (body: unknown, status = 200) =>
      res
        .writeHead(status, { "content-type": "application/json" })
        .end(JSON.stringify(body));
    // Only original text may use the bytes route. Complex documents must
    // work even when no original content or preview endpoint is available.
    if (
      path === "/bytes" &&
      ["txt", "json"].includes(format) &&
      req.method === "GET"
    ) {
      const range = req.headers.range;
      ranges.push(range);
      let bytes = Buffer.from(raw);
      if (range && rangeResponse !== "ignore") {
        const start = Number(range.slice(6, -1));
        res.writeHead(206, {
          "content-range":
            "bytes " +
            (rangeResponse === "wrong" ? 0 : start) +
            "-" +
            (bytes.length - 1) +
            "/" +
            bytes.length,
        });
        bytes = bytes.subarray(start);
        if (rangeResponse === "corrupt") bytes[bytes.length - 1] = 65;
      }
      transferred += bytes.length;
      return res.end(bytes);
    }
    if (
      req.method === "GET" &&
      req.headers.authorization === "Bearer fixture"
    ) {
      const row = {
        id: "f1",
        spaceId: "ws",
        name: "报告." + format,
        format,
        currentRevisionId: current,
        rowVersion: 3,
        status: "active",
      };
      if (path === file) return revoked ? send({}, 403) : send(row);
      if (path === space + "/folders") return send({ rows: [], count: 0 });
      if (path === space + "/files") return send({ rows: [row], count: 1 });
      if (path === file + "/revisions/r1")
        return send({
          id: "r1",
          fileId: "f1",
          spaceId: "ws",
          name: row.name,
          format,
        });
      if (path === file + "/revisions/r1/parsed") {
        if (responseStatus !== 200)
          return send({ code: "DENIED" }, responseStatus);
        const dryRun = url.searchParams.get("dryRun") === "true";
        return send({
          fileId: "f1",
          revisionId: "r1",
          source: "parse",
          status: "ready",
          snapshot: "fixture-v1",
          items: dryRun ? [] : [slide],
          coverage: { total: 1, returned: dryRun ? 0 : 1, offset: 0 },
          missing: [],
          nextCursor: null,
          ...response,
          ...(url.searchParams.has("cursor") ? continuation : undefined),
        });
      }
      if (
        ["txt", "json"].includes(format) &&
        [file + "/content", file + "/revisions/r1/content"].includes(path)
      )
        return send({
          fileId: "f1",
          revisionId: "r1",
          mediaType: format === "json" ? "application/json" : "text/plain",
          bytes: declaredBytes ?? Buffer.byteLength(raw),
          sha256: includeDigest
            ? createHash("sha256").update(raw).digest("hex")
            : undefined,
          url: base + "/bytes",
        });
    }
    unexpected.push(req.method + " " + path);
    return send({}, 403);
  });
  await new Promise<void>((done, fail) =>
    server.once("error", fail).listen(0, "127.0.0.1", done),
  );
  const address = server.address();
  if (!address || typeof address === "string") throw Error("No loopback port");
  base = "http://127.0.0.1:" + address.port;
});

afterEach(async () => {
  await new Promise<void>((done) => server.close(() => done()));
  await rm(home, { recursive: true, force: true });
  expect(unexpected).toEqual([]);
});

function cat(...args: string[]) {
  return run("cat", ...args);
}

function run(...args: string[]) {
  return new Promise<{ code: number | null; stdout: string; stderr: string }>(
    (done, fail) => {
      const child = spawn(node, [binary, ...args, "--no-input"], {
        cwd: home,
        env: {
          ...process.env,
          HOME: home,
          USERPROFILE: home,
          XDG_CONFIG_HOME: home,
          DECKFLOW_TOKEN: "fixture",
          DECKFLOW_API_URL: base + "/api",
          DECKFLOW_WEB_URL: base + "/web",
          DECKFLOW_LANG: "zh",
          DECKFLOW_WORKSPACE: "ws",
        },
        stdio: ["ignore", "pipe", "pipe"],
      });
      let stdout = "",
        stderr = "";
      child.stdout.setEncoding("utf8").on("data", (chunk) => (stdout += chunk));
      child.stderr.setEncoding("utf8").on("data", (chunk) => (stderr += chunk));
      child.on("error", fail);
      child.on("close", (code) => done({ code, stdout, stderr }));
    },
  );
}

async function data(...args: string[]) {
  const run = await cat(...args, "--json");
  expect(run.code, run.stderr + run.stdout).toBe(0);
  const envelope = JSON.parse(run.stdout);
  expect(envelope.ok).toBe(true);
  return envelope.data;
}

async function failure(...args: string[]) {
  const run = await cat(...args, "--json");
  expect(run.code, run.stdout).toBeGreaterThan(0);
  expect(run.stderr + run.stdout).not.toContain(marker);
  const envelope = JSON.parse(run.stdout);
  expect(envelope.ok).toBe(false);
  expect(envelope.error.code).toBeTruthy();
  return envelope.error;
}

describe("issue 208: reject malformed read cursors locally", () => {
  const encode = (value: unknown) =>
    Buffer.from(JSON.stringify(value)).toString("base64url");
  it.each([false, true])(
    "checks text before requesting content (digest: %s)",
    async (digest) => {
      includeDigest = digest;
      format = "txt";
      for (const token of [
        "garbage",
        encode({ key: "wrong", offset: 1 }),
        encode({ key: "a".repeat(64), offset: 0 }),
        encode({ key: "a".repeat(64), offset: 1 }) + "=",
      ])
        expect((await failure("id:f1", "--cursor", token)).code).toBe(
          "INVALID_ARGUMENT",
        );
      expect(requests).toEqual([]);
      const first = await data("id:f1", "--limit", "1");
      const more = ["id:f1", "--cursor", first.next_cursor];
      expect((await data(...more)).content).toBe("末行\r\n");
      raw = "changed\nsource";
      expect((await failure(...more)).code).toBe("INVALID_ARGUMENT");
    },
  );
  it("rejects broken parsed, signed preview and exact match cursors before lookup", async () => {
    for (const command of [
      ["cat", "id:f1", "--page", "18"],
      ["view", "id:f1"],
      ["grep", "word", "id:f1"],
      ["grep", "word", "id:f1", "--revision", "r1"],
      ["grep", "word", "/报告.pptx"],
    ]) {
      for (const token of [
        "garbage",
        encode({ key: "a".repeat(64), cursor: "opaque" }),
      ]) {
        const result = await run(...command, "--cursor", token, "--json");
        expect(result.code).toBe(2);
        expect(JSON.parse(result.stdout).error.code).toBe("INVALID_ARGUMENT");
      }
    }
    expect(requests).toEqual([]);
  });
  it("rejects a parsed continuation replayed from offset zero", async () => {
    response = {
      nextCursor: "next",
      coverage: { total: 2, returned: 1, offset: 0 },
    };
    const first = await data("id:f1", "--limit", "1");
    continuation = { nextCursor: null };
    expect((await failure("id:f1", "--cursor", first.next_cursor)).code).toBe(
      "INVALID_ARGUMENT",
    );
    expect(parsedQueries().map((q) => q.cursor)).toEqual([undefined, "next"]);
  });
});

describe("issue 153: existing revision representations", () => {
  it("reads the same slide by path, ID and pinned reference after the active revision changes", async () => {
    const first = await data("/报告.pptx", "--page", "18");
    current = "r2";
    const second = await data("id:f1", "--revision", "r1", "--page", "18");
    const uri = ref("slide/18");
    const third = await data(uri);
    for (const item of [first, second, third])
      expect(item).toMatchObject({
        file_id: "f1",
        revision_id: "r1",
        locator: { page: 18 },
        content: marker,
        source: "parse",
        status: "ready",
        snapshot: "fixture-v1",
        coverage: { total: 1, returned: 1, offset: 0 },
        missing: [],
        next_cursor: null,
      });
    expect(third.ref).toBe(uri);
    expect(await cat(uri)).toEqual({ code: 0, stdout: marker, stderr: "" });
    expect(parsedQueries()).toEqual(
      Array(4).fill(expect.objectContaining({ page: "18" })),
    );
  });

  it("rejects conflicting references before any request", async () => {
    const uri = ref("slide/18");
    for (const [flag, value] of [
      ["--page", "12"],
      ["--revision", "r2"],
    ]) {
      expect((await failure(uri, flag, value)).code).toBe("REFERENCE_CONFLICT");
    }
    expect(requests).toEqual([]);
  });

  it("checks the selected page without fetching its text during preflight", async () => {
    const result = await data(ref("slide/18"), "--dry-run");
    expect(result).toMatchObject({ dry_run: true });
    expect(JSON.stringify(result)).not.toContain(marker);
    expect(parsedQueries()).toEqual([
      expect.objectContaining({ page: "18", dryRun: "true" }),
    ]);
  });

  it.each([
    ["current", []],
    ["historical", ["--revision", "r1"]],
  ] as const)(
    "checks a %s PDF before fetching text for a whole document or a page",
    async (version, args) => {
      format = "pdf";
      if (version === "historical") current = "r2";
      for (const location of [[], ["--page", "18"]]) {
        const selection = ["id:f1", ...args, ...location];
        for (const status of ["ready", "empty", "not_ready", "unsupported"]) {
          const available = status === "ready" || status === "empty";
          response = {
            status,
            coverage: { total: 1, returned: available ? 1 : 0, offset: 0 },
            missing: available ? [] : [{ reason: status }],
          };
          const before = parsedQueries().length;
          if (available) {
            const plan = await data(...selection, "--dry-run");
            expect(plan).toMatchObject({ dry_run: true });
            expect(JSON.stringify(plan)).not.toContain(marker);
            response.items = [
              { page: 18, text: status === "empty" ? "" : marker },
            ];
            expect(await data(...selection)).toMatchObject({
              status,
              content: status === "empty" ? "" : marker,
            });
          } else {
            const plan = await failure(...selection, "--dry-run");
            const executed = await failure(...selection);
            expect(plan.code).toBe("PARSE_" + status.toUpperCase());
            expect(executed.code).toBe(plan.code);
          }
          const [first, second] = parsedQueries().slice(before);
          expect(first).toEqual({ ...second, dryRun: "true" });
          expect(second.dryRun).toBeUndefined();
        }
      }
      expect(
        requests.some((url) => /\/(bytes|content)$/.test(url.pathname)),
      ).toBe(false);
    },
    20000,
  );

  it("reports missing pages without substituting another page or hiding a partial result", async () => {
    format = "pdf";
    const missing = [{ page: 18, reason: "not_ready" }];
    response = {
      status: "partial",
      items: [
        { page: 17, text: "前页" },
        { page: 19, text: "后页" },
      ],
      coverage: { total: 3, returned: 2, offset: 0 },
      missing,
    };
    const args = ["id:f1", "--pages", "17-19"];
    expect(await data(...args)).toMatchObject({
      status: "partial",
      content: "前页\n后页",
      locator: { pages: "17-19" },
      missing,
    });
    const run = await cat(...args);
    expect(run.code).toBe(0);
    expect(run.stdout).toBe("前页\n后页");
    expect(run.stderr).toContain("18");
    expect(parsedQueries()[0].pages).toBe("17-19");
    response = {
      status: "partial",
      items: [],
      missing,
      coverage: { total: 1, returned: 0, offset: 0 },
    };
    await failure("id:f1", "--page", "18");
  });

  it("distinguishes a genuine blank page from unavailable representations", async () => {
    response = { status: "empty", items: [{ page: 18, text: "" }] };
    expect(await data(ref("slide/18"))).toMatchObject({
      status: "empty",
      content: "",
    });
    for (const status of [
      "not_ready",
      "processing",
      "failed",
      "unsupported",
      "unavailable",
    ]) {
      response = {
        status,
        items: [],
        coverage: { total: 0, returned: 0, offset: 0 },
        missing: [{ reason: status }],
      };
      await failure("id:f1");
    }
    expect(parsedQueries()).toHaveLength(6);
  });

  it("keeps an existing outline structured and fails when the structure is absent", async () => {
    format = "docx";
    const items = [
      { page: 2, level: 1, text: "业务概况" },
      { page: 3, level: 2, text: "渠道" },
    ];
    response = {
      source: "outline",
      items,
      coverage: { total: 2, returned: 2, offset: 0 },
    };
    expect(await data("id:f1", "--outline", "--format", "json")).toMatchObject({
      source: "outline",
      content: items,
    });
    expect(parsedQueries()[0].representation).toBe("outline");
    expect((await data("id:f1", "--outline")).locations).toEqual([
      { page: 2, level: 1 },
      { page: 3, level: 2 },
    ]);
    response = {
      source: "outline",
      status: "unavailable",
      items: [],
      missing: [{ reason: "outline_unavailable" }],
      coverage: { total: 0, returned: 0, offset: 0 },
    };
    await failure("id:f1", "--outline");
  });

  it("preserves embedded line breaks and quotes in worksheet cells", async () => {
    format = "xlsx";
    const sheet = "营收 Q1";
    const items = [
      { sheet, row: 1, values: ["项目", "金额"], text: "项目\t金额" },
      {
        sheet,
        row: 2,
        values: ['含,逗号和"引号"', "上\n下"],
        text: '含,逗号和"引号"\t上\n下',
      },
    ];
    response = {
      source: "worksheet",
      items,
      coverage: { total: 2, returned: 2, offset: 0 },
    };
    const args = ["id:f1", "--sheet", sheet, "--range", "A1:B2"];
    const csv = await cat(...args, "--format", "csv");
    expect(csv.code, csv.stderr).toBe(0);
    expect(csv.stdout.replace(/\r\n$/, "")).toBe(
      '项目,金额\r\n"含,逗号和""引号""","上\n下"',
    );
    const uri = ref("sheet/" + encodeURIComponent(sheet)) + "#cell=A1:B2";
    expect(await data(uri, "--format", "json")).toMatchObject({
      source: "worksheet",
      content: items,
    });
    expect(parsedQueries()).toEqual(
      Array(2).fill(expect.objectContaining({ sheet, range: "A1:B2" })),
    );
  });

  it("reads existing OCR and a timestamped transcript without creating jobs", async () => {
    format = "png";
    response = { source: "ocr", items: [{ text: "已识别" }] };
    expect(await data("id:f1")).toMatchObject({
      source: "ocr",
      content: "已识别",
    });
    format = "mp4";
    const items = [{ start: 0, end: 2.5, text: "已转录" }];
    response = { source: "transcript", items };
    expect(
      await data("id:f1", "--start", "0", "--end", "2.5", "--format", "json"),
    ).toMatchObject({ source: "transcript", content: items });
    expect(parsedQueries()[1]).toMatchObject({ start: "0", end: "2.5" });
  });

  it("rechecks access on continuation and does not retry an unavailable revision as current", async () => {
    current = "r2";
    const args = ["id:f1", "--revision", "r1", "--limit", "1"];
    response = {
      nextCursor: "opaque-next",
      coverage: { total: 2, returned: 1, offset: 0 },
    };
    const first = await data(...args);
    expect(first.next_cursor).toBeTruthy();
    responseStatus = 403;
    expect((await failure(...args, "--cursor", first.next_cursor)).code).toBe(
      "PERMISSION_DENIED",
    );
    expect(parsedQueries()[1]).toMatchObject({
      cursor: "opaque-next",
      limit: "1",
    });
    responseStatus = 410;
    await failure(...args);
    expect(parsedQueries()).toHaveLength(3);
  });

  it.each([{ revisionId: "r2" }, { fileId: "other" }])(
    "rejects text for a mismatched object or revision %j",
    async (mismatch) => {
      response = mismatch;
      await failure(ref("slide/18"));
      expect(parsedQueries()).toHaveLength(1);
    },
  );

  it("preserves original UTF-8 BOM and CRLF without a parse request", async () => {
    format = "txt";
    expect(await cat("id:f1")).toEqual({
      code: 0,
      stdout: original,
      stderr: "",
    });
    expect(parsedQueries()).toEqual([]);
  });
  it("checks a text cursor against the signed description before transferring bytes", async () => {
    format = "txt";
    const first = await data("id:f1", "--limit", "1");
    expect(first.content).toBe("\uFEFF第一行\r\n");
    const args = ["id:f1", "--cursor", first.next_cursor];
    expect((await data(...args, "--dry-run")).content).toBeUndefined();
    raw = "new\nsource";
    await failure(...args, "--dry-run");
    await failure(...args);
    expect(requests.filter((url) => url.pathname === "/bytes")).toHaveLength(1);
  });
  it("streams successive result pages and rejects changes to a snapshot or selection", async () => {
    response = {
      nextCursor: "next",
      coverage: { total: 2, returned: 1, offset: 0 },
    };
    continuation = {
      nextCursor: null,
      items: [{ page: 19, text: "收尾" }],
      coverage: { total: 2, returned: 1, offset: 1 },
    };
    const args = ["id:f1", "--pages", "18-19"];
    expect((await cat(...args)).stdout).toBe(marker + "\n收尾");
    expect(await data(...args)).toMatchObject({
      coverage: { total: 2, returned: 2, offset: 0 },
      next_cursor: null,
    });
    const first = await data(...args, "--limit", "1");
    expect((await data(...args, "--cursor", first.next_cursor)).content).toBe(
      "收尾",
    );
    await failure("id:f1", "--pages", "17-19", "--cursor", first.next_cursor);
    continuation.snapshot = "replacement";
    await failure(...args, "--cursor", first.next_cursor);
  });
  it("refuses the wrong page and unsupported nested ZIP and source requests", async () => {
    await failure("id:f1", "--page", "19");
    await failure("id:f1", "--source");
    format = "zip";
    await failure(ref("entry/member.pdf/page/1"));
    await failure("id:f1", "--entry", "member.pdf", "--page", "1");
    await failure("id:f1", "--artboard", "2");
    expect(parsedQueries()).toHaveLength(1);
    expect(requests.some((url) => url.pathname.endsWith("/content"))).toBe(
      false,
    );
  });
  it("selects JSON source nodes without evaluating expressions or inherited keys", async () => {
    format = "json";
    raw = '\uFEFF{"项目":[{"name":"你好","amount":0}]}';
    const obj = await data(
      "id:f1",
      "--source",
      "--path",
      "$.项目[0]",
      "--format",
      "json",
    );
    expect(obj.content).toEqual({ name: "你好", amount: 0 });
    expect((await cat("id:f1", "--path", "$.项目[0].name")).stdout).toBe(
      "你好",
    );
    for (const path of [
      "$.constructor",
      "$.项目[2]",
      "$.项目[*]",
      "$..name",
      "$.项目.slice(0)",
    ])
      await failure("id:f1", "--path", path);
    expect(parsedQueries()).toEqual([]);
  });
  it("preserves exact slide table and chart selectors", async () => {
    response = {
      items: [{ page: 18, row: 3, values: ["x", "y"], text: "x\ty" }],
    };
    const uri = ref("slide/18") + "#table=2&cell=B3:C3";
    expect(await data(uri, "--format", "csv")).toMatchObject({
      content: "x,y",
      ref: uri,
    });
    expect(parsedQueries()[0]).toMatchObject({
      page: "18",
      table: "2",
      range: "B3:C3",
    });
    expect((await failure(uri, "--range", "B4")).code).toBe(
      "REFERENCE_CONFLICT",
    );
    response = { items: [{ page: 18, text: "柱状图" }] };
    expect((await data(ref("slide/18") + "#chart=1")).content).toBe("柱状图");
    expect(parsedQueries()[1].chart).toBe("1");
  });
});

describe("issue 209: resume authorized text matches", () => {
  const args = [
    "grep",
    "A",
    "id:f1",
    "--revision",
    "r1",
    "--limit",
    "1",
    "--json",
  ];
  async function next(cursor?: string, params = args) {
    const r = await run(...params, ...(cursor ? ["--cursor", cursor] : []));
    expect(r.code, r.stderr + r.stdout).toEqual(0);
    return JSON.parse(r.stdout).data;
  }
  it("requests details once per page, reauthorizes before reuse and preserves legacy fields", async () => {
    format = "txt";
    raw = "A1\nA2\nA3\n";
    const a = await next();
    const b = await next(a.next_cursor);
    const c = await next(b.next_cursor);
    expect([a, b, c].map((p) => p.items[0].location.lines)).toEqual([
      "1",
      "2",
      "3",
    ]);
    expect(c.next_cursor).toBeNull();
    expect(b.items[0].hit.evidence.snippet).toBe(b.items[0].snippet);
    expect(b.provenance.hits).toHaveLength(1);
    for (const suffix of ["", "/revisions/r1", "/revisions/r1/content"])
      expect(requests.filter((u) => u.pathname === file + suffix)).toHaveLength(
        3,
      );
    expect(ranges).toEqual([undefined]);
    expect(transferred).toBe(Buffer.byteLength(raw));
    console.log("early hits", requests.length, transferred);
    const compact = await next(a.next_cursor, [...args, "--compact"]);
    expect(compact.items[0]).not.toHaveProperty("hit");
    expect(compact).not.toHaveProperty("provenance");
    raw = "A1\nA2\nA4\n";
    const stale = await run(...args, "--cursor", a.next_cursor);
    expect(stale.code).toBe(2);
    raw = "A1\nA2\nA3\n";
    revoked = true;
    const denied = await run(...args, "--cursor", a.next_cursor);
    expect(denied.code).not.toBe(0);
    expect(denied.stdout + denied.stderr).not.toContain("A2");
  });
  it("verifies sparse UTF-8 range bytes and keeps multiline spans on repeated resumes", async () => {
    format = "txt";
    const pad = "中".repeat(355000);
    raw =
      "A\nZ\n" +
      pad +
      "📈" +
      "x".repeat(79) +
      "A\nZ\n" +
      "y".repeat(300) +
      "A\nZ";
    const q = [...args];
    q[1] = "A\\nZ";
    const first = await next(undefined, q);
    const second = await next(first.next_cursor, q);
    const third = await next(second.next_cursor, q);
    expect(
      [first, second, third].map((v) => v.items[0].location.lines),
    ).toEqual(["1-2", "3-4", "5-6"]);
    expect(second.items[0].location.span.start).toBe(pad.length + 84);
    expect(third.items[0].location.span.start).toBe(pad.length + 388);
    expect(second.items[0].snippet.startsWith("📈")).toBe(true);
    expect(ranges[1]).toBe("bytes=" + (Buffer.byteLength(pad) + 4) + "-");
    expect(transferred).toBeLessThan(Buffer.byteLength(raw) + 700);
    console.log("sparse hits", requests.length, transferred, ranges);
    for (const mode of ["wrong", "corrupt"] as const) {
      rangeResponse = mode;
      const r = await run(...q, "--cursor", first.next_cursor);
      expect(r.code).not.toBe(0);
    }
    rangeResponse = "ignore";
    expect((await next(first.next_cursor, q)).items).toEqual(second.items);
  });
  it("finishes a zero-hit scan and signals excessive input without disclosing text", async () => {
    format = "txt";
    raw = "b".repeat(131072);
    const zero = await next();
    expect(zero).toMatchObject({
      items: [],
      partial: false,
      next_cursor: null,
    });
    expect(transferred).toBe(Buffer.byteLength(raw));
    console.log("zero hits", requests.length, transferred);
    declaredBytes = 67108865;
    const denied = await run(...args);
    expect(denied.code).toBe(2);
    expect(denied.stdout).toContain("预算");
    expect(transferred).toBe(Buffer.byteLength(raw));
  });
});
