import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { objectCLI } from "./object-cli.js";

let server: Awaited<ReturnType<typeof objectCLI>>;
let mode: string;
const ref = "deckflow://ws/f/R1";
const output = "/library/archive";
beforeEach(async () => {
  mode = "zip";
  server = await objectCLI(({ route, body }) => {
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
    if (route === output) return { operationId: "job1" };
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
