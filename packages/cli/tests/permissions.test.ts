import { beforeEach, afterEach, describe, it, expect } from "vitest";
import {
  formatContainerReference,
  formatReference,
} from "@deckflow/sdk/reference";
import { objectCLI } from "./object-cli.js";

const planId = "a".repeat(64);
const row = {
  id: "report",
  name: "report.pptx",
  spaceId: "ws",
  format: "pptx",
  rowVersion: 3,
  currentRevisionId: "r1",
};
const folder = { id: "finance", name: "Finance", spaceId: "ws", rowVersion: 3 };
let cli: Awaited<ReturnType<typeof objectCLI>>;
beforeEach(async () => {
  cli = await objectCLI(({ route, params, body, method }) => {
    if (route === "/files") return { rows: [row], count: 1 };
    if (route === "/folders") return { rows: [folder], count: 1 };
    if (route === "/files/report") return row;
    if (route === "/folders/finance") return folder;
    if (route !== "/access-grants/review" && route !== "/access-grants/apply")
      return;
    const p = method === "GET" ? params : body;
    const header = {
      planId,
      resourceType: p.resourceType,
      resourceId: p.resourceId,
      rowVersion: 3,
      spaceId: "ws",
      policy: "v2",
      allowedRoles: ["none", "reader", "editor", "manager"],
    };
    if (!p.user && !p.subjectRole)
      return {
        ...header,
        action: "list",
        count: 2,
        items: [
          {
            userId: null,
            subjectRole: params.offset === "1" ? "guest" : "teammate",
            role: "reader",
            appliesToDescendants: true,
          },
        ],
      };
    const common = {
      expiresAt: null,
      protected: false,
      appliesToDescendants: false,
      sources: [
        {
          kind: "personal",
          role: "reader",
          inherited: true,
          resourceType: "folder",
          resourceId: "finance",
          selected: true,
        },
      ],
    };
    const inherited = {
      ...common,
      directRole: null,
      effectiveRole: "reader",
      stillHasAccess: true,
      capabilities: {
        readHistory: true,
        copySource: true,
        edit: false,
        download: true,
      },
    };
    const direct = {
      ...common,
      directRole: "editor",
      effectiveRole: "editor",
      stillHasAccess: true,
    };
    return {
      ...header,
      action: p.action ?? "inspect",
      changed: !!p.action,
      ...(p.user
        ? {
            userId: "u123",
            userName: "Finance Person",
            memberRole: "restricted",
          }
        : { subjectRole: p.subjectRole }),
      before: p.action === "revoke" ? direct : inherited,
      after:
        p.action === "grant" ? { ...direct, directRole: p.role } : inherited,
    };
  });
});
afterEach(async () => cli.close());

describe("grant and revoke on the packaged CLI", () => {
  it("paginates direct grants and binds the cursor to the object and review snapshot", async () => {
    const first = await cli.data(
      "info",
      "/Finance",
      "--permissions",
      "--limit",
      "1",
    );
    expect(first.items[0].subject_role).toBe("teammate");
    const next = await cli.data(
      "info",
      "/Finance",
      "--permissions",
      "--cursor",
      first.next_cursor,
    );
    expect(next.items[0].subject_role).toBe("guest");
    expect(cli.calls.at(-1)?.params).toMatchObject({
      offset: "1",
      snapshot: planId,
    });
    expect(next.next_cursor).toBeNull();
    expect(
      (
        await cli.run(
          "info",
          "id:report",
          "--permissions",
          "--cursor",
          first.next_cursor,
        )
      ).code,
    ).not.toBe(0);
  });
  it("reads a person's inherited access without issuing a content URL", async () => {
    const details = await cli.data(
      "info",
      "id:report",
      "--permissions",
      "--user",
      "u123",
    );
    expect(details).toMatchObject({
      user_id: "u123",
      effective_role: "reader",
      direct_role: null,
      capabilities: { read_history: true, download: true, edit: false },
      still_has_access: true,
    });
    expect(cli.calls.some((c) => c.route.includes("/content"))).toBe(false);
  });
  it("only writes after a fresh review, resolves a stable member and rejects stale approvals", async () => {
    const args = [
      "grant",
      "/report.pptx",
      "--role",
      "editor",
      "--user",
      "person@example.org",
    ];
    const plan = await cli.data(...args, "--dry-run");
    expect(plan).toMatchObject({
      action_id: expect.stringMatching(/^[a-f0-9]{64}$/),
      operation: "grant",
      dry_run: true,
      after: { direct_role: "editor" },
    });
    expect((await cli.run(...args, "--plan", "b".repeat(64))).code).not.toBe(0);
    expect((await cli.run(...args, "--plan", planId)).code).not.toBe(0);
    expect(cli.calls.every((c) => c.method === "GET")).toBe(true);
    const granted = await cli.data(...args, "--plan", plan.action_id);
    expect(granted.dry_run).toBe(false);
    expect(cli.calls.at(-1)).toMatchObject({
      method: "POST",
      route: "/access-grants/apply",
      body: {
        user: "u123",
        role: "editor",
        planId,
        resourceId: "report",
        expectedRowVersion: 3,
      },
    });
    const removed = await cli.data("revoke", "id:report", "--user", "u123");
    expect(removed).toMatchObject({
      operation: "revoke",
      still_has_access: true,
      after: { direct_role: null, effective_role: "reader" },
    });
  });
  it("accepts folder and whole-document references and the four workspace role subjects", async () => {
    const binding = { instance: cli.api, spaceId: "ws" };
    const ref = formatContainerReference({ ...binding, folderId: "finance" });
    const role = await cli.data(
      "grant",
      ref,
      "--subject-role",
      "guest",
      "--role",
      "reader",
    );
    expect(role).toMatchObject({
      subject_role: "guest",
      applies_to: "current_and_future_members",
    });
    const file = formatReference({ ...binding, fileId: "report", version: 1 });
    await cli.data(
      "grant",
      file,
      "--subject-role",
      "teammate",
      "--role",
      "none",
    );
    expect(cli.calls.at(-1)?.body).toMatchObject({
      resourceId: "report",
      role: "none",
    });
  });
  it("never broadens a pinned target or accepts a conflict, unknown role or ordinal as a member", async () => {
    const ref = formatReference({
      instance: cli.api,
      spaceId: "ws",
      fileId: "report",
      revisionId: "r1",
      version: 1,
    });
    for (const args of [
      ["grant", ref, "--role", "editor", "--user", "u123"],
      ["revoke", ref, "--user", "u123"],
      ["revoke", "/Finance"],
      ["revoke", "/Finance", "--user", "u123", "--user", "u456"],
      [
        "revoke",
        "/Finance",
        "--subject-role",
        "guest",
        "--subject-role",
        "manager",
      ],
      [
        "grant",
        "/Finance",
        "--user",
        "u123",
        "--role",
        "editor",
        "--role",
        "manager",
      ],
      ["grant", "/Finance", "--user", "u123", "--role", "viewer"],
      [
        "grant",
        "/Finance",
        "--user",
        "u123",
        "--subject-role",
        "guest",
        "--role",
        "reader",
      ],
      ["revoke", "/Finance", "--subject-role", "leader"],
      ["info", "/Finance", "--user", "u123"],
      ["info", ref, "--permissions"],
    ])
      expect((await cli.run(...args)).code).not.toBe(0);
    expect(cli.calls).toEqual([]);
  });
  it("explains inherited access and history in English and Chinese", async () => {
    expect((await cli.run("revoke", "--help")).stdout).toContain(
      "Inherited access may remain",
    );
    expect((await cli.run("grant", "--lang", "zh", "--help")).stdout).toContain(
      "当前及历史版本",
    );
  });
});
