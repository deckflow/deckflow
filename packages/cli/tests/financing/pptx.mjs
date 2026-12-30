import { crc32 } from "node:zlib";

// Small, deterministic, uncompressed ZIP for the OOXML parts in this fixture.
// Paths are internal ASCII constants. Every entry uses 1980-01-01, 00:00.
function archive(parts) {
  const files = [];
  const directory = [];
  let offset = 0;
  for (const [path, xml] of Object.entries(parts)) {
    const name = Buffer.from(path);
    const data = Buffer.from(xml);
    const local = Buffer.alloc(30);
    local.writeUInt32LE(0x04034b50);
    local.writeUInt16LE(20, 4);
    local.writeUInt16LE(33, 12);
    local.writeUInt32LE(crc32(data), 14);
    local.writeUInt32LE(data.length, 18);
    local.writeUInt32LE(data.length, 22);
    local.writeUInt16LE(name.length, 26);
    const entry = Buffer.alloc(46);
    entry.writeUInt32LE(0x02014b50);
    entry.writeUInt16LE(20, 4);
    local.copy(entry, 6, 4);
    entry.writeUInt32LE(offset, 42);
    files.push(local, name, data);
    directory.push(entry, name);
    offset += local.length + name.length + data.length;
  }
  const central = Buffer.concat(directory);
  const end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50);
  end.writeUInt16LE(directory.length / 2, 8);
  end.writeUInt16LE(directory.length / 2, 10);
  end.writeUInt32LE(central.length, 12);
  end.writeUInt32LE(offset, 16);
  return Buffer.concat([...files, central, end]);
}

const ns = "http://schemas.openxmlformats.org";
const office = ns + "/officeDocument/2006/relationships";
const xmlns = `xmlns:p="${ns}/presentationml/2006/main" xmlns:a="${ns}/drawingml/2006/main" xmlns:r="${office}"`;
const tree =
  '<p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr><p:grpSpPr/>';
const rels = (...links) =>
  `<Relationships xmlns="${ns}/package/2006/relationships">${links
    .map(
      ([type, target], i) =>
        `<Relationship Id="rId${i + 1}" Type="${type.startsWith("http") ? type : office + "/" + type}" Target="${target}"/>`,
    )
    .join("")}</Relationships>`;
const emu = (n) => n * 9525;
const escape = (value) =>
  value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
const fonts =
  '<a:latin typeface="Arial"/><a:ea typeface="Microsoft YaHei"/><a:cs typeface="Arial"/>';
const fill = (color) =>
  color
    ? `<a:solidFill><a:srgbClr val="${color}"/></a:solidFill>`
    : "<a:noFill/>";

// All coordinates are on a 1280 x 720 canvas. Text stays native and searchable.
export function slide(paint) {
  const shapes = [];
  function shape(name, kind, x, y, width, height, color, body = "") {
    shapes.push(
      `<p:sp><p:nvSpPr><p:cNvPr id="${shapes.length + 2}" name="${name}"/><p:cNvSpPr/><p:nvPr/></p:nvSpPr>` +
        `<p:spPr><a:xfrm><a:off x="${emu(x)}" y="${emu(y)}"/><a:ext cx="${emu(width)}" cy="${emu(height)}"/></a:xfrm>` +
        `<a:prstGeom prst="${kind}"><a:avLst/></a:prstGeom>${fill(color)}<a:ln><a:noFill/></a:ln></p:spPr>${body}</p:sp>`,
    );
  }
  function text(name, value, x, y, width, height, size, color, bold = false) {
    shape(
      name,
      "rect",
      x,
      y,
      width,
      height,
      null,
      '<p:txBody><a:bodyPr wrap="none" lIns="0" rIns="0" tIns="0" bIns="0" anchor="ctr"/><a:lstStyle/><a:p>' +
        `<a:r><a:rPr lang="zh-CN" sz="${size * 75}" b="${Number(bold)}">${fill(color)}${fonts}</a:rPr><a:t>${escape(value)}</a:t></a:r></a:p></p:txBody>`,
    );
  }
  paint({ shape, text });
  return `<p:sld ${xmlns}><p:cSld><p:spTree>${tree}${shapes.join("")}</p:spTree></p:cSld><p:clrMapOvr><a:masterClrMapping/></p:clrMapOvr></p:sld>`;
}

const palette = {
  dk1: "122D48",
  lt1: "FFFFFF",
  dk2: "354F67",
  lt2: "F0F5FA",
  accent1: "1859CF",
  accent2: "079488",
  accent3: "DB681B",
  accent4: "6240A3",
  accent5: "517222",
  accent6: "A34563",
  hlink: "1859CF",
  folHlink: "6240A3",
};
const themeFill = '<a:solidFill><a:schemeClr val="phClr"/></a:solidFill>';
const theme = `<a:theme xmlns:a="${ns}/drawingml/2006/main" name="Studio"><a:themeElements>
<a:clrScheme name="Studio">${Object.entries(palette)
  .map(([key, color]) => `<a:${key}><a:srgbClr val="${color}"/></a:${key}>`)
  .join("")}</a:clrScheme>
<a:fontScheme name="Studio"><a:majorFont>${fonts}</a:majorFont><a:minorFont>${fonts}</a:minorFont></a:fontScheme>
<a:fmtScheme name="Studio"><a:fillStyleLst>${themeFill.repeat(3)}</a:fillStyleLst>
<a:lnStyleLst>${`<a:ln w="9525">${themeFill}</a:ln>`.repeat(3)}</a:lnStyleLst>
<a:effectStyleLst>${"<a:effectStyle><a:effectLst/></a:effectStyle>".repeat(3)}</a:effectStyleLst>
<a:bgFillStyleLst>${themeFill.repeat(3)}</a:bgFillStyleLst></a:fmtScheme></a:themeElements></a:theme>`;

export function presentation(title, year, slides) {
  const paths = slides.map((_, i) => `slides/slide${i + 1}.xml`);
  const types = {
    "ppt/presentation.xml": "presentation.main",
    "ppt/slideMasters/slideMaster1.xml": "slideMaster",
    "ppt/slideLayouts/slideLayout1.xml": "slideLayout",
    ...Object.fromEntries(paths.map((path) => ["ppt/" + path, "slide"])),
  };
  const parts = {
    "[Content_Types].xml": `<Types xmlns="${ns}/package/2006/content-types">
<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
<Default Extension="xml" ContentType="application/xml"/>
<Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/>
<Override PartName="/ppt/theme/theme1.xml" ContentType="application/vnd.openxmlformats-officedocument.theme+xml"/>
${Object.entries(types)
  .map(
    ([path, type]) =>
      `<Override PartName="/${path}" ContentType="application/vnd.openxmlformats-officedocument.presentationml.${type}+xml"/>`,
  )
  .join("")}</Types>`,
    "_rels/.rels": rels(
      ["officeDocument", "ppt/presentation.xml"],
      [
        ns + "/package/2006/relationships/metadata/core-properties",
        "docProps/core.xml",
      ],
    ),
    "docProps/core.xml": `<cp:coreProperties xmlns:cp="${ns}/package/2006/metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:dcterms="http://purl.org/dc/terms/" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"><dc:title>${escape(title)}</dc:title><dc:creator>DeckFlow Test</dc:creator><dcterms:created xsi:type="dcterms:W3CDTF">${year}-04-10T00:00:00Z</dcterms:created></cp:coreProperties>`,
    "ppt/presentation.xml": `<p:presentation ${xmlns}>
<p:sldMasterIdLst><p:sldMasterId id="2147483648" r:id="rId1"/></p:sldMasterIdLst>
<p:sldIdLst>${paths.map((_, i) => `<p:sldId id="${256 + i}" r:id="rId${i + 2}"/>`).join("")}</p:sldIdLst>
<p:sldSz cx="${emu(1280)}" cy="${emu(720)}" type="screen16x9"/><p:notesSz cx="6858000" cy="9144000"/></p:presentation>`,
    "ppt/_rels/presentation.xml.rels": rels(
      ["slideMaster", "slideMasters/slideMaster1.xml"],
      ...paths.map((path) => ["slide", path]),
    ),
    "ppt/slideMasters/slideMaster1.xml": `<p:sldMaster ${xmlns}><p:cSld><p:spTree>${tree}</p:spTree></p:cSld>
<p:clrMap bg1="lt1" tx1="dk1" bg2="lt2" tx2="dk2" accent1="accent1" accent2="accent2" accent3="accent3" accent4="accent4" accent5="accent5" accent6="accent6" hlink="hlink" folHlink="folHlink"/>
<p:sldLayoutIdLst><p:sldLayoutId id="2147483649" r:id="rId1"/></p:sldLayoutIdLst></p:sldMaster>`,
    "ppt/slideMasters/_rels/slideMaster1.xml.rels": rels(
      ["slideLayout", "../slideLayouts/slideLayout1.xml"],
      ["theme", "../theme/theme1.xml"],
    ),
    "ppt/slideLayouts/slideLayout1.xml": `<p:sldLayout ${xmlns} type="blank" preserve="1"><p:cSld name="Blank"><p:spTree>${tree}</p:spTree></p:cSld><p:clrMapOvr><a:masterClrMapping/></p:clrMapOvr></p:sldLayout>`,
    "ppt/slideLayouts/_rels/slideLayout1.xml.rels": rels([
      "slideMaster",
      "../slideMasters/slideMaster1.xml",
    ]),
    "ppt/theme/theme1.xml": theme,
  };
  slides.forEach((xml, i) => {
    parts["ppt/" + paths[i]] = xml;
    parts[`ppt/slides/_rels/slide${i + 1}.xml.rels`] = rels([
      "slideLayout",
      "../slideLayouts/slideLayout1.xml",
    ]);
  });
  return archive(parts);
}
