import { afterEach, describe, expect, it } from "vitest";
import { objectCLI } from "./object-cli.js";

let cli: Awaited<ReturnType<typeof objectCLI>>;
const ref = "deckflow://ws/f/R1/slide/18";
const hit = {
  hitId: "h",
  kind: "slides",
  fileId: "f",
  revisionId: "R1",
  location: { page: 18, imagePage: 16, segmentKind: "slide" },
  evidence: { snippet: "正例" },
};
async function fixture(
  uri: string | ((api: string) => string),
  answered = true,
) {
  cli = await objectCLI(({ route }) => {
    if (route === "/files/f")
      return {
        id: "f",
        name: "slides",
        format: "pptx",
        currentRevisionId: "R2",
      };
    if (route === "/files/f/revisions/R1")
      return { fileId: "f", id: "R1", format: "pptx" };
    const coverage = {
      completeness: "complete",
      eligibleFiles: 1,
      searchedFiles: 1,
    };
    const hits = [
      { ...hit, ref: typeof uri === "string" ? uri : uri(cli.api) },
    ];
    if (route === "/search/find") return { hits, coverage };
    if (route === "/search/query")
      return {
        hits,
        coverage,
        requestedMode: "fulltext",
        executedModes: ["fulltext"],
      };
    if (route === "/search/answer-coverage")
      return {
        coverage,
        ready: true,
        indexPolicy: "require_ready",
        estimatedUnits: "100",
      };
    if (route === "/search/answer")
      return {
        hits,
        coverage,
        status: answered ? "answered" : "no_answer",
        answer: answered ? "见证据" : null,
        citations: answered ? ["h"] : [],
        selectionHits: [{ hitId: "h", referenceIndex: 0 }],
        chargedUnits: answered ? "100" : "0",
        ...(!answered ? { reason: "VISUAL_VERIFICATION_REQUIRED" } : {}),
      };
  });
}
afterEach(async () => {
  await cli?.close();
});
describe("server evidence references", () => {
  it.each(["grep", "search", "ask"])(
    "keeps a bound historical slide in both %s projections",
    async (command) => {
      const bound = (api: string) =>
        ref + "?instance=" + encodeURIComponent(api);
      await fixture(bound);
      for (const flags of [["--compact"], ["--fields", "snippet"]]) {
        const data = await cli.data(
          command,
          "正例",
          ...(command === "ask" ? [ref] : []),
          ...flags,
        );
        const [item] = data.evidence ?? data.items;
        expect(item).toMatchObject({
          ref: bound(cli.api),
          revision_id: "R1",
          ref_status: "pinned",
          ref_precision: "page",
          location: { page: 18, imagePage: 16 },
        });
        const reopened = await cli.data("info", item.ref, ...flags);
        expect(reopened).toMatchObject({ ref: item.ref, revision_id: "R1" });
      }
    },
  );
  it.each(["grep", "search", "ask"])(
    "preserves the same server URI through %s",
    async (command) => {
      await fixture(ref);
      const data = await cli.data(
        command,
        "正例",
        ...(command === "ask" ? [ref] : []),
      );
      const [item] = data.citations ?? data.items;
      expect(item).toMatchObject({
        ref,
        revision_id: "R1",
        ref_status: "pinned",
        ref_precision: "page",
      });
      expect((item.hit ?? data.hits[0]).ref).toBe(ref);
    },
  );
  it("keeps a verifiable location even when text alone cannot answer", async () => {
    await fixture(ref, false);
    const data = await cli.data("ask", "which quadrant?", ref);
    expect(data.verification[0]).toMatchObject({ ref, ref_status: "pinned" });
    expect(data.citation_status).toBe("not_applicable");
  });
  it("does not repair a mismatched server citation or retry a paid request", async () => {
    await fixture(ref.replace("R1", "R2"));
    const data = await cli.data("ask", "正例", ref);
    expect(data.citations[0]).toMatchObject({
      ref: null,
      ref_status: "invalid_reference",
    });
    expect(data.citation_status).toBe("partial");
    expect(cli.calls.filter((c) => c.route === "/search/answer")).toHaveLength(
      1,
    );
  });
});
