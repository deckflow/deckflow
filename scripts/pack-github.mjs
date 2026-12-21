import { cpSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import assert from "node:assert/strict";

export const githubName = "@deckflow/deckflow-cli";
export const githubRegistry = "https://npm.pkg.github.com";

// Stage an independent scoped build without rewriting the public manifest.
export function stageGithubPackage(root, temp) {
  const source = JSON.parse(readFileSync(join(root, "package.json"), "utf8"));
  assert.equal(source.name, "deckflow");
  const stage = join(temp, "github");
  mkdirSync(stage);
  for (const file of ["README.md", ...source.files]) {
    cpSync(join(root, file), join(stage, file), { recursive: true });
  }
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
