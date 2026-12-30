import type { Params } from "@deckflow/sdk";
import { getEncoding } from "js-tiktoken";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { loopback, resource } from "./fixed-fixture.js";

const select = ["batch", "/", "--name", "*.txt", "--star"];
const preview = [...select, "--summary"];
const confirm = (id: string) => [
  "batch",
  "--plan",
  id,
  "--yes",
  "--receipt",
  "summary",
];
const details = (id: string, cursor?: string) => [
  "batch",
  "--details",
  id,
  "--limit",
  "40",
  ...(cursor ? ["--cursor", cursor] : []),
];
let mock: Awaited<ReturnType<typeof loopback>>;
let count: number, malformed: string, dropPage: number;
let denied: Set<string>, committed: Set<string>;
let reviews: string[][], applies: string[][], discoveries: number;
beforeEach(async () => {
  count = 103;
  malformed = "";
  dropPage = 0;
  denied = new Set();
  committed = new Set();
  reviews = [];
  applies = [];
  discoveries = 0;
  mock = await loopback(({ path, method, body, send }) => {
    expect(method).toBe("POST");
    if (path === "/discovery") {
      discoveries++;
      const offset = Number(body.cursor ?? 0);
      const items = Array.from(
        { length: Math.min(100, count - offset) },
        (_, i) => {
          const r = resource(
            "file" + (i + offset),
            "file-" + (i + offset) + ".txt",
          );
          return { ...r, path: "/" + r.name };
        },
      );
      return send({
        snapshot: "fixed",
        batchVersion: 1,
        items,
        nextCursor: offset + 100 < count ? String(offset + 100) : null,
      });
    }
    if (path === "/library/batch/review") {
      const items = body.items as Params<"library.batchReview">["items"];
      expect(items.length).toBeLessThanOrEqual(50);
      reviews.push(items.map((x) => x.id));
      const rows = items.map(({ id, kind }) => ({
        id,
        kind,
        check: {
          plan_id: "1".repeat(64),
          approval: "2".repeat(64),
          before: false,
          changed: true,
        },
      }));
      if (malformed === "review") rows.reverse();
      return send({ rows });
    }
    if (path === "/library/batch/apply") {
      expect(body.confirmed).toBe(true);
      const items = body.items as Params<"library.batchApply">["items"];
      applies.push(items.map((x) => x.idempotencyKey));
      const rows = items.map(({ id, kind, idempotencyKey, approval }) => {
        expect(approval).toBe("2".repeat(64));
        if (denied.has(id)) return { id, kind, reason: "PERMISSION_DENIED" };
        committed.add(idempotencyKey);
        return { id, kind, receipt: { changed: true, starred: true } };
      });
      if (applies.length === dropPage) return send({}, 500);
      if (malformed === "apply") rows.pop();
      return send({ rows });
    }
  });
});
afterEach(async () => mock.close());

describe("batched review and apply", () => {
  it.each([1, 10, 103, 250, 1000])(
    "bounds requests and replay for %i stars",
    async (n) => {
      count = n;
      const p = await mock.run(preview);
      expect(p).toMatchObject({ count: n, summary: true });
      expect(p.items).toBeUndefined();
      expect(committed.size).toBe(0);
      const done = await mock.run(confirm(p.plan_id));
      expect(done).toMatchObject({
        count: n,
        completed: n,
        remaining: 0,
        summary: true,
        steps: { "star.done": n },
      });
      expect(done.results).toBeUndefined();
      expect(done.details).toContain(p.plan_id);
      if (n === 103) {
        expect(
          discoveries + reviews.length + applies.length,
        ).toBeLessThanOrEqual(15);
      }
      expect(await mock.run(confirm(p.plan_id))).toEqual(done);
      if (n === 103 || n === 1000) {
        const encoder = getEncoding("o200k_base");
        expect(
          mock.outputs.reduce((sum, v) => sum + encoder.encode(v).length, 0),
        ).toBeLessThan(2000);
      }
      expect(committed.size).toBe(n);
      expect(discoveries).toBe(Math.ceil(n / 100));
      expect(reviews.length).toBe(Math.ceil(n / 50));
      expect(applies.length).toBe(reviews.length);
    },
    30000,
  );
  it("serves only requested local details and invalidates cursors after execution", async () => {
    const p = await mock.run(select);
    expect(p.items).toHaveLength(count);
    const first = await mock.run(details(p.plan_id));
    const second = await mock.run(details(p.plan_id, first.next_cursor));
    const third = await mock.run(details(p.plan_id, second.next_cursor));
    expect([first.offset, second.offset, third.offset]).toEqual([0, 40, 80]);
    expect(third.next_cursor).toBeNull();
    expect([...first.items, ...second.items, ...third.items]).toEqual(p.items);
    expect(discoveries + reviews.length + applies.length).toBe(5);
    const full = await mock.run(["batch", "--plan", p.plan_id, "--yes"]);
    expect(full.results).toHaveLength(count);
    expect(full.results[0].steps[0]).toMatchObject({
      state: "done",
      receipt: { starred: true },
    });
    await mock.run(details(p.plan_id, first.next_cursor), 2);
    expect((await mock.run(details(p.plan_id))).items[0].steps[0].state).toBe(
      "done",
    );
    expect(discoveries + reviews.length + applies.length).toBe(8);
    for (const output of mock.outputs) expect(output).not.toContain("approval");
  });
  it("limits error samples and rechecks only failed items under a fresh plan", async () => {
    const p = await mock.run(preview);
    denied = new Set(["file4", "file9", "file56", "file101"]);
    const { details: r } = await mock.run(confirm(p.plan_id), 10);
    expect(r).toMatchObject({
      summary: true,
      count,
      completed: 99,
      remaining: 4,
      reasons: { PERMISSION_DENIED: 4 },
    });
    expect(r.failures).toHaveLength(3);
    expect(r.results).toBeUndefined();
    expect(r.retry).toContain(p.plan_id);
    const next = await mock.run(["batch", "--plan", p.plan_id, "--summary"]);
    expect(next.plan_id).not.toBe(p.plan_id);
    expect(reviews.at(-1)).toEqual([...denied]);
    denied.clear();
    expect((await mock.run(confirm(next.plan_id))).completed).toBe(count);
    expect(applies.at(-1)).toHaveLength(4);
    expect(committed.size).toBe(count);
    expect(discoveries).toBe(2);
  });
  it("keeps committed pages, replays a lost response with identical keys and then advances", async () => {
    dropPage = 2;
    const p = await mock.run(preview);
    await mock.run(confirm(p.plan_id), 5);
    expect(applies).toHaveLength(2);
    expect(committed.size).toBe(100);
    expect((await mock.run(confirm(p.plan_id))).completed).toBe(count);
    expect(applies).toHaveLength(4);
    expect(applies[2]).toEqual(applies[1]);
    expect(committed.size).toBe(count);
  });
  it("rejects misordered reviews and incomplete receipts without falling back to individual writes", async () => {
    malformed = "review";
    await mock.run(preview, 4);
    expect(applies).toHaveLength(0);
    malformed = "apply";
    const p = await mock.run(preview);
    await mock.run(confirm(p.plan_id), 4);
    expect(applies).toHaveLength(1);
    malformed = "";
    expect((await mock.run(confirm(p.plan_id))).completed).toBe(count);
    expect(applies[1]).toEqual(applies[0]);
    expect(committed.size).toBe(count);
  });
  it("requires explicit execution for receipts and never applies local detail requests", async () => {
    const p = await mock.run(preview);
    for (const args of [
      [...select, "--receipt", "summary"],
      [...select, "--limit", "1"],
      ["batch", "--plan", p.plan_id, "--receipt", "summary"],
      [...details(p.plan_id), "--yes"],
      ["batch", "--plan", p.plan_id, "--yes", "--summary"],
      [...confirm(p.plan_id), "--dry-run"],
    ])
      await mock.run(args, 2);
    expect(applies).toHaveLength(0);
  });
});
