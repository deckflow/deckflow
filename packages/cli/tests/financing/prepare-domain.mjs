// Optional, operator-only local preparation for the DeckBase domain test.
// Requires the three sibling worktrees and their installed development dependencies.
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { readFile, writeFile, mkdir } from "node:fs/promises";
import { createRequire } from "node:module";
import { join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { build } from "esbuild";

const target = process.argv[2];
if (!target || process.argv.length !== 3 || process.platform !== "darwin")
  throw Error("Usage on macOS: node prepare-domain.mjs NEW_DIRECTORY");
const root = resolve(target);
const here = fileURLToPath(new URL(".", import.meta.url));
const workspace = resolve(here, "../../../../..");
const service = createRequire(join(workspace, "deckbase/package.json"));
const worker = createRequire(join(workspace, "platform-slave/package.json"));
const { Presentation } = worker("@deckflow/presentation");
const sharp = service("sharp");
const JSZip = service("jszip");
execFileSync(process.execPath, [join(here, "generate.mjs"), root, "2026"]);
const operator = JSON.parse(
  await readFile(join(root, "operator.json"), "utf8"),
);
const directory = join(root, "assets");
await mkdir(directory);
const annotation = join(directory, "annotate.mjs");
await build({
  entryPoints: [
    join(workspace, "platform-slave/src/domain/utils/ir/pptx-annotate.ts"),
  ],
  bundle: true,
  platform: "node",
  format: "esm",
  outfile: annotation,
});
const { annotatePptxSlides } = await import(pathToFileURL(annotation).href);
const sources = [
  ...operator.cases.flatMap((c) => c.revisions),
  ...operator.controls.map((file, i) => ({
    file: "controls/" + file,
    page: i === 0 ? 15 : 14,
  })),
];
const thumbnails = [];
for (const { file, page } of sources) {
  const bytes = await readFile(join(root, file));
  const name = createHash("sha256").update(bytes).digest("hex");
  const presentation = new Presentation({
    readBreaksAndFields: true,
    readNotes: true,
    readEmbeddedObjects: true,
    readCharts: true,
  });
  await presentation.loadAsync(bytes);
  await presentation.loadSlideMasterAsync();
  await presentation.loadSlideLayoutAsync();
  await presentation.loadSlideAsync();
  const document = presentation.toJSON();
  if (document.slides.length !== 20) throw Error("Unexpected slide count");
  annotatePptxSlides(document.slides, []);
  const data = {
    format: "pptx",
    schemaVersion: "pptx.v1",
    source: { sha256: name, bytes: bytes.length },
    pages: document.slides.length,
    document,
    resources: [],
  };
  await writeFile(join(directory, name + ".json"), JSON.stringify(data));
  // Quick Look thumbnails use the first slide. Reorder only a disposable copy.
  const zip = await JSZip.loadAsync(bytes);
  const rel = "ppt/presentation.xml";
  const xml = await zip.file(rel).async("string");
  const ids = xml.match(/<p:sldId [^>]+\/>/g);
  if (ids?.length !== 20 || !ids[page - 1])
    throw Error("Unexpected OOXML page order");
  zip.file(
    rel,
    xml.replace(ids[page - 1], "").replace(ids[0], ids[page - 1] + ids[0]),
  );
  const copy = join(directory, name + ".pptx");
  await writeFile(copy, await zip.generateAsync({ type: "nodebuffer" }));
  thumbnails.push(copy);
}
execFileSync(
  "/usr/bin/qlmanage",
  ["-t", "-s", "1280", "-o", directory, ...thumbnails],
  { timeout: 120000, env: { HOME: root, TMPDIR: directory } },
);
for (const file of thumbnails)
  await sharp(file + ".png")
    .flatten({ background: "#fff" })
    .webp({ quality: 92 })
    .toFile(file.replace(/\.pptx$/, ".webp"));
console.log(
  "Prepared " +
    sources.length +
    " decks with parsed text and one original-page image each.",
);
