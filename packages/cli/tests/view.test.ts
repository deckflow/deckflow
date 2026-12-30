import { execFile } from "node:child_process";
import { createHash } from "node:crypto";
import { createRequire } from "node:module";
import { mkdtemp, readFile, readdir, rm, writeFile } from "node:fs/promises";
import { createServer } from "node:http";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { afterEach, beforeAll, beforeEach, describe, expect, it } from "vitest";
import decode from "@jsquash/webp/codec/dec/webp_dec.js";
import encode from "@jsquash/webp/codec/enc/webp_enc.js";
import { defaultOptions } from "@jsquash/webp/meta.js";

const binary = resolve(process.env.DECKFLOW_TEST_BINARY || "dist/cli.js");
const node = process.env.DECKFLOW_TEST_NODE || process.execPath;
const route = "/api/spaces/ws/files/report";
let base: string,
  home: string,
  format: string,
  operation: string,
  active: string;
let denied: number, broken: number, sourceCount: number;
let oversize: boolean;
type Locator = {
  page?: number;
  sheetName?: string;
  timeMs?: number;
  lineStart?: number;
  lineEnd?: number;
  range?: string;
  jsonPath?: string;
  waveform?: boolean;
  startMs?: number;
  endMs?: number;
  angle?: number;
  artboard?: string;
};
let frames: Locator[], calls: URL[], reads: number[], unexpected: string[];
let server: ReturnType<typeof createServer>;
let decoder: Awaited<ReturnType<typeof decode>>;
const samples: Buffer[] = [];
const damaged = new Map<number, Buffer>();
const stored = (index: number) => damaged.get(index) ?? samples[index];
const sha = (b: Buffer) => createHash("sha256").update(b).digest("hex");
const requireModule = createRequire(import.meta.url);
// Keep the centre free for the colour probe. A visible page number also lets
// reviewers compare every source tile to its caption after a missing page.
function stampPage(pixels: Uint8Array, page: number) {
  const digits = [
    [7, 5, 5, 5, 7],
    [2, 6, 2, 2, 7],
    [7, 1, 7, 4, 7],
    [7, 1, 7, 1, 7],
    [5, 5, 7, 1, 1],
    [7, 4, 7, 1, 7],
    [7, 4, 7, 5, 7],
    [7, 1, 1, 1, 1],
    [7, 5, 7, 5, 7],
    [7, 5, 7, 1, 7],
  ];
  for (const [i, digit] of Array.from(String(page)).entries())
    for (const [y, row] of digits[Number(digit)].entries())
      for (let x = 0; x < 3; x++)
        if (row & (4 >> x))
          pixels.fill(
            255,
            4 * ((y + 2) * 32 + 2 + x + 4 * i),
            4 * ((y + 2) * 32 + 3 + x + 4 * i),
          );
}
beforeAll(async () => {
  const wasm = async (name: string) => ({
    noInitialRun: true,
    wasmBinary: await readFile(
      requireModule.resolve(
        "@jsquash/webp/codec/" + name + "/webp_" + name + ".wasm",
      ),
    ),
  });
  decoder = await decode(await wasm("dec"));
  const encoder = await encode(await wasm("enc"));
  for (let page = 0; page <= 20; page++) {
    const pixels = new Uint8Array(32 * 18 * 4);
    for (let n = 0; n < pixels.length; n += 4)
      pixels.set([page * 10, 80, 220 - page * 5, 255], n);
    stampPage(pixels, page);
    samples.push(
      Buffer.from(
        encoder.encode(pixels, 32, 18, { ...defaultOptions, lossless: 1 })!,
      ),
    );
  }
});
beforeEach(async () => {
  format = "pptx";
  operation = "op";
  active = "R2";
  denied = broken = -1;
  damaged.clear();
  sourceCount = 20;
  oversize = false;
  frames = Array.from({ length: 20 }, (_, i) => ({ page: i + 1 }));
  calls = [];
  reads = [];
  unexpected = [];
  home = await mkdtemp(join(tmpdir(), "deckflow-grid-"));
  server = createServer((req, res) => {
    const url = new URL(req.url!, base);
    const path = url.pathname;
    calls.push(url);
    const send = (body: unknown, status = 200) =>
      res
        .writeHead(status, { "content-type": "application/json" })
        .end(JSON.stringify(body));
    if (
      req.method === "GET" &&
      path.startsWith("/frame/") &&
      !req.headers.authorization
    ) {
      const index = Number(path.slice(7));
      reads.push(index);
      return res.end(index === broken ? Buffer.from("corrupt") : stored(index));
    }
    if (
      req.method === "GET" &&
      req.headers.authorization === "Bearer fixture"
    ) {
      if (path === route)
        return send({
          id: "report",
          name: "Deck." + format,
          spaceId: "ws",
          format,
          currentRevisionId: active,
        });
      if (path === route + "/revisions/R1")
        return send({ id: "R1", spaceId: "ws", fileId: "report", format });
      if (
        path === route + "/previews" &&
        url.searchParams.get("revisionId") === "R1" &&
        url.searchParams.get("mode") === "detail"
      ) {
        const offset = Number(url.searchParams.get("offset"));
        const limit = Number(url.searchParams.get("limit"));
        if (denied === offset && limit === 1)
          return send({ code: "denied" }, 403);
        return send({
          operationId: operation,
          revisionId: "R1",
          status: frames.length ? "ready" : "empty",
          count: frames.length,
          partial: frames.length < sourceCount,
          sourcePageCount: sourceCount,
          items: frames
            .map((locator, i) => {
              const index = locator.page ?? i + 1,
                bytes = stored(index);
              return {
                ordinal: i,
                artifactId: "saved",
                itemId: "image-" + index,
                locator: { ...locator, width: 32, height: 18 },
                url: base + "/frame/" + index + "?signature=fixture",
                mediaType: "image/webp",
                bytes: oversize ? 5 * 1024 * 1024 : bytes.length,
                sha256: sha(bytes),
              };
            })
            .slice(offset, offset + limit),
        });
      }
    }
    unexpected.push(req.method + " " + path);
    return send({}, 404);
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
        [binary, "view", "id:report", ...args, "--no-input"],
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

const version = ["--revision", "R1"];
const grid = [
  ...version,
  "--pages",
  "1-16",
  "--grid",
  "4x4",
  "--output",
  "overview.webp",
];
async function recordSample(name: string, bytes: Buffer) {
  const folder = process.env.DECKFLOW_VIEW_EVIDENCE;
  if (!folder) return;
  const input = reads.reduce((sum, i) => sum + samples[i].length, 0);
  const image = decoder.decode(new Uint8Array(bytes));
  await writeFile(join(folder, name + ".webp"), bytes, { flag: "wx" });
  await writeFile(
    join(folder, name + ".json"),
    JSON.stringify(
      {
        requests: calls.length,
        image_requests: reads.length,
        image_bytes: input,
        output_bytes: bytes.length,
        width: image.width,
        height: image.height,
        sha256: sha(bytes),
      },
      null,
      2,
    ) + "\n",
    { flag: "wx" },
  );
}
describe("issue 130: saved previews", () => {
  it("keeps a prior page intact and signs each original preview only after reading metadata", async () => {
    const result = await data(
      ...version,
      "--page",
      "18",
      "--output",
      "18.webp",
    );
    expect(result).toMatchObject({
      revision: "R1",
      ref: expect.stringContaining("/report/R1/slide/18?"),
      status: "ready",
      coverage: [18],
      pages: [
        {
          page: 18,
          artifact_id: "saved",
          item_id: "image-18",
          mime_type: "image/webp",
          width: 32,
          height: 18,
        },
      ],
    });
    expect(await readFile(join(home, "18.webp"))).toEqual(samples[18]);
    expect(reads).toEqual([18]);
    expect(calls).toHaveLength(5);
    await recordSample("slide-18", await readFile(join(home, "18.webp")));
  });
  it.each([false, true])(
    "lays out the original numbered cells without shifting on omissions (%s)",
    async (gap) => {
      if (gap) frames.splice(6, 1);
      const result = await data(...grid);
      expect(result.status).toBe(gap ? "partial" : "ready");
      expect(result.missing).toEqual(gap ? [{ from: 7, to: 7 }] : []);
      const sheet = result.overview;
      expect(sheet).toMatchObject({
        derived: true,
        width: 1280,
        height: 848,
        columns: 4,
        rows: 4,
      });
      expect(sheet.cells[6]).toMatchObject({
        page: 7,
        row: 2,
        column: 3,
        missing: gap,
      });
      expect(sheet.cells[7]).toMatchObject({
        page: 8,
        row: 2,
        column: 4,
        missing: false,
        item_id: "image-8",
      });
      const bytes = await readFile(join(home, "overview.webp"));
      expect(sha(bytes)).toBe(sheet.sha256);
      await recordSample(gap ? "grid-with-gap" : "grid", bytes);
      const pixels = decoder.decode(new Uint8Array(bytes));
      expect(pixels.width).toBe(sheet.width);
      expect(pixels.height).toBe(sheet.height);
      for (let page = 1; page <= 16; page++) {
        const x = ((page - 1) % 4) * 320 + 160,
          y = Math.floor((page - 1) / 4) * 212 + 92;
        if (page === 7 && gap) continue;
        expect(
          Math.abs(pixels.data[(y * 1280 + x) * 4] - page * 10),
        ).toBeLessThan(7);
      }
      expect(calls).toHaveLength(gap ? 33 : 35);
      expect(sheet.source_bytes).toBe(
        reads.reduce((sum, index) => sum + samples[index].length, 0),
      );
    },
  );
  it("checks local limits and refuses fabricated sheets", async () => {
    for (const flags of [
      ["--revision="],
      ["--page="],
      ["--page", "2147483648"],
      ["--pages", "4-2"],
      ["--pages", "1-2", "--page="],
      ["--pages", "1-17", "--grid", "4x4"],
      ["--pages", "1-2", "--grid", "0x1"],
      ["--entry", "a.pdf"],
      ["--at", "5", "--page", "1"],
      ["--pages", "1-2", "--grid", "11x11"],
    ]) {
      expect(
        (await run(...flags, "--output", "x.webp", "--json")).code,
      ).not.toBe(0);
    }
    expect(calls).toHaveLength(0);
    oversize = true;
    expect((await run(...grid, "--json")).code).toBe(2);
    expect(reads).toEqual([]);
    oversize = false;
    frames = [];
    expect((await run(...grid, "--json")).code).not.toBe(0);
    expect(await readdir(home)).not.toContain("overview.webp");
  });
  it("rejects ambiguous point results before requesting any image bytes", async () => {
    format = "video";
    frames = [{ timeMs: 1000 }, { timeMs: 1000 }];
    const result = await run(
      ...version,
      "--at",
      "1",
      "--output",
      "frame.webp",
      "--json",
    );
    expect(result.code).not.toBe(0);
    expect(reads).toEqual([]);
    expect(await readdir(home)).not.toContain("frame.webp");
  });
  it("never overwrites and cleans up after loss of access or a bad image", async () => {
    denied = 1;
    expect((await run(...grid, "--json")).code).not.toBe(0);
    expect(reads).toEqual([1]);
    denied = -1;
    broken = 2;
    expect((await run(...grid, "--json")).code).not.toBe(0);
    expect(
      (await readdir(home)).filter(
        (f) => f.endsWith(".tmp") || f.endsWith(".webp"),
      ),
    ).toEqual([]);
    await writeFile(join(home, "overview.webp"), "existing");
    reads = [];
    expect((await run(...grid, "--json")).code).not.toBe(0);
    expect(await readFile(join(home, "overview.webp"), "utf8")).toBe(
      "existing",
    );
    expect(reads).toEqual([]);
  });
  it("rejects a damaged WebP even when its stored SHA-256 and dimensions match", async () => {
    const bytes = Buffer.from(samples[18]);
    expect(bytes.toString("ascii", 12, 16)).toBe("VP8L");
    bytes.fill(0, 25);
    expect(decoder.decode(new Uint8Array(bytes))).toBeFalsy();
    damaged.set(18, bytes);
    const args = [...version, "--page", "18", "--output", "18.webp", "--json"];
    const bad = await run(...args);
    expect(bad.code).toBe(5);
    expect(JSON.parse(bad.stdout)).toMatchObject({
      ok: false,
      error: { code: "PREVIEW_DECODE_FAILED", details: { page: 18 } },
    });
    expect(bad.stdout + bad.stderr).not.toContain("signature");
    expect(reads).toEqual([18]);
    expect(await readdir(home)).not.toContain("18.webp");
    await writeFile(join(home, "18.webp"), "keep");
    expect((await run(...args)).code).not.toBe(0);
    expect(await readFile(join(home, "18.webp"), "utf8")).toBe("keep");
    expect(reads).toEqual([18]);
  });
  it("reports the damaged page, preserves completed pages and never publishes an invalid grid", async () => {
    damaged.set(2, samples[2].subarray(0, 32));
    const result = await run(
      ...version,
      "--pages",
      "1-3",
      "--output",
      "pages",
      "--json",
    );
    expect(result.code).toBe(10);
    expect(JSON.parse(result.stdout)).toMatchObject({
      ok: false,
      error: {
        code: "PARTIAL_SAVE",
        details: {
          code: "PREVIEW_DECODE_FAILED",
          page: 2,
          completed: [
            expect.stringContaining(join(home, "pages", "page-0001.webp")),
          ],
          failed: expect.stringContaining(
            join(home, "pages", "page-0002.webp"),
          ),
        },
      },
    });
    expect(await readdir(join(home, "pages"))).toEqual(["page-0001.webp"]);
    expect(await readFile(join(home, "pages", "page-0001.webp"))).toEqual(
      samples[1],
    );
    expect(reads).toEqual([1, 2]);
    const overview = await run(...grid, "--json");
    expect(overview.code).toBe(5);
    expect(JSON.parse(overview.stdout).error).toMatchObject({
      code: "PREVIEW_DECODE_FAILED",
      details: { page: 2 },
    });
    expect(await readdir(home)).not.toContain("overview.webp");
    expect(reads).toEqual([1, 2, 1, 2]);
  });
  it("selects exact half-open video timestamps and authenticates cursor, batch and file again", async () => {
    format = "video";
    active = "R1";
    frames = [
      { timeMs: 30000 },
      { timeMs: 35500 },
      { timeMs: 50000 },
      { timeMs: 60000 },
    ];
    const selected = [
      "--start",
      "30s",
      "--end",
      "60",
      "--interval",
      "10",
      "--limit",
      "1",
      "--output",
      "frames",
    ];
    const first = await data(...selected);
    expect(first.missing).toEqual([{ at: 40 }]);
    expect(first.items[0].locator.timeMs).toBe(30000);
    expect(reads).toEqual([1]);
    const cursor = first.next_cursor;
    active = "R2";
    const second = await data(...selected, "--cursor", cursor);
    expect(second.items[0].locator.timeMs).toBe(50000);
    expect(reads).toEqual([1, 3]);
    expect(second.next_cursor).toBeNull();
    expect(
      (await run(...selected, "--cursor", cursor + "x", "--json")).code,
    ).not.toBe(0);
    operation = "replaced";
    expect(
      (await run(...selected.slice(0, -2), "--cursor", cursor, "--json")).code,
    ).not.toBe(0);
    expect(
      (await run(...version, "--start", "1", "--end", "2", "--json")).code,
    ).not.toBe(0);
  });
  it.each([
    [
      "audio",
      ["--start", "1", "--end", "3"],
      { waveform: true, startMs: 1000, endMs: 3000 },
    ],
    [
      "xlsx",
      ["--sheet", "Q1", "--range", "A1:B4"],
      { sheetName: "Q1", range: "A1:B4" },
    ],
    ["text", ["--line", "12"], { lineStart: 10, lineEnd: 13 }],
    ["json", ["--path", "$.revenue"], { jsonPath: "$.revenue" }],
    ["video", ["--at", "3.5s"], { timeMs: 3500 }],
    ["psd", ["--artboard", "Cover"], { artboard: "Cover" }],
    ["glb", ["--angle", "45"], { angle: 45 }],
  ] as const)(
    "only uses the matching saved locator of a %s file",
    async (f, args, locator) => {
      format = f;
      frames = [{}, locator];
      const result = await data(
        ...version,
        ...args,
        "--output",
        "selected.webp",
      );
      expect(result.items).toHaveLength(1);
      expect(result.items[0].locator).toMatchObject(locator);
      expect(reads).toEqual([2]);
      frames = [{}];
      expect((await run(...version, ...args, "--json")).code).not.toBe(0);
    },
  );
});
