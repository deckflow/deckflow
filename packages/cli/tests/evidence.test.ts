import { parseReference } from "@deckflow/sdk/reference";
import { describe, expect, it } from "vitest";
import { evidenceReference } from "../src/evidence.js";

const binding = { instance: "https://example.org/api", spaceId: "WS" };
const hit = { fileId: "F1", revisionId: "R1", currentRevisionId: "R2" };

describe("search evidence references", () => {
  it("distinguishes an invalid identity from an unsupported selection", () => {
    const result = evidenceReference(
      binding,
      { ...hit, fileId: "F1/F2", location: { page: 1 } },
      "pdf",
    );
    expect(result).toEqual({
      revision_id: "R1",
      ref: null,
      ref_status: "invalid_reference",
      ref_precision: null,
    });
  });
  it("binds the original revision and slide, never the screenshot or segment index", () => {
    const location = Object.freeze({
      level: "character",
      page: 18,
      imagePage: 16,
      segmentKind: "slide",
      segmentId: 36,
      objectId: "shape_7",
      span: { start: 42, end: 49 },
      tStart: null,
      tEnd: null,
      highlightBoxes: [[0, 0, 1, 1]],
      boxSpace: "page",
      label: { kind: "shape", name: "Chart 2" },
      headingPath: null,
      textUnit: "unicode_codepoint",
      locatorVersion: "a/b",
    });
    for (const imagePage of [16, null]) {
      const result = evidenceReference(
        binding,
        { ...hit, location: { ...location, imagePage }, format: "pptx" },
        "pdf",
      );
      expect(result).toMatchObject({
        revision_id: "R1",
        ref_status: "pinned",
        ref_precision: "page",
      });
      expect(parseReference(result.ref!, binding)).toEqual({
        ...binding,
        version: 1,
        fileId: "F1",
        revisionId: "R1",
        child: { kind: "slide", id: "18" },
      });
    }
  });

  it.each([
    ["pdf", { page: 5 }, "page", { child: { kind: "page", id: "5" } }],
    ["pdf", { pages: "2-7" }, "page", { selectors: { pages: "2-7" } }],
    [
      "pptx",
      { page: 1, label: { kind: "cell", table: 2, row: 2, col: 26 } },
      "cell",
      { selectors: { table: "2", cell: "AA3" } },
    ],
    [
      "pdf",
      { page: 1, label: { kind: "cell", table: 1, row: 0, col: 0 } },
      "cell",
      { selectors: { table: "1", cell: "A1" } },
    ],
    [
      "pdf",
      { page: 1, label: { kind: "element", type: "chart", ordinal: 2 } },
      "chart",
      { selectors: { chart: "2" } },
    ],
    ["txt", { line: 2 }, "lines", { selectors: { lines: "2" } }],
    ["md", { lines: "3-6" }, "lines", { selectors: { lines: "3-6" } }],
    [
      "xlsx",
      { sheet: "数据", range: "B3:C4" },
      "cell",
      { child: { kind: "sheet", id: "数据" }, selectors: { cell: "B3:C4" } },
    ],
  ] as const)(
    "maps explicit %s location %j",
    (format, location, precision, selection) => {
      const result = evidenceReference(binding, { ...hit, location }, format);
      expect(result.ref_precision).toBe(precision);
      expect(parseReference(result.ref!, binding)).toMatchObject(selection);
    },
  );

  it("can pin a document-only hit without guessing its format or position", () => {
    const location = {
      level: "doc1",
      page: null,
      imagePage: null,
      segmentId: 7,
      segmentKind: "chunk",
    };
    const result = evidenceReference(binding, { ...hit, location });
    expect(result.ref_precision).toBe("file");
    expect(parseReference(result.ref!, binding)).toEqual({
      ...binding,
      version: 1,
      fileId: "F1",
      revisionId: "R1",
    });
  });

  it.each([undefined, null, "", " "])(
    "never substitutes a current revision for %j",
    (revisionId) => {
      expect(evidenceReference(binding, { ...hit, revisionId })).toEqual({
        revision_id: null,
        ref: null,
        ref_status: "missing_revision",
        ref_precision: null,
      });
    },
  );

  it.each([
    [undefined, { page: 1 }],
    ["zip", { page: 1 }],
    ["pdf", { page: 0 }],
    ["pdf", { imagePage: 4, page: null }],
    ["pdf", { page: 1, path: "x" }],
    ["pptx", { page: 1, line: 2 }],
    ["pdf", { page: 2, label: { kind: "cell", col: -1, row: 1, table: 1 } }],
    ["pdf", { pages: "5-1" }],
    ["txt", { span: { start: 1, end: 9 } }],
    ["xlsx", { sheet: "a", cell: "A1", range: "B1:C1" }],
    ["xlsx", { sheet: "a", range: "A0" }],
    ["mp4", { tStart: 0 }],
    ["zip", { entry: "dir/file" }],
  ] as const)(
    "refuses to guess or widen %s location %j",
    (format, location) => {
      expect(
        evidenceReference(
          binding,
          { ...hit, title: "slides.pptx", kind: "slides", location },
          format,
        ),
      ).toEqual({
        revision_id: "R1",
        ref: null,
        ref_status: "unsupported_location",
        ref_precision: null,
      });
    },
  );
});

describe("service-supplied evidence", () => {
  it("keeps text offsets separate from a service-pinned revision", () => {
    const ref = "deckflow://WS/F1/R1";
    const location = { level: "character", span: { start: 4, end: 12 } };
    const text = { ...hit, kind: "text", location, ref };
    expect(evidenceReference(binding, text)).toMatchObject({
      ref,
      ref_status: "pinned",
      ref_precision: "file",
    });
    expect(
      evidenceReference(binding, { ...text, ref: ref + "#lines=4-12" }),
    ).toMatchObject({ ref: null, ref_status: "invalid_reference" });
    expect(
      evidenceReference(binding, {
        ...text,
        location: { ...location, lines: "4-12" },
      }),
    ).toMatchObject({ ref: null, ref_status: "unsupported_location" });
  });
  it("uses the historical hit even when the current document changed format", () => {
    const ref = "deckflow://WS/F1/R1/slide/18";
    expect(
      evidenceReference(
        binding,
        { ...hit, kind: "slides", location: { page: 18, imagePage: 16 }, ref },
        "pdf",
      ),
    ).toMatchObject({ ref, ref_status: "pinned", ref_precision: "page" });
  });
  it.each([
    "deckflow://WS/F1/R2/slide/18",
    "deckflow://WS/F1/R1/slide/16",
    "deckflow://WS/F2/R1/slide/18",
    "deckflow://else/F1/R1/slide/18",
    "deckflow://WS/F1/R1",
    "deckflow://WS/F1/R1/slide/18?instance=https%3A%2F%2Felse.test",
    "deckflow://WS/F1/R1/slide/18#chart=2",
    "https://else.test/share",
    "",
    null,
  ])("rejects an unexpected identity or selection %s", (ref) => {
    expect(
      evidenceReference(
        binding,
        { ...hit, kind: "slides", location: { page: 18, imagePage: 16 }, ref },
        "pptx",
      ),
    ).toMatchObject({ ref: null, ref_status: "invalid_reference" });
  });
});
