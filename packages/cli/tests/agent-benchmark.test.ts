import { execFileSync } from "node:child_process";
import { resolve } from "node:path";
import { it, expect } from "vitest";

function run(...args: string[]) {
  return JSON.parse(
    execFileSync(
      process.execPath,
      [resolve("scripts/agent-benchmark.mjs"), ...args],
      { encoding: "utf8" },
    ),
  );
}

it("issue 213 randomizes reproducible matched assignments without inventing results", () => {
  const matrix = run("--schedule");
  expect(matrix.kind).toBe("assignment_only");
  expect(matrix.trials).toHaveLength(360);
  expect(matrix).toEqual(run("--schedule", "--seed", "213"));
  expect(matrix.trials).not.toEqual(run("--schedule", "--seed", "214").trials);
  const pairs = new Map<string, string[]>();
  const toolOrders = new Set<string>();
  for (const { case_id, arm, tools } of matrix.trials) {
    pairs.set(case_id, [...(pairs.get(case_id) || []), arm]);
    if (arm === "free") toolOrders.add(tools.join(","));
    else expect(tools).toEqual([arm]);
  }
  expect(pairs.size).toBe(120);
  for (const arms of pairs.values())
    expect(arms.sort()).toEqual(["alternative", "deckflow", "free"]);
  expect([...toolOrders].sort()).toEqual([
    "alternative,deckflow",
    "deckflow,alternative",
  ]);
});

it("issue 213 runs isolated CLI probes and leaves unmeasured token counts unknown", () => {
  const binary = resolve(process.env.DECKFLOW_TEST_BINARY || "dist/cli.js");
  const result = run(
    "--baseline",
    binary,
    "--candidate",
    binary,
    "--runs",
    "1",
  );
  expect(result.kind).toBe("offline_cli");
  expect(result.commands).toHaveLength(12);
  expect(result.tokenizer).toBeNull();
  expect(JSON.stringify(result)).not.toContain(binary);
  for (const command of result.commands) {
    expect(command.stdout_bytes).toBeGreaterThan(0);
    expect(command.mean_tokens).toBeNull();
    expect(command.elapsed_ms).toHaveLength(1);
    if (command.command === "find --help")
      expect(command.evidence).toBe("bounds_and_default");
  }
}, 30000);
