import { execFile } from "node:child_process";
import { mkdtemp, rm } from "node:fs/promises";
import { createServer } from "node:http";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

const binary = resolve(process.env.DECKFLOW_TEST_BINARY || "dist/cli.js");
const node = process.env.DECKFLOW_TEST_NODE || process.execPath;
const sheet = "运营 #1 & %";
const route = "/api/spaces/ws/files/report";
let base: string, home: string, format: string, revision: string | null;
let denied: boolean;
let requests: URL[];
let unexpected: string[];
let server: ReturnType<typeof createServer>;

beforeEach(async () => {
  format = "pptx";
  revision = "R1";
  denied = false;
  requests = [];
  unexpected = [];
  home = await mkdtemp(join(tmpdir(), "deckflow-open-"));
  server = createServer((req, res) => {
    const url = new URL(req.url!, base);
    requests.push(url);
    const path = url.pathname;
    const send = (data: unknown, status = 200) =>
      res
        .writeHead(status, { "content-type": "application/json" })
        .end(JSON.stringify(data));
    const row = {
      id: "report",
      spaceId: "ws",
      name: "融资 #1 & 2." + format,
      format,
      status: "active",
      rowVersion: 1,
      currentRevisionId: revision,
    };
    if (
      req.method === "GET" &&
      req.headers.authorization === "Bearer fixture"
    ) {
      if (path === "/api/spaces/ws/files")
        return send({ rows: [row], count: 1 });
      if (path === "/api/spaces/ws/folders")
        return send({ rows: [], count: 0 });
      if (path === route) return send(row);
      if (path === route + "/revisions/R1")
        return denied
          ? send({}, 404)
          : send({ ...row, id: "R1", fileId: "report" });
      if (path === route + "/revisions/R1/parsed")
        return send({
          fileId: "report",
          revisionId: "R1",
          source: format === "xlsx" ? "worksheet" : "transcript",
          status: "ready",
          snapshot: "v1",
          missing: [],
          coverage: { total: 1, returned: 1, offset: 0 },
          nextCursor: null,
          items:
            format === "xlsx"
              ? [{ sheet, row: 2, values: ["原值"], text: "原值" }]
              : [{ start: 2, end: 4, text: "原值" }],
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

function run(...args: string[]) {
  return new Promise<{ code: number | string; stdout: string; stderr: string }>(
    (done) => {
      execFile(
        node,
        [binary, ...args, "--no-input"],
        {
          cwd: home,
          env: {
            ...process.env,
            HOME: home,
            USERPROFILE: home,
            XDG_CONFIG_HOME: home,
            DECKFLOW_API_URL: base + "/api",
            DECKFLOW_WEB_URL: base + "/web",
            DECKFLOW_TOKEN: "fixture",
            DECKFLOW_WORKSPACE: "ws",
            DECKFLOW_LANG: "en",
          },
        },
        (err, stdout, stderr) => done({ code: err?.code ?? 0, stdout, stderr }),
      );
    },
  );
}

async function data(...args: string[]) {
  const result = await run(...args, "--json");
  expect(result.code, result.stdout + result.stderr).toBe(0);
  expect(result.stdout).not.toContain("fixture");
  return JSON.parse(result.stdout).data;
}

describe("issue 140: authenticated viewer links", () => {
  it("pins the resolved revision even for a document-only link and never requests shares, files or rendering", async () => {
    const link = base + "/web/s/ws/files/report?revision=R1";
    expect(await run("open", "id:report")).toEqual({
      code: 0,
      stdout: link + "\n",
      stderr: "",
    });
    const byPath = await data("open", "/融资 #1 & 2.pptx", "--page", "18");
    revision = "R2";
    const byId = await data(
      "open",
      "id:report",
      "--revision",
      "R1",
      "--page",
      "18",
    );
    const byRef = await data("open", byPath.ref);
    expect(byPath).toMatchObject({
      url: link + "&page=18",
      document_id: "report",
      revision_id: "R1",
      locator: { page: 18 },
    });
    expect(byId).toEqual(byPath);
    expect(byRef).toEqual(byPath);
    expect(requests.filter((r) => r.pathname.endsWith("/parsed"))).toEqual([]);
  });

  it("preserves line intervals and structured paths without implying a whole-file reference", async () => {
    format = "json";
    const line = await data("open", "id:report", "--lines", "2-4");
    expect(line).toMatchObject({
      locator: { lines: "2-4" },
      url: base + "/web/s/ws/files/report?revision=R1&lines=2-4",
    });
    expect(await data("open", line.ref)).toEqual(line);
    const node = await data("open", "id:report", "--path", "$.汇总[1]");
    expect(node.ref).toBeNull();
    expect(new URL(node.url).searchParams.get("path")).toBe("$.汇总[1]");
  });

  it("round trips worksheet and range references and preserves special characters in workspaces", async () => {
    format = "xlsx";
    const input = await data(
      "open",
      "id:report",
      "--sheet",
      "折扣 Q1 & Q2",
      "--range",
      "b2:d3",
    );
    expect(await data("open", input.ref)).toEqual(input);
    for (const cmd of ["open", "cat"]) {
      const item = await data(
        cmd,
        "id:report",
        "--sheet",
        sheet,
        "--range",
        "b2",
      );
      expect(item).toMatchObject({
        ref: null,
        locator: { sheet, range: "B2" },
      });
      const url = cmd === "open" ? new URL(item.url) : requests.at(-1)!;
      expect(url.searchParams.get("sheet")).toBe(sheet);
      expect(url.searchParams.get("range")).toBe("B2");
      expect(url.hash).toBe("");
    }
  });

  it("agrees with cat on media time intervals and the seconds suffix", async () => {
    format = "mp4";
    for (const cmd of ["open", "cat"]) {
      const item = await data(
        cmd,
        "id:report",
        "--start",
        "0s",
        "--end",
        "3.5s",
      );
      expect(item.locator).toEqual({ start: 0, end: 3.5 });
      const url = cmd === "open" ? new URL(item.url) : requests.at(-1)!;
      expect(url.searchParams.get("start")).toBe("0");
      expect(url.searchParams.get("end")).toBe("3.5");
    }
  });

  it("refuses missing revisions, deleted history and ZIP member navigation", async () => {
    revision = null;
    expect((await run("open", "id:report")).code).not.toBe(0);
    revision = "R2";
    denied = true;
    const old = await run("open", "id:report", "--revision", "R1");
    expect(old.code).not.toBe(0);
    expect(old.stdout).not.toContain("/web/");
    format = "zip";
    expect((await run("open", "id:report", "--page", "2")).code).not.toBe(0);
  });

  it.each([
    ["id:report", "--revision="],
    ["id:report", "--revision", "../R1"],
    ["id:report", "--at", "99999999999999999999999"],
    ["id:report", "--line", "0"],
    ["id:report", "--lines", "4-2"],
    ["id:report", "--sheet", "A", "--range", "XFE1"],
    ["id:report", "--sheet", "A", "--range", "B2:A1"],
    ["id:report", "--page", "1", "--line", "2"],
    ["id:report", "--pages", "1-2"],
    ["id:report", "--entry", "inside.pdf"],
    ["id:report", "--at", "1", "--end", "2"],
    ["id:report", "--start", "1", "--end", "1"],
    ["deckflow://ws/report/R1#lines=2-3", "--page", "1"],
    ["deckflow://ws/report/R1/sheet/Q1#cell=B3", "--range", "A2"],
    ["deckflow://ws/report/R1/slide/1", "--sheet", "Q1"],
  ])("rejects incompatible selection %s %s %s before I/O", async (...args) => {
    expect((await run("open", ...args)).code).toBe(2);
    expect(requests).toEqual([]);
  });
});
