import type { Command } from "commander";
import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { type Context, integer, usage } from "./core.js";
import { t } from "./i18n.mjs";
import { project } from "./projection.js";
import { invalidReadCursor, readCursorPayload } from "./read-cursor.js";
import type { Options } from "./runtime.js";

export const budgetFlags = ["--max-chars", "--max-bytes", "--max-tokens"];
const keys = ["maxChars", "maxBytes", "maxTokens"] as const;
export function budgetOptions(c: Command) {
  if (!["cat", "search", "grep"].includes(c.name())) return;
  c.option("--max-chars <n>", t("限制 JSON 正文或证据的 Unicode 码点数"))
    .option("--max-bytes <n>", t("限制 JSON 正文或证据的 UTF-8 字节数"))
    .option(
      "--max-tokens <n>",
      t("限制正文或证据的估算 token 数，每个 UTF-8 字节计 1"),
    );
}

type Position = {
  page?: string;
  index: number;
  offset: number;
  chars: number;
  digest?: string;
};
type Evidence = {
  file_id?: string;
  revision_id?: string;
  location?: unknown;
  hit_id?: string;
  snippet?: string | null;
  matched_text?: string;
};
type Result = {
  source?: string;
  provenance?: { snapshot?: string };
  text?: string;
  content?: unknown;
  file_id?: string;
  revision_id?: string;
  snapshot?: string;
  coverage?: { offset: number };
  items?: Evidence[];
  next_cursor?: string | null;
  truncated?: boolean;
  dry_run?: boolean;
};

// An inner cursor advances between source pages. Partial reads replay only
// the current page with fresh authorization and verify its exact contents.
export async function budgetRead(
  ctx: Context,
  name: string,
  args: string[],
  o: Options,
  run: (ctx: Context, args: string[], o: Options) => Promise<unknown>,
) {
  const selected = keys.filter((k) => o[k] !== undefined);
  if (!selected.length) return;
  const cat = name === "cat";
  if (cat && args.flat().length > 1)
    throw usage(
      t(
        "多文件不支持正文预算。保留每个引用，逐份运行 deckflow cat REF --max-chars 500 --json。",
      ),
    );
  if (
    !ctx.opts.json ||
    selected.length !== 1 ||
    (cat &&
      (args.flat().length !== 1 ||
        o.path !== undefined ||
        o.format === "json" ||
        o.number ||
        o.numberNonblank ||
        o.squeezeBlank ||
        o.showAll ||
        o.showEnds ||
        o.showTabs)) ||
    (o.fields !== undefined &&
      !o.fields.split(",").some((x) => x.trim() === "snippet"))
  )
    throw usage(
      t(
        "请选择一种正文预算并使用 --json，cat 限单个未变换的文本输出，证据字段须含 snippet",
      ),
    );
  const key = selected[0];
  const limit = integer(o[key]!, 1);
  const {
    cursor,
    compact: _compact,
    fields: _fields,
    maxBytes: _b,
    maxChars: _c,
    maxTokens: _t,
    ...query
  } = o;
  if (cat) query.limit ??= "50";
  const secret = await ctx.credentialScope();
  const scope = [
    await ctx.apiUrl(),
    await ctx.space(),
    name,
    args,
    Object.entries(query).sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0)),
  ];
  const sign = (p: Position) =>
    createHmac("sha256", secret)
      .update(JSON.stringify(["read-v1", scope, p]))
      .digest("base64url");
  const encode = (p: Position) =>
    Buffer.from(JSON.stringify({ p, mac: sign(p) })).toString("base64url");
  let pos: Position = { index: 0, offset: 0, chars: 0 };
  if (cursor !== undefined) {
    const { p, mac } = readCursorPayload(cursor);
    const expected = Buffer.from(sign(p as Position));
    if (
      typeof mac !== "string" ||
      Buffer.byteLength(mac) !== expected.length ||
      !timingSafeEqual(Buffer.from(mac), expected)
    )
      invalidReadCursor();
    pos = p as Position;
  }
  const raw = (await run(ctx, args, {
    ...query,
    ...(pos.page ? { cursor: pos.page } : {}),
  })) as Result;
  if (ctx.opts.dryRun || raw.dry_run) return { result: raw };
  const page = (
    cat ? raw : project(name, { compact: "true", fields: o.fields }, true)!(raw)
  ) as Result;
  const rows = cat ? [{}] : (page.items ?? []);
  const texts = cat
    ? [
        (pos.page &&
        (page.coverage?.offset ?? 0) > 0 &&
        raw.snapshot &&
        raw.source !== "original_text"
          ? o.format === "csv"
            ? "\r\n"
            : "\n"
          : "") + (page.text ?? ""),
      ]
    : (raw.items ?? []).map((x) => x.snippet ?? x.matched_text ?? "");
  const hash = createHash("sha256").update(
    JSON.stringify([
      page.file_id,
      page.revision_id,
      page.snapshot ?? raw.provenance?.snapshot,
      page.coverage?.offset,
    ]),
  );
  rows.forEach((r, i) =>
    hash
      .update(
        JSON.stringify([
          r.file_id,
          r.revision_id,
          r.location,
          r.hit_id,
          texts[i].length,
        ]),
      )
      .update(texts[i]),
  );
  const digest = hash.digest("base64url");
  if (pos.digest && digest !== pos.digest) invalidReadCursor();
  const pieces = [];
  let used = 0,
    bytes = 0,
    chars = 0;
  let pending: string | undefined;
  for (let i = pos.index; i < rows.length; i++) {
    const text = texts[i];
    const start = i === pos.index ? pos.offset : 0;
    const from = i === pos.index ? pos.chars : 0;
    let end = start,
      to = from;
    for (const ch of text.slice(start)) {
      const size = Buffer.byteLength(ch);
      const cost = key === "maxChars" ? 1 : size;
      if (used + cost > limit) break;
      used += cost;
      bytes += size;
      chars++;
      to++;
      end += ch.length;
    }
    const complete = end === text.length;
    if (!complete && end === start && !used)
      throw usage(t("正文预算不足以容纳下一个完整字符"));
    if (complete || end > start) {
      const { matched_text: _, ...row } = rows[i];
      pieces.push({
        ...row,
        snippet: text.slice(start, end),
        fragment: { from, to, complete },
      });
    }
    if (!complete) {
      pending = encode({
        page: pos.page,
        index: i,
        offset: end,
        chars: to,
        digest,
      });
      break;
    }
  }
  const upstream = page.next_cursor;
  const next_cursor =
    pending ??
    (upstream
      ? encode({ page: upstream, index: 0, offset: 0, chars: 0 })
      : null);
  const { content: _content, items: _items, text: _text, ...meta } = page;
  return {
    result: {
      ...meta,
      ...(cat
        ? { text: pieces[0].snippet, fragment: pieces[0].fragment }
        : { items: pieces }),
      budget: {
        unit:
          key === "maxChars"
            ? "chars"
            : key === "maxBytes"
              ? "bytes"
              : "tokens",
        limit,
        used,
        chars,
        bytes,
        ...(key === "maxTokens" ? { estimator: "utf8-byte-upper-v1" } : {}),
      },
      truncated: !!pending || !!page.truncated,
      truncation: pending
        ? budgetFlags[keys.indexOf(key)]
        : page.truncated
          ? "source"
          : null,
      next_cursor,
    },
  };
}
