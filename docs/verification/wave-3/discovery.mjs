// node discovery.mjs /path/to/before/cli.js /path/to/after/cli.js > discovery.json
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdtempSync, readdirSync, readFileSync, rmSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

const entries = process.argv.slice(2).map((file) => resolve(file));
assert.equal(entries.length, 2);
const { getEncoding } = createRequire(
  new URL("../../../packages/cli/package.json", import.meta.url),
)("js-tiktoken");
const tokenizer = getEncoding("o200k_base");
const home = mkdtempSync(join(tmpdir(), "df-discovery-"));
const result = {
  node: process.version,
  platform: process.platform,
  arch: process.arch,
  entry_sha256: entries.map((path) =>
    createHash("sha256").update(readFileSync(path)).digest("hex"),
  ),
  tokens: "o200k_base, median of 5 complete stdout samples",
  output: [],
  timing: [],
  timing_unit:
    "ms, fresh processes, warm local files, en, paired alternating, 2 warmups per entry, nearest rank",
};
function read(index, lang, command) {
  const start = performance.now();
  const child = spawnSync(
    process.execPath,
    [entries[index], ...command.split(" ")],
    {
      cwd: home,
      encoding: "utf8",
      timeout: 15000,
      maxBuffer: 4 * 1024 * 1024,
      env: {
        HOME: home,
        USERPROFILE: home,
        XDG_CONFIG_HOME: home,
        DECKFLOW_LANG: lang,
        DECKFLOW_API_URL: "http://127.0.0.1:1",
      },
    },
  );
  const ms = +(performance.now() - start).toFixed(3);
  assert.equal(child.status, 0, child.error?.message || child.stderr);
  assert.equal(child.stderr, "");
  if (command.includes("--json")) {
    const { ok, data } = JSON.parse(child.stdout);
    assert(ok && data.commands.length);
    if (command.includes("--compact")) {
      assert.equal(
        data.compact,
        command.split(" ")[1].startsWith("-") ? "index" : "command",
      );
    }
  }
  return { stdout: child.stdout, ms };
}
const rank = (values, p) =>
  [...values].sort((a, b) => a - b)[Math.ceil(values.length * p) - 1];
const order = (n) => (n % 2 ? [1, 0] : [0, 1]);
try {
  for (const commands of [
    ["find --help", "find --help"],
    ["schema find --json", "schema find --compact --json"],
    ["schema find --json", "schema find --json"],
  ]) {
    const samples = [[], []];
    for (let i = -2; i < 30; i++) {
      for (const j of order(i)) {
        const { ms } = read(j, "en", commands[j]);
        if (i >= 0) samples[j].push(ms);
      }
    }
    result.timing.push(
      commands.map((command, j) => ({
        command,
        p50: rank(samples[j], 0.5),
        p95: rank(samples[j], 0.95),
        samples: samples[j],
      })),
    );
  }
  for (const lang of ["zh", "en"]) {
    const commands = [
      "--help",
      "find --help",
      "cat --help",
      "search --help",
      "view --help",
      "schema find --json",
      "schema cat --json",
      "capabilities --json",
      "schema --json",
    ];
    for (const command of commands) {
      const variants = [command, command];
      if (command.endsWith("--json"))
        variants.push(command.replace("--json", "--compact --json"));
      const readings = variants.map(() => []);
      for (let i = 0; i < 5; i++) {
        for (const k of i % 2
          ? variants.map((_, k) => k).reverse()
          : variants.keys()) {
          const { stdout } = read(k ? 1 : 0, lang, variants[k]);
          readings[k].push(tokenizer.encode(stdout).length);
        }
      }
      const [before, after, compact] = readings.map((v) => rank(v, 0.5));
      result.output.push({ lang, command, before, after, compact });
    }
  }
  assert.deepEqual(readdirSync(home), []);
  console.log(JSON.stringify(result, null, 2));
} finally {
  rmSync(home, { recursive: true, force: true });
}
