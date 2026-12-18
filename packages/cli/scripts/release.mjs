import { t } from "../src/i18n.mjs";
import { execFileSync } from "node:child_process";
import { mkdtempSync, readdirSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";

const { values } = parseArgs({
  options: {
    github: { type: "boolean" },
    npm: { type: "boolean" },
    "dry-run": { type: "boolean" },
  },
});
if (values.github && values.npm)
  throw Error(t("--github 和 --npm 不能同时使用"));
const cwd = fileURLToPath(new URL("../", import.meta.url));
const { name, version } = JSON.parse(
  readFileSync(join(cwd, "package.json"), "utf8"),
);
const tag = `v${version}`;
const shouldTag = !values.github && !values["dry-run"];

const registry = values.github
  ? "https://npm.pkg.github.com"
  : "https://registry.npmjs.org";
const options = { cwd, stdio: "inherit" };
const pnpm = process.env.npm_execpath;
const npmCli = join(
  dirname(process.execPath),
  "node_modules/npm/bin/npm-cli.js",
);
const runPnpm = (args, directory = cwd) =>
  pnpm
    ? execFileSync(process.execPath, [pnpm, ...args], {
        ...options,
        cwd: directory,
      })
    : execFileSync("pnpm", args, { ...options, cwd: directory });

runPnpm(["typecheck"]);
if (name !== "deckflow") throw Error("Expected the public deckflow package.");
if (
  shouldTag &&
  execFileSync("git", ["tag", "--list", tag], {
    cwd,
    encoding: "utf8",
  }).trim()
)
  throw Error(t("发布 tag 已存在：{0}", [tag]));
runPnpm(["build"]);
const temp = mkdtempSync(join(tmpdir(), "deckflow-release-"));
try {
  const directory = values.github
    ? (await import("./pack-github.mjs")).stageGithubPackage(cwd, temp)
    : cwd;
  runPnpm(["pack", "--pack-destination", temp], directory);
  const files = readdirSync(temp).filter((file) => file.endsWith(".tgz"));
  if (files.length !== 1) throw Error(t("预期生成一个发布安装包"));
  const archive = join(temp, files[0]);
  execFileSync(
    process.execPath,
    ["scripts/pack-check.mjs", archive, ...(values.github ? ["--github"] : [])],
    options,
  );
  const args = [
    "publish",
    archive,
    `--registry=${registry}`,
    values.github ? `--@deckflow:registry=${registry}` : "--access=public",
  ];
  if (values["dry-run"]) args.push("--dry-run");
  const publishOptions = { ...options, cwd: directory };
  if (process.platform === "win32")
    execFileSync(process.execPath, [npmCli, ...args], publishOptions);
  else execFileSync("npm", args, publishOptions);
  if (shouldTag) execFileSync("git", ["tag", tag], options);
} finally {
  rmSync(temp, { recursive: true, force: true });
}
