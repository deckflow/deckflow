import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { beforeEach, expect, it, vi } from "vitest";

const { execFileSync } = vi.hoisted(() => ({
  execFileSync: vi.fn(),
}));
vi.mock("node:child_process", () => ({ execFileSync }));

const { version } = JSON.parse(
  readFileSync(new URL("../package.json", import.meta.url), "utf8"),
);
const tag = `v${version}`;
async function release(...flags) {
  const argv = process.argv;
  process.argv = [...argv.slice(0, 2), ...flags];
  try {
    await import("../scripts/release.mjs");
  } finally {
    process.argv = argv;
  }
}
let packedManifest;
let archiveDirectory;
let failPublish;

beforeEach(() => {
  vi.resetModules();
  execFileSync.mockReset();
  packedManifest = undefined;
  archiveDirectory = undefined;
  failPublish = false;
  execFileSync.mockImplementation((command, args, { cwd }) => {
    if (args.includes("--pack-destination")) {
      packedManifest = JSON.parse(
        readFileSync(join(cwd, "package.json"), "utf8"),
      );
      archiveDirectory = args[args.indexOf("--pack-destination") + 1];
      writeFileSync(join(archiveDirectory, "release.tgz"), "fixture");
    }
    if (args.includes("publish") && failPublish) throw Error("publish failed");
    return "";
  });
});

it.each([{ flags: [] }, { flags: ["--npm"] }])(
  "tags only after publishing to npm with $flags",
  async ({ flags }) => {
    await release(...flags);
    const calls = execFileSync.mock.calls;
    const publishIndex = calls.findIndex(([, args]) =>
      args.includes("publish"),
    );
    const tagIndex = calls.findIndex(
      ([command, args]) => command === "git" && args.length === 2,
    );
    expect(publishIndex).toBeGreaterThanOrEqual(0);
    expect(packedManifest.name).toBe("deckflow");
    expect(packedManifest.publishConfig).toEqual({
      registry: "https://registry.npmjs.org/",
      access: "public",
    });
    expect(calls[publishIndex][1]).toEqual(
      expect.arrayContaining([
        "--registry=https://registry.npmjs.org",
        "--access=public",
      ]),
    );
    expect(
      calls[publishIndex][1].some((arg) => arg.includes(":registry=")),
    ).toBe(false);
    expect(tagIndex).toBeGreaterThan(publishIndex);
    expect(calls[tagIndex][1]).toEqual(["tag", tag]);
    expect(archiveDirectory).toBeDefined();
    expect(existsSync(archiveDirectory)).toBe(false);
  },
);

it.each([
  { flags: ["--github"] },
  { flags: ["--dry-run"] },
  { flags: ["--npm", "--dry-run"] },
  { flags: ["--github", "--dry-run"] },
])("skips all tag operations with $flags", async ({ flags }) => {
  await release(...flags);
  expect(execFileSync.mock.calls.some(([command]) => command === "git")).toBe(
    false,
  );
  const [, args] = execFileSync.mock.calls.find(([, args]) =>
    args.includes("publish"),
  );
  if (flags.includes("--github")) {
    expect(packedManifest).toMatchObject({
      name: "@deckflow/deckflow-cli",
      version,
      publishConfig: { registry: "https://npm.pkg.github.com" },
    });
    expect(args).toContain("--registry=https://npm.pkg.github.com");
    expect(args).toContain("--@deckflow:registry=https://npm.pkg.github.com");
    expect(args).not.toContain("--access=public");
  } else {
    expect(args).toContain("--registry=https://registry.npmjs.org");
  }
  expect(args.includes("--dry-run")).toBe(flags.includes("--dry-run"));
  expect(existsSync(archiveDirectory)).toBe(false);
});

it("rejects conflicting targets before running any commands", async () => {
  await expect(release("--github", "--npm")).rejects.toThrow(/--github.*--npm/);
  expect(execFileSync).not.toHaveBeenCalled();
});

it("refuses an existing version tag before publishing", async () => {
  execFileSync.mockImplementation((command) =>
    command === "git" ? `${tag}\n` : "",
  );
  await expect(release()).rejects.toThrow(tag);
  expect(
    execFileSync.mock.calls.some(([, args]) => args.includes("publish")),
  ).toBe(false);
});

it("does not create a tag when publication fails and cleans the archive", async () => {
  failPublish = true;
  await expect(release()).rejects.toThrow("publish failed");
  expect(
    execFileSync.mock.calls.some(
      ([command, args]) => command === "git" && args.length === 2,
    ),
  ).toBe(false);
  expect(archiveDirectory).toBeDefined();
  expect(existsSync(archiveDirectory)).toBe(false);
});
