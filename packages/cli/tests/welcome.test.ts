import { spawnSync } from "node:child_process";
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { afterEach, beforeEach, expect, it } from "vitest";

let home: string;
beforeEach(() => {
  home = mkdtempSync(join(tmpdir(), "deckflow-welcome-"));
  writeFileSync(
    join(home, "offline.cjs"),
    "globalThis.fetch = () => process.exit(99);",
  );
});
afterEach(() => rmSync(home, { recursive: true, force: true }));

function run(args: string[], env: NodeJS.ProcessEnv = {}, status = 0) {
  const child = spawnSync(
    process.env.DECKFLOW_TEST_NODE || process.execPath,
    [
      "--require",
      join(home, "offline.cjs"),
      resolve(process.env.DECKFLOW_TEST_BINARY || "dist/cli.js"),
      ...args,
    ],
    {
      cwd: home,
      encoding: "utf8",
      timeout: 5000,
      env: {
        ...process.env,
        HOME: home,
        USERPROFILE: home,
        XDG_CONFIG_HOME: home,
        DECKFLOW_LANG: "en",
        DECKFLOW_API_URL: undefined,
        DECKFLOW_WEB_URL: undefined,
        DECKFLOW_WORKSPACE: undefined,
        DECKFLOW_TOKEN: undefined,
        ...env,
      },
    },
  );
  expect(child.status, child.stderr + child.stdout).toBe(status);
  expect(child.stderr).toBe("");
  expect(child.stdout).not.toMatch(/outputHelp|dbk_private|session-secret/);
  expect(existsSync(join(home, ".deckflow", "auth-uuid"))).toBe(false);
  return child.stdout;
}

it("issue 192: gives bilingual setup guidance on an empty HOME without writes", () => {
  expect(run([])).toContain("find, read and manage files");
  const text = run(["--lang", "zh", "--no-input"]);
  expect(text).toContain("查找、阅读和管理");
  expect(text).toContain("deckflow config set --help");
  const result = JSON.parse(run(["--json"]));
  expect(result).toMatchObject({
    ok: true,
    data: {
      schema_version: 1,
      status: "instance_required",
      instance: null,
      workspace_id: null,
      credential_source: null,
      next_commands: [
        "deckflow config set --help",
        "deckflow auth login --help",
      ],
    },
  });
  expect(existsSync(join(home, ".deckflow"))).toBe(false);
});

it("chooses a next command for login, missing workspace and explicit workspace selection", () => {
  const env = {
    DECKFLOW_API_URL: "https://EXAMPLE.invalid:443/tenant/api/",
    DECKFLOW_WEB_URL: "https://example.invalid",
  };
  expect(JSON.parse(run(["--json"], env)).data).toMatchObject({
    instance: "https://example.invalid/tenant/api",
    status: "login_required",
    next_commands: ["deckflow auth login --no-browser"],
  });
  const signed = { ...env, DECKFLOW_TOKEN: "dbk_private" };
  const workspace = JSON.parse(run(["--json", "--lang=zh"], signed)).data;
  expect(workspace.credential_source).toBe("environment");
  expect(workspace.status).toBe("workspace_required");
  expect(workspace.next_commands).toContain("deckflow ws ls --json");
  expect(workspace.guidance).toContain("工作空间");
  expect(run(["--ws", "ws_1", "--no-input"], signed)).toContain(
    "deckflow ls / --json --ws ws_1",
  );
});

it("reads the saved default without disclosing the credential, URL secrets or unsafe IDs", () => {
  mkdirSync(join(home, ".deckflow"));
  writeFileSync(
    join(home, ".deckflow", "credentials"),
    JSON.stringify({
      apiRoot: "https://example.invalid/api",
      token: "session-secret",
      spaceId: "ws_saved",
    }),
  );
  expect(JSON.parse(run(["--json"]))).toMatchObject({
    data: {
      status: "configured",
      credential_source: "credential-store",
      workspace_id: "ws_saved",
      workspace_source: "user",
      next_commands: ["deckflow auth status --json", "deckflow ls / --json"],
    },
    meta: { workspace_id: "ws_saved" },
  });
  const hidden = JSON.parse(
    run(["--json", "--ws", "ws\nunsafe"], {
      DECKFLOW_API_URL: "https://example.invalid/content/dbk_private",
    }),
  );
  expect(hidden.data.instance).toBe("https://example.invalid/[REDACTED]");
  expect(hidden.data.workspace_id).toBeNull();
  expect(hidden.meta).not.toHaveProperty("workspace_id");
});

it("keeps help, misspellings and migration diagnostics separate", () => {
  expect(run(["--help"])).toContain("Usage:");
  expect(JSON.parse(run(["lis", "--json"], {}, 2)).error.message).toContain(
    "Unknown command",
  );
  expect(JSON.parse(run(["rm", "--json"], {}, 2)).error.message).toContain(
    "deckflow trash",
  );
  expect(
    JSON.parse(run(["--unknown", "--json"], {}, 2)).error.message,
  ).toContain("Unknown option");
});
