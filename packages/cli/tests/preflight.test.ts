import { it, describe, expect, afterEach } from "vitest";
import { objectCLI } from "./object-cli.js";

let client: Awaited<ReturnType<typeof objectCLI>>;
afterEach(async () => {
  await client?.close();
});
describe("issue 135 and issue 166 preflight", () => {
  it("matches role and remove help to member ID validation, preserving email invitations", async () => {
    client = await objectCLI(() => undefined);
    for (const command of ["role", "remove"]) {
      const help = await client.run("ws", command, "--help");
      expect(help.code).toBe(0);
      expect(help.stdout).toContain("<member-id>");
      expect(help.stdout).not.toContain("member-id-or-email");
      const args = command === "role" ? ["--set", "manager"] : [];
      const invalid = await client.run(
        "ws",
        command,
        "member@example.invalid",
        ...args,
        "--json",
        "--dry-run",
      );
      expect(invalid.code).toBe(2);
      expect(JSON.parse(invalid.stdout).error.code).toBe(
        "UNSUPPORTED_OPERATION",
      );
      expect(
        await client.data("ws", command, "member-42", ...args, "--dry-run"),
      ).toMatchObject({ target: { member_id: "member-42" }, submitted: false });
    }
    expect(client.calls).toEqual([]);
  });
  it("preflights every ask scope against the same coverage route, never submitting a paid answer", async () => {
    client = await objectCLI(({ route, body }) => {
      if (route === "/files") return { rows: [], count: 0 };
      if (route === "/folders")
        return {
          rows: [
            {
              id: "d",
              name: "Reports",
              spaceId: "ws",
              parentId: null,
              status: "active",
            },
          ],
          count: 1,
        };
      if (route === "/files/f")
        return {
          id: "f",
          name: "Slides",
          format: "pptx",
          currentRevisionId: "R2",
        };
      if (route === "/files/f/revisions/R1")
        return { fileId: "f", id: "R1", format: "pptx" };
      if (route === "/search/answer-coverage")
        return {
          indexPolicy: body.indexPolicy,
          ready: true,
          answerEnabled: true,
          coverage: {
            eligibleFiles: 1,
            searchedFiles: 1,
            completeness: "complete",
          },
        };
    });
    for (const [arg, expected] of [
      ["/", { scope: { type: "space" } }],
      ["/Reports", { scope: { type: "folder", folderId: "d" } }],
      ["id:f", { scope: { type: "file", fileId: "f" } }],
      [
        "deckflow://ws/f/R1/slide/18",
        { references: [{ fileId: "f", revisionId: "R1", page: 18 }] },
      ],
    ] as const) {
      const start = client.calls.length;
      const plan = await client.data("ask", "margin", arg, "--dry-run");
      expect(plan).toMatchObject({
        command: "ask",
        action: "search.answer",
        target: { space_id: "ws", ...expected },
        dry_run: true,
        dryRun: true,
        submitted: false,
        cost: { status: "unknown", estimated_units: null },
        impact: { may_charge: true, charged_units: "0" },
        verified: expect.arrayContaining(["scope", "index_policy"]),
        unverified: expect.arrayContaining(["generation", "final_charge"]),
      });
      const posts = client.calls.slice(start).filter((c) => c.method !== "GET");
      expect(posts).toHaveLength(1);
      expect(posts[0]).toMatchObject({
        method: "POST",
        route: "/search/answer-coverage",
        body: expected,
      });
    }
    const prior = client.calls.length;
    const invalid = await client.run(
      "ask",
      "margin",
      "--idempotency-key",
      "tiny",
      "--json",
      "--dry-run",
    );
    expect(invalid.code).toBe(2);
    expect(client.calls).toHaveLength(prior);
  });
  it("normalizes configuration, files, membership and billable jobs without writing", async () => {
    client = await objectCLI(({ route }) =>
      ["/folders", "/files"].includes(route)
        ? { rows: [], count: 0 }
        : undefined,
    );
    for (const [args, command, cost] of [
      [["config", "set", "lang", "zh"], "config.set", "free"],
      [["mkdir", "/Example"], "mkdir", "free"],
      [
        ["ws", "invite", "a@example.invalid", "--role", "manager"],
        "ws.invite",
        "free",
      ],
      [
        ["app", "create", "render-web", "https://example.org"],
        "app.create",
        "unknown",
      ],
    ] as const) {
      const plan = await client.data(...args, "--dry-run");
      expect(plan).toMatchObject({
        dry_run: true,
        dryRun: true,
        submitted: false,
        command,
        action: command,
        target: expect.anything(),
        impact: expect.any(Object),
        verified: expect.any(Array),
        unverified: expect.any(Array),
        cost: { status: cost },
      });
      if (command === "ws.invite")
        expect(plan.target).toMatchObject({
          workspace_id: "ws",
          email: "a@example.invalid",
        });
      if (command === "app.create")
        expect(plan.unverified).toContain("final_charge");
    }
    expect(client.calls.map((c) => [c.method, c.route])).toEqual([
      ["GET", "/folders"],
      ["GET", "/files"],
    ]);
    expect((await client.data("config", "get", "lang")).value).not.toBe("zh");
  });
});
