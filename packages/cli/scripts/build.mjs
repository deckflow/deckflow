import "./contracts.mjs";
import { build } from "esbuild";
import { chmod, copyFile, mkdtemp, rm } from "node:fs/promises";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { pathToFileURL } from "node:url";
const options = {
  bundle: true,
  loader: { ".wasm": "binary" },
  platform: "node",
  format: "esm",
  target: "node18",
  banner: {
    js: '#!/usr/bin/env node\nimport { createRequire } from "node:module";\nconst require = createRequire(import.meta.url);',
  },
  define: {
    __VERSION__: JSON.stringify(
      JSON.parse(
        await (
          await import("node:fs/promises")
        ).readFile("package.json", "utf8"),
      ).version,
    ),
  },
};
await build({
  ...options,
  entryPoints: ["src/cli.ts"],
  outfile: "dist/cli.js",
});
await chmod("dist/cli.js", 0o755);
const resolve = createRequire(import.meta.url).resolve;
await copyFile(resolve("@jsquash/webp/LICENSE"), "dist/LICENSE.jsquash-webp");
await copyFile(
  join(dirname(resolve("fflate/package.json")), "LICENSE"),
  "dist/LICENSE.fflate",
);

const scratch = await mkdtemp(join(tmpdir(), "deckflow-build-"));
try {
  const outfile = join(scratch, "completions.mjs");
  await build({
    ...options,
    entryPoints: ["scripts/completions.mjs"],
    outfile,
  });
  await import(pathToFileURL(outfile).href);
} finally {
  await rm(scratch, { recursive: true, force: true });
}
