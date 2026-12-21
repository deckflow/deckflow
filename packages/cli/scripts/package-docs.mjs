import {
  copyFileSync,
  constants,
  existsSync,
  lstatSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  rmdirSync,
  unlinkSync,
} from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const pkg = fileURLToPath(new URL("../", import.meta.url));
const root = join(pkg, "../..");
const files = [
  "README.md",
  "README.zh-CN.md",
  "LICENSE",
  ...readdirSync(join(root, "docs"))
    .filter((name) => name.endsWith(".md"))
    .map((name) => join("docs", name)),
];

// Keep a single source for the GitHub and CLI guides. Never overwrite unrelated
// files and never clean up an edited copy after an interrupted build.
if (process.argv[2] === "stage") {
  for (const file of [...files, "docs"]) {
    if (existsSync(join(pkg, file)))
      throw Error("Already exists in package: " + file);
  }
  mkdirSync(join(pkg, "docs"));
  for (const file of files)
    copyFileSync(join(root, file), join(pkg, file), constants.COPYFILE_EXCL);
} else if (process.argv[2] === "clean") {
  if (!lstatSync(join(pkg, "docs")).isDirectory())
    throw Error("Expected a staged docs directory");
  for (const file of files) {
    const staged = join(pkg, file);
    if (
      !lstatSync(staged).isFile() ||
      !readFileSync(staged).equals(readFileSync(join(root, file)))
    ) {
      throw Error("Preserving changed file: " + file);
    }
  }
  for (const file of files) unlinkSync(join(pkg, file));
  rmdirSync(join(pkg, "docs"));
} else throw Error("Expected stage or clean");
