import { createHash } from "node:crypto";
import { extname } from "node:path";
import decoder from "@jsquash/webp/codec/dec/webp_dec.js";
import encoder from "@jsquash/webp/codec/enc/webp_enc.js";
import { defaultOptions } from "@jsquash/webp/meta.js";
import decoding from "@jsquash/webp/codec/dec/webp_dec.wasm";
import encoding from "@jsquash/webp/codec/enc/webp_enc.wasm";
import { type Context, usage, integer, unsupported } from "./core.js";
import { t } from "./i18n.mjs";
import { availablePath, writePreview } from "./preview.js";
import type { Options } from "./runtime.js";

type Frame = { bytes: Buffer; width: number; height: number };
type Tile = { page: number; artifact_id: string; item_id?: string };
export const inputLimit = 64 * 1024 * 1024;
const digits = [
  0b111101101101111, 0b010110010010111, 0b111001111100111, 0b111001111001111,
  0b101101111001001, 0b111100111001111, 0b111100111101111, 0b111001001001001,
  0b111101111101111, 0b111101111001111,
];

export function checkGrid(ctx: Context, o: Options) {
  const match = /^([1-9]|10)x([1-9]|10)$/.exec(o.grid ?? "");
  if (
    !match ||
    !o.pages ||
    !/^[1-9]\d{0,8}-[1-9]\d{0,8}$/.test(o.pages) ||
    o.cursor !== undefined ||
    o.page !== undefined ||
    !o.output ||
    extname(o.output).toLowerCase() !== ".webp" ||
    o.url
  )
    throw usage("--pages N-M --grid COLSxROWS --output FILE.webp");
  const [cols, rows] = [Number(match[1]), Number(match[2])];
  const [from, to] = o.pages.split("-").map(Number);
  if (
    to < from ||
    to - from + 1 > Math.min(integer(o.limit ?? "50", 1, 100), cols * rows)
  )
    throw usage(t("选区超过概览容量，请缩小页码范围"));
  const cellWidth = Math.min(480, Math.floor(1280 / cols));
  const cellHeight = Math.min(
    Math.ceil((cellWidth * 9) / 16) + 32,
    Math.floor(1280 / rows),
  );
  return {
    from,
    to,
    cols,
    rows,
    cellWidth,
    cellHeight,
    width: cols * cellWidth,
    height: rows * cellHeight,
    path: ctx.path(o.output),
  };
}
type Grid = ReturnType<typeof checkGrid>;
type RGB = readonly [number, number, number];

function canvas(grid: Grid) {
  const { width, height, cellWidth, cellHeight } = grid;
  const pixels = new Uint8Array(width * height * 4);
  function dot(x: number, y: number, r: number, g: number, b: number) {
    const i = (width * y + x) * 4;
    pixels[i] = r;
    pixels[i + 1] = g;
    pixels[i + 2] = b;
    pixels[i + 3] = 255;
  }
  for (let i = 0; i < pixels.length; i += 4) {
    pixels[i] = 22;
    pixels[i + 1] = 31;
    pixels[i + 2] = 46;
    pixels[i + 3] = 255;
  }
  function label(x: number, y: number, page: number, missing: boolean) {
    const color: RGB = missing ? [255, 151, 129] : [228, 237, 248];
    for (const ch of String(page)) {
      const bits = digits[Number(ch)];
      for (let i = 0; i < 15; i++)
        if (bits & (1 << (14 - i))) {
          for (let dx = 0; dx < 2; dx++)
            for (let dy = 0; dy < 2; dy++)
              dot(
                x + (i % 3) * 2 + dx,
                y + Math.floor(i / 3) * 2 + dy,
                ...color,
              );
        }
      x += 8;
    }
  }
  function paint(left: number, top: number, page: number, image?: ImageData) {
    const innerW = cellWidth - 12,
      innerH = cellHeight - 30;
    label(left + 6, top + cellHeight - 17, page, !image);
    if (!image) {
      for (let y = 0; y < innerH; y++)
        for (let x = 0; x < innerW; x++) {
          const border =
            x === 0 || y === 0 || x === innerW - 1 || y === innerH - 1;
          const cross =
            Math.abs(x / innerW - y / innerH) < 0.007 ||
            Math.abs(x / innerW + y / innerH - 1) < 0.007;
          if (border || cross) dot(left + 6 + x, top + 6 + y, 159, 87, 81);
        }
      return;
    }
    const { width: w, height: h, data } = image;
    const scale = Math.min(innerW / w, innerH / h);
    const tw = Math.max(1, Math.round(w * scale)),
      th = Math.max(1, Math.round(h * scale));
    const dx = left + 6 + Math.floor((innerW - tw) / 2),
      dy = top + 6 + Math.floor((innerH - th) / 2);
    // Sample at pixel centres, retaining the source aspect ratio.
    for (let y = 0; y < th; y++) {
      const sy = Math.min(h - 1, Math.max(0, ((y + 0.5) * h) / th - 0.5));
      const y0 = Math.floor(sy),
        y1 = Math.min(y0 + 1, h - 1),
        fy = sy - y0;
      for (let x = 0; x < tw; x++) {
        const sx = Math.min(w - 1, Math.max(0, ((x + 0.5) * w) / tw - 0.5));
        const x0 = Math.floor(sx),
          x1 = Math.min(w - 1, x0 + 1),
          fx = sx - x0;
        function channel(c: number) {
          const upper =
            data[(y0 * w + x0) * 4 + c] * (1 - fx) +
            data[(y0 * w + x1) * 4 + c] * fx;
          const lower =
            data[(y1 * w + x0) * 4 + c] * (1 - fx) +
            data[(y1 * w + x1) * 4 + c] * fx;
          return upper * (1 - fy) + lower * fy;
        }
        const alpha = channel(3) / 255;
        const paper = 255 * (1 - alpha);
        dot(
          dx + x,
          dy + y,
          channel(0) * alpha + paper,
          channel(1) * alpha + paper,
          channel(2) * alpha + paper,
        );
      }
    }
  }
  return { paint, pixels };
}

export async function makeGrid<T extends Tile>(
  ctx: Context,
  grid: Grid,
  tiles: T[],
  load: (tile: T, remaining: number) => Promise<Frame>,
) {
  const { cols, rows, from, to, width, height, cellWidth, cellHeight, path } =
    grid;
  await availablePath(path);
  const byPage = new Map(tiles.map((tile) => [tile.page, tile]));
  const cells = Array.from({ length: to - from + 1 }, (_, i) => {
    const page = from + i;
    const source = byPage.get(page);
    return {
      page,
      column: (i % cols) + 1,
      row: Math.floor(i / cols) + 1,
      missing: !source,
      artifact_id: source?.artifact_id,
      item_id: source?.item_id,
    };
  });
  const result = {
    derived: true,
    columns: cols,
    rows,
    width,
    height,
    cells,
    mime_type: "image/webp",
  };
  if (ctx.opts.dryRun) return { ...result, planned_path: path };
  const { paint, pixels } = canvas(grid);
  const decode = await decoder({
    noInitialRun: true,
    ...{ wasmBinary: decoding },
  });
  let transferred = 0;
  for (const cell of cells) {
    const tile = byPage.get(cell.page);
    const x = (cell.column - 1) * cellWidth,
      y = (cell.row - 1) * cellHeight;
    if (!tile) {
      paint(x, y, cell.page);
      continue;
    }
    const frame = await load(tile, inputLimit - transferred);
    transferred += frame.bytes.length;
    const image = decode.decode(new Uint8Array(frame.bytes));
    if (!image || image.width !== frame.width || image.height !== frame.height)
      throw unsupported("WebP");
    paint(x, y, cell.page, image);
  }
  const encode = await encoder({
    noInitialRun: true,
    ...{ wasmBinary: encoding },
  });
  const encoded = encode.encode(pixels, width, height, {
    ...defaultOptions,
    quality: 88,
    low_memory: 1,
  });
  if (!encoded) throw unsupported("WebP");
  const bytes = Buffer.from(encoded);
  await writePreview(path, bytes);
  return {
    ...result,
    local_path: path,
    bytes: bytes.length,
    sha256: createHash("sha256").update(bytes).digest("hex"),
    source_bytes: transferred,
  };
}
