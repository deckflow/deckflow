import { afterEach, describe, expect, it } from "vitest";
import { objectCLI } from "./object-cli.js";

let cli: Awaited<ReturnType<typeof objectCLI>>;
afterEach(async () => cli?.close());

// Only the retained revision has content. A fallback to R2 fails the test.
const forecasts = [
  { id: "sales", text: "2027 收入预测 1,230 万元*\n*含税，未扣除退款。" },
  { id: "board", text: "2027 收入预测 980 万元*\n*未税，已扣除退款。" },
];
const exact = "甲方应在收到通知后30日内付款。";
const near = "甲方可在收到通知后30日内付款。";
const sheets = new Map([
  ["收入 Q1", ["1230", "含税"]],
  ["收入 Q2", ["980", "未税"]],
]);
function read(route: string, params: Record<string, string>) {
  const match =
    /^\/files\/(sales|board|book|terms)(?:\/revisions\/R1(\/parsed)?)?$/.exec(
      route,
    );
  if (!match) return;
  const id = match[1];
  const format = id === "terms" ? "pdf" : id === "book" ? "xlsx" : "pptx";
  if (route === "/files/" + id)
    return {
      id,
      spaceId: "ws",
      name: "材料." + format,
      format,
      currentRevisionId: "R2",
      rowVersion: 2,
    };
  if (!match[2]) return { id: "R1", fileId: id, spaceId: "ws", format };
  const sheet = params.sheet;
  const values = sheets.get(sheet);
  const items =
    id === "book"
      ? [{ sheet, row: 2, values, text: values?.join("\t") }]
      : [
          {
            page: 18,
            text:
              id === "terms"
                ? near + "\n" + exact
                : forecasts.find((f) => f.id === id)?.text,
          },
        ];
  return {
    fileId: id,
    revisionId: "R1",
    source: id === "book" ? "worksheet" : "parse",
    status: "ready",
    snapshot: "stable",
    items,
    coverage: { total: 1, returned: 1, offset: 0 },
    missing: [],
    nextCursor: null,
  };
}

describe("issue 211 pinned evidence", () => {
  it("keeps the two ranges distinct in the same historical workbook", async () => {
    cli = await objectCLI(({ route, params }) => read(route, params));
    for (const [sheet, values] of sheets) {
      const ref =
        "deckflow://ws/book/R1/sheet/" +
        encodeURIComponent(sheet) +
        "#cell=B2:C2";
      const result = await cli.data("cat", ref, "--format", "json");
      expect(result.content).toMatchObject([{ sheet, row: 2, values }]);
    }
    expect(
      cli.calls.filter((c) => c.route.endsWith("/parsed")).map((c) => c.params),
    ).toEqual(
      [...sheets.keys()].map((sheet) =>
        expect.objectContaining({ sheet, range: "B2:C2" }),
      ),
    );
    expect(cli.calls.every((c) => c.method === "GET")).toBe(true);
  });

  it("matches the original contractual obligation but not the similar permission", async () => {
    cli = await objectCLI(({ route, params }) => read(route, params));
    const { items } = await cli.data(
      "grep",
      exact,
      "id:terms",
      "--literal",
      "--revision",
      "R1",
      "--page",
      "18",
    );
    expect(items).toHaveLength(1);
    const start = [...near].length + 1;
    expect(items[0]).toMatchObject({
      matched_text: exact,
      location: { span: { start, end: start + [...exact].length } },
    });
    expect(items[0].ref).toContain("/terms/R1/page/18");
    expect(cli.calls.every((c) => c.method === "GET")).toBe(true);
  });

  it("preserves conflicting forecasts and lets each citation reopen its number and footnote", async () => {
    const coverage = {
      completeness: "complete",
      eligibleFiles: 2,
      searchedFiles: 2,
    };
    const conflicts = [
      { value: "1,230 万元", period: "2027", basis: "含税", hitIds: ["sales"] },
      { value: "980 万元", period: "2027", basis: "未税", hitIds: ["board"] },
    ];
    cli = await objectCLI(({ route, params }) => {
      if (route === "/search/answer-coverage")
        return {
          ready: true,
          answerEnabled: true,
          indexPolicy: "require_ready",
          estimatedUnits: "100",
          coverage,
        };
      if (route === "/search/answer")
        return {
          requestId: "q",
          status: "answered",
          answer: "2027 年预测口径不同，不能合并。",
          coverage,
          citations: forecasts.map((f) => f.id),
          selectionHits: forecasts.map(({ id }, referenceIndex) => ({
            hitId: id,
            referenceIndex,
          })),
          conflicts,
          chargedUnits: "100",
          claims: forecasts.map(({ id, text }) => ({
            kind: "fact",
            text,
            hitIds: [id],
            inputs: [],
          })),
          hits: forecasts.map(({ id, text }) => ({
            fileId: id,
            revisionId: "R1",
            hitId: id,
            kind: "slides",
            location: { page: 18, segmentKind: "slide" },
            evidence: { snippet: text },
          })),
        };
      return read(route, params);
    });
    const args = [
      "ask",
      "对比 2027 收入预测",
      ...forecasts.flatMap((f) => [
        "--ref",
        "deckflow://ws/" + f.id + "/R1/slide/18",
      ]),
    ];
    const result = await cli.data(...args);
    expect(result).toMatchObject({
      conflicts,
      claim_status: "mapped",
      citation_status: "complete",
    });
    expect(result.citations).toHaveLength(2);
    for (const [i, { id, text }] of forecasts.entries()) {
      const citation = result.citations[i];
      expect(citation.hit_id).toBe(id);
      expect(citation.ref).toContain("/" + id + "/R1/slide/18?");
      const page = await cli.data("cat", citation.ref, "--format", "json");
      expect(page.content).toEqual([{ page: 18, text }]);
    }
    const calls = cli.calls.filter((c) => c.route === "/search/answer");
    expect(calls).toHaveLength(1);
    expect(calls[0].body.references).toEqual(
      forecasts.map((f) => ({ fileId: f.id, revisionId: "R1", page: 18 })),
    );
  });
});

it.each(["same", "unnamed"])(
  "issue 211 revokes only the selected %s link by ID",
  async (id) => {
    const original = ["same", "other", "unnamed", "legacy"].map((key, i) => ({
      id: key,
      fileId: "sales",
      mine: key !== "other",
      label: i < 2 ? "同名" : null,
      url: "https://example.invalid/" + key,
      expiresAt: "2030-01-01T00:00:00Z",
      allowDownload: false,
      allowFeedback: false,
    }));
    let active = original;
    cli = await objectCLI(({ route, params, body }) => {
      if (
        !["/temporary-links/review", "/temporary-links/apply"].includes(route)
      )
        return read(route, params);
      const rows = active.filter(
        (row) =>
          (body.scope === "all" || row.mine) &&
          (!body.id || body.id === row.id),
      );
      if (route === "/temporary-links/apply" && body.operation === "disable")
        active = active.filter((r) => !rows.includes(r));
      return {
        ...body,
        spaceId: "ws",
        planId: "c".repeat(64),
        changed: body.operation === "disable",
        requiresConfirmation: false,
        rows,
        deletedCount: rows.length,
      };
    });
    const args = ["share", "sales", "--off", "--id", id];
    const preview = await cli.data(...args, "--dry-run");
    expect(preview.impact).toMatchObject({
      count: 1,
      items: [{ id }],
      member_access_changed: false,
      share_pages_changed: false,
    });
    expect(preview.impact.items[0]).not.toHaveProperty("url");
    expect(active).toEqual(original);
    const result = await cli.data(...args, "--plan", preview.action_id);
    expect(result).toMatchObject({ deleted_count: 1, items: [{ id }] });
    const list = await cli.data("share", "sales");
    expect(list.items.map((r: { id: string }) => r.id)).toEqual(
      original.filter((r) => r.id !== id).map((r) => r.id),
    );
    const apply = cli.calls.filter((c) => c.route === "/temporary-links/apply");
    expect(apply).toHaveLength(1);
    expect(apply[0].body).toMatchObject({
      operation: "disable",
      fileId: "sales",
      scope: "mine",
      id,
    });
  },
);
