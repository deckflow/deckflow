import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { releasePlan, validatePackage } from "../scripts/npm-release.mjs";

const manifest = JSON.parse(
  readFileSync(new URL("../package.json", import.meta.url), "utf8"),
);
const tag = `v${manifest.version}`;
const prior = { name: "deckflow", version: "0.3.0" };
const history = {
  name: manifest.name,
  "dist-tags": { latest: prior.version },
  versions: { [prior.version]: prior },
};
const response =
  (data, status = 200) =>
  async () =>
    Response.json(data, { status });

it("checks the tag and public manifest before any registry operation", () => {
  expect(() => validatePackage(tag)).not.toThrow();
  for (const bad of ["main", "vnext", "v0.0.0", tag + "-alpha"]) {
    expect(() => validatePackage(bad)).toThrow();
  }
  for (const override of [
    { name: "@deckflow/deckflow-cli" },
    { license: undefined },
    { version: "0.0.0" },
    { publishConfig: { registry: "https://npm.pkg.github.com" } },
    { repository: { ...manifest.repository, directory: "packages/sdk" } },
    {
      repository: {
        ...manifest.repository,
        url: "https://example.invalid/other.git",
      },
    },
  ]) {
    expect(() => validatePackage(tag, { ...manifest, ...override })).toThrow();
  }
});

it("publishes only a missing version in valid public history", async () => {
  await expect(releasePlan(response(history))).resolves.toBe("publish");
  const published = {
    ...history,
    versions: { ...history.versions, [manifest.version]: manifest },
  };
  await expect(releasePlan(response(published))).resolves.toBe("exists");
});

it.each([401, 403, 404, 429, 500, 503])(
  "stops on registry status %i",
  async (status) => {
    await expect(releasePlan(response({}, status))).rejects.toThrow(
      String(status),
    );
  },
);

it("stops on network failure and incomplete or inconsistent history", async () => {
  await expect(
    releasePlan(async () => {
      throw Error("offline");
    }),
  ).rejects.toThrow("offline");
  for (const invalid of [
    {},
    { ...history, name: "other" },
    { ...history, versions: {} },
    {
      ...history,
      versions: { ...history.versions, [manifest.version]: prior },
    },
  ]) {
    await expect(releasePlan(response(invalid))).rejects.toThrow();
  }
});
