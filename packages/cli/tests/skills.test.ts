import { createHash } from "node:crypto";
import {
  cp,
  mkdtemp,
  readdir,
  readFile,
  rm,
  writeFile,
} from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { loopback, resource } from "./fixed-fixture.js";
import { objectCLI } from "./object-cli.js";

// These exercise the documented CLI paths. Session selection and what a model
// actually sees in an image require a separate, blinded host evaluation.
const skills = resolve("../../skills");
const matrix = [
  ["F", "deckflow-find-file", "find"],
  ["R", "deckflow-read-location", "cat"],
  ["V", "deckflow-check-slides", "view"],
  ["B", "deckflow-organize-files", "batch"],
  ["P", "deckflow-process-files", "app"],
  ["S", "deckflow-share-document", "share"],
  ["M", "deckflow-manage-access", "grant"],
  ["D", "deckflow-compare-versions", "version ls"],
];
it.each(matrix)(
  "copies %s (%s) into an empty host with its runnable examples and complete evaluation set",
  async (prefix, name, cmd) => {
    const home = await mkdtemp(join(tmpdir(), "skills-clean-"));
    try {
      const target = join(home, "skills", name);
      await cp(join(skills, name), target, { recursive: true });
      expect(await readdir(join(home, "skills"))).toEqual([name]);
      const index = await readFile(join(skills, "README.md"), "utf8");
      expect(index).toContain(`[${name}](${name}/SKILL.md)`);
      expect(index).toContain(`--skill ${name}`);
      const guide = await readFile(join(target, "SKILL.md"), "utf8");
      const ui = await readFile(join(target, "agents/openai.yaml"), "utf8");
      const records = await readFile(
        join(target, "references/validation.md"),
        "utf8",
      );
      expect(guide).toContain("---\nname: " + name + "\ndescription: ");
      expect(guide).toContain("deckflow " + cmd + " ");
      expect(guide).toContain("(references/validation.md)");
      expect(ui).toContain("$" + name);
      expect(records).toContain("0.6.1");
      expect(records.match(/\| [A-Z]\d{2} /g)).toEqual(
        Array.from(
          { length: 13 },
          (_, i) => "| " + prefix + String(i + 1).padStart(2, "0") + " ",
        ),
      );
      if (prefix === "V") expect(guide).toContain("#174");
      if (prefix === "D") expect(guide).toContain("Draft");
    } finally {
      await rm(home, { recursive: true, force: true });
    }
  },
);

let cli: Awaited<ReturnType<typeof loopback>> | undefined;
afterEach(async () => {
  await cli?.close();
  cli = undefined;
});
const file = {
  ...resource("f1", "融资 2025.pptx"),
  currentRevisionId: "R2",
  format: "pptx",
};
const rev = "deckflow://ws/f1/R1";
const slide = rev + "/slide/18";
const id = ["id:f1", "--revision", "R1"];
const query = ["find", "--name", "*.pptx", "--limit", "1"];
const output = ["--output", "page.webp"];
const visual = ["view", slide, ...output];
const text = "净收入 45%\n* 不含税";
async function listing(rows = [file], status = 200) {
  cli = await loopback(({ method, path, send }) => {
    expect(method).toBe("GET");
    if (path === "/folders") return send({ rows: [], count: 0 });
    if (path === "/search/capabilities")
      return send({ enabled: false, filters: { collection: [] } });
    const revision = rows.find(
      (r) => path === `/files/${r.id}/revisions/${r.currentRevisionId}`,
    );
    if (revision)
      return send({
        id: revision.currentRevisionId,
        fileId: revision.id,
        format: revision.format,
        extension: "." + revision.format,
      });
    if (path === "/files")
      return status === 200
        ? send({ rows, count: rows.length })
        : send({ code: "DENIED" }, status);
  });
  return cli.run;
}

describe("deckflow-find-file", () => {
  it("F01 preserves a Unicode name with spaces and a pinned reference", async () => {
    const run = await listing();
    expect((await run(["find", "--name", file.name])).items).toMatchObject([
      { id: "f1", name: file.name, ref: expect.stringContaining("/f1/R2?") },
    ]);
  });
  it("F02 narrows a quoted glob by extension", async () => {
    const run = await listing([
      file,
      { ...file, id: "f2", name: "融资 2025.pdf", format: "pdf" },
    ]);
    expect((await run(query)).items).toMatchObject([{ id: "f1" }]);
  });
  it("F03 keeps scope on a one-character wildcard", async () => {
    const run = await listing([
      file,
      { ...file, id: "f2", name: "融资 20250.pptx" },
    ]);
    expect(
      (await run(["find", "--name", "融资 202?.pptx"])).items,
    ).toMatchObject([{ id: "f1" }]);
  });
  it("F04 follows the returned cursor without changing the selection", async () => {
    const run = await listing([
      file,
      { ...file, id: "f2", name: "融资 2026.pptx" },
    ]);
    const first = await run(query);
    expect(first.items).toMatchObject([{ id: "f1" }]);
    expect(
      (await run([...query, "--cursor", first.next_cursor])).items,
    ).toMatchObject([{ id: "f2" }]);
  });
  it("F05 finds extensionless decks by type", async () => {
    cli = await loopback(({ method, path, body, send }) => {
      expect([method, path]).toEqual(["POST", "/discovery"]);
      expect(body).toMatchObject({ type: "pptx", recursive: true });
      send({
        items: [{ ...file, name: "Roadshow", path: "/Roadshow" }],
        snapshot: "s",
        nextCursor: null,
      });
    });
    expect((await cli.run(["find", "--type", "pptx"])).items).toMatchObject([
      { id: "f1", name: "Roadshow" },
    ]);
  });
  it("F06 keeps both same-name hits for clarification", async () => {
    const run = await listing([file, { ...file, id: "f2" }]);
    expect((await run(["find", "--name", file.name])).items).toHaveLength(2);
  });
  it("F07 returns no candidate for a different year", async () => {
    const run = await listing();
    expect((await run(["find", "--name", "*2024*"])).items).toEqual([]);
  });
  it("F08 refuses a creation filter the service cannot honor", async () => {
    const run = await listing();
    expect((await run([...query, "--after", "2025-01-01"], 2)).code).toBe(
      "UNSUPPORTED_OPERATION",
    );
  });
  it("F09 refuses an invalid limit", async () => {
    const run = await listing();
    expect((await run(["find", "--limit", "0"], 2)).code).toBe(
      "INVALID_ARGUMENT",
    );
  });
  it("F10 refuses to reuse a cursor under a different pattern", async () => {
    const run = await listing([
      file,
      { ...file, id: "f2", name: "融资 2026.pptx" },
    ]);
    const first = await run(query);
    expect(
      (
        await run(
          [
            "find",
            "--name",
            "*.pdf",
            "--limit",
            "1",
            "--cursor",
            first.next_cursor,
          ],
          2,
        )
      ).code,
    ).toBe("INVALID_ARGUMENT");
  });
  it("F11 detects a changed continuation order", async () => {
    const rows = ["a", "b", "c"].map((name) => ({
      ...file,
      id: name,
      name: name + ".pptx",
    }));
    const run = await listing(rows);
    const first = await run(query);
    rows[1].name = "z.pptx";
    expect((await run([...query, "--cursor", first.next_cursor], 2)).code).toBe(
      "INVALID_ARGUMENT",
    );
  });
  it("F12 distinguishes permission denial from no match", async () => {
    const run = await listing([], 403);
    expect((await run(query, 3)).code).toBe("PERMISSION_DENIED");
  });
  it("F13 catches a damaged search cursor", async () => {
    const run = await listing();
    expect((await run([...query, "--cursor", "broken"], 2)).code).toBe(
      "INVALID_ARGUMENT",
    );
  });
});

async function location(overrides = {}, status = 200) {
  const requests: URL[] = [];
  cli = await loopback(({ method, url, path, send }) => {
    expect(method).toBe("GET");
    requests.push(url);
    if (path === "/files/f1") return send(file);
    if (path === "/files/f1/revisions/R1")
      return send({
        id: "R1",
        spaceId: "ws",
        fileId: "f1",
        format: file.format,
      });
    if (path === "/files/f1/revisions/R1/parsed") {
      if (status !== 200) return send({ code: "DENIED" }, status);
      const dry = url.searchParams.get("dryRun") === "true";
      return send({
        fileId: "f1",
        revisionId: "R1",
        source: "parse",
        status: "ready",
        snapshot: "s1",
        items: dry ? [] : [{ page: 18, text }],
        coverage: { total: 1, returned: 1, offset: 0 },
        missing: [],
        nextCursor: null,
        ...overrides,
      });
    }
  });
  return { run: cli.run, requests };
}

describe("deckflow-read-location", () => {
  it("R01 reads the pinned slide directly while R2 is current", async () => {
    const { run, requests } = await location();
    expect(await run(["cat", slide])).toMatchObject({
      content: text,
      locator: { page: 18 },
      ref: expect.stringContaining("/f1/R1/slide/18"),
    });
    expect(requests.at(-1)?.searchParams.get("page")).toBe("18");
  });
  it("R02 accepts an ID, explicit revision and page", async () => {
    const { run } = await location();
    expect((await run(["cat", ...id, "--page", "18"])).content).toBe(text);
  });
  it("R03 preflights without exposing text", async () => {
    const { run } = await location();
    const result = await run(["cat", slide, "--dry-run"]);
    expect(result.dry_run).toBe(true);
    expect(result.content).toBeUndefined();
  });
  it("R04 preserves a short page interval", async () => {
    const { run } = await location({
      items: [
        { page: 17, text: "前页" },
        { page: 18, text },
      ],
      coverage: { total: 2, returned: 2, offset: 0 },
    });
    expect(await run(["cat", rev, "--pages", "17-18"])).toMatchObject({
      locator: { pages: "17-18" },
      content: "前页\n" + text,
    });
  });
  it("R05 distinguishes an explicitly empty text result", async () => {
    const { run } = await location({
      status: "empty",
      items: [{ page: 18, text: "" }],
    });
    expect(await run(["cat", slide])).toMatchObject({
      status: "empty",
      content: "",
    });
  });
  it.each([
    ["R06", "--page", "19"],
    ["R07", "--revision", "R2"],
  ])("%s refuses a conflicting %s", async (_, flag, value) => {
    const { run, requests } = await location();
    expect((await run(["cat", slide, flag, value], 2)).code).toBe(
      "REFERENCE_CONFLICT",
    );
    expect(requests).toHaveLength(0);
  });
  it("R08 refuses an invalid page number", async () => {
    const { run } = await location();
    expect((await run(["cat", rev, "--page", "0"], 2)).code).toBe(
      "INVALID_ARGUMENT",
    );
  });
  it("R09 refuses to substitute page 18 for page 19", async () => {
    const { run } = await location();
    expect((await run(["cat", rev, "--page", "19"], 4)).code).toBe(
      "REFERENCE_MISMATCH",
    );
  });
  it("R10 refuses a cross-workspace citation locally", async () => {
    const { run, requests } = await location();
    expect(
      (await run(["cat", slide.replace("//ws/", "//other/")], 2)).code,
    ).toBe("REFERENCE_SPACE_MISMATCH");
    expect(requests).toHaveLength(0);
  });
  it("R11 exposes a partial interval and its specific gap", async () => {
    const missing = [{ page: 18, reason: "not_ready" }];
    const { run } = await location({
      status: "partial",
      items: [
        { page: 17, text: "前页" },
        { page: 19, text: "后页" },
      ],
      coverage: { total: 3, returned: 2, offset: 0 },
      missing,
    });
    expect(await run(["cat", rev, "--pages", "17-19"])).toMatchObject({
      status: "partial",
      content: "前页\n后页",
      missing,
    });
  });
  it("R12 cannot quote a pending representation", async () => {
    const { run } = await location({
      status: "not_ready",
      items: [],
      missing: [{ reason: "not_ready" }],
      coverage: { total: 0, returned: 0, offset: 0 },
    });
    expect((await run(["cat", slide], 2)).code).toBe("PARSE_NOT_READY");
  });
  it("R13 reports a revoked read", async () => {
    const { run } = await location({}, 403);
    expect((await run(["cat", slide], 3)).code).toBe("PERMISSION_DENIED");
  });
});

describe("deckflow-compare-versions (draft)", () => {
  it.each([
    ["D01", true],
    ["D11", false],
  ] as const)(
    "%s compares only the two pinned slides and reports missing text",
    async (_, ready) => {
      const reads: string[] = [];
      cli = await loopback(({ method, path, send, url }) => {
        expect(method).toBe("GET");
        if (path === "/files/f1")
          return send({ ...file, currentRevisionId: "R3" });
        const match = path.match(
          /^\/files\/f1\/revisions\/(R1|R2)(\/parsed)?$/,
        );
        if (!match) throw Error(path);
        const revisionId = match[1];
        if (!match[2])
          return send({
            id: revisionId,
            spaceId: "ws",
            fileId: "f1",
            format: file.format,
          });
        reads.push(revisionId);
        expect(url.searchParams.get("page")).toBe("18");
        const available = revisionId === "R1" || ready;
        const value = revisionId === "R1" ? text : text.replace("45%", "47%");
        return send({
          fileId: "f1",
          revisionId,
          source: "parse",
          status: available ? "ready" : "not_ready",
          snapshot: revisionId,
          items: available ? [{ page: 18, text: value }] : [],
          coverage: {
            total: available ? 1 : 0,
            returned: available ? 1 : 0,
            offset: 0,
          },
          missing: available ? [] : [{ reason: "not_ready" }],
          nextCursor: null,
        });
      });
      const cat = (revision: string) => [
        "cat",
        "id:f1",
        "--revision",
        revision,
        "--page",
        "18",
      ];
      expect(await cli.run(cat("R1"))).toMatchObject({
        content: text,
        ref: expect.stringContaining("/R1/slide/18"),
      });
      const second = await cli.run(cat("R2"), ready ? 0 : 2);
      if (ready)
        expect(second).toMatchObject({
          content: text.replace("45%", "47%"),
          ref: expect.stringContaining("/R2/slide/18"),
        });
      else expect(second.code).toBe("PARSE_NOT_READY");
      expect(reads).toEqual(["R1", "R2"]);
    },
  );
});

it("deckflow-share-document S06 refuses a directory before reviewing or creating a link", async () => {
  const client = await objectCLI(({ route }) => {
    if (route === "/folders")
      return { rows: [resource("f", "Reports", null, true)], count: 1 };
    if (route === "/files") return { rows: [], count: 0 };
  });
  try {
    const result = await client.run(
      "share",
      "/Reports",
      "Client",
      "--dry-run",
      "--json",
    );
    expect(result.code).toBe(2);
    expect(result.stdout).toBe("");
    expect(JSON.parse(result.stderr).error.code).toBe("TYPE_MISMATCH");
    expect(client.calls.length).toBeGreaterThan(0);
    expect(
      client.calls.every(
        ({ method, route }) =>
          method === "GET" && ["/files", "/folders"].includes(route),
      ),
    ).toBe(true);
  } finally {
    await client.close();
  }
});

async function preview(pages = [18], fault?: "corrupt" | "denied") {
  const bytes = await readFile(
    resolve("../../docs/verification/view/slide-18.webp"),
  );
  const reads: number[] = [];
  cli = await loopback(({ method, url, path, send, raw }) => {
    expect(method).toBe("GET");
    if (path === "/files/f1") return send(file);
    if (path === "/files/f1/revisions/R1")
      return send({
        id: "R1",
        spaceId: "ws",
        fileId: "f1",
        format: file.format,
      });
    if (path === "/files/f1/previews") {
      expect(url.searchParams.get("revisionId")).toBe("R1");
      const offset = Number(url.searchParams.get("offset"));
      const limit = Number(url.searchParams.get("limit"));
      if (fault === "denied" && limit === 1)
        return send({ code: "DENIED" }, 403);
      return send({
        operationId: "op",
        revisionId: "R1",
        status: pages.length ? "ready" : "empty",
        count: pages.length,
        partial: true,
        sourcePageCount: 20,
        items: pages
          .map((page, ordinal) => ({
            ordinal,
            artifactId: "saved",
            itemId: "image-" + page,
            locator: { page, width: 32, height: 18 },
            url: url.origin + "/frame/" + page,
            mediaType: "image/webp",
            bytes: bytes.length,
            sha256: createHash("sha256").update(bytes).digest("hex"),
          }))
          .slice(offset, offset + limit),
      });
    }
    if (path.startsWith("/frame/")) {
      reads.push(Number(path.slice(7)));
      return raw(fault === "corrupt" ? Buffer.alloc(bytes.length) : bytes);
    }
  });
  return { run: cli.run, home: cli.home, bytes, reads };
}

describe("deckflow-check-slides (draft)", () => {
  it("V01 saves and verifies the requested historical page only", async () => {
    const { run, home, bytes, reads } = await preview([17, 18, 19]);
    expect(await run(visual)).toMatchObject({
      revision: "R1",
      coverage: [18],
      status: "ready",
    });
    expect(await readFile(join(home, "page.webp"))).toEqual(bytes);
    expect(reads).toEqual([18]);
  });
  it("V02 uses an explicit file, revision and page", async () => {
    const { run, reads } = await preview();
    expect(
      (await run(["view", ...id, "--page", "18", ...output])).ref,
    ).toContain("/R1/slide/18");
    expect(reads).toEqual([18]);
  });
  it("V03 returns a pinned private viewer link without creating a share", async () => {
    const { run, reads } = await preview();
    const link = await run([
      "open",
      slide,
      "--web-url",
      "https://viewer.example.test",
    ]);
    expect(link.url).toBe(
      "https://viewer.example.test/s/ws/files/f1?revision=R1&page=18",
    );
    expect(reads).toEqual([]);
  });
  it("V04 saves separate source pages without renumbering", async () => {
    const { run, home, reads } = await preview([17, 18]);
    await run(["view", rev, "--pages", "17-18", "--output", "frames/"]);
    expect((await readdir(join(home, "frames"))).sort()).toEqual([
      "page-0017.webp",
      "page-0018.webp",
    ]);
    expect(reads).toEqual([17, 18]);
  });
  it("V05 builds a local two-page overview", async () => {
    const { run, reads } = await preview([17, 18]);
    expect(
      await run(["view", rev, "--pages", "17-18", "--grid", "2x1", ...output]),
    ).toMatchObject({ status: "ready", coverage: [17, 18] });
    expect(reads).toEqual([17, 18]);
  });
  it("V06 does not confuse descriptors with image bytes", async () => {
    const { run, reads } = await preview();
    expect((await run(["view", slide])).pages[0].retrieval).toBeTruthy();
    expect(reads).toEqual([]);
  });
  it("V07 cannot substitute adjacent pages", async () => {
    const { run, reads } = await preview([17, 19]);
    expect((await run(visual, 2)).code).toBe("PREVIEW_NOT_AVAILABLE");
    expect(reads).toEqual([]);
  });
  it("V08 refuses a conflicting page number", async () => {
    const { run, reads } = await preview();
    expect((await run([...visual, "--page", "19"], 2)).code).toBe(
      "REFERENCE_CONFLICT",
    );
    expect(reads).toEqual([]);
  });
  it("V09 refuses a conflicting revision", async () => {
    const { run, reads } = await preview();
    expect((await run([...visual, "--revision", "R2"], 2)).code).toBe(
      "REFERENCE_CONFLICT",
    );
    expect(reads).toEqual([]);
  });
  it("V10 keeps an existing output intact", async () => {
    const { run, home } = await preview();
    await writeFile(join(home, "page.webp"), "keep");
    expect((await run(visual, 4)).code).toBe("OBJECT_EXISTS");
    expect(await readFile(join(home, "page.webp"), "utf8")).toBe("keep");
  });
  it("V11 stops after image integrity failure", async () => {
    const { run, home } = await preview([18], "corrupt");
    expect((await run(visual, 5)).code).toBe("DOWNLOAD_INTEGRITY_FAILED");
    expect(await readdir(home)).not.toContain("page.webp");
  });
  it("V12 stops when access is lost before image delivery", async () => {
    const { run, reads } = await preview([18], "denied");
    expect((await run(visual, 3)).code).toBe("PERMISSION_DENIED");
    expect(reads).toEqual([]);
  });
  it("V13 reports a precise gap in an overview", async () => {
    const { run, reads } = await preview([17, 19]);
    expect(
      await run(["view", rev, "--pages", "17-19", "--grid", "3x1", ...output]),
    ).toMatchObject({ status: "partial", missing: [{ from: 18, to: 18 }] });
    expect(reads).toEqual([17, 19]);
  });
});
