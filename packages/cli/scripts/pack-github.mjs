import { cpSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import assert from "node:assert/strict";

export const githubName = "@deckflow/deckflow-cli";
export const githubRegistry = "https://npm.pkg.github.com";

// Stage an independent scoped build without rewriting the public manifest.
export function stageGithubPackage(root, temp) {
  const source = JSON.parse(readFileSync(join(root, "package.json"), "utf8"));
  assert.equal(source.name, "deckflow");
  const stage = join(temp, "github");
  mkdirSync(stage);
  for (const file of source.files) {
    const from = file === "dist" ? root : join(root, "../..");
    const src = join(from, file);
    // Match package-docs.mjs. Verification fixtures belong in the repo only.
    cpSync(src, join(stage, file), {
      recursive: true,
      filter: (path) =>
        file !== "docs" ||
        path === src ||
        (dirname(path) === src && path.endsWith(".md")),
    });
  }
  cpSync(
    join(root, "../../README.zh-CN.md"),
    join(stage, "docs/README.zh-CN.md"),
    { errorOnExist: true, force: false },
  );
  // This temporary directory already includes its docs and has no workspace.
  delete source.scripts.prepack;
  delete source.scripts.postpack;
  delete source.devDependencies;
  writeFileSync(
    join(stage, "package.json"),
    JSON.stringify(
      {
        ...source,
        name: githubName,
        publishConfig: { registry: githubRegistry },
      },
      null,
      2,
    ),
  );
  return stage;
}
