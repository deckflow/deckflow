import { afterEach, expect, it } from "vitest";
import { loopback } from "./fixed-fixture.js";
import { objectCLI } from "./object-cli.js";
let cli: Awaited<ReturnType<typeof objectCLI>> | undefined;
afterEach(async () => {
  await cli?.close();
  cli = undefined;
});
const rows = Array.from({ length: 5 }, (_, i) => ({
  id: "f" + i,
  name: "Sample " + i,
  kind: "file",
  format: "text",
  extension: ".txt",
  mediaType: "text/plain",
  currentRevisionId: "r" + i,
  path: "/Nested/Sample " + i,
  parentId: "d",
}));
const caps = { enabled: false, discoveryVersion: 1 };
const response = (start = 0, snapshot = "s") => ({
  discoveryVersion: 1,
  sortBy: "name",
  snapshot,
  items: rows.slice(start, start + 2),
  nextCursor: start + 2 < rows.length ? String(start + 2) : null,
});
const query = [
  "find",
  "/Nested",
  "--name",
  "*.txt",
  "--type",
  "Text/PLAIN",
  "--limit",
  "2",
];
it("does not widen a denied lookup or replay a cursor under another identity", async () => {
  const calls: string[] = [];
  let deny = "/search/capabilities";
  const service = await loopback(({ path, send }) => {
    calls.push(path);
    if (path === deny) return send({ code: "notAllowed" }, 403);
    if (path === "/search/capabilities") return send(caps);
    if (path === "/discovery") return send(response());
    return send({}, 404);
  });
  try {
    for (const endpoint of ["/search/capabilities", "/discovery"]) {
      deny = endpoint;
      expect((await service.run(query, 3)).code).toBe("PERMISSION_DENIED");
    }
    deny = "";
    const { next_cursor } = await service.run(query);
    const next = [...query, "--cursor", next_cursor];
    expect((await service.run(next, 2, "other")).code).toBe("INVALID_ARGUMENT");
    deny = "/discovery";
    expect((await service.run(next, 3)).code).toBe("PERMISSION_DENIED");
    expect(calls).toEqual([
      "/search/capabilities",
      "/search/capabilities",
      "/discovery",
      "/search/capabilities",
      "/discovery",
      "/discovery",
    ]);
  } finally {
    await service.close();
  }
});
it("uses the authorized search window for paths and bound cursors without fetching file or content metadata", async () => {
  cli = await objectCLI(({ route, body }) =>
    route === "/search/capabilities"
      ? caps
      : route === "/discovery"
        ? response(Number(body.cursor ?? 0))
        : undefined,
  );
  const ids: string[] = [];
  let cursor;
  do {
    const result = await cli.data(
      ...query,
      ...(cursor ? ["--cursor", cursor] : []),
    );
    expect(result.discovery).toBe("paged");
    for (const row of result.items) {
      ids.push(row.id);
      expect(row.ref).toContain(
        "/" + row.id + "/" + row.currentRevisionId + "?instance=",
      );
    }
    cursor = result.next_cursor;
  } while (cursor && ids.length < 6);
  expect(ids).toEqual(rows.map((x) => x.id));
  expect(cli.calls.map((c) => c.route)).toEqual([
    "/search/capabilities",
    "/discovery",
    "/discovery",
    "/discovery",
  ]);
  expect(cli.calls[1].body).toEqual({
    lookupScope: "/Nested",
    name: "*.txt",
    type: "text/plain",
    sortBy: "name",
    recursive: true,
    limit: 2,
  });
});
it("binds the instance, scope and selectors and rejects a changed snapshot or missing scope", async () => {
  let missing = false;
  cli = await objectCLI(({ route, body }) =>
    route === "/search/capabilities"
      ? caps
      : route === "/discovery" && !missing
        ? response(Number(body.cursor ?? 0), body.cursor ? "changed" : "s")
        : undefined,
  );
  const first = await cli.data(...query);
  const next = ["--cursor", first.next_cursor, "--json"];
  for (const change of [
    ["find", "/Else", "--name", "*.txt"],
    ["find", "/Nested", "--name", "*.md"],
  ])
    expect((await cli.run(...change, ...next)).code).toBe(2);
  expect(cli.calls).toHaveLength(2);
  for (missing of [false, true]) {
    const result = await cli.run(...query, ...next);
    expect(result.code).toBe(2);
    expect(JSON.parse(result.stdout).error.message).toMatch(/cursor/i);
  }
  expect(cli.calls.map((c) => c.route)).toEqual([
    "/search/capabilities",
    "/discovery",
    "/discovery",
    "/discovery",
  ]);
});
it.each(["missing", "ignored", "mime", "version", "loop"])(
  "stops on %s instead of widening an authorized query",
  async (fault) => {
    cli = await objectCLI(({ route }) => {
      if (route === "/search/capabilities") return caps;
      if (route !== "/discovery" || fault === "missing") return;
      if (fault === "ignored")
        return { items: [], snapshot: "s", nextCursor: null };
      if (fault === "mime")
        return {
          ...response(),
          items: [{ ...rows[0], mediaType: "application/pdf" }],
        };
      if (fault === "version")
        return { ...response(), discoveryVersion: undefined };
      return { ...response(), nextCursor: "2" };
    });
    let args = query;
    if (fault === "loop")
      args = [...query, "--cursor", (await cli.data(...query)).next_cursor];
    const result = await cli.run(...args, "--json");
    expect(result.code).not.toBe(0);
    expect(cli.calls.map((c) => c.route)).toEqual([
      "/search/capabilities",
      "/discovery",
      ...(fault === "loop" ? ["/discovery"] : []),
    ]);
  },
);
it("announces older services without losing partial status or projecting away the fallback", async () => {
  cli = await objectCLI(({ route }) =>
    route === "/search/capabilities"
      ? { enabled: false }
      : route === "/files"
        ? { rows: [{ ...rows[0], extension: undefined }], count: 1 }
        : route === "/folders"
          ? { rows: [], count: 0 }
          : undefined,
  );
  const result = await cli.data("find", "--name", "*.txt", "--compact");
  expect(result).toMatchObject({
    discovery: "legacy",
    partial: true,
    unavailable_items: [{ id: "f0", status: 404 }],
  });
  const text = await cli.run("find", "--name", "*.txt");
  expect(text.stderr).toMatch(/traversing directories/i);
});
it("accepts authoritative empty results without any fallback", async () => {
  cli = await objectCLI(({ route }) =>
    route === "/search/capabilities"
      ? caps
      : { ...response(), items: [], nextCursor: null },
  );
  expect(await cli.data(...query)).toMatchObject({
    items: [],
    next_cursor: null,
    discovery: "paged",
  });
  expect(cli.calls).toHaveLength(2);
});
