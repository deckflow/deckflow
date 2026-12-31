import {
  stageGithubPackage,
  githubName,
  githubRegistry,
} from "./pack-github.mjs";
import { createHash } from "node:crypto";
import { t } from "../src/i18n.mjs";
import { execFileSync, spawn } from "node:child_process";
import { createServer } from "node:http";
import {
  lstat,
  mkdtemp,
  readFile,
  readdir,
  realpath,
  rm,
  writeFile,
} from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, resolve, join } from "node:path";
import assert from "node:assert/strict";

const temp = await mkdtemp(join(tmpdir(), "deckflow-pack-"));
const pnpm = process.env.npm_execpath;
const source = JSON.parse(
  await readFile(new URL("../package.json", import.meta.url), "utf8"),
);
assert.equal(source.name, "deckflow");
const expectedVersion = source.version;
const github = process.argv[3] === "--github";
const expectedName = github ? githubName : source.name;
const installed = join(temp, "node_modules", expectedName);
function npmCommand(command, args, cwd = temp) {
  // npm and pnpm provide JS entry points when run as package scripts.
  if (command === "pnpm" && pnpm) {
    execFileSync(process.execPath, [pnpm, ...args], { cwd, stdio: "inherit" });
  } else if (process.platform === "win32" && command === "npm") {
    const npmCli = join(
      dirname(process.execPath),
      "node_modules/npm/bin/npm-cli.js",
    );
    execFileSync(process.execPath, [npmCli, ...args], {
      cwd,
      stdio: "inherit",
    });
  } else execFileSync(command, args, { cwd, stdio: "inherit" });
}
async function run(args, env = {}) {
  return new Promise((ok, fail) => {
    const child = spawn(
      process.execPath,
      [
        process.platform === "win32"
          ? join(installed, "dist/cli.js")
          : join(temp, "node_modules/.bin/deckflow"),
        ...args,
      ],
      {
        cwd: temp,
        env: { ...process.env, HOME: temp, USERPROFILE: temp, ...env },
        stdio: ["ignore", "pipe", "pipe"],
      },
    );
    let stdout = "",
      stderr = "";
    child.stdout.on("data", (data) => (stdout += data));
    child.stderr.on("data", (data) => (stderr += data));
    child.on("error", fail);
    child.on("close", (code) =>
      code === 0 ? ok(stdout) : fail(Error(`exit ${code}: ${stderr}`)),
    );
  });
}
const server = createServer((req, res) => {
  if (
    req.url !== "/api/spaces/space" ||
    req.headers.authorization !== "Bearer pack-check"
  ) {
    res.writeHead(400).end();
    return;
  }
  res.setHeader("content-type", "application/json");
  res.end(JSON.stringify({ id: "example", name: "packed.pdf" }));
});
try {
  let archive = process.argv[2] && resolve(process.argv[2]);
  if (!archive) {
    npmCommand("pnpm", ["pack", "--pack-destination", temp], process.cwd());
    archive = join(temp, `deckflow-${expectedVersion}.tgz`);
    const stage = stageGithubPackage(process.cwd(), temp);
    npmCommand("pnpm", ["pack", "--pack-destination", temp], stage);
    execFileSync(
      process.execPath,
      [
        process.argv[1],
        join(temp, `deckflow-deckflow-cli-${expectedVersion}.tgz`),
        "--github",
      ],
      { stdio: "inherit" },
    );
  }
  await writeFile(
    join(temp, "package.json"),
    JSON.stringify({
      private: true,
      scripts: { "bin:check": "./node_modules/.bin/deckflow --version" },
    }),
  );
  await writeFile(
    join(temp, ".npmrc"),
    "registry=https://registry.npmjs.org/\n",
  );
  npmCommand("npm", [
    "install",
    "--engine-strict",
    "--ignore-scripts",
    "--no-audit",
    "--no-fund",
    archive,
  ]);
  const metadata = JSON.parse(
    await readFile(join(installed, "package.json"), "utf8"),
  );
  assert.equal(metadata.name, expectedName);
  assert.equal(metadata.license, "MIT");
  assert.deepEqual(
    await readFile(join(installed, "LICENSE")),
    await readFile(new URL("../../../LICENSE", import.meta.url)),
  );
  assert.deepEqual(
    metadata.publishConfig,
    github
      ? { registry: githubRegistry }
      : { registry: "https://registry.npmjs.org/", access: "public" },
  );
  assert.deepEqual(metadata.repository, source.repository);
  assert.equal(
    metadata.version,
    expectedVersion,
    t("安装包版本必须与发布目标一致"),
  );
  assert.equal(
    metadata.bin?.deckflow,
    "dist/cli.js",
    t("安装包必须声明 deckflow 命令入口"),
  );
  const localBin = join(temp, "node_modules/.bin/deckflow");
  if (process.platform === "win32") {
    assert.ok(
      (await lstat(localBin + ".cmd")).isFile(),
      t("本地命令启动文件必须存在"),
    );
    const shim = (await readFile(localBin + ".cmd", "utf8")).replaceAll(
      "\\",
      "/",
    );
    assert.ok(
      shim.includes(`${expectedName}/dist/cli.js`),
      t("命令启动文件必须指向待验证安装包"),
    );
  } else {
    assert.ok(
      (await lstat(localBin)).isSymbolicLink(),
      t("本地命令链接必须存在"),
    );
    assert.equal(
      await realpath(localBin),
      await realpath(join(installed, metadata.bin.deckflow)),
      t("命令链接必须指向待验证安装包"),
    );
  }
  assert.deepEqual(
    (await readdir(installed)).filter((file) => /^readme(?:\.|$)/i.test(file)),
    ["README.md"],
  );
  const guides = await readdir(new URL("../../../docs/", import.meta.url));
  assert.deepEqual(
    (await readdir(join(installed, "docs"))).sort(),
    [
      "README.zh-CN.md",
      ...guides.filter((file) => file.endsWith(".md")),
    ].sort(),
  );
  for (const [filename, packedPath] of [
    ["README.md", "README.md"],
    ["README.zh-CN.md", "docs/README.zh-CN.md"],
  ]) {
    const readme = await readFile(join(installed, packedPath), "utf8");
    assert.equal(
      readme,
      await readFile(new URL("../../../" + filename, import.meta.url), "utf8"),
    );
    assert.ok(
      readme.includes(
        "npm install -g deckflow --registry=https://registry.npmjs.org",
      ),
      t("README 必须优先使用公共 npm 安装渠道"),
    );
    assert.ok(readme.includes(`npm install -g ${githubName}`));
    assert.ok(readme.includes("https://developers.deckflow.com/mcp-guide"));
    assert.ok(readme.includes("https://developers.deckflow.com/api"));
    assert.ok(readme.includes("OAuth") && readme.includes("tools/list"));
    assert.doesNotMatch(
      readme,
      /npm install -g @deckflow\/deckflow-cli --registry=https:\/\/registry\.npmjs\.org/,
    );
    for (const match of readme.matchAll(
      /(?:deckflow-deckflow-cli|deckflow)-([0-9][^\s`]+)\.tgz/g,
    ))
      assert.equal(
        match[1],
        metadata.version,
        t("README 安装包版本必须与软件包一致"),
      );
  }
  npmCommand("npm", ["run", "bin:check"]);
  const rootHelp = await run(["--lang", "en", "--help"]);
  assert.match(rootHelp, /Usage: deckflow/);
  assert.match(rootHelp, /\btrash\b/);
  assert.match(rootHelp, /^\s+open\s/m);
  assert.doesNotMatch(rootHelp, /^\s+seek\b/m);
  assert.match(rootHelp, /^\s+search\b/m);
  assert.doesNotMatch(rootHelp, /^\s+ops\s/m);
  assert.deepEqual(
    JSON.parse(await run(["app", "capabilities", "--json"])).data.items.map(
      (x) => x.action,
    ),
    ["convert", "render"],
  );
  const appCatalog = JSON.parse(await run(["app", "capabilities", "--json"]))
    .data.app_ids;
  for (const name of ["extract", "compress"])
    assert.ok(appCatalog.includes(name));
  assert.doesNotMatch(rootHelp, /^\s+rm(?:\s|\[|<)/m);
  const artifactHash = createHash("sha256")
    .update(await readFile(join(installed, "dist/cli.js")))
    .digest("hex");
  const archiveHash = createHash("sha256")
    .update(await readFile(archive))
    .digest("hex");
  const sourceCommit = execFileSync("git", ["rev-parse", "HEAD"], {
    encoding: "utf8",
  }).trim();
  const sourceDirty = Boolean(
    execFileSync("git", ["status", "--porcelain"], { encoding: "utf8" }).trim(),
  );
  console.log(
    JSON.stringify({
      source_commit: sourceCommit,
      source_dirty: sourceDirty,
      cli_sha256: artifactHash,
      archive_sha256: archiveHash,
    }),
  );
  assert.match(await run(["--lang", "zh", "--help"]), /用法： deckflow/);
  for (const name of [
    "LICENSE",
    "docs/commands.en.md",
    "docs/references.en.md",
    "docs/references.md",
    "docs/financing-check.md",
    "docs/auth-and-workspaces.en.md",
    "docs/automation.en.md",
    "docs/migration-v03.en.md",
  ])
    assert.ok((await readFile(join(installed, name), "utf8")).length > 0);
  for (const name of ["deckflow.bash", "_deckflow"]) {
    const completion = await readFile(join(installed, "dist", name), "utf8");
    assert.match(completion, /"share"\) choices="[^"]*--ttl[^"]*--off/);
    assert.match(completion, /"app"\) choices="[^"]*convert[^"]*render/);
    assert.match(
      completion,
      /"app create".*"app delete".*merge-docs.*clip-web/,
    );
    assert.match(completion, /"view"\) choices="[^"]*--output/);
    assert.match(completion, /"page item"\) choices="[^"]*reorder/);
    assert.doesNotMatch(completion, /"(temp-link|tool|share list)"\)/);
  }
  const check = JSON.parse(
    await run(["--no-input", "--json", "config", "get", "lang"]),
  );
  assert.equal(check.ok, true);
  assert.equal(check.data.key, "lang");
  // Exercise the installed archive, not the build directory.
  const testInstalled = (...args) =>
    execFileSync(
      process.execPath,
      [resolve("node_modules/vitest/vitest.mjs"), "run", ...args],
      {
        stdio: "inherit",
        env: {
          ...process.env,
          DECKFLOW_TEST_BINARY: join(installed, "dist/cli.js"),
        },
      },
    );
  testInstalled(
    "tests/compact-manifest.test.ts",
    "tests/refs-only.test.ts",
    "tests/lookup.test.ts",
    "tests/incremental.test.ts",
    "tests/batch-pages.test.ts",
    "tests/cat-multi.test.ts",
    "tests/workspace-edit.test.ts",
    "tests/original-extension.test.ts",
    "tests/listing.test.ts",
    "tests/search-references.test.ts",
    "tests/content-budget.test.ts",
    "tests/projection.test.ts",
  );
  testInstalled(
    "tests/cli.test.ts",
    "tests/cat-representation.test.ts",
    "tests/open.test.ts",
    "tests/ask.test.ts",
    "tests/permissions.test.ts",
    "tests/sharing.test.ts",
    "tests/discovery.test.ts",
    "tests/manifest.test.ts",
    "tests/lifecycle.test.ts",
    "tests/archive.test.ts",
    "tests/preflight.test.ts",
    "tests/marks.test.ts",
    "tests/view.test.ts",
    "tests/batch.test.ts",
    "tests/download-tree.test.ts",
    "tests/documentation.test.ts",
    "tests/skills.test.ts",
    "-t",
    "damaged WebP|reports the damaged page|both languages of the find guide|issue 209|1000 pinned targets|through the detail or summary|fresh confirmation at expiry|deckflow-|issue 202|uploads a directory like the WebUI|document sharing|issue 180|rejects star and tag plans|issue 186|issue 187|issue 168|issue 130|previews reuse and creation|denies missing names|sets and unsets a private star|issue 135|issue 167|offline command manifests|workspace archive jobs|requires explicit consent|binds trash|automatic sibling names|keeps named copy|issue 140|issue 153|issue 155|issue 169|issue 170|issue 171|issue 172|issue 173|issue 183|issue 184|grant and revoke|ask |trash|document access and migration|saves authorized|workspace deletion|reports blockers|textutil",
  );
  await run(["config", "set", "lang", "zh", "--json"]);
  assert.match(await run(["--help"], { DECKFLOW_LANG: "" }), /用法：/);
  await run(["config", "set", "lang", "auto", "--json"]);
  assert.equal(
    (await run(["--version"])).trim(),
    expectedVersion,
    t("CLI 版本必须与发布目标一致"),
  );
  await new Promise((ok) => server.listen(0, "127.0.0.1", ok));
  const result = await run(["ws", "info", "space", "--json"], {
    DECKFLOW_TOKEN: "pack-check",
    DECKFLOW_API_URL: `http://127.0.0.1:${server.address().port}/api`,
  });
  assert.deepEqual(JSON.parse(result).data, {
    id: "example",
    name: "packed.pdf",
  });
  console.log(t("安装命令、帮助、版本与 SDK 请求验证通过。"));
} finally {
  server.close();
  await rm(temp, { recursive: true, force: true });
}
