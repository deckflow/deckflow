import { getEncoding } from "js-tiktoken";
import {
  formatContainerReference,
  formatReference,
  parseContainerReference,
  parseReference,
} from "@deckflow/sdk/reference";
import { afterEach, it, expect } from "vitest";
import { objectCLI } from "./object-cli.js";
import { project } from "../src/projection.js";
const tokenizer = getEncoding("o200k_base");
let server: Awaited<ReturnType<typeof objectCLI>>;
afterEach(async () => server?.close());
const rows = Array.from({ length: 205 }, (_, i) => ({
  id: "f" + i,
  name: "Doc" + String(i).padStart(3, "0") + ".txt",
  format: "text",
  currentRevisionId: "r" + i,
  folderId: null,
  spaceId: "ws",
  rowVersion: 1,
}));
it("measures the whole response, preserves selection metadata and emits each snippet once", async () => {
  const hits = rows.slice(0, 10).map((r, i) => ({
    hitId: "hit" + i,
    fileId: r.id,
    revisionId: r.currentRevisionId,
    format: r.format,
    location: { lines: "2" },
    evidence: { snippet: "利润 " + i + "% at quarter end." },
  }));
  server = await objectCLI(({ route, params, body }) => {
    if (route === "/discovery") {
      const start = Number(body.cursor ?? 0);
      const end = start + Number(body.limit);
      return {
        sortBy: "name",
        snapshot: "stable",
        items: rows
          .slice(start, end)
          .map((r) => ({ ...r, kind: "file", path: "/" + r.name })),
        nextCursor: end < rows.length ? String(end) : null,
      };
    }
    if (route === "/files") {
      const start = Number(params._startIndex || 0);
      return { rows: rows.slice(start, start + 100), count: rows.length };
    }
    if (route === "/folders") return { rows: [], count: 0 };
    if (route.startsWith("/files/"))
      return rows.find((r) => route === "/files/" + r.id);
    if (route === "/search/query")
      return {
        hits,
        requestedMode: "fulltext",
        coverage: {
          completeness: "partial",
          searchedFiles: 10,
          eligibleFiles: 12,
        },
        diagnostics: { warnings: ["INDEX_PARTIAL"], token: "secret" },
        chargedUnits: "5",
      };
  });
  const measure = async (limit: number, ...args: string[]) => {
    const run = await server.run(...args, "--compact", "--json");
    expect(run.code, run.stdout + run.stderr).toBe(0);
    const tokens = tokenizer.encode(run.stdout).length;
    console.log(args[0], tokens);
    expect(tokens).toBeLessThanOrEqual(limit);
    return JSON.parse(run.stdout).data;
  };
  const info = await measure(200, "info", "id:f0");
  const binding = { spaceId: "ws", instance: server.api };
  expect(info).toMatchObject({
    id: "f0",
    ref: formatReference({
      ...binding,
      version: 1,
      fileId: "f0",
      revisionId: "r0",
    }),
  });
  const first = await measure(1000, "ls", "/", "--limit", "20");
  expect(first.items).toHaveLength(20);
  expect(server.calls.at(-1)?.route).toBe("/discovery");
  expect(first.next_cursor).toBeTruthy();
  expect(first.items[0]).not.toHaveProperty("parent_ref");
  const second = await server.data(
    "ls",
    "/",
    "--limit",
    "20",
    "--fields",
    "id",
    "--cursor",
    first.next_cursor,
  );
  expect(second.items[0]).toEqual({ id: "f20", ref: expect.any(String) });
  expect(formatReference(parseReference(second.items[0].ref, binding))).toBe(
    formatReference({
      ...binding,
      version: 1,
      fileId: "f20",
      revisionId: "r20",
    }),
  );
  const full = await server.data("ls", "/", "--limit", "1");
  expect(full.items[0].parent_ref).toBeTruthy();
  const result = await measure(2000, "search", "利润", "/", "--limit", "10");
  expect(result).toMatchObject({
    partial: true,
    warnings: ["INDEX_PARTIAL"],
    chargedUnits: "5",
  });
  expect(JSON.stringify(result)).not.toContain("secret");
  for (const h of hits)
    expect(JSON.stringify(result).split(h.evidence.snippet)).toHaveLength(2);
  expect(result.items[1]).toMatchObject({
    hit_id: "hit1",
    location: { lines: "2" },
    revision_id: "r1",
  });
});
it("keeps a listed file bound across output modes when another instance has identical IDs", async () => {
  const fixture = (name: string) =>
    objectCLI(({ route }) => {
      const file = { ...rows[0], name, kind: "file" };
      if (route === "/discovery")
        return { sortBy: "name", snapshot: "stable", items: [file] };
      if (route === "/files/f0") return file;
      if (route === "/files/f0/revisions/r0")
        return {
          id: "r0",
          fileId: file.id,
          spaceId: "ws",
          format: file.format,
        };
    });
  server = await fixture("Original.txt");
  const other = await fixture("Other.txt");
  try {
    for (const flags of [[], ["--compact"], ["--fields", "name"]]) {
      const {
        items: [entry],
      } = await server.data("ls", "/", ...flags);
      expect(entry).toMatchObject({ name: "Original.txt", id: "f0" });
      const same = await server.data("info", entry.ref);
      expect(same).toMatchObject({ name: "Original.txt", revision_id: "r0" });
      const result = await other.run("info", entry.ref, "--json");
      expect(result.code).toBe(2);
      expect(JSON.parse(result.stdout).error.code).toBe(
        "REFERENCE_INSTANCE_MISMATCH",
      );
      expect(other.calls).toHaveLength(0);
    }
  } finally {
    await other.close();
  }
});

it("preserves folder, page and worksheet selectors without rebinding legacy references", () => {
  const binding = {
    spaceId: "WS",
    instance: "https://example.com:8443/Team/a&b",
  };
  const wrong = { ...binding, instance: "https://example.com:8443/team/a&b" };
  const file = {
    ...binding,
    version: 1 as const,
    fileId: "F",
    revisionId: "R1",
  };
  const refs = [
    formatReference({
      ...file,
      child: { kind: "sheet", id: "收入 & € Q1" },
      selectors: { cell: "B2:C7" },
    }),
    formatReference({
      ...file,
      child: { kind: "slide", id: "18" },
      selectors: { table: "2", cell: "B3" },
    }),
  ];
  const legacy = "deckflow://WS/F/R1/page/1";
  const folder = formatContainerReference({ ...binding, folderId: "D" });
  for (const options of [{ compact: "true" }, { fields: "name" }]) {
    for (const command of ["ls", "find"]) {
      const result = project(command, options, true)!({
        items: [
          { ref: folder },
          ...refs.map((ref) => ({ ref })),
          { ref: legacy },
        ],
      });
      const { items } = result as { items: Array<{ ref: string }> };
      expect(
        formatContainerReference(
          parseContainerReference(items[0].ref, binding),
        ),
      ).toBe(folder);
      expect(() => parseContainerReference(items[0].ref, wrong)).toThrow();
      for (const [i, ref] of refs.entries()) {
        const actual = items[i + 1].ref;
        expect(formatReference(parseReference(actual, binding))).toBe(ref);
        expect(() => parseReference(actual, wrong)).toThrow();
      }
      expect(items.at(-1)?.ref).toBe(legacy);
    }
  }
});
it("refuses unsupported projections before submitting a billed request", async () => {
  server = await objectCLI(() => undefined);
  for (const args of [
    ["ask", "Q", "--fields", "wrong", "--json"],
    ["ls", "--compact"],
    ["find", "--fields", "id,,name", "--json"],
    ["info", "id:f0", "--permissions", "--compact", "--json"],
  ]) {
    expect((await server.run(...args)).code).toBe(2);
  }
  expect(server.calls).toHaveLength(0);
});
it("retains repeated citations by ID, costs and missing sources", () => {
  const a = {
    hit_id: "a",
    ref: null,
    ref_status: "missing_revision",
    snippet: "alpha",
  };
  const answer = project("ask", { compact: "true" }, true)!({
    answer: "A",
    billing_status: "unknown",
    citations: [a, a],
    hits: [a],
    claims: [{ hitIds: ["a"] }],
    warnings: ["incomplete"],
  });
  expect(answer).toMatchObject({
    citations: ["a", "a"],
    warnings: ["incomplete"],
    billing_status: "unknown",
    evidence: [a],
  });
  expect(JSON.stringify(answer).split("alpha")).toHaveLength(2);
});
