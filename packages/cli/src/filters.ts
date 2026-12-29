import type { Command } from "commander";
import { type Context, unsupported, usage } from "./core.js";
import type { Options } from "./runtime.js";
import { t } from "./i18n.mjs";

const colors = [
  "red",
  "orange",
  "yellow",
  "green",
  "blue",
  "purple",
  "gray",
] as const;
type Color = (typeof colors)[number];
function invalid(): never {
  throw usage(t("无效的集合筛选条件"));
}
export function filterOptions(c: Command) {
  return c
    .option("--starred", t("仅匹配本人已加星标的对象"))
    .option(
      "--tag <name>",
      t("标签名称或 id:ID，可重复，取交集"),
      (s: string, arr: string[] = []) => [...arr, s],
    )
    .option("--color <color>", t("按标签颜色筛选"))
    .option("--shared", t("仅匹配有权查看的有效临时链接"))
    .option("--format <format>", t("文件格式或扩展名"))
    .option("--after <date>", t("创建时间下限，包含该时刻"))
    .option("--before <date>", t("创建时间上限，不包含该时刻"));
}
function instant(s?: string) {
  if (s === undefined) return;
  const day =
    /^(\d{4}-\d{2}-\d{2})(?:T(?:[01]\d|2[0-3]):[0-5]\d(?::[0-5]\d(?:\.\d{1,3})?)?(?:Z|[+-]\d\d:\d\d))?$/i.exec(
      s,
    )?.[1];
  if (
    !day ||
    !Number.isFinite(Date.parse(day)) ||
    new Date(day).toISOString().slice(0, 10) !== day ||
    !Number.isFinite(Date.parse(s))
  )
    throw usage(t("无效日期"));
  return new Date(s).toISOString();
}
export function dateBounds(a?: string, b?: string) {
  const after = instant(a),
    before = instant(b);
  if (after && before && after >= before) throw usage(t("无效日期"));
  return { after, before };
}
export function collectionFilters(o: Options) {
  const { after: createdAfter, before: createdBefore } = dateBounds(
    o.after,
    o.before,
  );
  const tags =
    o.tag === undefined
      ? []
      : (Array.isArray(o.tag) ? o.tag : [o.tag]).map((tag: string) =>
          tag.trim().normalize("NFC"),
        );
  const color = o.color as Color | undefined;
  const format = o.format?.replace(/^\./, "").toLowerCase();
  if (
    tags.some((k) => !k || k === "id:" || k.length > 128) ||
    tags.length > 32 ||
    (color !== undefined && !colors.includes(color)) ||
    (format !== undefined && !/^[a-z0-9][a-z0-9_-]{0,31}$/.test(format))
  )
    invalid();
  const filters = {
    ...(createdAfter ? { createdAfter } : {}),
    ...(createdBefore ? { createdBefore } : {}),
    ...(o.starred ? { starred: true } : {}),
    ...(o.shared ? { shared: true } : {}),
    ...(tags.length ? { tags } : {}),
    ...(color ? { color } : {}),
    ...(format ? { format } : {}),
  };
  return Object.keys(filters).length ? filters : undefined;
}

// Older services may accept a request and silently ignore its filters. Require
// an explicit declaration before sending a query or reading selected content.
export async function requireCollectionSupport(ctx: Context, filters?: object) {
  if (!filters) return;
  const keys = Object.keys(filters);
  if (!keys.length) return;
  const unavailable = () => unsupported(t("请求的集合筛选条件"));
  const api = await ctx.client();
  const capabilities = await api("search.capabilities", {
    spaceId: await ctx.space(),
  }).catch((error) => {
    if ([404, 405, 501].includes(error?.status)) throw unavailable();
    throw error;
  });
  // Collection support is independent of the workspace's search switches.
  const fields = capabilities?.filters?.collection;
  if (!Array.isArray(fields)) throw unavailable();
  const supported = new Set<string>(fields);
  if (keys.some((key) => !supported.has(key))) throw unavailable();
}
