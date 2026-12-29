import { afterEach, describe, expect, it } from "vitest";
import { objectCLI } from "./object-cli.js";

const workspace = { type: "space" };
const coverage = {
  completeness: "partial",
  eligibleFiles: 3,
  searchedFiles: 1,
};
const slide = "deckflow://ws/f/R1/slide/18";
const hit = (n = 0) => ({
  fileId: "f",
  revisionId: "R1",
  hitId: "h" + n,
  kind: "slides",
  location: { page: 18 + n, segmentKind: "slide" },
  evidence: { snippet: "Q1 margin" },
});
const answer = {
  requestId: "request-1",
  status: "answered",
  answer: "5 percentage points [1]",
  citations: ["h0"],
  coverage,
  hits: [hit()],
  claims: [{ kind: "fact", text: "Q1", hitIds: ["h0"], inputs: [] }],
  conflicts: [],
  chargedUnits: "100",
};
const checks = {
  ready: true,
  answerEnabled: true,
  indexPolicy: "require_ready",
  estimatedUnits: "100",
  coverage: { completeness: "complete", eligibleFiles: 1, searchedFiles: 1 },
};
let cli: Awaited<ReturnType<typeof objectCLI>>;
async function mock(result: object = answer, ready: object = checks) {
  cli = await objectCLI(({ route }) => {
    if (route === "/search/capabilities")
      return { filters: { collection: ["tags", "starred"] } };
    if (route === "/files/f")
      return {
        id: "f",
        name: "Slides",
        format: "pptx",
        currentRevisionId: "R2",
      };
    if (route === "/files/f/revisions/R1")
      return { fileId: "f", id: "R1", format: "pptx" };
    if (route === "/search/answer-coverage") return ready;
    if (route === "/search/answer") return result;
  });
}
const paid = () => cli.calls.filter((c) => c.route === "/search/answer");
afterEach(async () => {
  await cli?.close();
});
describe("ask", () => {
  it("previews a bound selection and filter without a paid request", async () => {
    await mock();
    const result = await cli.data(
      "ask",
      "margin?",
      slide,
      "--dry-run",
      "--tag",
      "sales",
    );
    expect(result).toMatchObject({
      ready: true,
      submitted: false,
      index_policy: "require_ready",
      impact: { estimated_units: "100", charged_units: "0" },
    });
    expect(paid()).toHaveLength(0);
    expect(cli.calls.at(-1)?.body).toEqual({
      references: [{ fileId: "f", revisionId: "R1", page: 18 }],
      indexPolicy: "require_ready",
      filters: { tags: ["sales"] },
    });
  });
  it("keeps an explicit version, positional evidence and each raw citation", async () => {
    await mock({
      ...answer,
      selectionHits: [{ hitId: "h0", referenceIndex: 0 }],
    });
    const out = await cli.data(
      "ask",
      "margin?",
      "--ref",
      slide,
      "--ref",
      "deckflow://ws/f/R1/slide/19",
      "--starred",
    );
    expect(paid()).toHaveLength(1);
    expect(paid()[0].body).toMatchObject({
      filters: { starred: true },
      references: [
        { fileId: "f", revisionId: "R1", page: 18 },
        { fileId: "f", revisionId: "R1", page: 19 },
      ],
      indexPolicy: "require_ready",
    });
    expect(out).toMatchObject({
      requestId: "request-1",
      billing_status: "charged",
      citation_status: "complete",
      claim_status: "mapped",
      raw_citations: ["h0"],
      citations: [{ source: "slide", snippet: "Q1 margin", revision_id: "R1" }],
    });
    expect(out.citations[0].ref).toContain("/R1/slide/18?");
    expect(cli.calls.filter((c) => c.route === "/files/f")).toHaveLength(1);
    expect(
      cli.calls.filter((c) => c.route === "/files/f/revisions/R1"),
    ).toHaveLength(1);
  });
  it("distinguishes an empty authorized collection from missing indexes", async () => {
    await mock(answer, {
      ...checks,
      ready: false,
      indexPolicy: "allow_partial",
      coverage: {
        completeness: "complete",
        eligibleFiles: 0,
        searchedFiles: 0,
      },
    });
    const result = await cli.run(
      "ask",
      "margin?",
      "--tag",
      "NotInScope",
      "--json",
    );
    expect(JSON.parse(result.stdout).error).toMatchObject({
      code: "EMPTY_SCOPE",
      details: { submitted: false },
    });
    expect(paid()).toHaveLength(0);
  });
  it("fails closed on index gaps, unsupported service or conflicting version", async () => {
    await mock(answer, {
      ...checks,
      ready: false,
      missing: [{ reason: "index_not_ready" }],
    });
    const blocked = await cli.run(
      "ask",
      "margin?",
      "id:f",
      "--revision",
      "R1",
      "--json",
    );
    expect(JSON.parse(blocked.stdout).error).toMatchObject({
      code: "INDEX_NOT_READY",
      details: {
        submitted: false,
        review_hint: expect.stringContaining("cat"),
      },
    });
    const conflict = await cli.run(
      "ask",
      "margin?",
      slide,
      "--revision",
      "R2",
      "--json",
    );
    expect(JSON.parse(conflict.stdout).error.code).toBe("REFERENCE_CONFLICT");
    expect(paid()).toHaveLength(0);
  });
  it("disallows widening an explicit set into a workspace", async () => {
    await mock(answer, {});
    for (const args of [
      ["--ref", slide],
      ["/", "--ref", slide],
      [slide, "--page", "2"],
      ["--ref", "deckflow://else/f/R1"],
    ]) {
      const blocked = await cli.run("ask", "margin?", ...args, "--json");
      expect(blocked.code).not.toBe(0);
    }
    expect(paid()).toHaveLength(0);
  });
  it.each([4, 50])(
    "preserves %i distinct positions with one path lookup",
    async (n) => {
      const hits = Array.from({ length: n }, (_, i) => hit(i));
      const citations = [...hits.map((h) => h.hitId), "h0"];
      await mock({ ...answer, hits, citations });
      const result = await cli.data("ask", "question");
      expect(paid()[0].body).toMatchObject({
        scope: workspace,
        indexPolicy: "allow_partial",
      });
      expect(cli.calls.filter((c) => c.route === "/files/f")).toHaveLength(1);
      expect(result.raw_citations).toEqual(citations);
      expect(result.citations[n]).toEqual(result.citations[0]);
      expect(result.citations[n - 1].ref).toContain(
        "/R1/slide/" + (17 + n) + "?",
      );
      expect(result.citation_status).toBe("complete");
    },
  );
  it.each([
    "INSUFFICIENT_EVIDENCE",
    "NO_STRONG_HIT",
    "LLM_ERROR",
    "VISUAL_VERIFICATION_REQUIRED",
  ])(
    "reports a successful refusal %s separately from charges",
    async (reason) => {
      await mock({
        ...answer,
        status: "no_answer",
        reason,
        citations: [],
        answer: null,
        chargedUnits: "0",
      });
      const result = await cli.data("ask", "question");
      expect(result).toMatchObject({
        status: "no_answer",
        reason,
        citation_status: "not_applicable",
        billing_status: "zero",
      });
      expect(result.verification[0].ref).toContain("/R1/slide/18?");
    },
  );
  it("does not claim unsupported answers are complete", async () => {
    await mock({ status: "answered", answer: "legacy", citations: [] });
    expect(await cli.data("ask", "question")).toMatchObject({
      citation_status: "uncited",
      claim_status: "unverified",
      billing_status: "unknown",
    });
  });
  it("shows partial coverage separately from mapped evidence and the price", async () => {
    await mock();
    const result = await cli.run("ask", "question");
    expect(result.code).toBe(0);
    expect(result.stdout).toMatch(
      /^5 percentage points \[1\]\nPartial coverage 1\/3.*\n\[1\].*\/R1\/slide\/18.*\nCharged units 100\n$/,
    );
  });
  it("numbers citations by the evidence list even when cited in reverse order", async () => {
    await mock({
      ...answer,
      answer: "Latest [2], previous [1]",
      hits: [hit(0), hit(1)],
      citations: ["h1", "h0"],
    });
    const result = await cli.run("ask", "question");
    expect(result.code).toBe(0);
    expect(result.stdout).toMatch(/\[2\].*\/slide\/19.*\n\[1\].*\/slide\/18/);
  });
  it.each([
    {
      page: 19,
      mappings: [{ hitId: "h0", referenceIndex: 0 }],
      status: "selection_mismatch",
    },
    { page: 18, mappings: [], status: "missing_selection" },
  ])(
    "does not pin a citation with $status to the requested page",
    async ({ page, mappings, status }) => {
      await mock({
        ...answer,
        hits: [{ ...hit(), location: { page } }],
        selectionHits: mappings,
      });
      const result = await cli.data("ask", "question", slide);
      expect(result).toMatchObject({
        citations: [{ ref: null, ref_status: status }],
        citation_status: "partial",
        claim_status: "unverified",
        raw_citations: ["h0"],
      });
      expect(paid()).toHaveLength(1);
    },
  );
});
