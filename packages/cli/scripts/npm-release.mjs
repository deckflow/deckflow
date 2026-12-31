import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";

const source = JSON.parse(
  readFileSync(new URL("../package.json", import.meta.url), "utf8"),
);

export function validatePackage(tag, manifest = source) {
  assert.match(tag, /^v\d+\.\d+\.\d+$/, "Expected a stable version tag.");
  assert.equal(tag, `v${source.version}`, "Tag and source version differ.");
  assert.equal(manifest.name, "deckflow");
  assert.equal(manifest.license, "MIT");
  assert.equal(manifest.version, source.version);
  assert.equal(
    manifest.repository?.url,
    "git+https://github.com/deckflow/deckflow.git",
  );
  assert.equal(manifest.repository?.directory, "packages/cli");
  assert.equal(manifest.bin?.deckflow, "dist/cli.js");
  assert.deepEqual(manifest.publishConfig, {
    registry: "https://registry.npmjs.org/",
    access: "public",
  });
}

// This package already exists. Only a valid package history can prove that
// the proposed version is new. Even a 404 on the package itself is an error.
export async function releasePlan(request = fetch) {
  const response = await request("https://registry.npmjs.org/deckflow", {
    redirect: "error",
    signal: AbortSignal.timeout(30_000),
  });
  assert.equal(
    response.status,
    200,
    `npm registry returned HTTP ${response.status}`,
  );
  const { name, versions, "dist-tags": tags } = await response.json();
  assert.equal(name, source.name);
  assert.ok(
    versions && typeof versions === "object" && !Array.isArray(versions),
  );
  assert.ok(tags?.latest && Object.hasOwn(versions, tags.latest));
  if (!Object.hasOwn(versions, source.version)) return "publish";
  const found = versions[source.version];
  assert.equal(found?.name, source.name);
  assert.equal(found?.version, source.version);
  return "exists";
}

if (import.meta.main) {
  const [tag, archive] = process.argv.slice(2);
  validatePackage(tag);
  if (archive) {
    const manifest = JSON.parse(
      execFileSync("tar", ["-xOzf", archive, "package/package.json"], {
        encoding: "utf8",
      }),
    );
    validatePackage(tag, manifest);
    const [major, minor, patch] = execFileSync("npm", ["--version"], {
      encoding: "utf8",
    })
      .trim()
      .split(".")
      .map(Number);
    assert.ok(
      major > 11 ||
        (major === 11 && (minor > 5 || (minor === 5 && patch >= 1))),
      "Trusted publishing needs npm 11.5.1 or later.",
    );
    console.log(await releasePlan());
  }
}
