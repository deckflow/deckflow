import { createHash } from "node:crypto";
import { readFile, stat, writeFile } from "node:fs/promises";
import { createServer } from "node:http";
import { buffer } from "node:stream/consumers";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { objectCLI } from "./object-cli.js";

let server: Awaited<ReturnType<typeof objectCLI>>;
let mode: string;
const ref = "deckflow://ws/f/R1";
const output = "/library/archive";
const lookup = output + "-lookup";
let lost: boolean;
let pending: boolean;
let absent: boolean;
beforeEach(async () => {
  mode = "zip";
  lost = pending = absent = false;
  server = await objectCLI(({ route, body }) => {
    if (route === "/api/user") return { id: "author", preferredSpaceId: null };
    if (route === "/files/f")
      return {
        id: "f",
        name: "source",
        currentRevisionId: "R2",
        format: "pptx",
      };
    if (route === "/folders/dir") return { id: "dir", name: "中文" };
    if (route === output + "-preview") {
      mode = String(body.action);
      return {
        action: mode,
        planId: "stable",
        ready: true,
        folderId: "root",
        entries: [],
        estimatedUnits: mode === "compress" ? "100" : "0",
        ...(mode === "extract" ? { baseDir: "source 2" } : { name: body.name }),
        inputBytes: 20000000,
      };
    }
    if (route === output) return lost ? {} : { operationId: "job1" };
    if (route === lookup) {
      if (absent)
        return {
          action: mode,
          status: "unknown",
          submissionStatus: "unconfirmed",
          billingStatus: "unknown",
          nextStep: "check_again",
        };
      return {
        action: mode,
        operationId: "job1",
        status: "succeeded",
        submissionStatus: "submitted",
        billingStatus: mode === "compress" ? "charged" : "not_charged",
        chargedUnits: mode === "compress" ? "100" : "0",
        nextStep: "inspect_outputs",
      };
    }
    if (pending && route === output + "-jobs/job1")
      return {
        operationId: "job1",
        action: mode,
        status: "running",
        folderId: "root",
        entries: [],
      };
    if (route === output + "-jobs/job1")
      return {
        operationId: "job1",
        action: mode,
        status: "succeeded",
        folderId: "root",
        entries:
          mode === "extract"
            ? [{ directory: true, folderId: "dir", path: "source 2", bytes: 0 }]
            : [
                {
                  directory: false,
                  fileId: "result",
                  revisionId: "out",
                  path: "result",
                  bytes: 12000000,
                },
              ],
        inputBytes: 20000000,
        outputBytes: 12000000,
        targetMet: false,
        reason: "target_not_reached",
        chargedUnits: mode === "compress" ? "100" : "0",
      };
  });
});
afterEach(() => server.close());
const writes = () => server.calls.filter((c) => c.route === output);
describe("workspace archive jobs", () => {
  it("keeps a private receipt when the socket closes after the server accepts the job", async () => {
    const proxy = createServer(async (req, res) => {
      const body = await buffer(req);
      const target = await fetch(new URL(req.url!, server.api), {
        method: req.method,
        headers: {
          authorization: req.headers.authorization!,
          "content-type": "application/json",
        },
        body: body.length ? body : undefined,
      });
      const response = await target.text();
      if (req.url?.endsWith(output)) return res.destroy();
      res
        .writeHead(target.status, { "content-type": "application/json" })
        .end(response);
    });
    await new Promise<void>((resolve, reject) =>
      proxy.once("error", reject).listen(0, "127.0.0.1", resolve),
    );
    try {
      const address = proxy.address();
      if (!address || typeof address === "string")
        throw new Error("No test port");
      const api = "http://127.0.0.1:" + address.port + "/api";
      const result = await server.run(
        "app",
        "create",
        "compress",
        "--source-ref",
        ref,
        "--target-size",
        "10MB",
        "--api-url",
        api,
        "--yes",
        "--json",
      );
      const { error } = JSON.parse(result.stdout);
      expect(error).toMatchObject({
        retryable: false,
        details: {
          submission_status: "unconfirmed",
          billing_status: "unknown",
          next_step: "recover",
        },
      });
      const recovery = await server.data(
        "recover",
        error.details.recovery_file,
        "--api-url",
        api,
      );
      expect(recovery).toMatchObject({
        job_id: "job1",
        status: "succeeded",
        charged_units: "100",
      });
      expect(writes()).toHaveLength(1);
      expect(server.calls.filter((c) => c.route === lookup)).toHaveLength(1);
    } finally {
      await new Promise<void>((resolve) => proxy.close(() => resolve()));
    }
  });
  it.each(["zip", "extract", "compress"])(
    "recovers %s after a lost result without replaying the key",
    async (action) => {
      const args =
        action === "zip"
          ? ["zip", "/private.zip", ref]
          : ["app", "create", action, "--source-ref", ref];
      lost = true;
      const failed = await server.run(
        ...args,
        "--idempotency-key",
        "private-retry-key",
        "--yes",
        "--verbose",
        "--json",
      );
      expect(failed.code).not.toBe(0);
      const details = JSON.parse(failed.stdout).error.details;
      expect(details).toMatchObject({
        submission_status: "unconfirmed",
        billing_status: "unknown",
        next_step: "recover",
      });
      const path = details.recovery_file;
      expect(failed.stderr).toContain("recovery_file=" + path);
      expect(failed.stderr.indexOf("recovery_file=")).toBeLessThan(
        failed.stderr.indexOf("deckflow: library.archive\n"),
      );
      const serialized = await readFile(path, "utf8");
      expect(serialized).not.toMatch(
        /fixture|private-retry-key|private\.zip|\/api|R1/,
      );
      const receipt = JSON.parse(serialized);
      expect(receipt).toMatchObject({
        version: 1,
        creatorId: "author",
        spaceId: "ws",
        action,
        phase: "dispatching",
        requestDigest: expect.stringMatching(/^[a-f0-9]{64}$/),
      });
      if (process.platform !== "win32")
        expect((await stat(path)).mode & 0o777).toBe(0o600);
      if (action === "zip") {
        const canonical =
          '["library.archive",{"action":"zip","folderId":"root","idempotencyKey":"private-retry-key","name":"private.zip","planId":"stable","recursive":false,"sources":[{"id":"f","revisionId":"R1","type":"file"}],"spaceId":"ws"}]';
        expect(receipt.requestDigest).toBe(
          createHash("sha256").update(canonical).digest("hex"),
        );
      }
      const before = server.calls.length;
      absent = true;
      expect(await server.data("recover", path)).toMatchObject({
        submission_status: "unconfirmed",
        billing_status: "unknown",
        next_step: "check_again",
      });
      absent = false;
      expect(await server.data("recover", path)).toMatchObject({
        submission_status: "submitted",
        job_id: "job1",
        action,
        status: "succeeded",
        charged_units: action === "compress" ? "100" : "0",
      });
      expect(server.calls.slice(before).map((c) => c.route)).toEqual([
        lookup,
        lookup,
      ]);
      expect(server.calls.at(-1)).toMatchObject({
        method: "POST",
        params: {},
        body: {
          creatorId: "author",
          action,
          requestDigest: receipt.requestDigest,
        },
      });
      expect(writes()).toHaveLength(1);
    },
  );
  it("rejects mismatched instance and space before lookup and recognizes a pre-dispatch interruption", async () => {
    const { recovery_file: path } = await server.data(
      "zip",
      "/bundle.zip",
      ref,
      "--yes",
    );
    const data = JSON.parse(await readFile(path, "utf8"));
    const before = server.calls.length;
    for (const change of [
      { spaceId: "other" },
      { instance: "other" },
      { requestDigest: "bad" },
      { phase: "other" },
    ]) {
      await writeFile(path, JSON.stringify({ ...data, ...change }));
      expect((await server.run("recover", path, "--json")).code).not.toBe(0);
    }
    await writeFile(path, JSON.stringify({ ...data, phase: "prepared" }));
    expect(await server.data("recover", path)).toMatchObject({
      submission_status: "not_submitted",
      status: "not_started",
      billing_status: "not_charged",
    });
    expect(server.calls).toHaveLength(before);
  });
  it("preserves the job ID and receipt across a wait timeout", async () => {
    pending = true;
    const failed = await server.run(
      "zip",
      "/bundle.zip",
      ref,
      "--yes",
      "--wait",
      "--wait-timeout",
      "50ms",
      "--json",
    );
    expect(failed.code).not.toBe(0);
    const details = JSON.parse(failed.stdout).error.details;
    expect(details).toMatchObject({
      submission_status: "submitted",
      job_id: "job1",
      billing_status: "unknown",
      next_step: "recover",
    });
    expect(await server.data("recover", details.recovery_file)).toMatchObject({
      job_id: "job1",
      status: "succeeded",
    });
    expect(writes()).toHaveLength(1);
  });
  it("previews explicit pinned sources without creating an operation", async () => {
    const result = await server.data(
      "zip",
      "/bundle.zip",
      ref,
      "id:dir",
      "-r",
      "--dry-run",
    );
    expect(result).toMatchObject({
      action_id: expect.stringMatching(/^[a-f0-9]{64}$/),
      dry_run: true,
      target: { folder_id: "root", name: "bundle.zip" },
      cost: { status: "free" },
    });
    expect(server.calls.at(-1)?.body).toEqual({
      name: "bundle.zip",
      action: "zip",
      folderId: "root",
      recursive: true,
      sources: [
        { type: "file", id: "f", revisionId: "R1" },
        { type: "folder", id: "dir" },
      ],
    });
    expect(writes()).toHaveLength(0);
  });
  it("keeps task handles and returns a reusable output ref", async () => {
    const result = await server.data(
      "zip",
      "/bundle.zip",
      ref,
      "--yes",
      "--idempotency-key",
      "zip-retry-001",
    );
    expect(result).toMatchObject({ status: "submitted", job_id: "job1" });
    expect(writes()[0].body).toMatchObject({
      planId: "stable",
      idempotencyKey: "zip-retry-001",
    });
    const done = await server.data("zip", "--job", "job1");
    expect(done.entries[0].ref).toContain("deckflow://ws/result/out?");
    expect(writes()).toHaveLength(1);
  });
  it("declares separate extract and compress capabilities offline", async () => {
    const caps = await server.data("app", "capabilities");
    expect(caps.app_ids).toEqual(
      expect.arrayContaining(["extract", "compress"]),
    );
    expect(await server.data("app", "capabilities", "extract")).toMatchObject({
      conflict: "numbered_subdirectory",
      overwrite: false,
    });
    expect(
      await server.data(
        "app",
        "capabilities",
        "compress",
        "--input-format",
        "pptx",
      ),
    ).toMatchObject({ lossy: true, target_size: "best_effort" });
    expect(server.calls).toHaveLength(0);
  });
  it("shows the final destination before extraction and preserves created folder refs", async () => {
    const args = ["app", "create", "extract", "--source-ref", ref];
    expect(await server.data(...args, "--dry-run")).toMatchObject({
      baseDir: "source 2",
    });
    expect(server.calls.at(-1)?.body).not.toHaveProperty("folderId");
    const created = await server.data(
      ...args,
      "--destination",
      "/",
      "--yes",
      "--wait",
    );
    expect(writes()[0].body).toMatchObject({
      folderId: "root",
      action: "extract",
    });
    expect(created.entries[0].ref).toContain("/@folder/dir?");
  });
  it.each([
    ["10MB", 10000000],
    ["10MiB", 10485760],
    ["1.001MB", 1001000],
    ["0.000000000931322574615478515625GiB", 1],
  ])(
    "requests %s with known units and reports the actual saving",
    async (size, bytes) => {
      const args = [
        "app",
        "create",
        "compress",
        "--source-ref",
        ref,
        "--target-size",
        size,
        "--quality",
        "small",
      ];
      const preview = await server.data(...args, "--dry-run");
      expect(preview.cost).toMatchObject({
        status: "estimated",
        estimated_units: "100",
      });
      expect(writes()).toHaveLength(0);
      expect(await server.data(...args, "--yes", "--wait")).toMatchObject({
        targetMet: false,
        chargedUnits: "100",
        reduction_ratio: 0.4,
      });
      expect(writes()[0].body).toMatchObject({
        action: "compress",
        targetBytes: bytes,
        quality: "small",
      });
    },
  );
  it("rejects invalid retry keys during the preview and fractional bytes before submission", async () => {
    const args = ["app", "create", "compress", "--source-ref", ref];
    for (const options of [
      ["--target-size", "1.00000000000000001MB"],
      ["--idempotency-key", "tiny"],
      ["--plan", ""],
    ]) {
      const result = await server.run(
        ...args,
        ...options,
        "--dry-run",
        "--json",
      );
      expect(result.code).not.toBe(0);
    }
    expect(writes()).toHaveLength(0);
  });
  it.each([
    ["zip", "/bundle.zip", "id:dir"],
    ["zip", "/bundle.zip", ref + "/slide/18"],
    ["zip", "/../bundle.zip", ref],
    ["app", "create", "extract", "/local.zip"],
    ["app", "create", "compress", "--source-ref", ref, "--target-size", "10"],
    ["app", "create", "extract", "--source-ref", ref, "--quality", "small"],
    ["app", "create", "compress-docs", "--source-ref", ref],
  ])(
    "rejects ambiguous or unsupported workspace operations %s",
    async (...args) => {
      const out = await server.run(...args, "--yes", "--json");
      expect(out.code).not.toBe(0);
      expect(writes()).toHaveLength(0);
    },
  );
});
