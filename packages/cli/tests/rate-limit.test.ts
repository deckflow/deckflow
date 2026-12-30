import { describe, expect, it } from "vitest";
import { Context } from "../src/core.js";
import { retryAfterSeconds } from "../src/rate-limit.js";
import { loopback } from "./fixed-fixture.js";

describe("issue 196: rate limits", () => {
  it("does not expose a signed storage response", async () => {
    const ctx = new Context(
      {},
      {
        fetch: async () =>
          Response.json(
            { message: "private location" },
            { status: 429, headers: { "Retry-After": "4" } },
          ),
      },
    );
    await expect(ctx.fetch("https://storage.invalid/")).rejects.toMatchObject({
      code: "RATE_LIMITED",
      details: {
        retry_after_seconds: 4,
        server_reason: undefined,
        retryable: true,
      },
    });
  });

  it("keeps the original key and verification hint for a paid request", async () => {
    const cli = await loopback(({ send, path }) => {
      if (path === "/search/answer-coverage")
        return send({
          ready: true,
          answerEnabled: true,
          indexPolicy: "require_ready",
          coverage: {
            completeness: "complete",
            eligibleFiles: 1,
            searchedFiles: 1,
          },
        });
      send({ message: "busy" }, 429, { "Retry-After": "9" });
    });
    try {
      const error = await cli.run(
        ["ask", "margin?", "/", "--idempotency-key", "same-key-01"],
        5,
      );
      expect(error).toMatchObject({
        code: "RATE_LIMITED",
        retryable: false,
        details: {
          idempotency_key: "same-key-01",
          billing_status: "unknown",
          retry_action: "check_status",
          retry_after_seconds: 9,
          retry_hint: expect.stringContaining("Check the result first"),
        },
      });
    } finally {
      await cli.close();
    }
  });

  it("rounds up an HTTP date, accepts zero and rejects non-HTTP dates and unsafe values", () => {
    const date = "Wed, 21 Oct 2015 07:28:00 GMT";
    expect(retryAfterSeconds(date, Date.parse(date) - 12001)).toBe(13);
    expect(retryAfterSeconds(date, Date.parse(date) + 1000)).toBe(0);
    expect(retryAfterSeconds("0")).toBe(0);
    for (const invalid of [
      null,
      "",
      "-1",
      "2.5",
      "20s",
      "9007199254740992",
      "2026-01-02",
      "bad",
    ]) {
      expect(retryAfterSeconds(invalid)).toBeUndefined();
    }
  });

  it("keeps only the parsed header and redacted server reason in read failures", async () => {
    let header: string | undefined;
    let calls = 0;
    const cli = await loopback(({ send }) => {
      calls++;
      send(
        {
          code: "TOO_MANY_REQUESTS",
          data: {
            reason: "slow down",
            token: "fixture",
            message: "Bearer fixture",
          },
        },
        429,
        header ? { "Retry-After": header } : undefined,
      );
    });
    try {
      for (header of [
        "12",
        undefined,
        "fixture-123",
        new Date(Date.now() + 60000).toUTCString(),
      ]) {
        const before = calls;
        const error = await cli.run(["ls", "/"], 5);
        expect(calls - before).toBe(1);
        expect(error).toMatchObject({
          code: "RATE_LIMITED",
          retryable: true,
          details: {
            status: 429,
            server_code: "TOO_MANY_REQUESTS",
            server_reason: { reason: "slow down", token: "[REDACTED]" },
            retry_action: "retry_read",
            retry_hint: expect.stringContaining("retry this read"),
          },
        });
        if (header === "12") expect(error.details.retry_after_seconds).toBe(12);
        else if (header?.endsWith("GMT")) {
          expect(error.details.retry_after_seconds).toBeGreaterThan(0);
          expect(error.details.retry_after_seconds).toBeLessThanOrEqual(60);
        } else expect(error.details).not.toHaveProperty("retry_after_seconds");
      }
    } finally {
      await cli.close();
    }
  });

  it("distinguishes a read-only POST from a submission and never retries the write", async () => {
    const calls: string[] = [];
    const cli = await loopback(({ send, path, method }) => {
      calls.push(method + " " + path);
      send({ message: "busy" }, 429, {
        "Retry-After": "7",
        "X-Transient-Network-Error": "1",
      });
    });
    try {
      const read = await cli.run(["ask", "margin?", "/", "--dry-run"], 5);
      expect(read).toMatchObject({
        code: "RATE_LIMITED",
        retryable: true,
        details: { retry_after_seconds: 7, retry_action: "retry_read" },
      });
      const write = await cli.run(
        ["ws", "invite", "bob@example.invalid", "--lang", "zh"],
        5,
      );
      expect(write).toMatchObject({
        code: "RATE_LIMITED",
        retryable: false,
        details: {
          retry_after_seconds: 7,
          submission_status: "unknown",
          retry_action: "check_status",
          retry_hint: expect.stringContaining("先核对操作结果"),
        },
      });
      expect(calls).toEqual(["POST /search/answer-coverage", "POST /invites"]);
    } finally {
      await cli.close();
    }
  });
});
