import { memberPage } from "../src/member-page.js";
import { expect, it, describe, afterEach } from "vitest";
import { objectCLI } from "./object-cli.js";
let client: Awaited<ReturnType<typeof objectCLI>>;
const collectionRoute = "/search/capabilities";
const collection = [
  "starred",
  "tags",
  "color",
  "shared",
  "format",
  "createdAfter",
  "createdBefore",
];
const capabilities = { enabled: false, filters: { collection } };
afterEach(async () => {
  await client?.close();
});
const file = {
  id: "f",
  spaceId: "ws",
  name: "Report",
  currentRevisionId: "r2",
  rowVersion: 3,
  format: "pptx",
  folderId: null,
};
const revision = { fileId: "f", spaceId: "ws", id: "r1", format: "pptx" };
const detail = (route: string) =>
  route === "/files/f"
    ? file
    : route === "/files/f/revisions/r1"
      ? revision
      : undefined;
describe("issue 216 find continuation order", () => {
  const query = ["find", "--name", "*.pptx", "--limit", "1"];
  it("requires a restart if a pending match moves past another match", async () => {
    const rows = [1, 2, 3].map((n) => ({
      id: "f" + n,
      name: "a" + n + ".pptx",
    }));
    client = await objectCLI(({ route }) =>
      route === "/files"
        ? { rows, count: rows.length }
        : { rows: [], count: 0 },
    );
    const first = await client.data(...query);
    expect(first.items[0].id).toBe("f1");
    const more = [...query, "--cursor", first.next_cursor];
    const second = await client.data(...more);
    expect(second.items[0].id).toBe("f2");
    expect(second.next_cursor).toBeTruthy();

    rows[1].name = "z2.pptx";
    const stale = await client.run(...more, "--json");
    expect(stale.code).toBe(2);
    expect(JSON.parse(stale.stdout).error).toMatchObject({
      code: "INVALID_ARGUMENT",
      message: expect.stringMatching(/retry without the cursor/i),
    });
    const restarted = await client.data("find", "--name", "*.pptx");
    expect(restarted.items.map((row: typeof file) => row.id)).toEqual([
      "f1",
      "f3",
      "f2",
    ]);
  });
  it("also checks ancestors when the pending match is in a renamed folder", async () => {
    const directory = { id: "d", name: "b" };
    client = await objectCLI(({ route, params }) => {
      const rows =
        route === "/folders"
          ? params.parentId
            ? []
            : [directory]
          : params.folderId
            ? [{ id: "f2", name: "nested.pptx" }]
            : [
                { id: "f1", name: "a.pptx" },
                { id: "f3", name: "c.pptx" },
              ];
      return { rows, count: rows.length };
    });
    const first = await client.data(...query);
    directory.name = "z";
    const stale = await client.run(
      ...query,
      "--cursor",
      first.next_cursor,
      "--json",
    );
    expect(stale.code).toBe(2);
    expect(JSON.parse(stale.stdout).error.message).toMatch(
      /retry without the cursor/i,
    );
  });
});

describe("issue 183 collection filter compatibility", () => {
  it.each([
    ["tags", ["ls", "--tag", "Finance"]],
    ["starred", ["find", "--starred"]],
    ["color", ["grep", "secret", "--color", "red"]],
    ["shared", ["search", "secret", "--mode", "semantic", "--shared"]],
    ["format", ["ask", "secret", "--tag", "Finance", "--format", "pdf"]],
    ["createdAfter", ["ask", "secret", "--after", "2025-01-01", "--dry-run"]],
    ["createdBefore", ["find", "--before", "2026-01-01"]],
  ] as const)(
    "refuses an unadvertised %s filter before submitting the query",
    async (field, args) => {
      client = await objectCLI(({ route }) =>
        route === collectionRoute
          ? {
              enabled: true,
              filters: { collection: collection.filter((k) => k !== field) },
            }
          : {
              hits: [],
              items: [],
              ready: true,
              coverage: { eligibleFiles: 3 },
            },
      );
      const result = await client.run(...args, "--json");
      expect(result.code).toBe(2);
      expect(JSON.parse(result.stdout).error).toMatchObject({
        code: "UNSUPPORTED_OPERATION",
        message: expect.stringMatching(/collection filters/i),
      });
      expect(client.calls).toEqual([
        { method: "GET", route: collectionRoute, params: {}, body: {} },
      ]);
    },
  );
  it("rejects a missing capability route and older responses before reading selected content", async () => {
    let missing = true;
    client = await objectCLI(({ route }) =>
      route === collectionRoute
        ? missing
          ? undefined
          : { filters: { kinds: { values: ["slides"] } } }
        : detail(route),
    );
    for (const args of [
      ["grep", "secret", "id:f", "--tag", "Finance", "--page", "18"],
      ["ls", "id:f", "--shared"],
      ["find", "id:f", "--inside", "--starred"],
      ["ask", "secret", "--starred"],
    ]) {
      const result = await client.run(...args, "--json");
      expect(JSON.parse(result.stdout).error.code).toBe(
        "UNSUPPORTED_OPERATION",
      );
      missing = false;
    }
    expect(
      client.calls.filter((q) => q.route === collectionRoute),
    ).toHaveLength(4);
    expect(
      client.calls.every(
        (q) =>
          q.method === "GET" &&
          [collectionRoute, "/files/f", "/folders/f"].includes(q.route),
      ),
    ).toBe(true);
  });
  it("preserves old unfiltered queries and rechecks filtered continuations", async () => {
    let advertised = true;
    client = await objectCLI(({ route }) =>
      route === collectionRoute
        ? { filters: { collection: advertised ? ["tags"] : [] } }
        : { hits: [], nextCursor: "more" },
    );
    const args = ["search", "secret", "--mode", "semantic"];
    await client.data(...args);
    const filtered = [...args, "--tag", "Finance"];
    const first = await client.data(...filtered);
    advertised = false;
    const result = await client.run(
      ...filtered,
      "--cursor",
      first.next_cursor,
      "--json",
    );
    expect(JSON.parse(result.stdout).error.code).toBe("UNSUPPORTED_OPERATION");
    expect(client.calls.map((q) => q.route)).toEqual([
      "/search/query",
      collectionRoute,
      "/search/query",
      collectionRoute,
    ]);
  });
});

describe("issue 169, issue 170 and issue 183 discovery", () => {
  it("filters direct members and recursive results before paging", async () => {
    client = await objectCLI(({ route, body }) =>
      route === collectionRoute
        ? capabilities
        : route === "/discovery"
          ? {
              items: [
                { ...file, kind: "file", path: "/Report", parentId: null },
              ],
              snapshot: "s",
              nextCursor: body.cursor ? null : "more",
            }
          : undefined,
    );
    const flags = [
      "--name",
      "*.pptx",
      "--format",
      ".PPTX",
      "--tag",
      "Finance",
      "--tag",
      "Legal",
      "--color",
      "red",
      "--starred",
      "--shared",
      "--limit",
      "1",
    ];
    const a = await client.data("ls", ...flags);
    expect(a.items[0].ref).toContain("/f/r2");
    expect(client.calls.map((q) => q.route)).toEqual([
      collectionRoute,
      "/discovery",
    ]);
    expect(client.calls.at(-1)?.body).toMatchObject({
      tags: ["Finance", "Legal"],
      format: "pptx",
      color: "red",
      starred: true,
      shared: true,
      recursive: false,
      limit: 1,
    });
    const b = await client.data("ls", ...flags, "--cursor", a.next_cursor);
    expect(b.next_cursor).toBeNull();
    expect(client.calls.at(-1)?.body.cursor).toBe("more");
    expect(
      (
        await client.run(
          "ls",
          ...flags,
          "--after",
          "2025-01-01",
          "--cursor",
          a.next_cursor,
        )
      ).code,
    ).toBe(2);
    expect(client.calls).toHaveLength(4);
    await client.data(
      "find",
      ...flags,
      "--size",
      ">100MB",
      "--modified-before",
      "2026-03-01",
    );
    expect(client.calls.at(-1)?.body).toMatchObject({
      bytes: 100000000,
      operator: ">",
      recursive: true,
      modifiedBefore: "2026-03-01T00:00:00.000Z",
    });
    await client.data("find", "--size", "1MiB", "--type", "PDF");
    expect(client.calls.at(-1)?.body).toMatchObject({
      bytes: 1048576,
      type: "pdf",
    });
    for (const [input, bytes] of [
      ["1.001MB", 1001000],
      ["0.5TiB", 549755813888],
      ["0B", 0],
      ["99.999999MB", 99999999],
      ["100.000001MB", 100000001],
    ] as const) {
      await client.data("find", "--size", input);
      expect(client.calls.at(-1)?.body).toMatchObject({ bytes, operator: "=" });
    }
  });
  it("applies a creation date without any other filter before paginating on the server", async () => {
    client = await objectCLI(({ route }) =>
      route === collectionRoute
        ? capabilities
        : route === "/discovery"
          ? { items: [], snapshot: "empty", nextCursor: null }
          : undefined,
    );
    for (const bound of ["after", "before"]) {
      const result = await client.data(
        "find",
        "--" + bound,
        "2025-01-01",
        "--limit",
        "1",
      );
      expect(result.items).toHaveLength(0);
      expect(client.calls.at(-1)?.body).toMatchObject({
        [bound === "after" ? "createdAfter" : "createdBefore"]:
          "2025-01-01T00:00:00.000Z",
        limit: 1,
      });
    }
    expect(client.calls).toHaveLength(4);
  });
  it("rejects invalid filters locally", async () => {
    client = await objectCLI(() => undefined);
    for (const args of [
      ["ls", "--color", "invisible"],
      ["ls", "--before", "2025-02-29"],
      ["find", "--size", "large"],
      ["find", "--size", "0.1B"],
      ["find", "--size", "1.000000000000000001MB"],
      ["find", "--size", "9007199254740992B"],
      [
        "find",
        "--modified-after",
        "2026-03-04",
        "--modified-before",
        "2026-01-01",
      ],
      ["find", "--inside", "--type", "pptx"],
      ["grep", "x", "--literal", "--regex"],
      ["find", "id:f", "--inside", "--sheet", ""],
      ["grep", "x", "id:f", "--lines", "3-2"],
      ["grep", "x", "id:f", "--line", "1", "--lines", "1-2"],
      ["ls", "id:f", "--revision", ""],
    ]) {
      expect((await client.run(...args, "--json")).code).toBe(2);
    }
    expect(client.calls).toEqual([]);
  });
  it("pins two charts separately and does not request an original", async () => {
    client = await objectCLI(
      ({ route, body }) =>
        detail(route) ??
        (route.endsWith("/members")
          ? {
              fileId: "f",
              revisionId: "r1",
              format: "pptx",
              status: "ready",
              snapshot: "s",
              items: body.inside
                ? [1, 2].map((ordinal) => ({
                    kind: "chart",
                    page: 18,
                    name: "cost",
                    ordinal,
                  }))
                : [{ kind: "slide", ordinal: 18, page: 18, name: "" }],
            }
          : undefined),
    );
    const a = await client.data("ls", "id:f", "--revision", "r1");
    expect(a.items[0].ref).toContain("/f/r1/slide/18");
    expect(a.items[0].enumerable).toBe(false);
    const b = await client.data(
      "find",
      "id:f",
      "--inside",
      "--revision",
      "r1",
      "--page",
      "18",
      "--type",
      "chart",
    );
    expect(
      b.items.map((x: { ref: string }) => x.ref.split("#").at(-1)),
    ).toEqual(["chart=1", "chart=2"]);
    expect(
      client.calls.filter((c) => c.route.endsWith("/members")),
    ).toHaveLength(2);
    const slide = a.items[0].ref;
    expect(
      (await client.data("find", slide, "--inside", "--type", "chart")).items,
    ).toEqual(b.items);
    expect(client.calls.at(-1)?.body).toMatchObject({ page: 18 });
    for (const args of [
      ["ls", slide],
      ["find", slide, "--inside", "--page", "12"],
    ])
      expect((await client.run(...args)).code).not.toBe(0);
    expect(
      client.calls.filter((c) => c.route.endsWith("/members")),
    ).toHaveLength(3);
  });
});
it("issue 173 keeps two relations with a common source distinct", async () => {
  client = await objectCLI(
    ({ route, params }) =>
      detail(route) ??
      (route.endsWith("/links")
        ? {
            snapshot: "s",
            count: 2,
            rows: [
              {
                id: "link" + params._startIndex,
                targetFileId: "f",
                sourceFileId: "other",
                sourceRevisionId: "r1",
                sourceStatus: "available",
              },
            ],
          }
        : undefined),
  );
  const args = ["ls", "id:f", "--subset", "references", "--limit", "1"];
  const a = await client.data(...args);
  const b = await client.data(...args, "--cursor", a.next_cursor);
  expect(a.items[0].member_id).not.toEqual(b.items[0].member_id);
  expect(a.items[0].ref).toBe(b.items[0].ref);
  expect(b.next_cursor).toBeNull();
});
describe("issue 171 selected matches", () => {
  it("binds single-file grep cursors to the format and rejects a newly excluded file", async () => {
    let allowed = true;
    client = await objectCLI(
      ({ route }) =>
        detail(route) ??
        (route === collectionRoute
          ? capabilities
          : route === "/discovery"
            ? {
                snapshot: "d",
                items: allowed ? [{ kind: "file", id: "f" }] : [],
              }
            : route.endsWith("/parsed")
              ? {
                  fileId: "f",
                  revisionId: "r1",
                  source: "parse",
                  status: "ready",
                  snapshot: "s",
                  coverage: { returned: 1, total: 1, offset: 0 },
                  missing: [],
                  items: [{ page: 18, text: "word word" }],
                }
              : undefined),
    );
    const args = [
      "grep",
      "word",
      "id:f",
      "--revision",
      "r1",
      "--limit",
      "1",
      "--tag",
      "Finance",
    ];
    const one = await client.data(...args, "--format", "pptx");
    const more = [...args, "--cursor", one.next_cursor];
    expect((await client.run(...more)).code).toBe(2);
    expect(
      (await client.data(...more, "--format", "pptx")).items[0].location.span
        .start,
    ).toBe(5);
    allowed = false;
    expect((await client.run(...more, "--format", "pptx")).code).toBe(2);
  });
  it("reports incomplete workspace coverage even with zero returned hits", async () => {
    client = await objectCLI(() => ({
      hits: [],
      coverage: { completeness: "partial" },
    }));
    expect((await client.data("grep", "word")).partial).toBe(true);
  });
  it("preserves literal case, regex and Unicode spans within a retained version", async () => {
    client = await objectCLI(
      ({ route }) =>
        detail(route) ??
        (route.endsWith("/parsed")
          ? {
              fileId: "f",
              revisionId: "r1",
              source: "parse",
              status: "ready",
              snapshot: "x",
              coverage: { returned: 1, total: 1, offset: 0 },
              missing: [],
              items: [{ page: 18, text: "😀 A.B AxB a.b" }],
            }
          : undefined),
    );
    const args = ["grep", "A.B", "id:f", "--revision", "r1", "--page", "18"];
    const fixed = await client.data(...args, "--literal");
    expect(fixed.items).toHaveLength(1);
    expect(fixed.items[0].location.span).toMatchObject({ start: 2, end: 5 });
    expect(fixed.items[0].ref).toContain("r1/slide/18");
    const a = await client.data(...args, "--regex", "--limit", "1");
    const b = await client.data(
      ...args,
      "--regex",
      "--limit",
      "1",
      "--cursor",
      a.next_cursor,
    );
    expect(b.items[0].matched_text).toEqual("AxB");
    expect(b.next_cursor).toBeNull();
    expect(
      (await client.data(...args, "--literal", "--ignore-case")).items,
    ).toHaveLength(2);
    expect(client.calls.every((q) => q.method === "GET")).toBe(true);
  });
  it("keeps workspace RE2, literal and raw evidence separate from semantic search", async () => {
    client = await objectCLI(({ route }) =>
      route === collectionRoute
        ? { ...capabilities, enabled: true }
        : route.endsWith("/find")
          ? {
              hits: [
                {
                  fileId: "f",
                  revisionId: "r1",
                  kind: "slides",
                  location: { page: 18 },
                  evidence: { matchedText: "A.B" },
                },
              ],
            }
          : undefined,
    );
    const data = await client.data(
      "grep",
      "A.B",
      "--literal",
      "--tag",
      "Finance",
    );
    expect(client.calls.map((q) => q.route).slice(0, 2)).toEqual([
      collectionRoute,
      "/search/find",
    ]);
    expect(client.calls[1].body).toMatchObject({
      query: "A.B",
      mode: "literal",
      allWords: "off",
      filters: { tags: ["Finance"] },
    });
    expect(data.items[0]).toMatchObject({
      revision_id: "r1",
      matched_text: "A.B",
      path_status: "unavailable",
    });
  });
});

it("issue 155 rejects a hybrid request that executed only the keyword path", async () => {
  client = await objectCLI(() => ({
    hits: [],
    requestedMode: "hybrid",
    executedModes: ["fulltext"],
  }));
  const out = await client.run("search", "word", "--mode", "hybrid", "--json");
  expect(JSON.parse(out.stdout).error.code).toBe("MODE_UNAVAILABLE");
});

it("issue 155 preserves pinned search hits when path metadata is unavailable", async () => {
  client = await objectCLI(({ route }) =>
    route.endsWith("/query")
      ? {
          requestedMode: "vector",
          executedModes: ["vector"],
          hits: [18, 20].map((page) => ({
            fileId: "f",
            revisionId: "r1",
            kind: "slides",
            location: { page },
          })),
        }
      : undefined,
  );
  const result = await client.data("search", "word", "--mode", "semantic");
  expect(result.items[0]).toMatchObject({
    revision_id: "r1",
    path: null,
    path_status: "unavailable",
    revision_status: "unknown",
  });
  expect(result.items[1].ref).toContain("/r1/slide/20");
  expect(client.calls.filter((c) => c.route === "/files/f")).toHaveLength(1);
});

it("issue 173 renders a synthetic ordered collection using the shared member contract", () => {
  const entries = ["one", "two"].map((member_id) => ({
    kind: "bookmark",
    member_id,
    ref: "deckflow://ws/doc/r1",
    enumerable: false,
  }));
  const page = memberPage(
    "collection:test",
    "bookmarks",
    "abc",
    "partial",
    entries,
    "more",
  );
  expect(page).toMatchObject({
    partial: true,
    next_cursor: "more",
    items: [
      { parent_ref: "collection:test", member_id: "one" },
      { parent_ref: "collection:test", member_id: "two" },
    ],
  });
  expect(page.items[0].ref).toEqual(page.items[1].ref);
});

it("issue 170 pins worksheet tables to ranges and charts to the correct sheet", async () => {
  client = await objectCLI(
    ({ route, body }) =>
      detail(route) ??
      (route.endsWith("/members")
        ? {
            fileId: "f",
            revisionId: "r1",
            format: "xlsx",
            snapshot: "s",
            status: "ready",
            items: (body.sheet
              ? [String(body.sheet)]
              : ["Sales Q1", "Sales Q2"]
            ).flatMap((sheet) => [
              {
                kind: "table",
                ordinal: 1,
                sheet,
                name: "Inventory",
                range: "B2:D7",
              },
              { kind: "chart", ordinal: 1, sheet, name: "Revenue" },
            ]),
          }
        : undefined),
  );
  const input = ["find", "id:f", "--revision", "r1", "--inside"];
  const first = await client.data(...input, "--sheet", "Sales Q1");
  expect(new URL(first.items[0].ref).pathname).toBe("/f/r1/sheet/Sales%20Q1");
  expect(new URL(first.items[0].ref).hash).toBe("#cell=B2:D7");
  expect(first.items[0].ref_precision).toBe("range");
  expect(new URL(first.items[1].ref).hash).toBe("");
  expect(new URL(first.items[1].ref).pathname).toBe("/f/r1/sheet/Sales%20Q1");
  expect(first.items[1].ref_precision).toBe("sheet");
  const all = await client.data(...input);
  expect(
    new Set(all.items.map((row: { member_id: string }) => row.member_id)).size,
  ).toBe(4);
});

it("issue 168 excludes short-lived avatar URLs from metadata and discovery results", async () => {
  const entry = {
    ...file,
    avatar: "https://objects.invalid/_read/private-signed-value",
    avatarMode: "auto",
  };
  client = await objectCLI(({ route }) => {
    if (route === collectionRoute) return capabilities;
    if (route === "/files/f") return entry;
    if (route === "/folders") return { rows: [], count: 0 };
    if (route === "/files") return { rows: [entry], count: 1 };
    if (route === "/discovery")
      return {
        items: [{ ...entry, kind: "file", path: "/Report", parentId: null }],
        snapshot: "a",
        nextCursor: null,
      };
    return;
  });
  for (const args of [["info", "id:f"], ["find"], ["ls", "--format", "pptx"]]) {
    const result = await client.data(...args);
    expect(JSON.stringify(result)).not.toContain("private-signed-value");
    expect(result.items?.[0] ?? result).toMatchObject({
      id: "f",
      avatarMode: "auto",
    });
  }
});

it("issue 172: name matching keeps a whole-file historical reference pinned", async () => {
  client = await objectCLI(({ route }) => detail(route));
  const ref = "deckflow://ws/f/r1";
  const found = await client.data("find", ref, "--name", "*.pptx");
  expect(found.items).toHaveLength(1);
  expect(found.items[0]).toMatchObject({
    revision_id: "r1",
    metadata_scope: "current",
    ref: expect.stringContaining("/f/r1?instance="),
  });
  expect((await client.data("find", ref, "--name", "*.pdf")).items).toEqual([]);
  expect(
    (await client.run("find", ref + "/slide/18", "--name", "*", "--json")).code,
  ).toBe(2);
  expect(client.calls.some((c) => c.route.endsWith("/r2"))).toBe(false);
});
it("issue 174: marks preview-only enumeration as partial without inventing a title", async () => {
  client = await objectCLI(
    ({ route }) =>
      detail(route) ??
      (route.endsWith("/members")
        ? {
            fileId: "f",
            revisionId: "r1",
            format: "pptx",
            status: "partial",
            source: "preview",
            snapshot: "p",
            items: [{ kind: "slide", ordinal: 18, page: 18, name: "" }],
          }
        : undefined),
  );
  const page = await client.data("ls", "id:f", "--revision", "r1");
  expect(page).toMatchObject({
    coverage: "partial",
    partial: true,
    source: "preview",
    items: [
      {
        name: "",
        page: 18,
        revision_id: "r1",
        ref: expect.stringContaining("/f/r1/slide/18"),
      },
    ],
  });
});
