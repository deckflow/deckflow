#!/usr/bin/env node
// Local CLI discovery and reproducible trial assignment for #213.
// The fixed command paths below never measure a model's tool choice.
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import {
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { performance } from "node:perf_hooks";
import { parseArgs } from "node:util";

const { values } = parseArgs({
  options: {
    schedule: { type: "boolean" },
    baseline: { type: "string" },
    candidate: { type: "string" },
    tokenizer: { type: "string" },
    runs: { type: "string", default: "20" },
    seed: { type: "string", default: "213" },
  },
});
const rounds = Number(values.runs);
const seed = Number(values.seed);
assert(Number.isSafeInteger(rounds) && rounds > 0, "Invalid --runs");
assert(
  Number.isInteger(seed) && seed >= 0 && seed <= 0xffffffff,
  "Invalid --seed",
);
let random = seed;
function shuffle(data) {
  const result = [...data];
  for (let i = result.length - 1; i > 0; i--) {
    random = (Math.imul(random, 1664525) + 1013904223) >>> 0;
    const j = Math.floor((random / 2 ** 32) * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

function schedule() {
  const tasks = [
    "financing-chart",
    "page-number",
    "literal",
    "semantic",
    "batch",
    "handoff",
  ];
  const arms = ["deckflow", "alternative", "free"];
  const trials = [];
  for (const task of tasks) {
    for (let sample = 1; sample <= rounds; sample++) {
      const caseId = task + "-" + String(sample).padStart(2, "0");
      for (const arm of arms) {
        const tools =
          arm === "free" ? shuffle(["deckflow", "alternative"]) : [arm];
        trials.push({ case_id: caseId, task, arm, tools });
      }
    }
  }
  return {
    kind: "assignment_only",
    seed,
    rounds,
    trials: shuffle(trials).map((trial, i) => ({ ordinal: i + 1, ...trial })),
  };
}

const commands = [
  "--help",
  "find --help",
  "capabilities --json",
  "schema --json",
  "capabilities find --json",
  "schema find --json",
];
const sha = (bytes) => createHash("sha256").update(bytes).digest("hex");
function checkOutput(command, stdout) {
  if (command === "--help") {
    for (const key of ["find", "capabilities", "schema"])
      assert(
        new RegExp("^\\s+" + key + "\\s", "m").test(stdout),
        "Missing " + key,
      );
    return { evidence: "entry_points" };
  }
  if (command === "find --help") {
    const line = stdout.split("\n").find((line) => line.includes("--limit"));
    assert(line && /\b50\b/.test(line), "Missing default");
    return {
      evidence: /\b1\D+100\b/.test(line)
        ? "bounds_and_default"
        : "default_only",
    };
  }
  const { ok, data } = JSON.parse(stdout);
  assert.equal(ok, true);
  const list = data.commands;
  assert(command.includes(" find ") ? list.length === 1 : list.length > 1);
  const option = list
    .find((c) => c.id === "find")
    ?.options.find((o) => o.name === "--limit");
  assert.deepEqual(
    [option?.minimum, option?.maximum, option?.default],
    [1, 100, 50],
  );
  return {
    evidence: "bounds_and_default",
    entries: list.length,
    version: data.cli_version,
  };
}

// Refuse network access via the Node socket and fetch paths used by the CLI.
// Exit nonzero even if the client swallowed a network exception.
const guard = `
  let attempted = false;
  function refuse() { attempted = true; throw new Error("Offline run"); }
  require("node:net").Socket.prototype.connect = refuse;
  globalThis.fetch = refuse;
  process.on("exit", () => { if (attempted) process.exitCode = 1; });
`;
function probe(dir, binary, command) {
  const home = mkdtempSync(join(dir, "home-"));
  try {
    const start = performance.now();
    const run = spawnSync(
      process.execPath,
      ["--require", join(dir, "guard.cjs"), binary, ...command.split(" ")],
      {
        cwd: home,
        env: {
          HOME: home,
          USERPROFILE: home,
          XDG_CONFIG_HOME: home,
          APPDATA: home,
          DECKFLOW_LANG: "en",
          NO_COLOR: "1",
        },
        timeout: 15000,
        maxBuffer: 8 * 1024 * 1024,
      },
    );
    const elapsed = performance.now() - start;
    assert.equal(run.status, 0, command + " failed in an isolated home");
    assert.equal(run.stderr.length, 0, "Unexpected stderr");
    assert.equal(readdirSync(home).length, 0, "Unexpected local files");
    return { elapsed, stdout: run.stdout };
  } finally {
    rmSync(home, { force: true, recursive: true });
  }
}
function measure() {
  assert(
    values.baseline && values.candidate,
    "Supply --baseline and --candidate CLI .js paths, or --schedule",
  );
  const binaries = {
    baseline: resolve(values.baseline),
    candidate: resolve(values.candidate),
  };
  let encoder;
  let tokenizer = null;
  if (values.tokenizer) {
    const folder = resolve(values.tokenizer);
    const pkg = JSON.parse(readFileSync(join(folder, "package.json"), "utf8"));
    assert.equal(pkg.name, "js-tiktoken");
    encoder = createRequire(import.meta.url)(folder).getEncoding("o200k_base");
    tokenizer = {
      name: pkg.name,
      version: pkg.version,
      encoding: "o200k_base",
    };
  }
  const builds = Object.keys(binaries);
  const scenarios = builds.flatMap((build) =>
    commands.map((command) => ({ build, command })),
  );
  const records = new Map();
  const dir = mkdtempSync(join(tmpdir(), "deckflow-discovery-"));
  try {
    writeFileSync(join(dir, "guard.cjs"), guard);
    for (let round = 1; round <= rounds; round++) {
      for (const scenario of shuffle(scenarios)) {
        const { build, command } = scenario;
        const { elapsed, stdout } = probe(dir, binaries[build], command);
        const text = stdout.toString("utf8");
        // Omit random metadata from the stability check only. Count all raw
        // output, including the request ID and trailing newline, on every run.
        const digest = sha(
          command.endsWith("--json")
            ? JSON.stringify(JSON.parse(text).data)
            : text,
        );
        if (!records.has(scenario)) {
          records.set(scenario, {
            build,
            command,
            ...checkOutput(command, text),
            content_sha256: digest,
            stdout_bytes: stdout.length,
            stdout_tokens: encoder ? [] : null,
            elapsed_ms: [],
          });
        }
        const record = records.get(scenario);
        assert.equal(
          record.content_sha256,
          digest,
          "Output changed across runs",
        );
        assert.equal(record.stdout_bytes, stdout.length);
        if (encoder) record.stdout_tokens.push(encoder.encode(text).length);
        record.elapsed_ms.push(Math.round(elapsed * 10) / 10);
      }
    }
  } finally {
    rmSync(dir, { force: true, recursive: true });
  }
  return {
    kind: "offline_cli",
    seed,
    rounds,
    node: process.version,
    platform: process.platform,
    arch: process.arch,
    tokenizer,
    cli_sha256: Object.fromEntries(
      builds.map((build) => [build, sha(readFileSync(binaries[build]))]),
    ),
    commands: scenarios.map((scenario) => {
      const record = records.get(scenario);
      const sorted = [...record.elapsed_ms].sort((a, b) => a - b);
      return {
        ...record,
        p95_ms: sorted[Math.ceil(rounds * 0.95) - 1],
        mean_tokens: record.stdout_tokens
          ? record.stdout_tokens.reduce((sum, t) => sum + t, 0) / rounds
          : null,
      };
    }),
  };
}
console.log(JSON.stringify(values.schedule ? schedule() : measure(), null, 2));
