import { constants, writeSync } from "node:fs";
import { link, lstat, mkdir, open, realpath, rm } from "node:fs/promises";
import { createHash, randomUUID } from "node:crypto";
import { dirname, extname, join } from "node:path";
import { Zip, ZipPassThrough } from "fflate/browser";
import type { Command } from "commander";
import { type Context, CliError, usage } from "./core.js";
import { download } from "./files.js";
import {
  filtered,
  localPlan,
  type Picked,
  select,
  selectionOptions,
  stale,
} from "./fixed.js";
import { t } from "./i18n.mjs";
import type { Options } from "./runtime.js";

export function getOptions(c: Command) {
  return selectionOptions(c)
    .option("--recursive", t("下载整个目录并保留原目录结构"))
    .option("--zip", t("仅在本地生成 ZIP 文件"))
    .option("--resume <id>", t("按上次返回的清单 ID 继续本地下载"));
}
export function multiGet(o: Options) {
  return !!(
    o.recursive ||
    o.zip ||
    o.include !== undefined ||
    o.resume !== undefined ||
    filtered(o)
  );
}

type Receipt = { sha256: string; bytes: number; download_id?: string };
type Entry = Picked & {
  relative: string;
  requestId?: string;
  receipt?: Receipt;
  pending?: Receipt;
};
type Plan = {
  source: string;
  output: string;
  target: string;
  root: string;
  rootId: string;
  zip: boolean;
  entries: Entry[];
  archive?: Receipt;
  pendingArchive?: Receipt;
};

const code = (err: unknown) => (err as NodeJS.ErrnoException).code;
const unsafe = (): never => {
  throw usage(t("所选对象的路径不适合本地保存"));
};
const conflict = (): never => {
  throw new CliError("OUTPUT_EXISTS", t("下载目标或已保存文件发生变化"), 6);
};
const tooLarge = (): never => {
  throw usage(t("本地 ZIP 超过容量，请拆分下载"));
};
const absent = async (path: string) =>
  lstat(path).then(
    () => false,
    (e: unknown) => {
      if (code(e) === "ENOENT") return true;
      throw e;
    },
  );

async function loadExtensions(ctx: Context, rows: Picked[]) {
  const api = await ctx.client(),
    spaceId = await ctx.space();
  for (const row of rows) {
    if (row.kind !== "file" || !row.revisionId || row.extension !== undefined)
      continue;
    const revision = await api("revision.detail", {
      spaceId,
      fileId: row.id,
      revisionId: row.revisionId,
    });
    if (
      revision.id !== row.revisionId ||
      revision.fileId !== row.id ||
      revision.spaceId !== spaceId
    )
      stale();
    row.extension = revision.extension;
  }
}
function segments(row: Picked) {
  if (row.id === "root") return [];
  const parts =
    row.path === "id:" + row.id
      ? [row.name]
      : row.path.startsWith("/")
        ? row.path.slice(1).split("/")
        : unsafe();
  if (parts.at(-1) !== row.name || !row.name || /[. ]$/.test(row.name))
    unsafe();
  if (row.kind === "file" && row.extension) {
    const suffix = row.extension.startsWith(".")
      ? row.extension
      : "." + row.extension;
    if (!row.name.toLowerCase().endsWith(suffix.toLowerCase()))
      parts[parts.length - 1] = row.name + suffix;
  }
  if (
    parts.length > 128 ||
    parts.some(
      (name) =>
        !name ||
        /[\\/:*?"<>|\x00-\x1f\x7f]/.test(name) ||
        /[. ]$/.test(name) ||
        Buffer.byteLength(name) > 255 ||
        /^(?:con|prn|aux|nul|com[1-9]|lpt[1-9])(?:\.|$)/i.test(name),
    )
  )
    unsafe();
  return parts;
}
function layout(rows: Picked[], whole: boolean): Entry[] {
  if (!rows.length) return [];
  const parts = rows.map(segments);
  let common = whole ? parts[0] : parts[0].slice(0, -1);
  if (!whole)
    for (const path of parts) {
      while (
        common.length &&
        (path.length <= common.length ||
          common.some((segment, i) => segment !== path[i]))
      )
        common = common.slice(0, -1);
    }
  const used = new Map<string, string>();
  const entries: Entry[] = [];
  for (const [index, row] of rows.entries()) {
    if (whole && index === 0) continue;
    if (common.some((segment, i) => segment !== parts[index][i])) unsafe();
    const names = parts[index].slice(common.length);
    const relative = names.join("/");
    if (!relative || Buffer.byteLength(relative) > 4000) unsafe();
    const key = relative.normalize("NFC").toLowerCase();
    if (used.has(key)) unsafe();
    used.set(key, row.kind);
    entries.push({
      ...row,
      relative,
      ...(row.kind === "file" ? { requestId: randomUUID() } : {}),
    });
  }
  for (const key of used.keys()) {
    const names = key.split("/");
    while (names.pop() && names.length)
      if (used.get(names.join("/")) === "file") unsafe();
  }
  return entries;
}
async function choose(output: string, zip: boolean, reserve: boolean) {
  const suffix = zip ? extname(output) : "";
  if (zip && suffix.toLowerCase() !== ".zip") throw usage("--zip FILE.zip");
  const stem = output.slice(0, output.length - suffix.length);
  for (let n = 1; n < 10000; n++) {
    const path = n === 1 ? output : stem + " " + n + suffix;
    if (reserve && !zip) {
      try {
        await mkdir(path, { mode: 0o700 });
        return path;
      } catch (err) {
        if (code(err) !== "EEXIST") throw err;
      }
    } else if (await absent(path)) return path;
  }
  return conflict();
}
async function directoryIdentity(path: string) {
  const stat = await lstat(path);
  if (!stat.isDirectory()) unsafe();
  return stat.dev + ":" + stat.ino;
}
async function checked(plan: Plan, entry: Entry, create: boolean) {
  if ((await directoryIdentity(plan.root)) !== plan.rootId) conflict();
  const parts = entry.relative.split("/");
  if (entry.kind === "file") parts.pop();
  let current = plan.root;
  for (const part of parts) {
    current = join(current, part);
    if (create)
      await mkdir(current, { mode: 0o700 }).catch((e) => {
        if (code(e) !== "EEXIST") throw e;
      });
    await directoryIdentity(current);
  }
  return join(plan.root, entry.relative);
}
async function verify(
  path: string,
  expected?: Receipt,
  append?: (chunk: Uint8Array) => void,
): Promise<Receipt> {
  const stat = await lstat(path);
  if (!stat.isFile() || (expected && stat.size !== expected.bytes)) conflict();
  const file = await open(
    path,
    constants.O_RDONLY | (constants.O_NOFOLLOW ?? 0),
  );
  const hash = createHash("sha256");
  let bytes = 0;
  try {
    const now = await file.stat();
    if (now.dev !== stat.dev || now.ino !== stat.ino || !now.isFile())
      conflict();
    for await (const chunk of file.createReadStream({ autoClose: false })) {
      hash.update(chunk);
      bytes += chunk.length;
      append?.(chunk);
    }
  } finally {
    await file.close();
  }
  const sha256 = hash.digest("hex");
  if (bytes !== stat.size || (expected && expected.sha256 !== sha256))
    conflict();
  return { sha256, bytes };
}

async function buildZip(plan: Plan, save: (plan: Plan) => Promise<void>) {
  const temp = join(dirname(plan.target), ".deckflow-" + randomUUID() + ".tmp");
  const file = await open(temp, "wx", 0o600);
  const hash = createHash("sha256");
  let size = 0;
  try {
    try {
      const zip = new Zip((err, chunk) => {
        if (err) throw err;
        size += chunk.length;
        if (size >= 0xffffffff) tooLarge();
        hash.update(chunk);
        for (let at = 0; at < chunk.length;) {
          const bytes = writeSync(file.fd, chunk, at, chunk.length - at);
          if (!bytes) throw new Error("ZIP");
          at += bytes;
        }
      });
      for (const entry of plan.entries) {
        const path = await checked(plan, entry, false);
        const folder = entry.kind === "directory";
        const stream = new ZipPassThrough(entry.relative + (folder ? "/" : ""));
        if (folder) stream.attrs = 16;
        zip.add(stream);
        if (!folder) {
          if (!entry.receipt) stale();
          await verify(path, entry.receipt, (chunk) => stream.push(chunk));
        }
        stream.push(new Uint8Array(), true);
      }
      zip.end();
      await file.sync();
    } finally {
      await file.close();
    }
    const receipt = { bytes: size, sha256: hash.digest("hex") };
    for (;;) {
      plan.pendingArchive = receipt;
      await save(plan);
      try {
        await link(temp, plan.target);
        break;
      } catch (err) {
        if (code(err) !== "EEXIST") throw err;
        plan.target = await choose(plan.output, true, false);
      }
    }
    return receipt;
  } finally {
    await rm(temp, { force: true });
  }
}

function summary(plan: Plan) {
  return {
    path: plan.target,
    zip: plan.zip,
    count: plan.entries.length,
    items: plan.entries.map((e) => ({
      id: e.id,
      kind: e.kind,
      path: e.path,
      revision_id: e.revisionId,
      relative_path: e.relative,
      ...(plan.zip ? {} : { local_path: join(plan.target, e.relative) }),
      bytes: e.receipt?.bytes ?? e.bytes ?? null,
    })),
  };
}

export async function downloadTree(
  ctx: Context,
  source: string,
  path: string,
  o: Options,
) {
  if (
    !path ||
    o.revision !== undefined ||
    o.force ||
    (o.resume !== undefined && (o.include !== undefined || filtered(o)))
  )
    throw usage("--recursive / --include / --zip / --resume");
  const store = await localPlan<Plan>(ctx, "downloads", o.resume);
  const requested = ctx.path(path);
  const parent = dirname(requested);
  if (parent === requested) unsafe();
  await directoryIdentity(parent);
  const output = join(await realpath(parent), requested.slice(parent.length));
  if (!o.resume) {
    const picked = await select(ctx, source, o, true);
    await loadExtensions(ctx, picked);
    const whole = !filtered(o) && !o.include && picked[0]?.kind === "directory";
    const entries = layout(picked, whole);
    const zip = !!o.zip;
    if (
      zip &&
      entries.reduce((size, e) => size + (e.bytes ?? 0), 0) >= 0xffffffff
    )
      tooLarge();
    const target = await choose(
      output,
      zip,
      !ctx.opts.dryRun && picked.length > 0,
    );
    const root = zip ? join(ctx.stateDir, "downloads", store.id) : target;
    const plan: Plan = {
      source,
      output,
      target,
      root,
      rootId: "",
      zip,
      entries,
    };
    if (ctx.opts.dryRun || !picked.length)
      return {
        dry_run: !!ctx.opts.dryRun,
        ...summary(plan),
        workspace_id: await ctx.space(),
        cost: { status: "unknown" },
        verified: ["selection", "relative_paths"],
        unverified: ["download_permissions", "traffic"],
      };
    if (zip) await mkdir(root, { recursive: true, mode: 0o700 });
    plan.rootId = await directoryIdentity(root);
    await store.save(plan);
  }
  return store.run(async (plan) => {
    if (
      plan.source !== source ||
      plan.output !== output ||
      (o.zip && !plan.zip)
    )
      stale();
    if (ctx.opts.dryRun)
      return { dry_run: true, manifest_id: store.id, ...summary(plan) };
    if (!ctx.opts.quiet && (ctx.interactive || ctx.opts.verbose))
      process.stderr.write(t("操作 ID：{0}\n", [store.id]));
    const existingArchive =
      plan.archive ??
      (plan.pendingArchive && !(await absent(plan.target))
        ? plan.pendingArchive
        : undefined);
    if (existingArchive) {
      await verify(plan.target, existingArchive);
      if (!plan.archive) {
        plan.archive = existingArchive;
        delete plan.pendingArchive;
        await store.save(plan);
        if ((await directoryIdentity(plan.root)) !== plan.rootId) conflict();
        await rm(plan.root, { recursive: true, force: true });
      }
      return {
        manifest_id: store.id,
        ...summary(plan),
        archive: plan.archive,
        complete: true,
      };
    }
    const api = await ctx.client(),
      spaceId = await ctx.space();
    const results = [];
    let cancelled = false;
    for (const entry of plan.entries) {
      const item = {
        id: entry.id,
        path: entry.path,
        relative_path: entry.relative,
        revision_id: entry.revisionId,
        request_id: entry.requestId,
      };
      try {
        if (cancelled) throw new CliError("CANCELLED", t("下载已取消"), 2);
        const target = await checked(plan, entry, true);
        if (entry.kind === "directory") {
          results.push({ ...item, ok: true, status: "directory" });
          continue;
        }
        const revisionId = entry.revisionId;
        if (!revisionId)
          throw new CliError(
            "CONTENT_NOT_AVAILABLE",
            t("文件尚无可下载版本"),
            6,
          );
        const previous =
          entry.receipt ??
          (entry.pending && !(await absent(target))
            ? entry.pending
            : undefined);
        if (previous) {
          const r = await api("revision.detail", {
            spaceId,
            fileId: entry.id,
            revisionId,
          });
          if (
            r.id !== revisionId ||
            r.fileId !== entry.id ||
            r.spaceId !== spaceId
          )
            stale();
          await verify(await checked(plan, entry, false), previous);
          if (!entry.receipt) {
            entry.receipt = previous;
            delete entry.pending;
            await store.save(plan);
          }
          results.push({
            ...item,
            ok: true,
            status: "verified",
            ...entry.receipt,
          });
          continue;
        }
        if (!(await absent(target))) conflict();
        const scratch = join(plan.root, ".deckflow-" + randomUUID() + ".part");
        try {
          const saved = await download(
            ctx,
            entry.id,
            {
              output: scratch,
              revision: revisionId,
              requestId: entry.requestId,
            },
            entry,
          );
          if (
            !saved ||
            !("download_id" in saved) ||
            typeof saved.download_id !== "string"
          )
            stale();
          const receipt = {
            ...(await verify(scratch)),
            download_id: saved.download_id,
          };
          entry.pending = receipt;
          await store.save(plan);
          await checked(plan, entry, false);
          await link(scratch, target);
          entry.receipt = receipt;
          delete entry.pending;
          await store.save(plan);
          results.push({
            ...item,
            ok: true,
            status: plan.zip ? "staged" : "saved",
            ...receipt,
          });
        } finally {
          await rm(scratch, { force: true });
        }
      } catch (error) {
        if (code(error) === "CANCELLED") cancelled = true;
        results.push({ ...item, ok: false, error });
      }
    }
    if (plan.zip && results.every((r) => r.ok)) {
      try {
        plan.archive = await buildZip(plan, store.save);
        delete plan.pendingArchive;
        await store.save(plan);
        if ((await directoryIdentity(plan.root)) !== plan.rootId) conflict();
        await rm(plan.root, { recursive: true, force: true });
      } catch (error) {
        results.push({ ok: false, path: plan.target, error });
      }
    }
    return {
      batch: true,
      manifest_id: store.id,
      ...summary(plan),
      archive: plan.archive,
      complete: results.every((r) => r.ok),
      results,
    };
  });
}
