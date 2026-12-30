import { execFile } from "node:child_process";
import { mkdtemp, rm } from "node:fs/promises";
import { createServer } from "node:http";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { expect, it } from "vitest";

it.each([false, true])(
  "issue 198: checks named copy identity, policy and pinned revisions before the first write (recursive=%s)",
  async (recursive) => {
    const home = await mkdtemp(join(tmpdir(), "copy-plan-"));
    const folder = { id: "dest", spaceId: "ws", name: "Dest", rowVersion: 1 };
    const source = { ...folder, id: "src", name: "Source" };
    const file = {
      ...folder,
      id: "f1",
      name: "source.txt",
      folderId: recursive ? source.id : null,
      currentRevisionId: "r1",
    };
    const grant = {
      id: "rule",
      spaceId: "ws",
      resourceType: recursive ? "folder" : "space",
      resourceId: recursive ? folder.id : "ws",
      rowVersion: 1,
      userId: "reader",
      role: "reader",
      appliesToDescendants: true,
    };
    const member = {
      id: "member2",
      userId: "reader",
      spaceId: "ws",
      role: "guest",
      status: "activated",
    };
    const originalReaders = new Set(["owner", "direct"]);
    let grantsAvailable = true;
    const writes: Array<{ route: string; body: Record<string, unknown> }> = [];
    const server = createServer(async (req, res) => {
      const url = new URL(req.url!, "http://localhost");
      const route = url.pathname.replace(/^\/[ab]\/spaces\/ws/, "");
      const user = req.headers.authorization?.slice("Bearer token-".length);
      const query = url.searchParams;
      const send = (data: unknown, status = 200) =>
        res
          .writeHead(status, { "content-type": "application/json" })
          .end(JSON.stringify(data));
      const page = (rows: unknown[]) => send({ rows, count: rows.length });
      if (route === "/discovery") return send({}, 404);
      if (req.method !== "GET") {
        const chunks = [];
        for await (const chunk of req) chunks.push(chunk);
        const body = JSON.parse(Buffer.concat(chunks).toString());
        writes.push({ route, body });
        return send({
          ...body,
          id: route === "/folders" ? "copiedDir" : "copiedFile",
        });
      }
      if (!route)
        return send({ id: "ws", rowVersion: 1, libraryAccessV2: true });
      if (route === "/access-grants") {
        if (!grantsAvailable) return send({}, 403);
        return page(
          query.get("resourceId") === grant.resourceId ? [grant] : [],
        );
      }
      if (route === "/users") {
        res.setHeader("X-Content-Record-Total", 2);
        return send(
          query.get("_startIndex") === "0"
            ? [{ ...member, id: "member1", userId: "owner", role: "leader" }]
            : [member],
        );
      }
      if (route === "/folders/dest") return send(folder);
      if (route === "/folders/src") return send(source);
      if (route === "/folders/copiedDir")
        return send({
          ...folder,
          id: "copiedDir",
          name: "Clone",
          parentId: folder.id,
        });
      if (route === "/folders")
        return page(query.get("parentId") ? [] : [source, folder]);
      if (route === "/files") {
        const parent = query.get("folderId");
        const visible = [];
        if (parent === file.folderId && originalReaders.has(user!))
          visible.push(file);
        const copy = writes.find((w) => w.route === "/files")?.body;
        const inherited = recursive
          ? writes.find((w) => w.route === "/folders")?.body.parentId
          : "ws";
        if (
          copy &&
          parent === copy.folderId &&
          inherited === grant.resourceId &&
          grant.userId === user
        )
          visible.push({
            ...file,
            id: "copiedFile",
            name: copy.name,
            folderId: parent,
          });
        return page(visible);
      }
      return send({}, 404);
    });
    await new Promise<void>((done, fail) =>
      server.once("error", fail).listen(0, "127.0.0.1", done),
    );
    const address = server.address();
    if (!address || typeof address === "string") throw Error("No test port");
    const base = "http://127.0.0.1:" + address.port;
    const args = recursive
      ? ["cp", "/Source", "/Dest/Clone", "--recursive"]
      : ["cp", "/source.txt", "/copy.txt"];
    async function run(args: string[], user = "owner", instance = "/a") {
      return new Promise<{ ok: boolean; data: any; error: any }>(
        (done, fail) => {
          execFile(
            process.env.DECKFLOW_TEST_NODE || process.execPath,
            [
              resolve(process.env.DECKFLOW_TEST_BINARY || "dist/cli.js"),
              ...args,
              "--json",
              "--no-input",
            ],
            {
              cwd: home,
              env: {
                ...process.env,
                DECKFLOW_API_URL: base + instance,
                DECKFLOW_TOKEN: "token-" + user,
                DECKFLOW_WORKSPACE: "ws",
                HOME: home,
                USERPROFILE: home,
                XDG_CONFIG_HOME: home,
              },
            },
            (error, stdout) =>
              stdout ? done(JSON.parse(stdout)) : fail(error),
          );
        },
      );
    }
    try {
      const plan = (await run([...args, "--dry-run"])).data;
      expect(plan.plan_usable).toBe(true);
      expect(plan.verified).toContain("destination_inheritance");
      expect(JSON.stringify(plan)).not.toMatch(/token-owner|member2/);
      const confirmed = [...args, "--plan", plan.action_id];
      const stale = async (user = "owner", instance = "/a", dry = false) => {
        const result = await run(
          dry ? [...confirmed, "--dry-run"] : confirmed,
          user,
          instance,
        );
        expect(result.error?.code).toBe("PLAN_CHANGED");
        expect(writes).toHaveLength(0);
      };
      await stale("owner", "/b", true);
      await stale("owner", "/b");
      originalReaders.add("alternate");
      await stale("alternate");
      member.role = "teammate";
      await stale();
      member.role = "guest";
      grant.rowVersion++;
      await stale();
      grant.rowVersion--;
      file.currentRevisionId = "r2";
      await stale();
      file.currentRevisionId = "r1";
      grantsAvailable = false;
      await stale();
      const unavailable = (await run([...args, "--dry-run"])).data;
      expect(unavailable.plan_usable).toBe(false);
      expect(
        (await run([...args, "--plan", unavailable.action_id])).error.code,
      ).toBe("PLAN_CHANGED");
      expect(writes).toHaveLength(0);
      grantsAvailable = true;
      expect((await run(confirmed)).ok).toBe(true);
      expect(writes.map((w) => w.route)).toEqual(
        recursive ? ["/folders", "/files"] : ["/files"],
      );
      expect(writes.at(-1)?.body).toMatchObject({
        folderId: recursive ? "copiedDir" : null,
        source: {
          type: "revision",
          sourceFileId: "f1",
          sourceRevisionId: "r1",
        },
      });
      const list = async (user: string, folder: string) =>
        (await run(["ls", "id:" + folder], user)).data.items.map(
          (item: { id: string }) => item.id,
        );
      const target = recursive ? "copiedDir" : "root";
      expect(await list("reader", target)).toContain("copiedFile");
      expect(await list("direct", target)).not.toContain("copiedFile");
      expect(await list("direct", recursive ? "src" : "root")).toContain("f1");
      expect(await list("reader", recursive ? "src" : "root")).not.toContain(
        "f1",
      );
    } finally {
      await new Promise<void>((done) => server.close(() => done()));
      await rm(home, { recursive: true, force: true });
    }
  },
  30000,
);
