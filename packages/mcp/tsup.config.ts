import { defineConfig } from "tsup";

export default defineConfig({
  entry: {
    "entry/stdio": "src/entry/stdio.ts",
    "entry/http": "src/entry/http.ts",
    index: "src/index.ts",
  },
  format: ["esm"],
  target: "node20",
  platform: "node",
  clean: true,
  sourcemap: true,
  dts: false,
});
