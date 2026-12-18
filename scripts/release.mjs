import { t } from "../src/i18n.mjs";
import { execFileSync } from "node:child_process";
import {
  cpSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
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
const manifest = JSON.parse(readFileSync(join(cwd, "package.json"), "utf8"));
const tag = `v${manifest.version}`;
const shouldTag = !values.github && !values["dry-run"];
const githubScope = "@deckflow";
const registry = values.github
  ? "https://npm.pkg.github.com"
  : "https://registry.npmjs.org";
const options = { cwd, stdio: "inherit" };
const pnpm = process.env.npm_execpath;
const npmCli = join(
  dirname(process.execPath),
  "node_modules/npm/bin/npm-cli.js",
);
const runPnpm = (args, runOptions = options) =>
  pnpm
    ? execFileSync(process.execPath, [pnpm, ...args], runOptions)
    : execFileSync("pnpm", args, runOptions);

runPnpm(["typecheck"]);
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
  // GitHub Packages requires a scoped name. Keep the checkout unchanged.
  if (values.github) {
    for (const file of [...manifest.files, "README.md"])
      cpSync(join(cwd, file), join(temp, file), { recursive: true });
    writeFileSync(
      join(temp, "package.json"),
      JSON.stringify({
        ...manifest,
        name: `${githubScope}/${manifest.name}`,
        publishConfig: { registry },
      }),
    );
  }
  runPnpm(["pack", "--pack-destination", temp], {
    ...options,
    cwd: values.github ? temp : cwd,
  });
  const files = readdirSync(temp).filter((file) => file.endsWith(".tgz"));
  if (files.length !== 1) throw Error(t("预期生成一个发布安装包"));
  const args = [
    "publish",
    join(temp, files[0]),
    `--registry=${registry}`,
    values.github ? `--${githubScope}:registry=${registry}` : "--access=public",
  ];
  if (values["dry-run"]) args.push("--dry-run");
  if (process.platform === "win32")
    execFileSync(process.execPath, [npmCli, ...args], options);
  else execFileSync("npm", args, options);
  if (shouldTag) execFileSync("git", ["tag", tag], options);
} finally {
  rmSync(temp, { recursive: true, force: true });
}
