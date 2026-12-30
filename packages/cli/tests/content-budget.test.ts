import { afterEach, it, expect } from "vitest";
import { objectCLI } from "./object-cli.js";
let server: Awaited<ReturnType<typeof objectCLI>>;
afterEach(async () => server?.close());
const row = {
  id: "f1",
  spaceId: "ws",
  name: "Deck.pptx",
  format: "pptx",
  currentRevisionId: "r1",
  rowVersion: 1,
};
const segments = ["中文 A📈B🚀".repeat(155), "footnote\n3.4%"];
function fixture() {
  const state = { snapshot: "s1", allowed: true, revisionId: "r1" };
  return objectCLI(({ route, params }) => {
    if (!state.allowed) return;
    if (route === "/files/f1")
      return { ...row, currentRevisionId: state.revisionId };
    if (route.endsWith("/parsed")) {
      const offset = params.cursor ? 1 : 0;
      return {
        fileId: "f1",
        revisionId: state.revisionId,
        source: "parse",
        status: "ready",
        snapshot: state.snapshot,
        items: [{ page: offset + 1, text: segments[offset] }],
        coverage: { total: 2, offset, returned: 1 },
        missing: [],
        nextCursor: offset ? null : "more",
      };
    }
    if (route.startsWith("/search/"))
      return {
        hits: segments.map((snippet, i) => ({
          hitId: "h" + i,
          fileId: "f1",
          revisionId: state.revisionId,
          format: "pptx",
          location: { page: i + 1 },
          evidence: { snippet, matchedText: snippet },
        })),
        requestedMode: "fulltext",
        coverage: {
          completeness: "complete",
          eligibleFiles: 1,
          searchedFiles: 1,
        },
      };
  }).then((s) => {
    server = s;
    return state;
  });
}
it("reconstructs long slides including separators across outer and inner cursors", async () => {
  await fixture();
  let cursor: string | undefined;
  let assembled = "";
  do {
    const r = await server.data(
      "cat",
      "id:f1",
      "--limit",
      "1",
      "--max-chars",
      "401",
      ...(cursor ? ["--cursor", cursor] : []),
    );
    expect(r).not.toHaveProperty("content");
    expect(r.budget.used).toBe([...r.text].length);
    expect(r.budget.used).toBeLessThanOrEqual(401);
    if (r.truncated) expect(r.truncation).toBe("--max-chars");
    expect(r.fragment.to - r.fragment.from).toBe(r.budget.used);
    assembled += r.text;
    cursor = r.next_cursor;
    expect(assembled.length).toBeLessThan(3000);
  } while (cursor);
  expect(assembled).toEqual(segments.join("\n"));
});
it.each(["search", "grep"])(
  "bounds %s across hits, without returning nested evidence",
  async (command) => {
    await fixture();
    const texts = ["", ""];
    let cursor: string | undefined;
    do {
      const r = await server.data(
        command,
        "text",
        "/",
        "--max-bytes",
        "1242",
        ...(cursor ? ["--cursor", cursor] : []),
      );
      expect(r.budget.used).toBeLessThanOrEqual(1242);
      expect(JSON.stringify(r)).not.toMatch(/provenance|matched_text|"hit"|�/);
      for (const item of r.items) {
        const i = Number(item.hit_id.slice(1));
        expect(item.fragment.from).toEqual([...texts[i]].length);
        texts[i] += item.snippet;
      }
      cursor = r.next_cursor;
      expect(texts.join("").length).toBeLessThan(3000);
    } while (cursor);
    expect(texts).toEqual(segments);
  },
);
it("checks the snapshot, version and authorization on replay, and rejects changes before lookup", async () => {
  const state = await fixture();
  const args = ["cat", "id:f1", "--max-tokens", "4"];
  const r = await server.data(...args);
  expect(r.text).toBe("中");
  expect(r.budget).toMatchObject({ used: 3, estimator: "utf8-byte-upper-v1" });
  const resume = ["--cursor", r.next_cursor, "--json"];
  const count = server.calls.length;
  for (const q of [
    [...args, "--page", "1", ...resume],
    [...args, "--cursor", r.next_cursor + "X", "--json"],
    [...args, "--max-bytes", "8", "--json"],
    args,
  ])
    expect((await server.run(...q)).code).toEqual(2);
  expect(server.calls.length).toBe(count);
  expect(
    (await server.run("cat", "id:f1", "--max-bytes", "1", "--json")).code,
  ).toEqual(2);
  for (const change of [
    { snapshot: "s2" },
    { snapshot: "s1", revisionId: "r2" },
    { allowed: false },
  ]) {
    Object.assign(state, change);
    const result = await server.run(...args, ...resume);
    expect(result.code).not.toBe(0);
    expect(result.stdout + result.stderr).not.toContain("文 A");
  }
});
