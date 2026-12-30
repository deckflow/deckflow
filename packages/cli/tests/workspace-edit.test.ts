import { afterEach, beforeEach, expect, it } from "vitest";
import { objectCLI } from "./object-cli.js";

let cli: Awaited<ReturnType<typeof objectCLI>>;
beforeEach(async () => {
  cli = await objectCLI(({ body }) => body);
});
afterEach(async () => cli.close());
it.each([true, false])(
  "rejects conflicting --ws occurrences and oversized workspace IDs before requests (preview %s)",
  async (dry) => {
    const long = "a".repeat(26);
    for (const command of [
      ["--ws", "other", "ws", "edit", "ws", "--ws=ws"],
      ["--ws=ws", "ws", "--ws", "other", "edit", "ws"],
      ["ws", "edit", "ws", "--ws=other", "--ws", "ws"],
      ["--ws", "other", "--ws", "ws", "ws", "edit"],
      ["ws", "edit", long],
      ["ws", "edit", "--ws", long],
    ]) {
      const r = await cli.run(
        ...command,
        "--name",
        "New",
        ...(dry ? ["--dry-run"] : []),
        "--json",
      );
      expect(r.code).toBe(2);
      expect(JSON.parse(r.stdout).error.code).toBe("INVALID_ARGUMENT");
    }
    expect(cli.calls).toEqual([]);
  },
);
it("accepts identical flags at all command levels for a 25-character target", async () => {
  const id = "a".repeat(25);
  const args = [
    "--ws",
    id,
    "ws",
    "--ws=" + id,
    "edit",
    id,
    "--ws",
    id,
    "--name",
    "New",
  ];
  const plan = await cli.data(...args, "--dry-run");
  expect(plan.target).toMatchObject({ workspace_id: id, name: "New" });
  await cli.data(...args, "--plan", plan.action_id);
  expect(cli.calls).toMatchObject([
    {
      method: "PUT",
      route: "/api/spaces/" + id + "/name",
      body: { name: "New" },
    },
  ]);
});
it("preserves query and selection precedence", async () => {
  for (const action of ["info", "use"]) {
    await cli.data(
      "--ws",
      "outer",
      "ws",
      action,
      "ws",
      "--ws",
      "inner",
      "--dry-run",
    );
  }
  expect(cli.calls.map((c) => c.route)).toEqual(["", ""]);
});
it.each([true, false])(
  "rejects conflicting targets, unusable names and an environment revoke before IO (preview %s)",
  async (dry) => {
    const args = ["ws", "edit", "other", "--name", "New"];
    const opts = dry ? ["--dry-run", "--json"] : ["--json"];
    for (const command of [
      ["--ws", "ws", ...args],
      [...args, "--ws", "ws"],
      ...["", "  ", "A".repeat(65), "😀".repeat(65)].map((name) => [
        "ws",
        "edit",
        "ws",
        "--name",
        name,
      ]),
    ]) {
      const r = await cli.run(...command, ...opts);
      expect(r.code).toBe(2);
      expect(JSON.parse(r.stdout).error.code).toBe("INVALID_ARGUMENT");
    }
    const revoke = await cli.run("auth", "logout", "--revoke", ...opts);
    expect(revoke.code).toBe(2);
    expect(JSON.parse(revoke.stdout).error.code).toBe("AUTH_ENV_OVERRIDE");
    expect(cli.calls).toEqual([]);
  },
);
it("keeps valid titles and same-target plans, including Unicode code points", async () => {
  for (const name of ["文", "😀".repeat(64)]) {
    const args = ["ws", "edit", "ws", "--ws", "ws", "--name", name];
    const plan = await cli.data(...args, "--dry-run");
    expect(plan.target).toMatchObject({ workspace_id: "ws", name });
    expect(plan.unverified).toContain("target_state");
    expect(plan.unverified).toContain("final_charge");
    const wrong = await cli.run(
      "ws",
      "edit",
      "other",
      "--name",
      name,
      "--plan",
      plan.action_id,
      "--json",
    );
    expect(wrong.code).toBe(4);
    await cli.data(...args, "--plan", plan.action_id);
  }
  expect(cli.calls.map((x) => x.method)).toEqual(["PUT", "PUT"]);
});
