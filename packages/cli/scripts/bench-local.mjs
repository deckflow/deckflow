// Run each time window separately. No saved profiles, endpoints or tokens are inherited.
import { createHash } from "node:crypto";
import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir, arch, platform } from "node:os";
import { join, resolve } from "node:path";
const [path, window, measure] = process.argv.slice(2);
if (!path || !/^[123]$/.test(window))
  throw Error("bench-local.mjs <cli.js> <1|2|3>");
const rss = measure === "--rss";
if (rss && platform() !== "darwin") throw Error("--rss needs macOS time -l");
const binary = resolve(path);
const digest = () =>
  createHash("sha256").update(readFileSync(binary)).digest("hex");
const hash = digest();
const home = mkdtempSync(join(tmpdir(), "deckflow-baseline-"));
try {
  const report = {
    hash,
    rss,
    window: Number(window),
    start: new Date(),
    node: process.version,
    platform: platform(),
    arch: arch(),
    commands: [],
  };
  for (const args of [["--version"], ["find", "--help"]]) {
    const samples = [];
    for (let i = -10; i < 67; i++) {
      const start = performance.now();
      const p = spawnSync(
        rss ? "/usr/bin/time" : process.execPath,
        [...(rss ? ["-l", process.execPath] : []), binary, ...args],
        {
          cwd: home,
          env: {
            HOME: home,
            USERPROFILE: home,
            XDG_CONFIG_HOME: home,
            DECKFLOW_LANG: "en",
          },
          timeout: 10000,
        },
      );
      const ms = Math.round((performance.now() - start) * 100) / 100;
      if (p.error || p.status !== 0 || !p.stdout?.length)
        throw Error("Command failed: " + args.join(" "));
      const bytes = Number(
        /(\d+)\s+maximum resident set size/.exec(p.stderr.toString())?.[1],
      );
      if (rss && !(bytes > 0)) throw Error("Missing RSS");
      if (i >= 0) samples.push([ms, p.stdout.length, ...(rss ? [bytes] : [])]);
    }
    report.commands.push({ args, warmup: 10, samples });
  }
  if (digest() !== hash) throw Error("Binary changed during measurement");
  console.log(JSON.stringify({ ...report, end: new Date() }));
} finally {
  rmSync(home, { recursive: true, force: true });
}
