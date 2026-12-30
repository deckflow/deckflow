import { t } from "../src/i18n.mjs";
import { execFileSync } from "node:child_process";
import {
  existsSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  rmSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const cwd = fileURLToPath(new URL("../", import.meta.url));
const options = { cwd, stdio: "inherit" };
const pnpm = process.env.npm_execpath;
const runPnpm = (args) =>
  pnpm
    ? execFileSync(process.execPath, [pnpm, ...args], options)
    : execFileSync("pnpm", args, options);
const runNpm = (args, overrides = {}) => {
  const npmOptions = { ...options, ...overrides };
  if (process.platform === "win32") {
    const npmCli = join(
      dirname(process.execPath),
      "node_modules/npm/bin/npm-cli.js",
    );
    return execFileSync(process.execPath, [npmCli, ...args], npmOptions);
  }
  return execFileSync("npm", args, npmOptions);
};

runPnpm(["build"]);
const temp = mkdtempSync(join(tmpdir(), "deckflow-install-global-"));
try {
  runPnpm(["pack", "--pack-destination", temp]);
  const files = readdirSync(temp).filter((file) => file.endsWith(".tgz"));
  if (files.length !== 1) throw Error(t("预期生成一个发布安装包"));
  // npm cannot replace a command owned by a differently named package.
  const { name } = JSON.parse(readFileSync(join(cwd, "package.json"), "utf8"));
  const globalRoot = runNpm(["root", "--global"], {
    stdio: "pipe",
    encoding: "utf8",
  }).trim();
  const legacyPackages = ["@deckflow/deckflow-cli", "@deckflow/cli"].filter(
    (legacy) =>
      legacy !== name && existsSync(join(globalRoot, legacy, "package.json")),
  );
  if (legacyPackages.length)
    runNpm(["uninstall", "--global", ...legacyPackages]);
  runNpm(["install", "--global", join(temp, files[0])]);
} finally {
  rmSync(temp, { recursive: true, force: true });
}
