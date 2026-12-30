import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { parentPort, workerData } from "node:worker_threads";
import { initDeckProbe, probe } from "deckprobe";

const { path, name, pdf, bytes, sha256 } = workerData;
await initDeckProbe(readFileSync(new URL("./deckprobe.wasm", import.meta.url)));
const data = readFileSync(path);
if (
  data.length === bytes &&
  createHash("sha256").update(data).digest("hex") === sha256
) {
  parentPort!.postMessage(
    await probe(data, {
      name,
      sourceKind: "local_file",
      level: "metadata",
      targets: pdf ? ["@summary", "page_count"] : ["@summary"],
      optionalTargets: ["document.created_at", "document.modified_at"],
      budget: { timeoutMs: 5000 },
    }),
  );
}
