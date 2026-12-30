import { spawnSync } from "node:child_process";
import { mkdtemp, readdir, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

let home: string;
beforeEach(async () => {
  home = await mkdtemp(join(tmpdir(), "manifest-"));
});
afterEach(async () => {
  await rm(home, { recursive: true, force: true });
});
function run(...argv: string[]) {
  return spawnSync(
    process.env.DECKFLOW_TEST_NODE || process.execPath,
    [
      resolve(process.env.DECKFLOW_TEST_BINARY || "dist/cli.js"),
      ...argv,
      "--json",
      "--no-input",
    ],
    {
      cwd: home,
      env: {
        HOME: home,
        USERPROFILE: home,
        XDG_CONFIG_HOME: home,
        DECKFLOW_API_URL: "http://127.0.0.1:1",
        LANG: "C",
      },
      encoding: "utf8",
      maxBuffer: 2 * 1024 * 1024,
    },
  );
}
function result(...argv: string[]) {
  const r = run(...argv);
  expect(r.stderr).toBe("");
  expect(r.status, r.stdout).toBe(0);
  const json = JSON.parse(r.stdout);
  expect(json.ok).toBe(true);
  expect(json.meta.workspace_id).toBeUndefined();
  return json.data;
}
type Entry = {
  id: string;
  kind: string;
  children?: string[];
  implemented: boolean;
  options: { name: string; conflicts: string[] }[];
};
function byId(data: { commands: Entry[] }, id: string) {
  const item = data.commands.find((c) => c.id === id);
  expect(item, id).toBeDefined();
  return item!;
}
describe("offline command manifests", () => {
  it("enumerates matching IDs without credentials, network or state", async () => {
    const schema = result("schema"),
      caps = result("capabilities");
    expect(caps.schema_version).toBe(1);
    expect(caps.cli_version).toBeTruthy();
    expect(schema.commands.map((c: Entry) => c.id)).toEqual(
      caps.commands.map((c: Entry) => c.id),
    );
    const ids = new Set(schema.commands.map((c: Entry) => c.id));
    expect(ids.size).toBe(schema.commands.length);
    for (const c of schema.commands as Entry[]) {
      for (const child of c.children ?? []) expect(ids.has(child)).toBe(true);
      for (const o of c.options) {
        for (const f of o.conflicts)
          expect(
            [...c.options, ...schema.global_options].some((x) => x.name === f),
          ).toBe(true);
      }
    }
    for (const removed of ["ops", "seek", "rm", "tool"])
      expect(ids.has(removed)).toBe(false);
    for (const id of [
      "pptx.info",
      "docx.info",
      "app.extract",
      "jobs.cancel",
      "ws.new",
    ])
      expect(byId(caps, id).implemented).toBe(false);
    expect(byId(caps, "ask")).toMatchObject({
      implemented: true,
      availability: "unknown",
      authorization: "unknown",
      may_charge: true,
    });
    expect(byId(caps, "search")).toMatchObject({
      input_formats: ["query", "scope"],
      output_formats: ["ranked_hits", "references"],
    });
    expect(byId(caps, "info")).toMatchObject({
      permissions_by_operation: { permissions: ["manage_access"] },
    });
    expect(byId(caps, "capabilities")).toMatchObject({
      may_charge: false,
      permissions: [],
    });
    expect(byId(caps, "app.create")).toMatchObject({
      workspace_apps: { compress: { input_formats: ["pdf", "pptx"] } },
    });
    expect(await readdir(home)).toEqual([]);
  });
  it("keeps machine output identical across languages, groups, dotted IDs and argv", () => {
    const full = result("--lang", "en", "schema");
    expect(result("--lang", "zh", "schema")).toEqual(full);
    expect(result("schema", "page", "item", "add").commands).toEqual([
      byId(full, "page.item.add"),
    ]);
    expect(result("schema", "page.item.add").commands).toEqual([
      byId(full, "page.item.add"),
    ]);
    expect(result("schema", "page.item").commands).toEqual(
      full.commands.filter(
        (c: Entry) => c.id === "page.item" || c.id.startsWith("page.item."),
      ),
    );
    expect(result("capabilities", "app", "render").commands[0]).toMatchObject({
      output_formats: ["webp"],
      input_formats: ["pptx", "docx", "pdf", "keynote"],
    });
  });
  it("describes and exercises handler constraints and both JSON channels", () => {
    const schema = result("schema");
    const option = (id: string, flag: string) =>
      byId(schema, id).options.find((x) => x.name === flag);
    expect(option("batch", "--receipt")).toMatchObject({
      enum: ["full", "summary"],
      default: "full",
    });
    expect(option("batch", "--limit")).not.toHaveProperty("default");
    expect(byId(schema, "batch")).toMatchObject({
      result: {
        properties: {
          completed: { type: "number" },
          remaining: { type: "number" },
          failures: { type: "array" },
        },
      },
    });
    expect(option("find", "--limit")).toMatchObject({
      type: "integer",
      minimum: 1,
      maximum: 100,
      default: 50,
      required: false,
      value_required: true,
    });
    expect(option("share", "--off")?.conflicts).toEqual(
      expect.arrayContaining(["--list", "--ttl", "--feedback", "--download"]),
    );
    expect(option("share", "--off")?.conflicts).not.toContain("--label");
    expect(option("share", "--label")?.conflicts).toContain("--id");
    expect(option("search", "--mode")).toMatchObject({
      enum: ["lexical", "semantic", "hybrid"],
      default: "lexical",
    });
    expect(option("app.convert", "--to")).toMatchObject({
      required: true,
      enum: ["pdf"],
    });
    expect(option("put", "--resume")?.conflicts).toEqual(
      expect.arrayContaining(["--force", "--if-version", "--idempotency-key"]),
    );
    expect(byId(schema, "put")).toMatchObject({
      arguments: [
        { name: "local-path", required: false },
        { name: "destination", required: false },
      ],
      rules: expect.arrayContaining([
        { if_any: ["--resume"], forbid: ["local-path", "destination"] },
        { unless: ["--resume"], require: ["local-path", "destination"] },
      ]),
    });
    expect(option("get", "--include")).toMatchObject({ repeatable: true });
    expect(option("get", "--zip")?.conflicts).toContain("--revision");
    expect(option("batch", "--tag")).toMatchObject({
      repeatable: true,
      max_length: 64,
    });
    expect(option("batch", "--move")?.conflicts).toEqual(
      expect.arrayContaining(["--trash", "--plan"]),
    );
    expect(option("app.render", "--pages")).toMatchObject({ supported: false });
    expect(option("ask", "--idempotency-key")).toMatchObject({
      min_length: 8,
      max_length: 128,
    });
    expect(option("cat", "--limit")).not.toHaveProperty("default");
    expect(option("ws.edit", "--name")).toMatchObject({
      min_length: 1,
      max_length: 64,
      pattern: "\\S",
    });
    expect(byId(schema, "cat")).toMatchObject({
      rules: expect.arrayContaining([
        expect.objectContaining({
          if_multiple: "file",
          pinned_references: false,
        }),
      ]),
      result: {
        properties: {
          items: {
            items: {
              properties: {
                span: { properties: { unit: { const: "utf16" } } },
                missing: { type: "array" },
              },
            },
          },
        },
      },
    });
    expect(option("view", "--interval")).toMatchObject({
      unit: "seconds",
      exclusive_minimum: 0,
    });
    expect(byId(schema, "ask")).toMatchObject({
      arguments: [
        { name: "query", required: true, max_length: 512 },
        { name: "scope", required: false },
      ],
    });
    for (const args of [
      ["schema", "ops"],
      ["find", "--limit", "101"],
      ["share", "id:f", "--off", "--ttl", "3h"],
    ]) {
      const r = run(...args);
      expect(r.status).toBe(2);
      const channel = byId(schema, args[0]) as Entry & {
        channels: { json: { failure: "stderr" | "stdout" } };
      };
      const output = channel.channels.json.failure;
      expect(r[output === "stdout" ? "stderr" : "stdout"]).toBe("");
      const error = JSON.parse(r[output]);
      expect(error).toMatchObject({
        ok: false,
        error: { code: "INVALID_ARGUMENT", retryable: false },
      });
      expect(Object.keys(error.error)).toEqual(
        expect.arrayContaining(
          schema.envelopes.failure.properties.error.required,
        ),
      );
    }
  });
  it("keeps the same process map on selected and full queries and describes coverage", () => {
    const full = result("schema");
    const selected = result("schema", "doctor");
    expect(selected.exit_codes).toEqual(full.exit_codes);
    expect(selected.exit_codes).toMatchObject({
      success: 0,
      unhealthy: 1,
      internal_error: 1,
      invalid_argument_or_unsupported: 2,
      authentication_or_permission: 3,
      missing_or_conflict: 4,
      service_job_network_or_billing: 5,
      partial_success: 10,
    });
    expect(selected.commands[0].result.properties).toMatchObject({
      healthy: { type: "boolean" },
      exit_code: { enum: [0, 1] },
      checks: { type: "array", items: { required: ["id", "status", "code"] } },
    });
    for (const id of ["ls", "find", "grep", "search", "cat", "view"]) {
      const cmd = full.commands.find((c: Entry) => c.id === id);
      expect(cmd.result.properties).toHaveProperty("coverage");
      expect(cmd.result.properties.next_cursor.type).toEqual([
        "string",
        "null",
      ]);
    }
  });
});
