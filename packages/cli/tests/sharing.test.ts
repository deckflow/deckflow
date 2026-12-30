import { expect, it } from "vitest";
import { objectCLI } from "./object-cli.js";

it("issue 180 rejects ambiguous link selectors and lifetimes before looking up a document", async () => {
  const cli = await objectCLI(() => undefined);
  try {
    for (const flags of [
      ["--off", "--id", "old1", "--id", "old2"],
      ["--off", "--label", "Customer A", "--label", "Customer B"],
      ["Customer A", "--ttl", "3h", "--ttl", "48h"],
    ]) {
      const result = await cli.run("share", "f1", ...flags, "--json");
      expect(result.code, flags.join(" ")).toBe(2);
      expect(result.stdout + result.stderr).toContain("INVALID_ARGUMENT");
    }
    expect(cli.calls).toEqual([]);
  } finally {
    await cli.close();
  }
});

it("issue 180 never reuses a matching label if the server reports broader download access", async () => {
  const cli = await objectCLI(({ route, body }) => {
    if (route === "/files/f1")
      return { id: "f1", spaceId: "ws", name: "Report.pdf", rowVersion: 1 };
    if (route === "/temporary-links/review")
      return {
        ...body,
        spaceId: "ws",
        planId: "c".repeat(64),
        changed: false,
        requiresConfirmation: false,
        rows: [
          {
            id: "link",
            fileId: "f1",
            mine: true,
            label: "Customer A",
            allowDownload: true,
            allowFeedback: false,
            expiresAt: "2030-01-01T00:00:00Z",
          },
        ],
      };
  });
  try {
    const result = await cli.run("share", "f1", "Customer A", "--json");
    expect(result.code).not.toBe(0);
    expect(result.stdout + result.stderr).toContain("INVALID_RESPONSE");
    expect(cli.calls.map((call) => call.route)).toEqual([
      "/files/f1",
      "/temporary-links/review",
    ]);
  } finally {
    await cli.close();
  }
});
