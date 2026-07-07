import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { inlineContentToFile, resolveFileInputs } from "../../src/core/files.js";

const cfg = { allowLocalFiles: true, downloadMaxBytes: 1024 * 1024, downloadTimeoutMs: 5000 };

let dir: string;
beforeEach(async () => {
  dir = await mkdtemp(join(tmpdir(), "deckflow-test-"));
});
afterEach(async () => {
  await rm(dir, { recursive: true, force: true });
});

describe("resolveFileInputs", () => {
  it("解析 fileId: 前缀", async () => {
    const out = await resolveFileInputs(["fileId:F123", "fileId: F456 "], cfg);
    expect(out.fileIds).toEqual(["F123", "F456"]);
    expect(out.localFiles).toBeUndefined();
    await out.cleanup();
  });

  it("解析本地文件路径", async () => {
    const path = join(dir, "deck.pptx");
    await writeFile(path, "fake");
    const out = await resolveFileInputs([path], cfg);
    expect(out.localFiles).toEqual([{ path, name: "deck.pptx" }]);
    await out.cleanup();
  });

  it("本地文件不存在时报错", async () => {
    await expect(resolveFileInputs([join(dir, "missing.pptx")], cfg)).rejects.toThrow(/does not exist/);
  });

  it("fileId 与本地路径混用时报错", async () => {
    const path = join(dir, "deck.pptx");
    await writeFile(path, "fake");
    await expect(resolveFileInputs(["fileId:F1", path], cfg)).rejects.toThrow(/cannot be mixed/);
  });

  it("allowLocalFiles=false 时拒绝本地路径", async () => {
    const path = join(dir, "deck.pptx");
    await writeFile(path, "fake");
    await expect(resolveFileInputs([path], { ...cfg, allowLocalFiles: false })).rejects.toThrow(
      /Local file paths are not allowed/,
    );
  });

  it("空 fileId 报错", async () => {
    await expect(resolveFileInputs(["fileId:"], cfg)).rejects.toThrow(/Invalid fileId/);
  });
});

describe("inlineContentToFile", () => {
  it("把内联内容落成临时文件并可清理", async () => {
    const out = await inlineContentToFile("# hello", "content.md");
    expect(out.localFiles).toHaveLength(1);
    const file = out.localFiles![0];
    expect(file.name).toBe("content.md");
    expect(await readFile(file.path, "utf8")).toBe("# hello");
    await out.cleanup();
    await expect(readFile(file.path, "utf8")).rejects.toThrow();
  });
});
