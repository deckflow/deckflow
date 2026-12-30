import { Worker } from "node:worker_threads";
import type { ProbeResult } from "deckprobe";

const supported = new Set(
  "pdf docx docm dotx dotm xlsx xlsm xltx xltm xlsb pptx pptm ppsx ppsm potx potm doc xls ppt key numbers pages".split(
    " ",
  ),
);
// Version 1 of the upload API only accepts this collector for client-side probes.
const base = { version: 1, collector: "browser" } as const;
const unavailable = (reason: string) => ({
  ...base,
  status: "unavailable",
  reason,
});

export async function probeDocument(
  path: string,
  name: string,
  bytes: number,
  sha256: string,
): Promise<Record<string, unknown>> {
  const extension = name.split(".").pop()!.toLowerCase();
  if (!supported.has(extension)) return unavailable("unsupported");
  if (bytes > 64 * 1024 ** 2) return unavailable("inputTooLarge");
  try {
    const worker = new Worker(new URL("./probe-worker.mjs", import.meta.url), {
      workerData: { path, name, pdf: extension === "pdf", bytes, sha256 },
    });
    let timer: NodeJS.Timeout | undefined;
    try {
      return await new Promise<Record<string, unknown>>((resolve) => {
        timer = setTimeout(() => resolve(unavailable("timeout")), 10_000);
        const failed = () => resolve(unavailable("initializationFailed"));
        worker.once("error", failed);
        worker.once("exit", failed);
        worker.once("message", (report: ProbeResult) => {
          const metadata =
            report.status === "error"
              ? { ...unavailable("probeFailed"), report }
              : { ...base, status: report.status, report };
          resolve(
            Buffer.byteLength(JSON.stringify(metadata)) > 256 * 1024
              ? unavailable("reportTooLarge")
              : metadata,
          );
        });
      });
    } finally {
      clearTimeout(timer);
      await worker.terminate();
    }
  } catch {
    return unavailable("initializationFailed");
  }
}
