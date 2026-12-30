import { createHmac, randomUUID } from "node:crypto";
import { join } from "node:path";
import type { Command } from "commander";
import lockfile from "proper-lockfile";
import { CliError, type Context, readJson, saveJson, usage } from "./core.js";
import { batchVersion, discover } from "./discovery.js";
import { t } from "./i18n.mjs";
import {
  containerPath,
  isContainerReference,
  readInput,
} from "./references.js";
import { resolveObject, type ObjectRow, type Options } from "./runtime.js";

export function stale(): never {
  throw new CliError("PLAN_CHANGED", t("批量计划已变化，请重新预检"), 6);
}
function foreign(): never {
  throw usage(t("选择清单与当前服务、账号或工作区不符"));
}
export function repeated(value: string, values: string[] = []) {
  return [...values, value];
}
export function array(value?: string): string[] {
  return value === undefined ? [] : Array.isArray(value) ? value : [value];
}
export function selectionOptions(c: Command) {
  return c
    .option("--include <source>", t("额外选择一个对象，可重复"), repeated)
    .option("--name <glob>")
    .option("--type <type>", t("文件格式、类别、MIME 类型或内部对象类型"))
    .option("--format <format>", t("文件格式或扩展名"))
    .option("--size <size>", t("按文件大小过滤，例如 >100MB 或 <=5MiB"))
    .option("--modified-after <date>", t("修改时间下限，包含该时刻"))
    .option("--modified-before <date>", t("修改时间上限，不包含该时刻"))
    .option("--after <date>", t("创建时间下限，包含该时刻"))
    .option("--before <date>", t("创建时间上限，不包含该时刻"))
    .option("--starred", t("仅匹配本人已加星标的对象"))
    .option("--shared", t("仅匹配有权查看的有效临时链接"));
}
export const filters = [
  "name",
  "type",
  "format",
  "size",
  "after",
  "before",
  "modifiedAfter",
  "modifiedBefore",
  "starred",
  "shared",
];
export const filtered = (o: Options) => filters.some((k) => o[k] !== undefined);

export function expired(expiresAt?: string, now = Date.now()) {
  return !expiresAt || !(Date.parse(expiresAt) > now);
}

type Purpose = "downloads" | "batches";
type Manifest<T> = { data: T; mac: string };
export async function localPlan<T extends object>(
  ctx: Context,
  purpose: Purpose,
  id?: string,
) {
  const plan = id ?? randomUUID();
  if (!/^[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}$/.test(plan)) foreign();
  const path = join(ctx.stateDir, purpose, plan + ".json");
  const key = await ctx.credentialScope(),
    scope = [purpose, plan, await ctx.apiUrl(), await ctx.space()];
  const mac = (data: T) =>
    createHmac("sha256", key)
      .update(JSON.stringify([scope, data]))
      .digest("hex");
  const save = async (data: T) => {
    if (!ctx.opts.dryRun) await saveJson(path, { data, mac: mac(data) });
  };
  async function run<R>(fn: (data: T) => Promise<R>) {
    const release = await lockfile
      .lock(path, { realpath: false })
      .catch(() => foreign());
    try {
      const item = await readJson<Manifest<T>>(path);
      if (!item?.data || mac(item.data) !== item.mac) foreign();
      return await fn(item.data);
    } finally {
      await release();
    }
  }
  return { id: plan, save, run };
}

export type Picked = {
  id: string;
  kind: ObjectRow["kind"];
  name: string;
  path: string;
  parentId: string | null;
  rowVersion: number;
  revisionId: string | null;
  bytes?: number;
  extension?: string;
};
export function snapshot(row: ObjectRow): Picked {
  const parent =
    row.kind === "file" ? (row.folderId ?? row.parentId) : row.parentId;
  if (
    !row.id ||
    !row.path ||
    (!row.name && row.id !== "root") ||
    !["directory", "file"].includes(row.kind) ||
    (!Number.isSafeInteger(row.rowVersion) && row.id !== "root")
  )
    stale();
  return {
    id: row.id,
    kind: row.kind,
    name: row.name,
    path: row.path,
    parentId: typeof parent === "string" ? parent : null,
    rowVersion: row.rowVersion ?? 0,
    revisionId: row.currentRevisionId ?? null,
    ...(typeof row.extension === "string" ? { extension: row.extension } : {}),
    ...(typeof row.bytes === "number" ? { bytes: row.bytes } : {}),
  };
}
export async function pick(
  ctx: Context,
  value: string,
  download = false,
): Promise<Picked> {
  const folder = isContainerReference(value);
  const input = await readInput(
    ctx,
    folder ? await containerPath(ctx, value) : value,
    {},
    "get",
  );
  const found = await resolveObject(
    ctx,
    input.path,
    folder ? "directory" : input.ref ? "file" : undefined,
  );
  const selected = snapshot(found);
  if (
    !download &&
    input.ref?.revisionId &&
    input.ref.revisionId !== selected.revisionId
  )
    stale();
  if (input.ref?.revisionId && input.ref.revisionId !== selected.revisionId) {
    selected.revisionId = input.ref.revisionId;
    delete selected.extension;
  }
  return selected;
}

export async function select(
  ctx: Context,
  scope: string | undefined,
  o: Options,
  download = false,
  onPage?: (available: boolean) => void,
) {
  const items = new Map<string, Picked>();
  const add = (row: Picked) => {
    const key = row.kind + "/" + row.id,
      known = items.get(key);
    if (
      known &&
      (row.path !== known.path ||
        row.rowVersion !== known.rowVersion ||
        row.revisionId !== known.revisionId)
    )
      stale();
    if (!known) items.set(key, row);
    if (items.size > 10000) throw usage(t("选择的对象过多，请缩小范围"));
  };
  async function scan(path: string, query: Options) {
    let cursor: string | undefined;
    let frozen: string | undefined;
    const seen = new Set<string>();
    do {
      const page = await discover(
        ctx,
        path,
        { ...query, limit: "100", cursor },
        true,
      );
      if (
        !("snapshot" in page) ||
        !page.snapshot ||
        ("subset" in page && page.subset !== "children")
      )
        stale();
      onPage?.(batchVersion in page && page[batchVersion] === 1);
      if (frozen && frozen !== page.snapshot) stale();
      frozen = page.snapshot;
      for (const row of page.items) add(snapshot(row as ObjectRow));
      cursor = page.next_cursor ?? undefined;
      if (cursor && (!page.items.length || seen.has(cursor))) stale();
      if (cursor) seen.add(cursor);
    } while (cursor);
  }
  if (filtered(o))
    await scan(scope ?? "/", Object.fromEntries(filters.map((k) => [k, o[k]])));
  const sources = [
    ...(!filtered(o) && scope !== undefined ? [scope] : []),
    ...array(o.include),
  ];
  for (const path of sources) {
    const row = await pick(ctx, path, download);
    if (row.id === "root" && !download)
      throw usage(t("请指定文件或目录，不能使用工作区根目录"));
    add(row);
    if (download && row.kind === "directory") {
      if (!o.recursive && !o.zip) throw usage("--recursive");
      await scan("id:" + row.id, {});
    }
  }
  return [...items.values()];
}
