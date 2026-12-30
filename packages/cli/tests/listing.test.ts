import { expect, it } from "vitest";
import { loopback, resource } from "./fixed-fixture.js";
import { objectCLI } from "./object-cli.js";

it.each([false, true])(
  "issue 197: one authorized page per ls (recursive=%s)",
  async (recursive) => {
    const depth = recursive ? 12 : 0;
    const size = recursive ? 100000 : 205;
    const bytes: number[] = [];
    const cli = await objectCLI(({ route, method, body }) => {
      if (method !== "POST" || route !== "/discovery") return;
      const offset = Number(body.cursor ?? 0);
      const count = Math.min(size - offset, Number(body.limit));
      const items = Array.from({ length: count }, (_, index) => {
        const n = offset + index;
        const parent = depth ? "dir" + (depth - 1) : null;
        return {
          ...resource("f" + n, "file" + n, parent),
          format: "pptx",
          path: "/dir".repeat(depth) + "/file" + n,
        };
      });
      const response = {
        items,
        sortBy: "name",
        snapshot: "stable",
        nextCursor: offset + count < size ? String(offset + count) : null,
      };
      bytes.push(Buffer.byteLength(JSON.stringify(response)));
      return response;
    });
    try {
      const args = ["ls", "/", ...(recursive ? ["--recursive"] : [])];
      let cursor: string | undefined;
      const ids: string[] = [];
      for (let n = 0; n < 3; n++) {
        const page = await cli.data(
          ...args,
          "--limit",
          "1",
          ...(cursor ? ["--cursor", cursor] : []),
        );
        expect(page.items).toHaveLength(1);
        expect(page.items[0]).toMatchObject({
          kind: "file",
          enumerable: true,
          format: "pptx",
          parent_ref: expect.any(String),
          ref: expect.any(String),
        });
        expect(page.items[0]).not.toHaveProperty("rowVersion");
        ids.push(page.items[0].id);
        cursor = page.next_cursor;
        expect(cursor).toBeTruthy();
      }
      expect(ids).toEqual(["f0", "f1", "f2"]);
      expect(cli.calls.map((c) => c.body)).toEqual(
        [0, 1, 2].map((n) => ({
          sortBy: "name",
          limit: 1,
          recursive,
          ...(n ? { cursor: String(n) } : {}),
        })),
      );
      expect(bytes.reduce((a, b) => a + b, 0)).toBeLessThan(1500);
      const wrong = await cli.run(
        "ls",
        "/",
        ...(recursive ? [] : ["--recursive"]),
        "--cursor",
        cursor!,
        "--json",
      );
      expect(wrong.code).toBe(2);
      expect(cli.calls).toHaveLength(3);
      if (!recursive) {
        while (cursor) {
          const page = await cli.data(
            ...args,
            "--limit",
            "100",
            "--cursor",
            cursor,
          );
          ids.push(...page.items.map((item: { id: string }) => item.id));
          cursor = page.next_cursor;
        }
        expect(ids).toEqual(Array.from({ length: size }, (_, n) => "f" + n));
        expect(cli.calls).toHaveLength(6);
      }
    } finally {
      await cli.close();
    }
  },
  30000,
);
it("issue 197: legacy listings preserve ordering and their own cursor", async () => {
  const cli = await objectCLI(({ route }) => {
    if (route === "/discovery")
      return { snapshot: "old", items: [], nextCursor: null };
    if (route === "/folders")
      return { rows: [resource("a", "a", null, true)], count: 1 };
    if (route === "/files") return { rows: [resource("b", "b")], count: 1 };
  });
  try {
    const first = await cli.data("ls", "/", "--limit", "1");
    const second = await cli.data("ls", "/", "--cursor", first.next_cursor);
    expect(first.items[0].id).toBe("a");
    expect(second.items[0].id).toBe("b");
    expect(second.next_cursor).toBeNull();
    expect(cli.calls.filter((c) => c.route === "/discovery")).toHaveLength(1);
  } finally {
    await cli.close();
  }
});
it("issue 197: a rejected cursor or access check never starts a legacy scan", async () => {
  let calls = 0,
    status = 200;
  const cli = await loopback(({ path, send }) => {
    expect(path).toBe("/discovery");
    calls++;
    send(
      status === 200
        ? {
            items: [{ ...resource("a", "a"), path: "/a" }],
            sortBy: "name",
            snapshot: "s",
            nextCursor: "s.1",
          }
        : {},
      status,
    );
  });
  try {
    const first = await cli.run(["ls", "/", "--limit", "1"]);
    const more = ["ls", "/", "--cursor", first.next_cursor];
    await cli.run(more, 2, "different-user");
    expect(calls).toBe(1);
    status = 422;
    expect((await cli.run(more, 2)).message).toMatch(/without --cursor/i);
    status = 404;
    expect((await cli.run(more, 4)).code).toBe("OBJECT_NOT_FOUND");
    status = 403;
    expect((await cli.run(["ls", "/"], 3)).code).toBe("PERMISSION_DENIED");
    expect(calls).toBe(4);
  } finally {
    await cli.close();
  }
});

it("issue 204: gets five recent files in a single request and binds order, scope and cursor", async () => {
  const files = Array.from({ length: 7 }, (_, i) => ({
    ...resource("f" + (7 - i), "file" + (7 - i), i < 3 ? "nested" : null),
    updatedAt: new Date(Date.UTC(2026, 10, 7 - i)).toISOString(),
    path: (i < 3 ? "/nested" : "") + "/file" + (7 - i),
  }));
  const cli = await objectCLI(({ route, body }) => {
    if (route === "/folders/nested")
      return resource("nested", "nested", null, true);
    if (route !== "/discovery") return;
    const scoped = body.folderId ? files.slice(0, 3) : files;
    const start = Number(body.cursor ?? 0);
    const end = start + Number(body.limit);
    return {
      items: scoped.slice(start, end),
      sortBy: "updatedAt",
      snapshot: "s",
      nextCursor: end < scoped.length ? String(end) : null,
    };
  });
  try {
    const args = ["find", "/", "--sort", "updatedAt", "--limit", "5"];
    const first = await cli.data(...args);
    expect(cli.calls).toEqual([
      expect.objectContaining({
        route: "/discovery",
        method: "POST",
        body: { recursive: true, sortBy: "updatedAt", limit: 5 },
      }),
    ]);
    expect(first.workspace_id).toBe("ws");
    expect(first.sort).toEqual({
      field: "updatedAt",
      direction: "desc",
      tie_breaker: "id",
    });
    expect(first.items.map((i: { id: string }) => i.id)).toEqual([
      "f7",
      "f6",
      "f5",
      "f4",
      "f3",
    ]);
    expect(first.items.every((i: { kind: string }) => i.kind === "file")).toBe(
      true,
    );
    const second = await cli.data(...args, "--cursor", first.next_cursor);
    expect(second.items.map((i: { id: string }) => i.id)).toEqual(["f2", "f1"]);
    expect(second.next_cursor).toBeNull();
    expect(cli.calls[1].body.cursor).toBe("5");
    expect(
      (
        await cli.run(
          ...args,
          "--name",
          "a*",
          "--cursor",
          first.next_cursor,
          "--json",
        )
      ).code,
    ).toBe(2);
    expect(cli.calls).toHaveLength(2);
    const scoped = await cli.data(
      "ls",
      "id:nested",
      "--sort",
      "updatedAt",
      "--limit",
      "5",
    );
    expect(scoped.items).toHaveLength(3);
    expect(cli.calls.at(-1)?.body).toEqual({
      folderId: "nested",
      sortBy: "updatedAt",
      recursive: false,
      limit: 5,
    });
  } finally {
    await cli.close();
  }
});
it("issue 204: advertises the single sort value and refuses unsupported orders and old servers", async () => {
  const cli = await objectCLI(() => ({
    items: [],
    nextCursor: null,
    snapshot: "old",
  }));
  try {
    const schema = await cli.data("schema");
    for (const id of ["find", "ls"]) {
      expect(
        schema.commands.find((c: { id: string }) => c.id === id).options,
      ).toContainEqual(
        expect.objectContaining({ name: "--sort", enum: ["updatedAt"] }),
      );
      const bad = await cli.run(id, "/", "--sort", "name", "--json");
      expect(JSON.parse(bad.stdout).error.code).toBe("INVALID_ARGUMENT");
      for (const lang of ["en", "zh"])
        expect((await cli.run("--lang", lang, id, "--help")).stdout).toContain(
          "updatedAt",
        );
    }
    expect(cli.calls).toHaveLength(0);
    const old = await cli.run("find", "/", "--sort", "updatedAt", "--json");
    expect(JSON.parse(old.stdout).error.code).toBe("UNSUPPORTED_OPERATION");
    expect(cli.calls).toHaveLength(1);
  } finally {
    await cli.close();
  }
});
