import { createHash } from "node:crypto";
import {
  parseContainerReference,
  parseReference,
} from "@deckflow/sdk/reference";
import { getEncoding } from "js-tiktoken";
import { afterEach, expect, it } from "vitest";
import { project } from "../src/projection.js";
import { loopback } from "./fixed-fixture.js";
import { objectCLI } from "./object-cli.js";

const encoding = getEncoding("o200k_base");
let cli: Awaited<ReturnType<typeof objectCLI>> | undefined;
afterEach(async () => {
  await cli?.close();
  cli = undefined;
});

const samples = (long: boolean) => {
  const id = (value: string) =>
    long
      ? createHash("sha256").update(value).digest("hex").slice(0, 24)
      : value;
  return Array.from({ length: 205 }, (_, i) => ({
    id: id("f" + i),
    kind: "file",
    name: "Doc" + String(i).padStart(3, "0") + ".txt",
    format: "text",
    currentRevisionId: id("r" + i),
    spaceId: "ws",
    rowVersion: 1,
  }));
};

for (const command of ["ls", "find"]) {
  for (const long of [false, true]) {
    it(`keeps 20 ordered ${long ? "long" : "short"} bound refs and a usable ${command} cursor`, async () => {
      const rows = samples(long);
      cli = await objectCLI(({ route, body }) => {
        if (route === "/search/capabilities") return { discoveryVersion: 1 };
        if (route !== "/discovery") return;
        const start = Number(body.cursor ?? 0);
        const end = start + Number(body.limit);
        return {
          discoveryVersion: 1,
          sortBy: "name",
          snapshot: "stable",
          items: rows
            .slice(start, end)
            .map((r) => ({ ...r, path: "/" + r.name })),
          nextCursor: end < rows.length ? String(end) : null,
        };
      });
      const args = [
        command,
        "/",
        ...(command === "find" ? ["--name", "*.txt"] : []),
        "--limit",
        "20",
        "--lang",
        long ? "zh" : "en",
        "--json",
      ];
      const run = await cli.run(...args, "--refs-only");
      expect(run.code, run.stdout).toBe(0);
      const first = JSON.parse(run.stdout).data;
      expect(first.items).toHaveLength(20);
      expect(first.next_cursor).toBeTruthy();
      if (command === "find") expect(first.discovery).toBe("paged");
      else expect(first.coverage).toBe("complete");
      const binding = { instance: cli.api, spaceId: "ws" };
      for (const [i, row] of rows.slice(0, 20).entries()) {
        const item = first.items[i];
        expect(Object.keys(item)).toEqual(["ref"]);
        expect(parseReference(item.ref, binding)).toMatchObject({
          ...binding,
          fileId: row.id,
          revisionId: row.currentRevisionId,
        });
      }
      const compact = await cli.run(...args, "--compact");
      expect(compact.code).toBe(0);
      const size = encoding.encode(run.stdout).length;
      expect(size).toBeLessThan(encoding.encode(compact.stdout).length * 0.8);
      expect(size).toBeLessThanOrEqual(long ? 1300 : 800);
      const next = await cli.run(
        ...args,
        "--fields",
        "id",
        "--cursor",
        first.next_cursor,
      );
      expect(next.code).toBe(0);
      expect(JSON.parse(next.stdout).data.items[0].id).toBe(rows[20].id);
      for (const call of cli.calls)
        expect(call.body).not.toHaveProperty("refsOnly");
    });
  }
}

it("round trips to the original service only and retains unpinned and invalid entries", async () => {
  const file = samples(true)[0];
  cli = await objectCLI(({ route }) => {
    if (route === "/discovery")
      return {
        sortBy: "name",
        snapshot: "stable",
        nextCursor: null,
        items: [
          file,
          { id: "d", name: "Folder", kind: "directory" },
          { ...file, id: "pending", currentRevisionId: null },
          { ...file, id: "bad/id" },
        ],
      };
    if (route === "/files/" + file.id) return file;
    if (route === "/files/" + file.id + "/revisions/" + file.currentRevisionId)
      return {
        id: file.currentRevisionId,
        fileId: file.id,
        spaceId: "ws",
        format: "text",
      };
  });
  const other = await objectCLI(() => file);
  try {
    const { items } = await cli.data("ls", "/", "--refs-only");
    const [entry, folder, pending, bad] = items;
    const binding = { instance: cli.api, spaceId: "ws" };
    expect(await cli.data("info", entry.ref)).toMatchObject({
      id: file.id,
      revision_id: file.currentRevisionId,
    });
    expect(parseContainerReference(folder.ref, binding).folderId).toBe("d");
    expect(folder).not.toHaveProperty("id");
    expect(pending.id).toBe("pending");
    expect(parseReference(pending.ref, binding)).not.toHaveProperty(
      "revisionId",
    );
    expect(bad).toEqual({
      id: "bad/id",
      ref: null,
      ref_status: "invalid_reference",
      currentRevisionId: file.currentRevisionId,
    });
    for (const [command, ref] of [
      ["info", entry.ref],
      ["ls", folder.ref],
      ["info", pending.ref],
    ]) {
      const result = await other.run(command, ref, "--json");
      expect(result.code).toBe(2);
      expect(JSON.parse(result.stdout).error.code).toBe(
        "REFERENCE_INSTANCE_MISMATCH",
      );
    }
    expect(other.calls).toEqual([]);
  } finally {
    await other.close();
  }
});

it("preserves incomplete results, linked member identities and original references", () => {
  const projectRefs = project("ls", { refsOnly: "true" }, true)!;
  const legacy = { kind: "file", id: "f", ref: "deckflow://ws/f/r" };
  const link = {
    id: "edge",
    member_id: "edge",
    file_id: "f",
    revision_id: "r",
    status: "unavailable",
    ref: null,
    location: { page: 7 },
    warning: "missing",
  };
  const result = {
    partial: true,
    missing: [{ page: 3 }],
    unavailable_items: [{ id: "g" }],
    coverage: "partial",
    next_cursor: "n",
    snapshot: "s",
    cost: 5,
    chargedUnits: "2",
    warnings: ["partial"],
    sort: { field: "updatedAt" },
    items: [legacy, link],
  };
  const binding = { instance: "https://example.invalid/api", spaceId: "ws" };
  expect(projectRefs(result, binding)).toEqual({
    ...result,
    items: [{ id: legacy.id, ref: legacy.ref }, link],
  });
  const preview = { ...result, dry_run: true, permissions: ["reader"] };
  expect(projectRefs(preview, binding)).toBe(preview);
  for (const ref of [
    "deckflow://ws/f/r?instance=https://other.invalid/api",
    "deckflow://ws/f/r0?instance=https://example.invalid/api",
    "deckflow://ws/other/r?instance=https://example.invalid/api",
    "deckflow://ws/f/r?instance=invalid",
  ]) {
    const item = { id: "f", ref, currentRevisionId: "r" };
    expect(
      projectRefs({ items: [{ ...item, kind: "file" }] }, binding),
    ).toEqual({ items: [item] });
  }
});

it("rejects incompatible output modes offline and leaves denials intact", async () => {
  cli = await objectCLI(() => undefined);
  for (const args of [
    ["ls"],
    ["ls", "--compact", "--json"],
    ["find", "--fields", "name", "--json"],
    ["info", "id:f", "--json"],
  ])
    expect((await cli.run(...args, "--refs-only")).code).toBe(2);
  expect(cli.calls).toEqual([]);
  const calls: string[] = [];
  const denied = await loopback(({ path, send }) => {
    calls.push(path);
    send({ code: "notAllowed" }, 403);
  });
  try {
    expect(await denied.run(["ls", "/", "--refs-only"], 3)).toMatchObject({
      code: "PERMISSION_DENIED",
    });
    expect(calls).toEqual(["/discovery"]);
  } finally {
    await denied.close();
  }
});
