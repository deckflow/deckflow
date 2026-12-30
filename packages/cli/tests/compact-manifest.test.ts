import { spawnSync } from "node:child_process";
import { mkdtempSync, readdirSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { getEncoding } from "js-tiktoken";
import { afterEach, beforeEach, expect, it } from "vitest";

const binary = resolve(process.env.DECKFLOW_TEST_BINARY || "dist/cli.js");
const encoding = getEncoding("o200k_base");
let home: string;
beforeEach(() => {
  home = mkdtempSync(join(tmpdir(), "manifest-compact-"));
});
afterEach(() => {
  try {
    // Invalid read commands may initialize the local client ID. Discovery
    // itself must remain completely offline and leave no files behind.
    if (readdirSync(home).length) {
      expect(readdirSync(home)).toEqual([".deckflow"]);
      expect(readdirSync(join(home, ".deckflow"))).toEqual(["auth-uuid"]);
    }
  } finally {
    rmSync(home, { recursive: true, force: true });
  }
});

function run(args: string[], status = 0) {
  const result = spawnSync(
    process.env.DECKFLOW_TEST_NODE || process.execPath,
    [binary, ...args],
    {
      cwd: home,
      encoding: "utf8",
      env: {
        HOME: home,
        USERPROFILE: home,
        XDG_CONFIG_HOME: home,
        DECKFLOW_API_URL: "http://127.0.0.1:1",
        DECKFLOW_WORKSPACE: "ws",
        DECKFLOW_TOKEN: "fake-offline-token",
        DECKFLOW_LANG: "en",
      },
    },
  );
  expect(result.status, result.stderr + result.stdout.slice(0, 300)).toBe(
    status,
  );
  expect(result.stdout + result.stderr).not.toContain("fake-offline-token");
  if (status === 0) expect(readdirSync(home)).toEqual([]);
  return result;
}
function get(...args: string[]) {
  return JSON.parse(run([...args, "--json"]).stdout).data;
}

it("bounds compact indexes at immediate children and retains fee and permission signals", () => {
  const full = get("capabilities");
  const root = get("capabilities", "--compact");
  expect(root.compact).toBe("index");
  expect(root.commands.map((c: { id: string }) => c.id)).toEqual(
    full.commands
      .map((c: { id: string }) => c.id)
      .filter((id: string) => !id.includes(".")),
  );
  expect(root.commands).toContainEqual(
    expect.objectContaining({
      id: "ask",
      may_charge: true,
      charge_types: ["answer"],
      permissions: expect.arrayContaining(["write_credential"]),
    }),
  );
  expect(root.commands).toContainEqual(
    expect.objectContaining({ id: "find", may_charge: null }),
  );
  const group = get("schema", "page", "--compact");
  expect(group.compact).toBe("index");
  expect(group.commands.map((c: { id: string }) => c.id)).toEqual([
    "page",
    ...group.commands[0].children,
  ]);
  expect(get("schema", "page", "item", "add", "--compact")).toEqual(
    get("--lang", "zh", "schema", "page.item.add", "--compact"),
  );
  expect(
    get("capabilities", "pptx.info", "--compact").commands[0].implemented,
  ).toBe(false);
  expect(run(["schema", "--compact"], 2).stderr).toContain("--json");
  expect(
    JSON.parse(run(["schema", "missing", "--compact", "--json"], 2).stdout)
      .error.code,
  ).toBe("INVALID_ARGUMENT");
}, 15000);

it("keeps compact command constraints equivalent to full schema, including unsupported options", () => {
  const full = get("schema");
  for (const id of [
    "find",
    "ls",
    "search",
    "cat",
    "app.render",
    "ask",
    "batch",
    "share",
    "ws.edit",
    "view",
  ]) {
    const data = get("schema", id, "--compact");
    expect(data.compact).toBe("command");
    expect(data.commands).toHaveLength(1);
    expect(data.exit_codes).toEqual(full.exit_codes);
    const command = data.commands[0];
    const source = full.commands.find((c: { id: string }) => c.id === id);
    for (const key of [
      "id",
      "arguments",
      "implemented",
      "availability",
      "authorization",
      "permissions",
      "may_charge",
      "charge_types",
      "rules",
      "channels",
      "exit_codes",
      "result",
    ])
      expect(command[key], id + "." + key).toEqual(source[key]);
    if (id === "batch") expect(command.error).toEqual(source.error);
    for (const [before, after] of [
      [source.options, command.options],
      [full.global_options, data.global_options],
    ]) {
      expect(after).toHaveLength(before.length);
      for (const [i, option] of after.entries()) {
        const { key: _key, ...original } = before[i];
        expect(
          {
            required: false,
            value_required: option.type !== "boolean",
            variadic: false,
            supported: true,
            conflicts: [],
            ...option,
          },
          id + "." + option.name,
        ).toEqual(original);
      }
    }
  }
}, 20000);

it("keeps single-command discovery materially smaller without hiding constraints", () => {
  const compact = run(["schema", "find", "--compact", "--json"]).stdout;
  const full = run(["schema", "find", "--json"]).stdout;
  expect(encoding.encode(compact).length).toBeLessThan(
    encoding.encode(full).length * 0.65,
  );
  const find = JSON.parse(compact).data.commands[0];
  expect(find.options).toContainEqual(
    expect.objectContaining({
      name: "--limit",
      minimum: 1,
      maximum: 100,
      default: 50,
    }),
  );
  expect(find.options).toContainEqual(
    expect.objectContaining({
      name: "--refs-only",
      conflicts: ["--compact", "--fields"],
    }),
  );
  expect(find.rules).toContainEqual(
    expect.objectContaining({
      if_any: expect.arrayContaining(["--refs-only"]),
      require: ["--json"],
    }),
  );
  const raw = run(["capabilities", "--compact", "--json"]).stdout;
  expect(encoding.encode(raw).length).toBeLessThan(1600);
});

it.each(["zh", "en"])(
  "routes pinned evidence without silently changing scope in %s",
  (lang) => {
    const ref = "deckflow://ws/f/r1/page/3";
    const cmd = (...args: string[]) => ["--lang", lang, ...args];
    const root = run(cmd("--help")).stdout;
    expect(root).toContain("deckflow schema find --json --compact");
    expect(root).toMatch(/view .+open /);
    const search = run(cmd("search", "--help")).stdout;
    expect(search).toContain("grep QUERY REF --literal");
    expect(search).toContain("--ws <id>");
    const failure = JSON.parse(
      run(cmd("search", "Atlas", ref, "--mode", "semantic", "--json"), 2)
        .stdout,
    ).error;
    expect(failure.code).toBe("UNSUPPORTED_OPERATION");
    expect(failure.message).toContain("grep QUERY REF --literal");
    expect(failure.message).not.toContain("id:f");
    const cat = JSON.parse(
      run(cmd("cat", ref, ref, "--max-chars", "10", "--json"), 2).stdout,
    ).error;
    expect(cat.code).toBe("INVALID_ARGUMENT");
    expect(cat.message).toContain("cat REF --max-chars");
  },
  10000,
);
