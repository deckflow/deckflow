import { describe, expect, it } from "vitest";

import { inferCompressType, inferConvertorType } from "../../src/core/tasks.js";

describe("inferConvertorType", () => {
  const cases: Array<[string, string, string]> = [
    ["a.pptx", "image", "convertor.ppt2image"],
    ["a.ppt", "pdf", "convertor.ppt2pdf"],
    ["a.ppt", "pptx", "convertor.ppt2pptx"],
    ["a.pptx", "video", "convertor.ppt2video"],
    ["a.pdf", "image", "convertor.pdf2image"],
    ["a.key", "image", "convertor.keynote2image"],
    ["a.key", "html", "convertor.keynote2html"],
    ["a.key", "pdf", "convertor.keynote2pdf"],
    ["a.doc", "pdf", "convertor.doc2pdf"],
    ["a.docx", "pdf", "convertor.doc2pdf"],
    ["A.PPTX", "image", "convertor.ppt2image"],
  ];
  it.each(cases)("%s → %s = %s", (file, target, expected) => {
    expect(inferConvertorType(file, target)).toBe(expected);
  });

  it("不支持的源类型报错", () => {
    expect(() => inferConvertorType("a.txt", "pdf")).toThrow(/Unsupported source file type/);
  });

  it("不支持的组合报错并给出合法矩阵", () => {
    expect(() => inferConvertorType("a.pdf", "pptx")).toThrow(/Valid combinations/);
    expect(() => inferConvertorType("a.pptx", "html")).toThrow(/Valid combinations/);
  });
});

describe("inferCompressType", () => {
  it("视频扩展名 → video.compress", () => {
    expect(inferCompressType("movie.mp4")).toBe("video.compress");
    expect(inferCompressType("clip.MOV")).toBe("video.compress");
  });
  it("其他 → file.compress", () => {
    expect(inferCompressType("deck.pptx")).toBe("file.compress");
  });
});
