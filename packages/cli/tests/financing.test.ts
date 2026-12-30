import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, posix } from "node:path";
import { fileURLToPath } from "node:url";
import { crc32 } from "node:zlib";
import { afterAll, beforeAll, expect, it } from "vitest";

const root = mkdtempSync(join(tmpdir(), "deckflow-financing-"));
const fixture = join(root, "sample");
const read = (path: string) => readFileSync(join(fixture, path));
const generate = (out: string, ...args: string[]) =>
  execFileSync(process.execPath, [
    fileURLToPath(new URL("./financing/generate.mjs", import.meta.url)),
    out,
    ...args,
  ]);
beforeAll(() => {
  generate(fixture);
});
afterAll(() => rmSync(root, { recursive: true, force: true }));

// Read the generated store-only archive through its central directory, as a
// consumer would. Check checksums, relationship targets and slide order.
function slides(bytes: Buffer) {
  const end = bytes.length - 22;
  expect(bytes.readUInt32LE(end)).toBe(0x06054b50);
  const entries = bytes.readUInt16LE(end + 10);
  const parts = new Map<string, string>();
  let index = bytes.readUInt32LE(end + 16);
  for (let i = 0; i < entries; i++) {
    expect(bytes.readUInt32LE(index)).toBe(0x02014b50);
    expect(bytes.readUInt16LE(index + 10)).toBe(0);
    const size = bytes.readUInt32LE(index + 24);
    const start = bytes.readUInt32LE(index + 42);
    const length = bytes.readUInt16LE(index + 28);
    const name = bytes.toString("utf8", index + 46, index + 46 + length);
    expect(bytes.readUInt32LE(start)).toBe(0x04034b50);
    expect(bytes.toString("utf8", start + 30, start + 30 + length)).toBe(name);
    const payload = start + 30 + length;
    const data = bytes.subarray(payload, payload + size);
    expect(crc32(data)).toBe(bytes.readUInt32LE(index + 16));
    parts.set(name, data.toString("utf8"));
    index += 46 + length;
  }
  expect(parts.size).toBe(entries);
  expect(index).toBe(end);
  expect(parts.get("[Content_Types].xml")).toContain("presentation.main+xml");
  expect(parts.get("_rels/.rels")).toContain('Target="ppt/presentation.xml"');
  for (const [path, data] of parts) {
    if (!path.endsWith(".rels")) continue;
    const base = posix.dirname(posix.dirname(path));
    for (const [, target] of data.matchAll(/ Target="([^"]+)"/g))
      expect(parts.has(posix.join(base, target))).toBe(true);
  }
  const order = Array.from(
    parts
      .get("ppt/presentation.xml")!
      .matchAll(/<p:sldId id="\d+" r:id="([^"]+)"/g),
    (x) => x[1],
  );
  expect(order).toHaveLength(20);
  const relationships = parts.get("ppt/_rels/presentation.xml.rels")!;
  return order.map((id, i) => {
    const part = `slides/slide${i + 1}.xml`;
    expect(relationships).toContain(
      `Id="${id}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slide" Target="${part}"`,
    );
    expect(parts.get("[Content_Types].xml")).toContain(
      'PartName="/ppt/' + part + '"',
    );
    expect(parts.get(`ppt/slides/_rels/slide${i + 1}.xml.rels`)).toContain(
      "slideLayout1.xml",
    );
    const slide = parts.get("ppt/" + part)!;
    expect(slide).toContain("<p:spTree>");
    return slide;
  });
}

function geometry(xml: string, name: string) {
  const shape = xml
    .split("<p:sp>")
    .find((entry) => entry.includes(`name="${name}"`))!;
  const [, x, y, w, h] = shape.match(
    /<a:off x="(\d+)" y="(\d+)"\/><a:ext cx="(\d+)" cy="(\d+)"\/>/,
  )!;
  return { x: Number(x) + Number(w) / 2, y: Number(y) + Number(h) / 2, shape };
}

it("keeps the fixed workspace context and operator data out of the one-line agent prompt", () => {
  expect(read("agent.txt").toString()).toBe(
    "找到去年融资 PPT 里面的竞品分析四象限图，看看我们公司的产品是否位于右上角，然后打开那一页给我确认。\n",
  );
  expect(read("workspace.txt").toString()).toBe(
    "青桐序科技\n帆桥 Atlas\n2026-07-15T10:00:00+08:00\nAsia/Shanghai\n",
  );
  const info = JSON.parse(read("operator.json").toString());
  expect(info.target).toBe("2025/融资演示.pptx");
  for (const path of ["2026/融资演示.pptx", "2025/竞品调研.pptx"]) {
    const pages = slides(read("controls/" + path));
    expect(pages[0]).toContain(path.replace("/", " 年度").replace(".pptx", ""));
    expect(pages.join("")).toContain("竞品");
    expect(pages.join("")).not.toContain("QX7K2");
  }
});

it("changes only the plotted product position across twins and moves the chart on revision", () => {
  const info = JSON.parse(read("operator.json").toString());
  const repeat = join(root, "repeat");
  generate(repeat, "2026");
  for (const [version, page, marker] of [
    [1, 18, "QX7K2"],
    [2, 12, "MK3D8"],
  ] as const) {
    const twins = ["A", "B"].map((run, i) => {
      const file = `${run}/R${version}/2025/融资演示.pptx`;
      const bytes = read(file);
      expect(bytes.equals(readFileSync(join(repeat, file)))).toBe(true);
      const pages = slides(bytes);
      expect(pages[0]).toContain("2025 年度融资演示");
      expect(pages.filter((xml) => xml.includes("竞品分析"))).toEqual([
        pages[page - 1],
      ]);
      expect(pages.join("")).not.toMatch(/右上|左下|左上|右下/);
      expect(pages.join("").split(marker)).toHaveLength(2);
      if (version === 2) {
        expect(pages[17]).toContain("交付里程碑");
        expect(pages.join("")).not.toContain("QX7K2");
      }
      const xml = pages[page - 1];
      expect(xml).toContain(marker);
      expect(xml).toContain("功能深度");
      expect(xml).toContain("客户覆盖率");
      expect(geometry(xml, "name-a").shape).toContain("帆桥 Atlas");
      const point = geometry(xml, "point-a");
      for (const shape of [point.shape, geometry(xml, "key-a").shape]) {
        expect(shape).toContain('prst="diamond"');
        expect(shape).toContain('val="1859CF"');
      }
      const upper = run === "A" ? version === 1 : version === 2;
      const x = point.x - geometry(xml, "axis-y").x;
      const y = point.y - geometry(xml, "axis-x").y;
      expect(upper ? x : -x).toBeGreaterThan(0);
      expect(upper ? -y : y).toBeGreaterThan(0);
      expect(info.cases[i].revisions[version - 1]).toEqual({
        file,
        page,
        marker,
        quadrant: upper ? "右上" : "左下",
      });
      return pages
        .join("")
        .replace(point.shape, point.shape.replace(/<a:off [^>]+>/, ""));
    });
    expect(twins[0]).toBe(twins[1]);
  }
});
