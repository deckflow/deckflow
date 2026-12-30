import {
  type Tail,
  checkTail,
  verifiedText,
  cacheLimit,
} from "./grep-resume.js";
import { budgetRead, budgetOptions } from "./content-budget.js";
import { project, projectionOptions } from "./projection.js";
import { registerManifest, unavailableCommand } from "./manifest.js";
import { registerZip } from "./archive.js";
import { exitCodes } from "./exit-status.js";
import { confirmationId } from "./preflight.js";
import {
  duplicate,
  localPlan,
  namedCopyPlan,
  move,
  restore,
  trashWithPlan,
} from "./lifecycle.js";
import {
  explicitSelection,
  selectedMatches,
  validateGrepCursor,
} from "./grep.js";
import {
  advancedFind,
  discover,
  listingOptions,
  pagedFind,
} from "./discovery.js";
import { registerAsk } from "./ask.js";
import {
  filterOptions,
  collectionFilters,
  requireCollectionSupport,
} from "./filters.js";
import { continuation } from "./search.js";
import { describeObject } from "./info.js";
import { downloadTree, getOptions, multiGet } from "./download-tree.js";
import { registerBatch } from "./batch.js";
import { markInfo } from "./marks.js";
import { registerOpen } from "./open.js";
import { registerMarks } from "./marks.js";
import {
  registerPermissions,
  permissionInfo,
  permissionOptions,
} from "./permissions.js";
import { registerSearch } from "./search.js";
import {
  catCursor,
  readParsed,
  usesParse,
  validateCat,
  jsonNode,
} from "./cat.js";
import { once } from "node:events";
import { loadPreview, savePreviews, sourcePages } from "./preview.js";
import {
  frameOptions,
  positioned,
  preparePreview,
  previewRef,
  savedFrames,
  validateFrames,
} from "./view.js";
import { featureCommands } from "./features.js";
import { doctor } from "./doctor.js";
import { t } from "./i18n.mjs";
import { Command } from "commander";
import { constants as bufferConstants } from "node:buffer";
import lockfile from "proper-lockfile";
import { basename, dirname, extname, join } from "node:path";
import {
  lstat,
  mkdir,
  mkdtemp,
  readFile,
  rm,
  writeFile,
} from "node:fs/promises";
import { tmpdir } from "node:os";
import { createHash, randomUUID } from "node:crypto";
import { commands as legacy } from "./commands.js";
import {
  CliError,
  Context,
  integer,
  poll,
  readJson,
  saveJson,
  unsupported,
  usage,
  type ApiCall,
} from "./core.js";
import { upload, replayUpload, download, finishFile } from "./files.js";
import { evidenceReference } from "./evidence.js";
import {
  checkFormat,
  containerPath,
  encodeReference,
  isContainerReference,
  listingReference,
  objectReference,
  readInput,
  referenceBinding,
  referenceConflict,
} from "./references.js";

export type Options = Record<string, string | undefined>;
export type Add = (
  parent: Command,
  syntax: string,
  description: string,
  run: Run,
  options?: (c: Command) => Command,
) => void;
type Run = (ctx: Context, args: string[], opts: Options) => Promise<unknown>;
type Register = (cmd: Command, run: Run) => void;
export type ObjectRow = {
  id: string;
  name: string;
  kind: "file" | "directory";
  path: string;
  workspace_id: string;
  version?: string;
  rowVersion?: number;
  currentRevisionId?: string | null;
  [key: string]: unknown;
};
const fail = (code: string, message: string, exit = 2): never => {
  throw new CliError(code, message, exit);
};
function remote(value: string) {
  if (value.startsWith("id:")) {
    if (!/^[A-Za-z0-9_-]+$/.test(value.slice(3))) throw usage(t("无效对象 ID"));
    return value;
  }
  if (
    !value.startsWith("/") ||
    /[\\\x00-\x1f]/.test(value) ||
    value.split("/").some((x) => x === "." || x === "..") ||
    value.includes("//")
  )
    throw usage(t("远端对象需要绝对路径或 id:<id>"));
  return value.length > 1 ? value.replace(/\/$/, "") : value;
}
function formatCategory(format: unknown) {
  const groups = {
    image: [
      "png",
      "jpg",
      "jpeg",
      "webp",
      "gif",
      "svg",
      "avif",
      "bmp",
      "tiff",
      "heic",
    ],
    audio: ["mp3", "wav", "ogg", "m4a", "flac", "aac", "opus"],
    video: ["mp4", "mov", "webm", "mkv", "avi"],
    document: [
      "pdf",
      "docx",
      "pptx",
      "xlsx",
      "keynote",
      "txt",
      "md",
      "json",
      "xml",
      "csv",
      "html",
      "rtf",
      "doc",
      "xls",
      "ppt",
    ],
  };
  return Object.entries(groups).find(([, formats]) =>
    formats.includes(String(format).toLowerCase()),
  )?.[0];
}
export async function all(api: ApiCall, ws: string, parent: string | null) {
  const result: ObjectRow[] = [];
  for (const kind of ["directory", "file"] as const) {
    for (let offset = 0; ;) {
      const page =
        kind === "file"
          ? await api("file.list", {
              spaceId: ws,
              folderId: parent,
              _startIndex: offset,
              _maxResults: 100,
            })
          : await api("folder.list", {
              spaceId: ws,
              parentId: parent,
              _startIndex: offset,
              _maxResults: 100,
            });
      result.push(
        ...page.rows.map((row) => ({
          ...row,
          kind,
          workspace_id: ws,
          path: "",
          version: Buffer.from(
            JSON.stringify({
              id: row.id,
              row: row.rowVersion,
              revision:
                "currentRevisionId" in row ? row.currentRevisionId : null,
            }),
          ).toString("base64url"),
        })),
      );
      offset += page.rows.length;
      if (!page.rows.length || offset >= page.count) break;
    }
  }
  return result.sort((a, b) =>
    a.name < b.name ? -1 : a.name > b.name ? 1 : a.id.localeCompare(b.id),
  );
}
async function canonical(
  api: ApiCall,
  ws: string,
  row: ObjectRow,
): Promise<ObjectRow> {
  const names = [row.name];
  let parent = (row.kind === "file" ? row.folderId : row.parentId) as
    string | null;
  const seen = new Set<string>();
  let pathAvailable = true;
  while (parent) {
    if (seen.has(parent)) throw usage(t("目录层级循环"));
    seen.add(parent);
    try {
      const p = await api("folder.detail", { spaceId: ws, folderId: parent });
      names.unshift(p.name);
      parent = p.parentId ?? null;
    } catch (error) {
      if (
        row.kind !== "file" ||
        ![403, 404].includes((error as { status?: number }).status ?? 0)
      )
        throw error;
      pathAvailable = false;
      break;
    }
  }
  return {
    ...row,
    path: pathAvailable ? "/" + names.join("/") : "id:" + row.id,
    ...(pathAvailable ? {} : { path_status: "unavailable" }),
    workspace_id: ws,
    version: Buffer.from(
      JSON.stringify({
        id: row.id,
        row: row.rowVersion,
        revision: row.currentRevisionId ?? null,
      }),
    ).toString("base64url"),
  };
}
export async function resolveObject(
  ctx: Context,
  value: string,
  expectedKind?: "file" | "directory",
): Promise<ObjectRow> {
  value = remote(value);
  const ws = await ctx.space(),
    api = await ctx.client();
  if (value === "/" || (value === "id:root" && expectedKind !== "file"))
    return {
      id: "root",
      name: "",
      kind: "directory",
      path: "/",
      workspace_id: ws,
    };
  if (value.startsWith("id:")) {
    const hits: ObjectRow[] = [];
    for (const kind of expectedKind
      ? [expectedKind]
      : (["file", "directory"] as const))
      try {
        const row =
          kind === "file"
            ? await api("file.detail", { spaceId: ws, fileId: value.slice(3) })
            : await api("folder.detail", {
                spaceId: ws,
                folderId: value.slice(3),
              });
        if (
          expectedKind &&
          (row.id !== value.slice(3) || (row.spaceId && row.spaceId !== ws))
        )
          throw new CliError(
            "REFERENCE_MISMATCH",
            t("引用无效、不受支持或不属于当前实例和工作区"),
            6,
          );
        hits.push(
          await canonical(api, ws, {
            ...row,
            kind,
            path: "",
            workspace_id: ws,
          }),
        );
      } catch (e) {
        if ((e as { status?: number }).status !== 404) throw e;
      }
    if (hits.length !== 1)
      return fail(
        hits.length ? "TYPE_MISMATCH" : "OBJECT_NOT_FOUND",
        t("对象不存在或 ID 有歧义"),
        5,
      );
    return hits[0];
  }
  let parent: string | null = null,
    current: ObjectRow | undefined;
  let path = "";
  const parts = value.slice(1).split("/");
  for (let i = 0; i < parts.length; i++) {
    const hits: ObjectRow[] = (await all(api, ws, parent)).filter(
      (r) => r.name === parts[i],
    );
    if (hits.length !== 1)
      return fail(
        hits.length ? "TYPE_MISMATCH" : "OBJECT_NOT_FOUND",
        t("路径不存在或存在歧义"),
        5,
      );
    current = hits[0];
    path += "/" + current.name;
    current.path = path;
    if (i < parts.length - 1 && current.kind !== "directory")
      return fail("NOT_A_DIRECTORY", t("路径经过文件"));
    parent = current.id;
  }
  return current!;
}
export async function maybe(ctx: Context, path: string) {
  try {
    return await resolveObject(ctx, path);
  } catch (e) {
    if (e instanceof CliError && e.code === "OBJECT_NOT_FOUND") return;
    throw e;
  }
}
export async function directory(ctx: Context, path: string) {
  const row = await resolveObject(ctx, path, "directory");
  if (row.kind !== "directory")
    return fail("NOT_A_DIRECTORY", t("目标不是目录"));
  return row;
}
export async function file(ctx: Context, path: string) {
  const row = await resolveObject(ctx, path, "file");
  if (row.kind !== "file") return fail("TYPE_MISMATCH", t("需要文件"));
  return row;
}

type ReadInput = Awaited<ReturnType<typeof readInput>>;

export async function readRevision(
  ctx: Context,
  row: ObjectRow,
  input: ReadInput,
) {
  const revisionId =
    input.options.revision ?? (input.ref ? row.currentRevisionId : undefined);
  if (!revisionId) {
    if (input.ref)
      throw new CliError("CONTENT_NOT_AVAILABLE", t("文件尚无可下载版本"), 6);
    return;
  }
  const spaceId = await ctx.space();
  const detail = await (
    await ctx.client()
  )("revision.detail", {
    spaceId,
    fileId: row.id,
    revisionId,
  });
  if (
    detail.id !== revisionId ||
    (detail.fileId && detail.fileId !== row.id) ||
    (detail.spaceId && detail.spaceId !== spaceId) ||
    (input.ref && input.ref.fileId !== row.id)
  )
    throw new CliError("REVISION_MISMATCH", t("内容版本不匹配"), 6);
  if (input.ref) checkFormat(input.ref, detail.format);
  return detail;
}

function dottedExtension(value: unknown) {
  return typeof value === "string" && /^\.?[^./\\\x00-\x1f]+$/u.test(value)
    ? "." + value.replace(/^\./, "")
    : "";
}

// A title is not necessarily a filename. In particular, the "text" format
// can describe TXT, Markdown or other extensions. Never request the bytes.
async function originalExtension(ctx: Context, row: ObjectRow) {
  if (typeof row.extension === "string") return dottedExtension(row.extension);
  if (!row.currentRevisionId) return "";
  const detail = await readRevision(ctx, row, {
    path: "id:" + row.id,
    options: { revision: row.currentRevisionId },
  });
  return dottedExtension(detail?.extension);
}

async function renameDestination(ctx: Context, row: ObjectRow, path: string) {
  const d = await destination(ctx, path, row.name);
  if (d.target || row.kind !== "file") return d;
  const before = extname(row.name),
    after = extname(d.name);
  if (before === after) return d;
  // The service preserves the title's suffix. Accept an optional original
  // extension on a suffixless title, but never silently change the type.
  if (
    before ||
    !after ||
    (await originalExtension(ctx, row)).toLowerCase() !== after.toLowerCase()
  )
    throw usage(t("不能修改文件后缀"));
  const name = d.name.slice(0, -after.length);
  if (!name.trim() || name === "." || name === ".." || extname(name))
    throw usage(t("不能修改文件后缀"));
  const canonicalPath = d.path.slice(0, -after.length);
  // A colliding directory is a conflict, not a new destination directory.
  return {
    ...d,
    name,
    path: canonicalPath,
    target: await maybe(ctx, canonicalPath),
  };
}

export async function destination(ctx: Context, path: string, name: string) {
  remote(path);
  let target = await maybe(ctx, path);
  if (!target && path.endsWith("/"))
    fail("OBJECT_NOT_FOUND", t("目标目录不存在"), 5);
  if (target?.kind === "file" && path.startsWith("id:")) path = target.path;
  if (target?.kind === "directory") {
    path = target.path.replace(/\/$/, "") + "/" + name;
    target = await maybe(ctx, path);
  }
  const parent = await directory(ctx, dirname(path));
  return {
    path,
    name: basename(path),
    parentId: parent.id === "root" ? null : parent.id,
    target,
  };
}
// The avatar is a temporary signed download, not stable object metadata.
function objectOutput({
  version: _version,
  avatar: _avatar,
  ...row
}: ObjectRow) {
  return row;
}
export function guard(row: ObjectRow, o: Options) {
  if (o.ifVersion !== undefined && o.ifVersion !== row.version)
    fail("VERSION_CONFLICT", t("对象版本已变化"), 6);
}
export function paginate(c: Command) {
  return c
    .option("--limit <n>", t("每页条数，1–100"), "50")
    .option("--cursor <token>", t("继续游标"));
}
export function pagination(o: Options, key?: string) {
  const limit = integer(o.limit ?? "50", 1, 100);
  let offset = 0;
  if (o.cursor !== undefined) {
    try {
      const bytes = Buffer.from(o.cursor, "base64url");
      if (bytes.toString("base64url") !== o.cursor) throw Error();
      const c = JSON.parse(bytes.toString());
      if (
        typeof c.key !== "string" ||
        !c.key ||
        !Number.isSafeInteger(c.offset) ||
        (key !== undefined && c.key !== key)
      )
        throw Error();
      offset = integer(String(c.offset), 0);
    } catch {
      throw usage(t("无效或范围不符的 cursor"));
    }
  }
  return { limit, offset };
}
// Validate the cursor envelope and the parts of its scope that do not
// require resolving a path. The resolved row is checked again below.
export async function objectPage(
  ctx: Context,
  path: string,
  o: Options,
  type: "permissions" | "versions",
) {
  pagination(o);
  if (!o.cursor) return;
  const url = await ctx.apiUrl(),
    space = await ctx.space();
  try {
    const { key, snapshot } = JSON.parse(
      Buffer.from(o.cursor, "base64url").toString(),
    );
    const parts = JSON.parse(key);
    if (!Array.isArray(parts)) throw Error();
    const id = type === "permissions" ? parts[4] : parts[2];
    if (
      typeof id !== "string" ||
      !id ||
      (path.startsWith("id:") && path.slice(3) !== id)
    )
      throw Error();
    if (
      type === "permissions" &&
      (!["directory", "file"].includes(parts[3]) ||
        typeof snapshot !== "string" ||
        !/^[a-f0-9]{64}$/.test(snapshot))
    )
      throw Error();
    const expected =
      type === "permissions"
        ? [type, url, space, parts[3], id]
        : [url, space, id, type];
    if (JSON.stringify(expected) !== key) throw Error();
    return type === "permissions" ? (snapshot as string) : undefined;
  } catch {
    throw usage(t("无效或范围不符的 cursor"));
  }
}
export function listing(items: unknown[], o: Options, key: string) {
  const { limit, offset } = pagination(o, key);
  return {
    items: items.slice(offset, offset + limit),
    next_cursor:
      offset + limit < items.length
        ? Buffer.from(JSON.stringify({ key, offset: offset + limit })).toString(
            "base64url",
          )
        : null,
  };
}
// Resume at the first unreturned match only if every directory on the
// path still has the same ordered children. A renamed ID can move past
// unreturned siblings even when it still belongs to the same parent.
type FindStep = { index: number; snapshot: string };
type FindRow = { row: ObjectRow; trail: FindStep[] };
async function* findRows(
  ctx: Context,
  scope: ObjectRow,
  resume: FindStep[],
): AsyncGenerator<FindRow> {
  if (scope.kind === "file") {
    yield { row: scope, trail: [] };
    return;
  }
  const api = await ctx.client(),
    space = await ctx.space();
  async function* walk(
    parent: ObjectRow,
    prefix: FindStep[],
    remaining: FindStep[],
    ancestors: Set<string>,
  ): AsyncGenerator<FindRow> {
    if (ancestors.has(parent.id)) throw usage(t("目录层级循环"));
    const branch = new Set(ancestors).add(parent.id);
    const children = await all(
      api,
      space,
      parent.id === "root" ? null : parent.id,
    );
    const snapshot = createHash("sha256")
      .update(
        JSON.stringify(
          children.map((x) => [
            x.kind,
            x.id,
            x.name,
            x.format,
            x.currentRevisionId,
            x.extension,
          ]),
        ),
      )
      .digest("base64url");
    const step = remaining[0];
    if (step && (step.snapshot !== snapshot || step.index >= children.length))
      throw usage(t("枚举结果已变化，请移除游标再试"));
    const start = step?.index ?? 0;
    for (let i = start; i < children.length; i++) {
      const row = children[i],
        trail = [...prefix, { index: i, snapshot }];
      row.path = parent.path.replace(/\/$/, "") + "/" + row.name;
      const rest = i === start ? remaining.slice(1) : [];
      if (!rest.length) yield { row, trail };
      else if (row.kind !== "directory")
        throw usage(t("无效或范围不符的 cursor"));
      if (row.kind === "directory") yield* walk(row, trail, rest, branch);
    }
  }
  yield* walk(scope, [], resume, new Set());
}
export async function tree(
  ctx: Context,
  row: ObjectRow,
  recursive: boolean,
  ancestors = new Set<string>(),
): Promise<ObjectRow[]> {
  if (ancestors.has(row.id)) throw usage(t("无效的容器或子集"));
  const branch = new Set(ancestors).add(row.id);
  const api = await ctx.client();
  const rows = await all(
    api,
    await ctx.space(),
    row.id === "root" ? null : row.id,
  );
  const result: ObjectRow[] = [];
  for (const item of rows) {
    item.path = row.path.replace(/\/$/, "") + "/" + item.name;
    result.push(item);
    if (recursive && item.kind === "directory")
      result.push(...(await tree(ctx, item, true, branch)));
  }
  return result;
}
async function screenshotOutputs(
  api: ApiCall,
  params: {
    spaceId: string;
    fileId: string;
    revisionId: string;
    operationId: string;
  },
  outputs: {
    artifactId: string;
    itemId?: string;
    ordinal: number;
    mediaType: string;
    format?: string | null;
  }[],
) {
  if (outputs.length < 100) return outputs;
  const complete = await api("conversion.screenshots", params);
  if (
    complete.revisionId !== params.revisionId ||
    complete.operationId !== params.operationId
  )
    throw new CliError("REVISION_MISMATCH", t("内容版本不匹配"), 6);
  return complete.pages.map((page) => ({
    ...page,
    format: page.mediaType.split("/")[1],
  }));
}
function requireCompleteRender(task: object, handle: string) {
  if ("truncated" in task && task.truncated)
    throw new CliError(
      "RENDER_INCOMPLETE",
      t("页数超过套餐额度，无法完整渲染"),
      9,
      {
        job_id: handle,
        truncated: task.truncated,
      },
    );
}
function jobId(data: Record<string, unknown>) {
  return "dfj1." + Buffer.from(JSON.stringify(data)).toString("base64url");
}
function jobData(id: string) {
  try {
    if (!id.startsWith("dfj1.")) throw Error();
    const p = JSON.parse(Buffer.from(id.slice(5), "base64url").toString());
    if (
      !p ||
      !["conversion", "deletion"].includes(p.type) ||
      typeof p.spaceId !== "string" ||
      !p.spaceId ||
      (p.type === "conversion" &&
        ![p.fileId, p.revisionId, p.operationId].every(
          (x) => typeof x === "string" && /^[A-Za-z0-9_]+$/.test(x),
        )) ||
      (p.type === "deletion" && typeof p.id !== "string")
    )
      throw Error();
    return p;
  } catch {
    throw usage(t("无效任务句柄"));
  }
}
export function rootCommand(version: string) {
  return new Command()
    .name("deckflow")
    .description(t("deckflow 云端文件命令行客户端"))
    .version(version)
    .option("--lang <en|zh|auto>", t("选择语言：en、zh 或 auto"))
    .option("--api-url <url>", t("仅本次使用的 API 基础地址"))
    .option("--web-url <url>", t("仅本次使用的 Web 地址"))
    .option("--ws <id>", t("可选：覆盖默认工作空间；使用 ws ls 获取 ID"))
    .option("--quiet", t("减少状态输出"))
    .option("--json", t("输出 JSON"))
    .option("--no-input", t("禁用隐式交互"))
    .option("--yes", t("确认此操作"))
    .option("--dry-run", t("只预检"))
    .option("--timeout <seconds>", t("请求超时秒数"), "30")
    .option("--wait-timeout <duration>", t("异步任务等待时限"), "10m")
    .option("--verbose", t("向 stderr 输出诊断"))
    .configureOutput({ writeErr: () => {} })
    .exitOverride();
}

export const locations = [
  "page",
  "pages",
  "line",
  "lines",
  "sheet",
  "range",
  "at",
  "start",
  "end",
  "path",
  "entry",
  "artboard",
  "angle",
];
export function locate(c: Command) {
  for (const k of locations) c.option("--" + k + " <value>");
  return c;
}
// Boundaries are the ends of the inputs before formatting. Map them while
// formatting the concatenated lines, even when a line spans two inputs.
function displayLines(lines: string[], o: Options, boundaries: number[] = []) {
  let n = 0,
    blank = false,
    index = 0,
    consumed = 0,
    written = 0;
  const escapeTabs = (s: string) =>
    o.showTabs || o.showAll ? s.replaceAll("\t", "^I") : s;
  return lines
    .map((line) => {
      const body = line.replace(/\r?\n$/, ""),
        ending = line.slice(body.length);
      const omit = o.squeezeBlank && blank && !body;
      blank = !body;
      const prefix =
        !omit && (o.numberNonblank ? !blank : o.number)
          ? String(++n).padStart(6) + "\t"
          : "";
      const marker = (o.showEnds || o.showAll) && ending ? "$" : "";
      const result = omit ? "" : prefix + escapeTabs(body) + marker + ending;
      while (
        index < boundaries.length &&
        boundaries[index] <= consumed + line.length
      ) {
        const relative = boundaries[index] - consumed;
        boundaries[index++] =
          written +
          (!relative || omit
            ? 0
            : relative === line.length
              ? result.length
              : prefix.length +
                escapeTabs(body.slice(0, relative)).length +
                (relative > body.length
                  ? marker.length + relative - body.length
                  : 0));
      }
      consumed += line.length;
      written += result.length;
      return result;
    })
    .join("");
}
function joinedText(chunks: string[]) {
  if (
    chunks.reduce((n, v) => n + v.length, 0) >
    bufferConstants.MAX_STRING_LENGTH - 1024 * 1024
  )
    fail(
      "TEXT_SIZE_LIMIT",
      t("文本超过单个 JSON 字符串的运行时大小限制；请使用普通文本输出或 get"),
    );
  return chunks.join("");
}
export function commands(root: Command, register: Register) {
  const isolated = new Command();
  legacy(isolated, (cmd, run) => {
    if (
      ["auth", "config", "page", "album"].includes(cmd.parent?.name() ?? "") ||
      cmd.name() === "status"
    )
      register(cmd, run);
  });
  for (const cmd of isolated.commands.filter((c) =>
    ["auth", "config", "status", "page", "album"].includes(c.name()),
  ))
    root.addCommand(cmd);
  featureCommands(root, register);
  const add = (
    parent: Command,
    syntax: string,
    description: string,
    run: Run,
    options?: (c: Command) => Command,
  ) => {
    let c = parent.command(syntax).description(description);
    if (options) c = options(c);
    if (parent === root) {
      projectionOptions(c);
      budgetOptions(c);
    }
    const usesReferences =
      parent === root &&
      [
        "ls",
        "info",
        "find",
        "grep",
        "search",
        "grant",
        "revoke",
        "ask",
        "open",
        "view",
        "cat",
        "get",
      ].includes(c.name());
    if (usesReferences && c.name() !== "search")
      c.addHelpText("after", () =>
        t(
          "可复用 JSON 结果中的 deckflow:// 引用。引用仍需当前实例和工作区的访问权限。",
        ),
      );
    register(c, async (ctx, args, o) => {
      if (usesReferences) await ctx.bindReadContext();
      if (
        c.name() !== "grant" &&
        c.name() !== "revoke" &&
        o.role &&
        !["manager", "teammate"].includes(o.role)
      )
        throw usage(t("角色必须是 manager 或 teammate"));
      if (o.set && !["manager", "teammate"].includes(o.set))
        throw usage(t("角色必须是 manager 或 teammate"));
      if (o.ifVersion !== undefined && !o.ifVersion)
        throw usage(t("--if-version 不能为空"));
      if (o.idempotencyKey !== undefined && !o.idempotencyKey)
        throw usage(t("--idempotency-key 不能为空"));
      if (o.revision !== undefined && !/^[A-Za-z0-9_-]+$/.test(o.revision))
        throw usage(t("无效版本 ID"));
      const projection =
        parent === root ? project(c.name(), o, !!ctx.opts.json) : undefined;
      if (parent === root && ["cat", "grep", "search"].includes(c.name())) {
        const bounded = await budgetRead(ctx, c.name(), args, o, run);
        if (bounded) return bounded.result;
      }
      if (!projection) return run(ctx, args, o);
      const {
        compact: _compact,
        fields: _fields,
        refsOnly: _refsOnly,
        ...query
      } = o;
      const result = await run(ctx, args, query);
      return projection(
        result,
        o.refsOnly && !ctx.opts.dryRun
          ? await referenceBinding(ctx)
          : undefined,
      );
    });
  };
  add(root, "doctor", t("诊断配置与连接"), async (ctx) => doctor(ctx));
  const stub = (p: Command, s: string, opts?: (c: Command) => Command) =>
    add(
      p,
      s,
      t("当前后端未提供此能力"),
      async () => {
        throw new CliError("NOT_IMPLEMENTED", t("当前后端未提供此能力"), 2);
      },
      (cmd) => unavailableCommand(opts ? opts(cmd) : cmd),
    );
  const mutate = (c: Command) =>
    c.option("--if-version <version>").option("--idempotency-key <key>");
  add(
    root,
    "ls [container]",
    t("枚举直接成员或文档引用列表"),
    async (ctx, [path = "/"], o) => discover(ctx, path, o),
    (c) => listingOptions(c, false),
  );
  add(
    root,
    "info <object>",
    t("查询指定版本的读取能力、成员和当前权限"),
    async (ctx, [path], o) => {
      if (
        o.permissions ||
        o.user !== undefined ||
        o.subjectRole !== undefined ||
        o.cursor !== undefined ||
        o.limit !== undefined
      )
        return permissionInfo(ctx, path, o);
      const folder = isContainerReference(path);
      const input = await readInput(
        ctx,
        folder ? await containerPath(ctx, path) : path,
        o,
        "info",
      );
      const found = await resolveObject(
        ctx,
        input.path,
        folder ? "directory" : input.ref ? "file" : undefined,
      );
      const binding = await referenceBinding(ctx);
      const row = { ...objectOutput(found), ...(await markInfo(ctx, found)) };
      if (row.kind === "directory") {
        if (o.revision) referenceConflict();
        return {
          ...row,
          ...(await describeObject(ctx, row)),
          ref: objectReference(binding, found),
        };
      }
      if (
        !row.currentRevisionId &&
        !input.options.revision &&
        !input.ref?.child &&
        !input.ref?.selectors
      )
        return {
          ...row,
          ...(await describeObject(ctx, row)),
          ref: objectReference(binding, found),
          content_status: "not_available",
        };
      const detail = await readRevision(ctx, found, input);
      const revisionId = detail?.id ?? row.currentRevisionId!;
      const selected = {
        ...row,
        revision_id: revisionId,
        ...(detail ? { revision_format: detail.format } : {}),
        ref: encodeReference({
          ...binding,
          version: 1,
          fileId: row.id,
          ...input.ref,
          revisionId,
        }),
      };
      return {
        ...selected,
        ...(await describeObject(ctx, row, revisionId, detail)),
      };
    },
    (c) =>
      permissionOptions(c.option("--revision <id>", t("读取指定历史版本"))),
  );
  registerPermissions(root, add);
  registerMarks(root, add);
  registerOpen(root, add);
  async function writeChunk(chunk: string) {
    if (!process.stdout.write(chunk)) await once(process.stdout, "drain");
  }
  async function textCursorKey(
    ctx: Context,
    o: Options,
    row: { file_id: string; revision_id?: string | null; snapshot?: string },
  ) {
    return createHash("sha256")
      .update(
        JSON.stringify([
          await ctx.apiUrl(),
          await ctx.space(),
          await ctx.credentialScope(),
          row.file_id,
          row.revision_id,
          row.snapshot,
          o.line,
          o.lines,
          o.format ?? "text",
        ]),
      )
      .digest("hex");
  }
  async function readText(
    ctx: Context,
    input: ReadInput,
    stream: boolean,
    resolved?: ObjectRow,
    range?: Tail,
    resume?: boolean,
  ) {
    const page = catCursor(input.options);
    const row = resolved ?? (await file(ctx, input.path)),
      api = await ctx.client();
    const revision = await readRevision(
      ctx,
      row,
      row.format === "binary" &&
        row.currentRevisionId &&
        !input.options.revision
        ? {
            ...input,
            options: { ...input.options, revision: row.currentRevisionId },
          }
        : input,
    );
    const format = String(revision?.format ?? row.format ?? "").toLowerCase();
    const revisionId = revision?.id ?? row.currentRevisionId;
    const o = input.options;
    const parsed = () => {
      if (!revisionId)
        throw new CliError("CONTENT_NOT_AVAILABLE", t("文件尚无可下载版本"), 6);
      return readParsed(
        ctx,
        row,
        revisionId,
        format,
        o,
        page,
        input.ref,
        stream ? writeChunk : undefined,
      );
    };
    if (
      usesParse(format, o) ||
      (format === "binary" &&
        (revision
          ? /^(audio|video)\//.test(revision.detectedMediaType ?? "") ||
            /^\.?(mp4|m4v|mov|webm|mkv)$/i.test(revision.extension ?? "")
          : row.mediaKind))
    )
      return parsed();
    if (
      o.path !== undefined &&
      format &&
      !["json", "text", "txt"].includes(format)
    )
      throw usage(t("所选位置或输出格式不适用"));
    const c = revision
      ? await api("revision.content", {
          spaceId: await ctx.space(),
          fileId: row.id,
          revisionId: revision.id,
        })
      : await api("file.content", {
          spaceId: await ctx.space(),
          fileId: row.id,
        });
    if (
      (revision && c.revisionId !== revision.id) ||
      (revisionId && c.revisionId && revisionId !== c.revisionId) ||
      (c.fileId && c.fileId !== row.id)
    )
      fail("REVISION_MISMATCH", t("内容版本不匹配"), 6);
    const ref = o.path
      ? null
      : input.ref && revision
        ? encodeReference({ ...input.ref, revisionId: revision.id })
        : revisionId
          ? encodeReference({
              ...(await referenceBinding(ctx)),
              version: 1,
              fileId: row.id,
              revisionId,
              ...(o.line || o.lines
                ? { selectors: { lines: o.line ?? o.lines! } }
                : {}),
            })
          : undefined;
    const locator = o.line
      ? { line: Number(o.line) }
      : o.lines
        ? { lines: o.lines }
        : o.path
          ? { path: o.path }
          : null;
    const metadata = {
      ref,
      file_id: row.id,
      path: row.path,
      revision: c.revisionId ?? revisionId,
      revision_id: c.revisionId ?? revisionId,
      source: "original_text" as const,
      locator,
      snapshot: c.sha256,
    };
    if (!/^(text\/|application\/(json|xml))/i.test(c.mediaType)) {
      if (
        !o.source &&
        revisionId &&
        (format === "binary" ||
          (!format &&
            /^(image|video|audio)\/|^application\/(pdf|vnd\.)/i.test(
              c.mediaType,
            )))
      )
        return parsed();
      fail("TEXT_NOT_AVAILABLE", t("没有可读文本表示"));
    }
    if (page?.cursor) throw usage(t("无效或范围不符的 cursor"));
    if (o.cursor && metadata.snapshot)
      pagination(o, await textCursorKey(ctx, o, metadata));
    if (ctx.opts.dryRun)
      return {
        dry_run: true,
        text_chunks: undefined,
        ...metadata,
        size_bytes: c.bytes,
        mime_type: c.mediaType,
      };

    if (o.scan && c.bytes > 67108864)
      throw usage(t("已达到正文匹配预算，请缩小选区"));
    if (range && (range.full !== c.sha256 || range.start >= c.bytes))
      throw usage(t("无效或范围不符的 cursor"));
    if (resume && c.sha256 && c.bytes <= cacheLimit && revisionId) {
      const cached = await (
        await verifiedText(ctx, row.id, revisionId, c.sha256)
      ).read();
      if (cached !== undefined && Buffer.byteLength(cached) === c.bytes)
        return { ...metadata, text_chunks: [cached], cache_hit: true };
    }
    const res = await ctx.fetch(c.url, {
      ...(range ? { headers: { Range: "bytes=" + range.start + "-" } } : {}),
      signal: AbortSignal.timeout(ctx.requestMs),
    });
    if (!res.ok) {
      await res.body?.cancel();
      throw Object.assign(new Error(t("文本读取失败")), {
        status: res.status,
      });
    }
    const tail = range && checkTail(range, c.bytes, res) ? range : undefined;
    const chunks: string[] = [];
    const digest = createHash("sha256");
    const decoder = new TextDecoder("utf-8", { fatal: true, ignoreBOM: true });
    let size = 0;
    const reader = res.body?.getReader();
    try {
      while (reader) {
        const { done, value } = await reader.read();
        if (done) break;
        size += value.byteLength;
        if (o.scan && size > 67108864)
          throw usage(t("已达到正文匹配预算，请缩小选区"));
        digest.update(value);
        chunks.push(decoder.decode(value, { stream: true }));
      }
      chunks.push(decoder.decode());
    } catch (error) {
      await reader?.cancel().catch(() => {});
      if (
        (error as NodeJS.ErrnoException).code ===
        "ERR_ENCODING_INVALID_ENCODED_DATA"
      )
        return fail("TEXT_NOT_AVAILABLE", t("内容不是 UTF-8 文本"));
      throw error;
    } finally {
      reader?.releaseLock();
    }
    const snapshot = digest.digest("hex");
    if (
      (typeof c.bytes === "number" && size !== c.bytes - (tail?.start ?? 0)) ||
      (tail ? snapshot !== tail.digest : c.sha256 && snapshot !== c.sha256)
    )
      fail("DOWNLOAD_INTEGRITY_FAILED", t("下载内容与服务端校验值不一致"), 9);
    return {
      ...metadata,
      snapshot: tail?.full ?? snapshot,
      tail,
      text_chunks: chunks,
      ...(o.scan && c.sha256 ? { verified_size: c.bytes } : {}),
    };
  }
  async function readMany(
    ctx: Context,
    paths: string[],
    inputs: ReadInput[],
    plain: boolean,
    transform: boolean,
    o: Options,
  ) {
    const items: Record<string, unknown>[] = [];
    const errors: { path: string; code: string }[] = [];
    const chunks: string[] = [];
    const boundaries: number[] = [];
    let firstError: unknown;
    let partial = false,
      length = 0;
    for (const [i, input] of paths.entries()) {
      let entry: Awaited<ReturnType<typeof readText>>;
      try {
        // Only flush a complete, validated input. A later page may invalidate
        // the snapshot even after earlier chunks have arrived.
        entry = await readText(ctx, inputs[i], false);
      } catch (error) {
        if (!errors.length) firstError = error;
        const code = error instanceof CliError ? error.code : "READ_FAILED";
        const problem = { path: input, code };
        errors.push(problem);
        items.push({ input, status: "failed", code });
        partial = true;
        if (!ctx.opts.json)
          process.stderr.write(JSON.stringify(problem) + "\n");
        continue;
      }
      const { text_chunks: parts, ...meta } = entry;
      if ("status" in meta && meta.status === "partial") partial = true;
      if (plain) {
        for (const chunk of parts ?? []) await writeChunk(chunk);
        continue;
      }
      const item: Record<string, unknown> = { input, ...meta };
      if (!ctx.opts.dryRun) {
        let newlines = 0,
          last = "";
        for (const chunk of parts ?? []) {
          chunks.push(chunk);
          length += chunk.length;
          if (meta.source === "original_text" && chunk) {
            for (
              let pos = chunk.indexOf("\n");
              pos >= 0;
              pos = chunk.indexOf("\n", pos + 1)
            )
              newlines++;
            last = chunk.at(-1)!;
          }
        }
        if (meta.source === "original_text") {
          const total = newlines + Number(!!last && last !== "\n");
          Object.assign(item, {
            status: total ? "ready" : "empty",
            coverage: { total, returned: total, offset: 0 },
            missing: [],
            next_cursor: null,
          });
        }
        boundaries.push(length);
      }
      items.push(item);
    }
    if (errors.length === paths.length) {
      if (firstError instanceof Error)
        Object.assign(firstError, { operation: { errors, items } });
      throw firstError;
    }
    if (partial) process.exitCode = exitCodes.partial_success;
    if (plain) return { text_chunks: [] };
    const meta = {
      items,
      errors,
      status: partial ? "partial" : "ready",
      partial,
    };
    if (ctx.opts.dryRun) return { ...meta, dry_run: true };
    const raw = joinedText(chunks);
    const text = transform
      ? displayLines(raw.match(/[^\n]*\n|[^\n]+$/g) ?? [], o, boundaries)
      : raw;
    let j = 0;
    for (const item of items) {
      if (item.status === "failed") continue;
      item.span = {
        start: boundaries[j - 1] ?? 0,
        end: boundaries[j],
        unit: "utf16",
      };
      j++;
    }
    return { ...meta, text, content: text };
  }
  add(
    root,
    "cat <file...>",
    t("读取原文、已有解析正文或大纲"),
    async (ctx, args, o) => {
      const paths = args.flat();
      const inputs = await Promise.all(
        paths.map((path) => readInput(ctx, path, o, "cat")),
      );
      if (paths.length === 1) o = inputs[0].options;
      else if (
        inputs.some(
          (input) =>
            input.ref?.selectors || input.ref?.child || input.ref?.revisionId,
        )
      )
        throw usage(
          t(
            "固定版本或选区须逐份读取，请对每个引用分别运行 deckflow cat REF --json。",
          ),
        );
      const format = o.format ?? "text";
      const paged = o.limit !== undefined || o.cursor !== undefined;
      if (!["text", "markdown", "json", "csv"].includes(format))
        throw unsupported("--format " + format);
      if (o.cursor === "") throw usage("--cursor");
      if (paged && !ctx.opts.json) throw usage("--limit / --cursor: --json");
      if (o.limit !== undefined) integer(o.limit, 1, 100);
      if (
        paths.length > 1 &&
        (o.revision ||
          paged ||
          !["text", "markdown"].includes(format) ||
          o.outline ||
          locations.some((k) => o[k] !== undefined))
      )
        throw usage(
          t(
            "多文件只支持 text 或 markdown。版本、选区、大纲、分页和正文预算限单文件。部分成功退出 10。",
          ),
        );
      validateCat(o);
      if (o.line !== undefined && o.lines !== undefined)
        throw usage("--line / --lines");
      let start = 1,
        end = Number.MAX_SAFE_INTEGER;
      if (o.line !== undefined) start = end = integer(o.line, 1);
      if (o.lines !== undefined) {
        if (!/^\d+-\d+$/.test(o.lines)) throw usage("--lines N-M");
        [start, end] = o.lines.split("-").map((v) => integer(v, 1));
        if (end < start) throw usage("--lines N-M");
      }
      const transform =
        o.number ||
        o.numberNonblank ||
        o.squeezeBlank ||
        o.showEnds ||
        o.showTabs ||
        o.showAll;
      if (transform && !["text", "markdown"].includes(format))
        throw usage(t("所选位置或输出格式不适用"));
      if (o.path !== undefined && transform)
        throw usage(t("所选位置或输出格式不适用"));
      const plain =
        !ctx.opts.json &&
        !ctx.opts.dryRun &&
        !transform &&
        !o.line &&
        !o.lines &&
        !o.path &&
        format !== "json";
      if (paths.length > 1)
        return readMany(ctx, paths, inputs, plain, !!transform, o);
      const entry = await readText(ctx, inputs[0], plain);
      if (plain) {
        for (const chunk of entry.text_chunks ?? []) await writeChunk(chunk);
        return { text_chunks: [] };
      }
      if (ctx.opts.dryRun) return entry;
      const { text_chunks, ...meta } = entry;
      const raw = joinedText(text_chunks ?? []);
      if (meta.source !== "original_text") {
        const text = transform
          ? displayLines(raw.match(/[^\n]*\n|[^\n]+$/g) ?? [], o)
          : raw;
        return {
          ...meta,
          text,
          content: format === "json" ? JSON.parse(raw) : text,
        };
      }
      if (o.path) {
        const content = jsonNode(raw, o.path);
        const text =
          typeof content === "string" && format !== "json"
            ? content
            : JSON.stringify(content);
        return {
          ...meta,
          text,
          content,
          coverage: { total: 1, returned: 1, offset: 0 },
          missing: [],
          next_cursor: null,
          status: "ready",
        };
      }
      const allLines = raw.match(/[^\n]*\n|[^\n]+$/g) ?? ([] as string[]);
      if ((o.lines || o.line) && end > allLines.length)
        throw usage(t("行号超出范围"));
      let lines = allLines.slice(start - 1, end);
      const total = lines.length;
      let offset = 0;
      let next_cursor: string | null = null;
      if (paged) {
        const key = await textCursorKey(ctx, o, meta);
        offset = pagination(o, key).offset;
        if (o.cursor && offset >= total)
          throw usage(t("无效或范围不符的 cursor"));
        const batch = listing(lines, o, key);
        lines = batch.items as string[];
        next_cursor = batch.next_cursor;
      }
      const text = transform ? displayLines(lines, o) : lines.join("");
      let content: unknown = text;
      if (format === "json") {
        try {
          content = JSON.parse(text.replace(/^\uFEFF/, ""));
        } catch {
          throw usage("--format json");
        }
      }
      return {
        ...meta,
        text,
        content,
        next_cursor,
        coverage: { total, returned: lines.length, offset },
        missing: [],
        status: total ? "ready" : "empty",
      };
    },
    (c) =>
      c
        .option("--page <n>", t("按原页码读取，页码从 1 开始"))
        .option("--pages <N-M>", t("页区间，包含两端"))
        .option("--line <n>", t("读取原文行号，从 1 开始"))
        .option("--lines <N-M>", t("原文行区间，包含两端"))
        .option("--sheet <name>", t("指定工作表名称"))
        .option("--range <A1:B3>", t("选择工作表中的 A1 区域"))
        .option("--at <seconds>", t("读取覆盖该秒数的已有转写"))
        .option("--start <seconds>", t("转写起点秒数，包含起点"))
        .option("--end <seconds>", t("转写终点秒数，不含终点"))
        .option("--path <path>", t("选择 JSON 节点，例如 $.items[0]"))
        .option("--revision <id>", t("读取指定历史版本"))
        .option(
          "--format <format>",
          t("输出格式为 text、markdown、json 或单表 csv"),
        )
        .option("--outline", t("只读已有大纲和标题位置"))
        .option("--source", t("仅读取获准的文本源码"))
        .option("--limit <n>", t("每次返回 1 至 100 项，需配合 --json"))
        .option("--cursor <token>", t("继续游标"))
        .addHelpText("after", t("仅访问已有内容，不会创建转换或识别任务。"))
        .addHelpText(
          "after",
          t(
            "多文件只支持 text 或 markdown。版本、选区、大纲、分页和正文预算限单文件。部分成功退出 10。",
          ),
        )
        .addHelpText(
          "after",
          t(
            "固定版本或选区须逐份读取，请对每个引用分别运行 deckflow cat REF --json。",
          ),
        )
        .option("-n, --number")
        .option("-b, --number-nonblank")
        .option("-s, --squeeze-blank")
        .option("-E, --show-ends")
        .option("-T, --show-tabs")
        .option("-A, --show-all"),
  );
  add(
    root,
    "mkdir <directory>",
    t("创建目录"),
    async (ctx, [path], o) => {
      path = remote(path).normalize("NFC");
      if (path.startsWith("id:")) throw usage(t("创建需要绝对路径"));
      let parentId: string | null = null;
      let current = "",
        missing = false;
      let result: ObjectRow | undefined;
      const api = await ctx.client(),
        ws = await ctx.space();
      const parts = path.slice(1).split("/");
      if (
        parts.some(
          (part) =>
            !part.trim() ||
            Array.from(part).length > 255 ||
            part.includes("\x7f"),
        )
      )
        throw usage(t("目录名须为 1–255 个有效字符"));
      for (let i = 0; i < parts.length; i++) {
        current += "/" + parts[i];
        const hits: ObjectRow[] = missing
          ? []
          : (await all(api, ws, parentId)).filter(
              (row) => row.name === parts[i],
            );
        if (hits.length > 1) fail("TYPE_MISMATCH", t("路径存在歧义"), 6);
        let row: ObjectRow | undefined = hits[0];
        if (row) {
          if (row.kind !== "directory")
            fail("NOT_A_DIRECTORY", t("父级不是目录"));
          if (i === parts.length - 1 && !o.parents)
            fail("OBJECT_EXISTS", t("目标存在"), 6);
        } else {
          if (i < parts.length - 1 && !o.parents)
            fail("OBJECT_NOT_FOUND", t("父目录不存在"), 5);
          if (ctx.opts.dryRun) {
            missing = true;
            continue;
          }
          try {
            const created = await api("folder.add", {
              spaceId: ws,
              parentId,
              name: parts[i],
            });
            row = {
              ...created,
              kind: "directory",
              path: current,
              workspace_id: ws,
            } as ObjectRow;
          } catch (error) {
            if (!o.parents || (error as { status?: number }).status !== 409)
              throw error;
            const concurrent: ObjectRow[] = (
              await all(api, ws, parentId)
            ).filter((item) => item.name === parts[i]);
            if (concurrent.length !== 1 || concurrent[0].kind !== "directory")
              throw error;
            row = concurrent[0];
          }
        }
        parentId = row.id;
        result = { ...row, kind: "directory", path: current, workspace_id: ws };
      }
      if (ctx.opts.dryRun) return { dry_run: true, path };
      return objectOutput(result!);
    },
    (c) => c.option("--parents"),
  );
  add(
    root,
    "get <source> <local-path>",
    t("下载原始字节"),
    async (ctx, [source, path], o) => {
      if (multiGet(o)) return downloadTree(ctx, source, path, o);
      const input = await readInput(ctx, source, o, "get");
      const row = await file(ctx, input.path);
      if (input.ref && !input.options.revision && !row.currentRevisionId)
        throw new CliError("CONTENT_NOT_AVAILABLE", t("文件尚无可下载版本"), 6);
      const revision =
        input.options.revision ??
        (input.ref ? row.currentRevisionId! : undefined);
      const saved = await download(
        ctx,
        row.id,
        {
          output: path,
          overwrite: !!o.force,
          revision,
        },
        row,
      );
      return input.ref
        ? {
            ...saved,
            ref: encodeReference({ ...input.ref, revisionId: revision }),
          }
        : saved;
    },
    (c) =>
      getOptions(
        c.option("--force").option("--revision <id>", t("读取指定历史版本")),
      ),
  );
  registerBatch(root, add);
  const put: Run = async (ctx, [local, path], o) => {
    if (o.resume !== undefined) {
      if (!o.resume) throw usage(t("无效的本地操作 ID"));
      if (o.ifVersion !== undefined || o.idempotencyKey !== undefined)
        throw usage(
          t("--resume 不能与 --if-version 或 --idempotency-key 合用"),
        );
      if (local !== undefined || path !== undefined || o.force)
        throw usage(t("--resume 不能与其他上传参数合用"));
      return upload(ctx, undefined, { resume: o.resume });
    }
    if (!local || !path)
      throw usage(t("缺少 {0}", ["<local-path> <destination>"]));
    if ((await lstat(ctx.path(local))).isDirectory()) {
      if (
        o.force ||
        o.ifVersion !== undefined ||
        o.idempotencyKey !== undefined
      )
        throw usage(
          t("目录上传不能使用 --force、--if-version 或 --idempotency-key"),
        );
      const parent = await directory(ctx, path);
      return upload(ctx, local, {
        directoryParent: parent.id === "root" ? null : parent.id,
        recursive: true,
        createFolders: true,
      });
    }
    const d = await destination(ctx, path, basename(local));
    if (o.idempotencyKey) {
      const recovered = await replayUpload(ctx, local, {
        folderId: d.parentId,
        name: d.name,
        key: o.idempotencyKey,
        targetId: d.target?.id,
        sourceKind: o.generatedContent ? "new" : undefined,
        ifVersion: o.ifVersion,
      });
      if (recovered !== undefined) return recovered;
    }
    if (o.ifVersion !== undefined && !d.target)
      fail("VERSION_CONFLICT", t("指定版本的目标已不存在"), 6);
    if (d.target && !o.force) fail("OBJECT_EXISTS", t("目标存在"), 6);
    if (d.target) {
      guard(d.target, o);
      if (d.target.kind !== "file") throw unsupported(t("目录覆盖"));
    }
    return upload(
      ctx,
      local,
      {
        folder: d.parentId ?? "/",
        name: d.name,
        sourceName: o.generatedContent ? d.name : basename(local),
        sourceKind: o.generatedContent ? "new" : undefined,
        resume: o.resume,
        idempotencyKey: o.idempotencyKey,
        ifVersion: o.ifVersion,
        ...(o.ifVersion !== undefined
          ? { expectedCurrentRevisionId: d.target?.currentRevisionId ?? null }
          : {}),
      },
      d.target?.id,
    );
  };
  add(root, "put [local-path] [destination]", t("上传文件或目录"), put, (c) =>
    mutate(c)
      .option("--force")
      .option("--resume <id>", t("按操作 ID 恢复上传，省略本地路径和目标")),
  );
  add(
    root,
    "new <file-path>",
    t("创建受管文件"),
    async (ctx, [path], o) => {
      if (o.type !== undefined)
        throw unsupported(t("创建时显式指定 MIME 类型；当前由服务端探测"));
      if (o.content !== undefined && o.fromStdin)
        throw usage(t("--content 与 --from-stdin 互斥"));
      remote(path);
      if ((await maybe(ctx, path))?.kind === "directory")
        fail("TYPE_MISMATCH", t("文件路径指向已有目录"));
      const dir = await mkdtemp(join(tmpdir(), "deckflow-new-"));
      let keepSource = false;
      try {
        const local = join(dir, "content");
        const chunks: Buffer[] = [];
        if (o.fromStdin)
          for await (const b of process.stdin) chunks.push(Buffer.from(b));
        const data = o.fromStdin
          ? Buffer.concat(chunks)
          : Buffer.from(o.content ?? "");
        await writeFile(local, data, { mode: 0o600 });
        const result = await put(ctx, [local, path], {
          ...o,
          generatedContent: "yes",
        });
        if (ctx.opts.dryRun) {
          const { files: _files, ...preview } = result as Record<
            string,
            unknown
          >;
          return { ...preview, target: path };
        }
        return result;
      } catch (error) {
        const operation = (
          error as {
            operation?: { resume?: string; source_retained?: boolean };
          }
        ).operation;
        keepSource = Boolean(operation?.resume);
        if (operation && keepSource) operation.source_retained = true;
        throw error;
      } finally {
        if (!keepSource) await rm(dir, { recursive: true, force: true });
      }
    },
    (c) =>
      mutate(c)
        .option(
          "--type <mime>",
          t("不支持指定 MIME 类型，服务端会自动探测。请省略 --type"),
        )
        .option("--content <text>")
        .option("--from-stdin")
        .addHelpText("after", "\n  deckflow new /a.txt --dry-run --json"),
  );
  add(
    root,
    "mv <source> <destination>",
    t("移动或重命名"),
    async (ctx, [source, path], o) => {
      if (o.idempotencyKey !== undefined)
        throw unsupported(t("移动的调用方幂等键"));
      const row = await resolveObject(ctx, source);
      if (row.id === "root") throw usage(t("不能移动根目录"));
      guard(row, o);
      const d = await renameDestination(ctx, row, path);
      if (d.target)
        fail(
          o.force ? "UNSUPPORTED_OPERATION" : "OBJECT_EXISTS",
          t("目标已存在"),
          o.force ? 2 : 6,
        );
      if (row.kind === "directory" && d.path.startsWith(row.path + "/"))
        throw usage(t("不能移动到自身后代"));
      const parent = row.kind === "file" ? row.folderId : row.parentId;
      const moved = (parent ?? null) !== d.parentId;
      if (moved) return move(ctx, row, d, o);
      const plan = await localPlan(ctx, row, d, o);
      if (ctx.opts.dryRun) return plan;
      const api = await ctx.client(),
        spaceId = await ctx.space();
      const params = {
        spaceId,
        expectedRowVersion: row.rowVersion!,
        name: d.name,
      };
      const updated =
        row.kind === "file"
          ? await api("file.modify", { ...params, fileId: row.id })
          : await api("folder.modify", { ...params, folderId: row.id });
      const result = { ...row, ...updated, path: d.path };
      return objectOutput(result);
    },
    (c) =>
      mutate(c)
        .option("--plan <id>", t("执行前核对 --dry-run 返回的 action_id"))
        .option("--force"),
  );
  add(
    root,
    "cp <source> [destination]",
    t("复制文件或目录，省略目标时在原处自动命名"),
    async (ctx, [source, path], o) => {
      const row = await resolveObject(ctx, source);
      guard(row, o);
      if (path === undefined) return duplicate(ctx, row, o);
      const d = await destination(ctx, path, row.name);
      if (d.target && !(row.kind === "file" && o.idempotencyKey))
        fail(
          o.force ? "UNSUPPORTED_OPERATION" : "OBJECT_EXISTS",
          t("目标存在"),
          o.force ? 2 : 6,
        );
      if (row.kind === "directory" && !o.recursive)
        throw usage(t("复制目录需要 --recursive"));
      if (
        row.kind === "directory" &&
        (row.path === "/" ||
          d.path === row.path ||
          d.path.startsWith(row.path + "/"))
      )
        throw usage(t("不能复制到自身或后代"));
      const entries =
        row.kind === "directory" ? await tree(ctx, row, true) : [];
      if (ctx.opts.dryRun || o.plan !== undefined) {
        const plan = await namedCopyPlan(ctx, row, d, o, entries);
        if (ctx.opts.dryRun)
          return {
            ...plan.preview,
            items: entries.map(objectOutput),
          };
        if (plan.apply) return plan.apply();
      }
      const api = await ctx.client(),
        spaceId = await ctx.space();
      const copy = async (
        r: ObjectRow,
        parentId: string | null,
        name: string,
        key: string,
      ) =>
        api("file.add", {
          spaceId,
          folderId: parentId,
          name,
          source: {
            type: "revision",
            sourceFileId: r.id,
            sourceRevisionId: r.currentRevisionId!,
          },
          refs: [
            {
              sourceFileId: r.id,
              sourceRevisionId: r.currentRevisionId!,
              operation: "copy",
            },
          ],
          idempotencyKey: key,
        });
      const key = o.idempotencyKey ?? randomUUID();
      if (row.kind === "file") return copy(row, d.parentId, d.name, key);
      const rootFolder = await api("folder.add", {
        spaceId,
        parentId: d.parentId,
        name: d.name,
      });
      const parents = new Map([[row.path, rootFolder.id]]);
      const results: unknown[] = [
        { ok: true, id: rootFolder.id, path: d.path },
      ];
      for (const entry of entries)
        try {
          const parent = parents.get(dirname(entry.path));
          if (!parent) throw usage(t("父目录复制失败"));
          const created =
            entry.kind === "directory"
              ? await api("folder.add", {
                  spaceId,
                  parentId: parent,
                  name: entry.name,
                })
              : await copy(
                  entry,
                  parent,
                  entry.name,
                  createHash("sha256")
                    .update(JSON.stringify([key, entry.id]))
                    .digest("hex"),
                );
          if (entry.kind === "directory" && "id" in created)
            parents.set(entry.path, created.id);
          results.push({
            ok: true,
            path: d.path + entry.path.slice(row.path.length),
            result: created,
          });
        } catch (error) {
          const failure = error as {
            code?: string;
            status?: number;
            data?: unknown;
            message?: string;
          };
          const cause = {
            code:
              failure.code ??
              (failure.status
                ? `HTTP_${failure.status}`
                : "BACKEND_UNAVAILABLE"),
            status: failure.status,
            server_reason: failure.data ?? failure.message,
          };
          results.push({
            ok: false,
            path: d.path + entry.path.slice(row.path.length),
            error: cause,
          });
          throw new CliError("PARTIAL_FAILURE", t("目录复制部分成功"), 9, {
            results,
            cause: cause.code,
            cause_status: cause.status,
            server_reason: cause.server_reason,
          });
        }
      return { items: results, next_cursor: null };
    },
    (c) =>
      mutate(c)
        .option("--plan <id>", t("执行前核对 --dry-run 返回的 action_id"))
        .option("--force")
        .option("--recursive"),
  );
  add(
    root,
    "trash <target-or-action> [id]",
    t(
      "移入回收站，或使用 ls、restore id:<id>、delete id:<id> --yes、empty --yes",
    ),
    async (ctx, [action, target], o) => {
      if (o.idempotencyKey !== undefined)
        throw unsupported(t("回收站操作不支持自定义幂等键"));
      const single = action === "restore" || action === "delete";
      if (
        single
          ? !target || !/^id:[a-zA-Z0-9_]+$/.test(target)
          : target !== undefined
      )
        throw usage(t("请指定唯一的回收站目标 id:<id>"));
      if (single || action === "ls" || action === "empty") {
        if (action !== "restore" && o.plan !== undefined) throw usage("--plan");
        if (o.recursive || o.ifVersion !== undefined)
          throw usage(t("此操作不接受递归或版本参数"));
        if (
          (action === "delete" || action === "empty") &&
          !ctx.opts.yes &&
          !ctx.opts.dryRun
        )
          throw usage(t("永久删除必须指定 --yes"));
        const spaceId = await ctx.space(),
          api = await ctx.client();
        const entries: import("@deckflow/sdk").Result<"trash.list">["items"] =
          [];
        let cursor: string | undefined;
        do {
          const page = await api("trash.list", { spaceId, cursor, limit: 100 });
          entries.push(
            ...page.items.filter(
              (entry) =>
                entry.spaceId === spaceId &&
                (!single || entry.targetId === target.slice(3)),
            ),
          );
          cursor = page.nextCursor ?? undefined;
          if (single && entries.length) break;
        } while (cursor);
        if (action === "ls") return { items: entries };
        if (single && entries.length !== 1)
          throw new CliError("NOT_FOUND", t("回收站中未找到目标"), 4);
        if (action === "restore") return restore(ctx, entries[0]!, o);
        if (ctx.opts.dryRun) return { dry_run: true, action, items: entries };
        const jobs = [];
        for (const entry of entries) {
          const params = {
            spaceId,
            entryId: entry.id,
            expectedRowVersion: entry.rowVersion,
          };
          const result = await api("trash.purge", params);
          jobs.push({
            ...result,
            job_id: jobId({ type: "deletion", spaceId, id: result.id }),
          });
        }
        return single ? jobs[0] : { jobs };
      }
      remote(action);
      if (action === "/") throw usage(t("禁止删除根目录"));
      const row = await resolveObject(ctx, action);
      if (row.id === "root") throw usage(t("禁止删除根目录"));
      guard(row, o);
      const api = await ctx.client(),
        spaceId = await ctx.space();
      if (
        row.kind === "directory" &&
        !o.recursive &&
        (await all(api, spaceId, row.id)).length
      )
        fail("DIRECTORY_NOT_EMPTY", t("目录非空，需要 --recursive"), 6);
      if (ctx.opts.dryRun || o.plan !== undefined)
        return trashWithPlan(ctx, row, o);
      const base = { spaceId, expectedRowVersion: row.rowVersion! };
      const entry = await api("trash.add", {
        ...base,
        targetType: row.kind === "file" ? "file" : "folder",
        targetId: row.id,
        recursive: !!o.recursive,
      }).catch((error: unknown) => {
        if (
          [404, 405, 501].includes((error as { status?: number }).status ?? 0)
        )
          throw unsupported(t("服务端专用回收站接口，请升级 deckflow"));
        throw error;
      });
      if (
        entry.spaceId !== spaceId ||
        entry.targetId !== row.id ||
        typeof entry.trashedAt !== "string" ||
        !Number.isFinite(Date.parse(entry.trashedAt)) ||
        typeof entry.originalPath !== "string"
      )
        throw new CliError(
          "INVALID_TRASH_RESPONSE",
          t("服务端未返回有效的回收站条目"),
          9,
        );
      return entry;
    },
    (c) =>
      mutate(c)
        .option("--plan <id>", t("执行前核对 --dry-run 返回的 action_id"))
        .option("--recursive"),
  );
  add(
    root,
    "view <file>",
    t("读取已有视觉预览"),
    async (ctx, [path], o) => {
      const input = await readInput(ctx, path, o, "view");
      o = input.options;
      if (o.output !== undefined && (o.url || !o.output))
        throw usage("--output");
      if (o.page !== undefined && o.pages !== undefined)
        throw usage(t("--page 与 --pages 互斥"));
      integer(o.limit ?? "50", 1, 100);
      if (o.url && (o.page !== undefined || o.pages !== undefined))
        throw usage(t("--url 不支持页面选择"));
      if (o.url && (o.revision || input.ref))
        throw unsupported(t("历史版本的 Web 深链接"));
      validateFrames(o);
      const grid =
        o.grid !== undefined
          ? (await import("./grid.js")).checkGrid(ctx, o)
          : undefined;
      const paging = await preparePreview(ctx, input.path, o);
      const { row, pinned, revision: revisionId } = paging;
      if (o.url)
        return {
          viewer_url:
            (await ctx.webUrl()) +
            `/s/${encodeURIComponent(await ctx.space())}/files/${encodeURIComponent(row.id)}`,
          url_only: true,
        };
      const api = await ctx.client(),
        spaceId = await ctx.space();
      if (!revisionId) fail("PREVIEW_NOT_AVAILABLE", t("没有当前版本预览"));
      const historical = Boolean(input.ref || o.revision || pinned);
      let detail = historical
        ? (await readRevision(ctx, row, {
            ...input,
            options: { ...o, revision: revisionId! },
          }))!
        : row;
      const format = String(detail.format ?? row.format ?? "").toLowerCase();
      const mime = String(
        detail.detectedMediaType ??
          row.mime_type ??
          (row.mediaKind ? row.mediaKind + "/" : ""),
      );
      const pinnedRef = await previewRef(
        ctx,
        row,
        revisionId!,
        format,
        o,
        input.ref,
      );
      const pageSelection = o.page !== undefined || o.pages !== undefined;
      const modern = Boolean(
        grid ||
        positioned(o) ||
        (format && pageSelection) ||
        (!pageSelection &&
          (o.output ||
            [
              "text",
              "json",
              "xlsx",
              "audio",
              "video",
              "html",
              "binary",
            ].includes(format)) &&
          format),
      );
      if (modern) {
        const frames = await savedFrames(
          ctx,
          row,
          format,
          mime,
          o,
          paging,
          pinnedRef,
          grid,
        );
        if (frames) return frames;
      }
      const representation = modern
        ? { revisionId, fileId: row.id, mediaType: mime }
        : historical
          ? await api("revision.content", {
              spaceId,
              fileId: row.id,
              revisionId: revisionId!,
            })
          : await api("file.content", { spaceId, fileId: row.id });
      if (
        (historical && representation.revisionId !== revisionId) ||
        (representation.fileId && representation.fileId !== row.id)
      )
        fail("REVISION_MISMATCH", t("内容版本不匹配"), 6);
      if (
        typeof representation.mediaType === "string" &&
        representation.mediaType.startsWith("image/")
      ) {
        if (o.output) throw unsupported("--output");
        if (o.page || o.pages) throw usage(t("单图不支持页面选择"));
        if (o.cursor !== undefined) throw usage(t("单图不支持游标分页"));
        if (representation.revisionId !== revisionId)
          fail("PREVIEW_OUTDATED", t("视觉资源版本已变化"));
        return {
          file_id: row.id,
          ref: pinnedRef,
          path: row.path,
          revision: revisionId,
          status: "ready",
          viewer_url: null,
          pages: [],
          next_cursor: null,
          image: {
            mime_type: representation.mediaType,
            retrieval: {
              method: "revision.content",
              params: {
                spaceId,
                fileId: row.id,
                revisionId: revisionId,
              },
            },
          },
        };
      }
      if (!historical)
        detail = await api("revision.detail", {
          spaceId,
          fileId: row.id,
          revisionId: revisionId!,
        });
      const tasks = await api("conversion.list", {
        spaceId,
        fileId: row.id,
        revisionId: revisionId!,
      });
      const candidates = tasks.items.filter(
        (t) =>
          ((!input.ref && !t.revisionId) || t.revisionId === revisionId) &&
          (!o.output ||
            !t.options?.resolution ||
            t.options.resolution <= 1280) &&
          t.target === "screenshots" &&
          t.status === "succeeded" &&
          t.outputs.length > 0,
      );
      const target = o.page ? integer(o.page, 1) : undefined;
      const task =
        (target &&
          candidates.find((t) =>
            t.outputs.some(
              (x) =>
                x.locator?.page === target &&
                x.locator.hidden !== true &&
                x.locator.visible !== false,
            ),
          )) ||
        candidates[0];
      if (!task) fail("PREVIEW_NOT_AVAILABLE", t("没有当前版本预览"));
      const complete = await screenshotOutputs(
        api,
        {
          spaceId,
          fileId: row.id,
          revisionId: revisionId!,
          operationId: task!.operationId,
        },
        task!.outputs,
      );
      if (!complete.length)
        fail("PREVIEW_NOT_AVAILABLE", t("没有可用预览产物"));
      const mapped = sourcePages(
        task!.outputs,
        complete,
        input.ref || grid || (format && ["pptx", "keynote"].includes(format))
          ? String(detail.format)
          : undefined,
      );
      if (mapped.length !== complete.length && !o.page && !o.pages)
        fail("PREVIEW_LOCATION_UNAVAILABLE", t("无法确认预览的原始页码"));
      const pages = mapped.map(({ output: x, page }) => ({
        page,
        artifact_id: x.artifactId,
        retrieval: {
          method: "conversion.content",
          params: {
            spaceId,
            fileId: row.id,
            revisionId: revisionId,
            operationId: task!.operationId,
            artifactId: x.artifactId,
            itemId: x.itemId,
          },
        },
        mime_type: x.mediaType,
      }));
      if (!pages.length)
        fail("PREVIEW_LOCATION_UNAVAILABLE", t("无法确认预览的原始页码"));
      pages.sort((a, b) => a.page - b.page);
      // Only resolved document metadata (or explicit truncation metadata) proves
      // a document's length. The number of available images does not.
      const metadata = detail.documentMetadata as
        | {
            report?: {
              results?: Record<string, { status?: string; value?: unknown }>;
            };
          }
        | undefined;
      let total: number | null = task!.truncated?.pages ?? null;
      for (const [key, value] of Object.entries(
        metadata?.report?.results ?? {},
      )) {
        if (
          /(^|\.)(page_count|slide_count)$/.test(key) &&
          value.status === "resolved" &&
          typeof value.value === "number" &&
          Number.isSafeInteger(value.value) &&
          value.value > 0
        )
          total = Math.max(total ?? 0, value.value);
      }
      let from = 1,
        to = total ?? pages.at(-1)!.page;
      if (o.page) from = to = integer(o.page, 1);
      if (o.pages) {
        if (!/^\d+-\d+$/.test(o.pages)) throw usage(t("页范围需要 N-M"));
        [from, to] = o.pages.split("-").map((x) => integer(x, 1));
        if (from > to) throw usage(t("无效页范围"));
      }
      if (total !== null && to > total) throw usage(t("页码超出范围"));
      const selected = pages.filter((x) => x.page >= from && x.page <= to);
      if (mapped.length !== complete.length && to > pages.at(-1)!.page)
        fail("PREVIEW_LOCATION_UNAVAILABLE", t("无法确认预览的原始页码"));
      const coverage = [...new Set(selected.map((x) => x.page))];
      // Compact ranges avoid allocating an unbounded array for a large request.
      const missing: { from: number; to: number }[] = [];
      let next = from;
      for (const page of coverage) {
        if (page > next) missing.push({ from: next, to: page - 1 });
        next = page + 1;
      }
      if (next <= to) missing.push({ from: next, to });
      const snapshot = createHash("sha256")
        .update(JSON.stringify([task!.operationId, total, pages]))
        .digest("hex");
      if (pinned && pinned.snapshot !== snapshot)
        throw usage(t("无效或范围不符的 cursor"));
      if (!selected.length)
        fail("PREVIEW_NOT_AVAILABLE", t("请求页面暂无预览"));
      if (
        !historical &&
        (await file(ctx, "id:" + row.id)).currentRevisionId !== revisionId
      )
        fail("PREVIEW_OUTDATED", t("预览版本已变化"));
      const batch = paging.batch(selected, snapshot);
      const overview = grid
        ? await (
            await import("./grid.js")
          ).makeGrid(ctx, grid, batch.items, (item, remaining) =>
            loadPreview(ctx, item, remaining),
          )
        : undefined;
      if (o.output && !grid)
        await savePreviews(
          ctx,
          batch.items as typeof pages,
          o.output,
          Boolean(o.page),
        );
      if (missing.length && !ctx.opts.json)
        process.stderr.write(
          t("请求的预览存在缺页：{0}", [JSON.stringify(missing)]) + "\n",
        );
      return {
        file_id: row.id,
        ref: pinnedRef,
        path: row.path,
        revision: revisionId,
        status: missing.length ? "partial" : "ready",
        requested: { from, to },
        coverage,
        missing,
        total_pages: total,
        viewer_url: null,
        ...batch,
        pages: batch.items,
        overview,
        snapshot,
      };
    },
    (c) =>
      frameOptions(paginate(c))
        .option("--page <n>")
        .option("--pages <range>")
        .option(
          "--output <path>",
          t("单图或概览写入 .webp，图组写入目录，不覆盖"),
        )
        .option("--url", t("使用 open FILE 生成固定版本的查看器链接"))
        .option("--revision <id>", t("读取指定历史版本")),
  );
  add(
    root,
    "find [scope]",
    t("元数据查询"),
    async (ctx, [path = "/"], o) => {
      if (advancedFind(o)) return discover(ctx, path, o, true);
      const { limit } = pagination(o);
      const folder = isContainerReference(path);
      const input = await readInput(
        ctx,
        folder ? await containerPath(ctx, path) : path,
        o,
        "info",
      );
      if (
        input.ref &&
        (input.ref.child ||
          input.ref.selectors ||
          o.type ||
          o.after ||
          o.before ||
          o.cursor)
      )
        throw unsupported(t("此命令的文档版本或选区引用"));
      const lookup =
        !input.ref && (o.type?.includes("/") || (o.name && !o.type));
      if (lookup) {
        const address = remote(input.path);
        const result = await pagedFind(
          ctx,
          folder && address.startsWith("id:")
            ? "folder:" + address.slice(3)
            : address,
          o,
        );
        if (result) return result;
        if (!ctx.opts.json)
          process.stderr.write(
            t("旧服务未声明名称和 MIME 分页支持，正在按目录遍历。") + "\n",
          );
      }
      let resume: FindStep[] = [];
      if (o.cursor) {
        const { trail } = JSON.parse(
          Buffer.from(o.cursor, "base64url").toString(),
        );
        if (
          !Array.isArray(trail) ||
          !trail.length ||
          !trail.every(
            (x) =>
              Number.isSafeInteger(x?.index) &&
              x.index >= 0 &&
              typeof x.snapshot === "string" &&
              /^[A-Za-z0-9_-]{43}$/.test(x.snapshot),
          )
        )
          throw usage(t("无效或范围不符的 cursor"));
        resume = trail;
      }

      const scope = await resolveObject(
        ctx,
        input.path,
        folder ? "directory" : input.ref ? "file" : undefined,
      );
      const pinned = input.ref
        ? await readRevision(ctx, scope, input)
        : undefined;
      const binding = await referenceBinding(ctx);
      if (
        o.type &&
        !["document", "image", "audio", "video"].includes(
          o.type.toLowerCase(),
        ) &&
        !/^[a-z0-9!#$&^_.+-]+\/[a-z0-9!#$&^_.+-]+$/i.test(o.type)
      )
        throw usage(
          t("--type 需要 document、image、audio、video 或 MIME 类型"),
        );
      const pageKey = JSON.stringify([
        "find",
        await ctx.apiUrl(),
        await ctx.credentialScope(),
        await ctx.space(),
        scope.id,
        o.name,
        o.type,
        o.after,
        o.before,
      ]);
      pagination(o, pageKey);
      const titlePrefix = o.name?.split(/[?*]/, 1)[0] ?? "";
      const fixedLength =
        o.name && !o.name.includes("*") ? Array.from(o.name).length : undefined;
      const regex = o.name
        ? new RegExp(
            "^" +
              o.name
                .split("*")
                .map((x) =>
                  x
                    .split("?")
                    .map((y) => y.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"))
                    .join("."),
                )
                .join(".*") +
              "$",
            "u",
          )
        : undefined;
      const unavailable: { id: string; path: string; status?: number }[] = [];
      const items: ReturnType<typeof objectOutput>[] = [];
      let next_cursor: string | null = null;
      const after = o.after ? Date.parse(o.after) : undefined,
        before = o.before ? Date.parse(o.before) : undefined;
      for await (const { row: r, trail } of findRows(ctx, scope, resume)) {
        if (regex && !regex.test(r.name)) {
          if (r.kind !== "file") continue;
          // Adding a suffix cannot fix a mismatched literal prefix. Avoid a
          // revision lookup (and a false permission warning) in that case.
          const stem = r.name + ".";
          if (!stem.startsWith(titlePrefix) && !titlePrefix.startsWith(stem))
            continue;
          if (
            fixedLength !== undefined &&
            Array.from(stem).length >= fixedLength
          )
            continue;
          const format = String(pinned?.format ?? r.format ?? "").toLowerCase();
          const family = ["text", "binary", "audio", "video"].includes(format);
          let extension = dottedExtension(pinned?.extension ?? r.extension);
          if (!extension && !pinned && r.currentRevisionId) {
            try {
              extension = await originalExtension(ctx, r);
            } catch (error) {
              const status = (error as { status?: number }).status;
              if (status !== 403 && status !== 404) throw error;
              unavailable.push({ id: r.id, path: r.path, status });
              continue;
            }
          }
          if (extension) r.extension = extension;
          else if (!family) extension = dottedExtension(format);
          // Match file.discover even when a title already has a suffix.
          if (!extension || !regex.test(r.name + extension)) continue;
        }
        if (after !== undefined || before !== undefined) {
          const created = Date.parse(String(r.createdAt));
          if (
            !Number.isFinite(created) ||
            (after !== undefined && created < after) ||
            (before !== undefined && created >= before)
          )
            continue;
        }
        if (o.type) {
          if (r.kind !== "file") continue;
          const category = formatCategory(r.format);
          if (
            category &&
            !o.type.includes("/") &&
            category !== o.type.toLowerCase()
          )
            continue;
          if (!category || o.type.includes("/")) {
            const c = await (
              await ctx.client()
            )("file.content", {
              spaceId: await ctx.space(),
              fileId: r.id,
            }).catch((error) => {
              const status = (error as { status?: number }).status;
              if (![403, 404].includes(status ?? 0)) throw error;
              unavailable.push({ id: r.id, path: r.path, status });
              return null;
            });
            if (!c) continue;
            const t = o.type.toLowerCase();
            const mediaType = c.mediaType.toLowerCase();
            const yes = t.includes("/")
              ? mediaType === t
              : t === "document"
                ? /^(application\/(pdf|vnd\.|msword)|text\/)/.test(mediaType)
                : ["image", "audio", "video"].includes(t)
                  ? mediaType.startsWith(t + "/")
                  : false;
            if (!yes) continue;
          }
        }
        if (items.length === limit) {
          next_cursor = Buffer.from(
            JSON.stringify({ key: pageKey, offset: 0, trail }),
          ).toString("base64url");
          break;
        }
        items.push({
          ...objectOutput(r),
          ...listingReference(
            binding,
            pinned ? { ...r, currentRevisionId: pinned.id } : r,
          ),
          ...(pinned && { revision_id: pinned.id, metadata_scope: "current" }),
        });
      }
      const result = {
        items,
        next_cursor,
        ...(lookup && { discovery: "legacy" }),
      };
      return unavailable.length
        ? { ...result, partial: true, unavailable_items: unavailable }
        : result;
    },
    (c) => listingOptions(c, true),
  );
  const scopeRow = async (ctx: Context, path: string) => {
    const row = await resolveObject(
      ctx,
      await containerPath(ctx, path),
      isContainerReference(path) ? "directory" : undefined,
    );
    return row;
  };
  const scopeOf = async (ctx: Context, path: string) =>
    scopeFor(await scopeRow(ctx, path));
  const scopeFor = (row: ObjectRow) =>
    row.id === "root"
      ? { type: "space" as const }
      : row.kind === "file"
        ? { type: "file" as const, fileId: row.id }
        : { type: "folder" as const, folderId: row.id };
  registerAsk(root, add);
  registerZip(root, add);
  add(
    root,
    "grep <query> [scope]",
    t("在已授权的正文中匹配原文"),
    async (ctx, [query, path = "/"], o) => {
      if (o.literal && o.regex)
        throw usage(t("--literal 与 --regex 不能同时使用"));
      if (!query) throw usage("grep <query>");
      const filters = collectionFilters(o);
      const mode = o.literal ? "literal" : "regex";
      const limit = integer(o.limit ?? "50", 1, 100);
      if (explicitSelection(path, o))
        return selectedMatches(ctx, query, path, o, readText);
      validateGrepCursor(o.cursor);
      const api = await ctx.client(),
        spaceId = await ctx.space(),
        resolved = await scopeRow(ctx, path),
        scope = scopeFor(resolved);
      if (scope.type === "file")
        return selectedMatches(
          ctx,
          query,
          "id:" + scope.fileId,
          o,
          readText,
          resolved,
        );
      const binding = await referenceBinding(ctx);
      const page = await continuation(
        ctx,
        ["grep", mode, query, scope, filters, !!o.ignoreCase],
        o.cursor,
      );
      await requireCollectionSupport(ctx, filters);
      const raw = await api("search.find", {
        spaceId,
        scope,
        query,
        filters,
        mode,
        limit,
        cursor: page.cursor,
        caseSensitive: !o.ignoreCase,
        ...(mode === "literal" ? { allWords: "off" as const } : {}),
      });
      const items = [];
      const objects = new Map<string, ObjectRow | null>();
      for (const hit of raw.hits ?? []) {
        let object = objects.get(hit.fileId);
        if (object === undefined) {
          object = await file(ctx, "id:" + hit.fileId).catch((e) => {
            if ([401, 403].includes(e?.status)) throw e;
            return null;
          });
          objects.set(hit.fileId, object);
        }
        items.push({
          ...evidenceReference(
            binding,
            hit,
            object?.format ?? (hit.kind === "slides" ? "pptx" : undefined),
          ),
          file_id: hit.fileId,
          path:
            object?.path_status === "unavailable"
              ? null
              : (object?.path ?? null),
          ...(!object || object.path_status === "unavailable"
            ? { path_status: "unavailable" }
            : {}),
          matched_text: hit.evidence?.matchedText,
          source: "index",
          score: hit.ranking?.score,
          snippet: hit.evidence?.snippet,
          location: hit.location,
          retrieval_mode: mode,
          index_provenance: raw.coverage,
          hit,
        });
      }
      return {
        items,
        next_cursor: page.next(raw.nextCursor, items.length),
        coverage: raw.coverage,
        partial:
          raw.status === "partial" || raw.coverage?.completeness === "partial",
        provenance: raw,
        retrieval_mode: mode,
      };
    },
    (c) => {
      for (const k of [
        "revision",
        "line",
        "lines",
        "page",
        "pages",
        "sheet",
        "table",
        "chart",
        "range",
        "at",
        "start",
        "end",
      ])
        c.option("--" + k + " <value>");
      return filterOptions(paginate(c))
        .option("--literal", t("只匹配字面量"))
        .option("--regex", t("使用 RE2 正则表达式（默认）"))
        .option("--ignore-case");
    },
  );
  registerSearch(root, add, scopeOf);
  const ws = root.command("ws").description(t("工作空间"));
  const planned = (c: Command) =>
    c.option("--plan <id>", t("执行前核对 --dry-run 返回的 action_id"));
  add(
    ws,
    "ls",
    t("列出空间"),
    async (ctx, _, o) => {
      pagination(o);
      const pageKey = JSON.stringify([
        "workspaces",
        await ctx.apiUrl(),
        await ctx.credentialScope(),
      ]);
      pagination(o, pageKey);
      const raw = await (await ctx.client())("my.spaces", {});
      const items = Array.isArray(raw)
        ? raw
        : ((raw as unknown as { rows: unknown[] }).rows ?? []);
      return listing(items, o, pageKey);
    },
    paginate,
  );
  for (const action of [
    "info",
    "use",
    "members",
    "usage",
    "quota",
    "balance",
    "edit",
  ]) {
    add(
      ws,
      action === "use" ? "use <workspace>" : `${action} [workspace]`,
      t("读取或管理工作空间"),
      async (ctx, [selector], o) => {
        if (action === "edit") {
          if (selector !== undefined) checkTarget(ctx, selector);
          if (o.description !== undefined) throw unsupported(t("空间描述编辑"));
          if (o.name === undefined) throw usage(t("需要 --name"));
          if (!o.name.trim() || Array.from(o.name).length > 64)
            throw usage(t("空间名称须为 1–64 个字符，不能全为空白"));
        }
        if (action === "members") {
          pagination(o);
          if (selector !== undefined) checkTarget(ctx, selector);
          pagination(
            o,
            JSON.stringify([selector ?? (await ctx.space()), "members"]),
          );
        }
        const id = selector ?? (await ctx.space()),
          api = await ctx.client();
        ctx.opts.ws = id;
        if (action === "info") return api("space.detail", { id });
        if (action === "use") {
          await api("space.detail", { id });
          if (!ctx.opts.dryRun) await ctx.setConfig("space", id);
          return { workspace_id: id, dry_run: !!ctx.opts.dryRun };
        }
        if (action === "members") {
          const items: unknown[] = [];
          for (let offset = 0; ;) {
            const page = await api("space.users", {
              spaceId: id,
              _startIndex: offset,
              _maxResults: 100,
            });
            items.push(...page.rows);
            offset += page.rows.length;
            if (!page.rows.length || offset >= page.count) break;
          }
          return listing(items, o, JSON.stringify([id, "members"]));
        }
        if (action === "edit") {
          const name = o.name!.trim();
          const action_id = await confirmationId(ctx, o.plan, "space.rename", {
            id,
            name,
          });
          return ctx.opts.dryRun
            ? { dry_run: true, action_id, spaceId: id, name }
            : api("space.rename", { id, name });
        }
        const b = await api("billing.detail", { spaceId: id });
        if (action === "balance")
          return {
            unit: "credit_unit",
            available: b.available_units,
            frozen: b.frozen_units,
            total: b.balance_units,
            display: b.balance,
          };
        if (action === "usage")
          return {
            storage_bytes: b.storage_bytes,
            egress_used_bytes: b.egress_used_bytes,
            period: b.period,
          };
        const limit = BigInt(b.plan.storageGB) * 1073741824n,
          used = BigInt(b.storage_bytes);
        return {
          storage_bytes: {
            limit: limit.toString(),
            used: used.toString(),
            remaining: (limit > used ? limit - used : 0n).toString(),
          },
          period: b.period,
        };
      },
      (c) =>
        action === "edit"
          ? planned(c)
              .option(
                "--name <name>",
                t("空间名称须为 1–64 个字符，不能全为空白"),
              )
              .option("--description <text>")
              .addHelpText(
                "after",
                t("同时指定工作空间和 --ws 时，两者必须一致。"),
              )
          : action === "members"
            ? paginate(c)
            : c,
    );
  }
  add(
    ws,
    "invite <account>",
    t("邀请成员"),
    async (ctx, [account], o) => {
      const recipient = account.includes("@")
        ? { email: account }
        : /^\+?[0-9 -]{5,20}$/.test(account)
          ? { mobile: account }
          : { userId: account };
      const role = (o.role ?? "teammate") as "manager" | "teammate";
      if (!["teammate", "manager"].includes(role))
        throw usage("--role manager|teammate");
      const request = { spaceId: await ctx.space(), ...recipient, role };
      const action_id = await confirmationId(
        ctx,
        o.plan,
        "space.addInvite",
        request,
      );
      return ctx.opts.dryRun
        ? { dry_run: true, operation: "ws invite", action_id, ...request }
        : (await ctx.client())("space.addInvite", request);
    },
    (c) => planned(c).option("--role <role>"),
  );
  for (const action of ["remove", "role"]) {
    add(
      ws,
      `${action} <member-id>`,
      t("管理成员"),
      async (ctx, [userId], o) => {
        if (userId.includes("@")) throw unsupported(t("按邮箱解析成员"));
        if (action === "role" && !["teammate", "manager"].includes(o.set!))
          throw usage("--set manager|teammate");
        const api = await ctx.client(),
          spaceId = await ctx.space();
        const request = {
          spaceId,
          userId,
          ...(action === "role" && { role: o.set }),
        };
        const action_id = await confirmationId(
          ctx,
          o.plan,
          "ws." + action,
          request,
        );
        if (ctx.opts.dryRun)
          return {
            dry_run: true,
            operation: "ws " + action,
            action_id,
            ...request,
          };
        return action === "remove"
          ? api("spaceUser.remove", { spaceId, userId })
          : api("spaceUser.changeRole", {
              spaceId,
              userId,
              role: o.set as "manager" | "teammate",
            });
      },
      (c) =>
        action === "role"
          ? planned(c).requiredOption("--set <role>")
          : planned(c),
    );
  }
  stub(ws, "new <slug>", (c) => c.option("--name <name>"));
  const checkTarget = (ctx: { opts: { ws?: string } }, id: string) => {
    if (!id.trim() || (ctx.opts.ws !== undefined && ctx.opts.ws !== id))
      throw usage(t("确认值必须与空间 ID 一致"));
  };
  add(
    ws,
    "rm <workspace>",
    t("预检或申请删除空间"),
    async (ctx, [spaceId], o) => {
      checkTarget(ctx, spaceId);
      if (o.confirm !== undefined && o.confirm !== spaceId)
        throw usage(t("确认值必须与空间 ID 一致"));
      if (!ctx.opts.dryRun && Boolean(o.confirm) !== Boolean(ctx.opts.yes))
        throw usage("ws rm <workspace> --confirm <workspace> --yes");
      ctx.opts.ws = spaceId;
      const action_id = await confirmationId(
        ctx,
        o.plan,
        "space.requestDeletion",
        { spaceId, waiveUnits: o.waiveUnits, waivePlanEnd: o.waivePlanEnd },
      );
      const api = await ctx.client();
      if (!o.confirm || ctx.opts.dryRun) {
        const check = await api("space.deletionPreflight", { spaceId });
        return {
          ...check,
          spaceId,
          dry_run: true,
          action_id,
          can_delete:
            check.state === "active" &&
            Array.isArray(check.blockers) &&
            check.blockers.length === 0,
        };
      }
      const request = await api("space.requestDeletion", {
        spaceId,
        requestKey: o.idempotencyKey || randomUUID(),
        waiveUnits: o.waiveUnits,
        waivePlanEnd: o.waivePlanEnd,
      });
      if (request.state === "active" && request.blockers?.length)
        throw new CliError("WORKSPACE_DELETE_BLOCKED", t("空间删除被阻止"), 6, {
          blockers: request.blockers,
        });
      if (
        request.spaceId !== spaceId ||
        !request.requestId ||
        request.state !== "pending_deletion" ||
        !request.deadline
      )
        throw new CliError(
          "WORKSPACE_DELETE_UNCONFIRMED",
          t("请查询空间删除进度"),
          6,
          { state: request.state },
        );
      return request;
    },
    (c) =>
      planned(c)
        .option(
          "--confirm <workspace-id>",
          "ws rm <workspace-id> --confirm <workspace-id> --yes",
        )
        .option("--waive-units <units>")
        .option("--waive-plan-end <timestamp>")
        .option("--idempotency-key <key>"),
  );
  add(
    ws,
    "deletion-status <workspace>",
    t("查看空间删除进度"),
    async (ctx, [spaceId]) => {
      checkTarget(ctx, spaceId);
      return (await ctx.client())("space.deletionStatus", { spaceId });
    },
  );
  add(
    ws,
    "cancel-deletion <workspace> <request-id>",
    t("撤销空间删除申请"),
    async (ctx, [spaceId, requestId], o) => {
      checkTarget(ctx, spaceId);
      if (!requestId.trim())
        throw usage("ws cancel-deletion <workspace> <request-id>");
      ctx.opts.ws = spaceId;
      const action_id = await confirmationId(
        ctx,
        o.plan,
        "space.cancelDeletion",
        { spaceId, requestId },
      );
      return ctx.opts.dryRun
        ? { spaceId, requestId, dry_run: true, action_id }
        : (await ctx.client())("space.cancelDeletion", { spaceId, requestId });
    },
    planned,
  );
  stub(ws, "stats [workspace]");
  const app = root.commands.find((c) => c.name() === "app")!;
  for (const action of ["convert", "render"]) {
    add(
      app,
      `${action} <file>`,
      t("提交处理任务"),
      async (ctx, [path], o) => {
        const row = await file(ctx, path);
        guard(row, o);
        if (o.force) throw unsupported(t("处理产物覆盖"));
        if (o.idempotencyKey !== undefined)
          throw unsupported(t("处理任务的调用方幂等键"));
        if (o.output !== undefined && !o.output.trim())
          throw usage(t("--output 不能为空"));
        if (!row.currentRevisionId)
          fail("CONTENT_NOT_AVAILABLE", t("文件尚无可处理的版本"), 6);
        const format = String(row.format ?? row.name.split(".").at(-1))
          .toLowerCase()
          .replace(/^key$/, "keynote");
        const supported =
          action === "convert"
            ? ["docx", "keynote"]
            : ["pptx", "docx", "pdf", "keynote"];
        if (!supported.includes(format))
          fail("UNSUPPORTED_FORMAT", t("不支持的输入格式"));
        let target: Awaited<ReturnType<typeof destination>> | undefined;
        let outputDir: ObjectRow | undefined;
        if (o.output) {
          if (action === "render") outputDir = await directory(ctx, o.output);
          else {
            target = await destination(
              ctx,
              o.output,
              row.name.replace(/\.[^.]+$/, "") + ".pdf",
            );
            if (target.target) fail("OBJECT_EXISTS", t("输出目标存在"), 6);
          }
        }
        if (
          (action === "convert" && o.to !== "pdf") ||
          (action === "render" && o.to !== "webp")
        )
          fail("UNSUPPORTED_FORMAT", t("不支持的输出格式"));
        if (o.pages) throw unsupported(t("渲染页范围"));
        if (ctx.opts.dryRun)
          return {
            dry_run: true,
            file_id: row.id,
            revisionId: row.currentRevisionId,
            path: target?.path ?? outputDir?.path,
            folderId: target ? target.parentId : outputDir?.id,
          };
        const p = {
          spaceId: await ctx.space(),
          fileId: row.id,
          revisionId: row.currentRevisionId!,
        };
        const task = await (
          await ctx.client()
        )("conversion.add", {
          ...p,
          target: action === "convert" ? "pdf" : "screenshots",
          options: action === "render" ? { resolution: 1280 } : {},
        });
        const handle = jobId({
          ...p,
          type: "conversion",
          operationId: task.operationId,
        });
        if (["failed", "cancelled"].includes(task.status))
          throw new CliError("JOB_FAILED", t("处理任务失败"), 9, {
            job_id: handle,
            state: task.status,
            serverCode: task.errorCode,
            retryable: task.retryable,
          });
        if (action === "render") requireCompleteRender(task, handle);
        if (!o.output) {
          const outputs =
            action === "render" && task.status === "succeeded"
              ? await screenshotOutputs(
                  await ctx.client(),
                  { ...p, operationId: task.operationId },
                  task.outputs,
                )
              : task.outputs;
          return {
            job_id: handle,
            state: task.status,
            output: outputs.length ? outputs : null,
          };
        }
        const persisted: unknown[] = [];
        try {
          const done = await poll(
            (signal) =>
              ctx
                .client()
                .then((api) =>
                  api(
                    "conversion.detail",
                    { ...p, operationId: task.operationId },
                    signal,
                  ),
                ),
            (v) => ["succeeded", "failed", "cancelled"].includes(v.status),
            ctx.waitMs,
          );
          if (done.status !== "succeeded")
            throw new CliError("JOB_FAILED", t("处理任务失败"), 9, {
              job_id: handle,
              state: done.status,
              serverCode: done.errorCode,
              retryable: done.retryable,
            });
          if (action === "render") requireCompleteRender(done, handle);
          if (outputDir) {
            const current = await maybe(ctx, o.output!);
            if (
              !current ||
              current.kind !== "directory" ||
              current.id !== outputDir.id
            )
              throw new CliError(
                "OUTPUT_TARGET_CHANGED",
                t("等待期间输出目录已变化，请核实输出目标"),
                6,
                {
                  job_id: handle,
                },
              );
            outputDir = current;
          }
          if (target) {
            const parent = await maybe(ctx, dirname(target.path));
            if (
              !parent ||
              parent.kind !== "directory" ||
              (parent.id === "root" ? null : parent.id) !== target.parentId
            )
              throw new CliError(
                "OUTPUT_TARGET_CHANGED",
                t("等待期间输出父目录已变化"),
                6,
                { job_id: handle },
              );
          }
          const outputs =
            action === "render"
              ? await screenshotOutputs(
                  await ctx.client(),
                  { ...p, operationId: task.operationId },
                  done.outputs,
                )
              : done.outputs;
          if (!outputs.length)
            throw new CliError(
              "RESULT_NOT_AVAILABLE",
              t("任务产物已不可用"),
              6,
              {
                job_id: handle,
              },
            );
          for (const output of outputs) {
            const suffix = `-${output.ordinal + 1}.${output.format ?? "webp"}`;
            const name =
              target?.name ??
              Array.from(row.name.replace(/\.[^.]+$/, ""))
                .slice(0, 255 - Array.from(suffix).length)
                .join("") + suffix;
            const parentId = target
              ? target.parentId
              : outputDir!.id === "root"
                ? null
                : outputDir!.id;
            const outputPath =
              target?.path ?? outputDir!.path.replace(/\/$/, "") + "/" + name;
            const created = await (
              await ctx.client()
            )("file.add", {
              spaceId: p.spaceId,
              folderId: parentId,
              name,
              idempotencyKey: `${task.operationId}:${output.artifactId}:${output.itemId ?? ""}`,
              source: {
                type: "artifact",
                sourceFileId: row.id,
                sourceRevisionId: p.revisionId,
                sourceArtifactId: output.artifactId,
                itemId: output.itemId,
              },
              refs: [
                {
                  sourceFileId: row.id,
                  sourceRevisionId: p.revisionId,
                  operation: action === "convert" ? "convert" : "other",
                },
              ],
            });
            const stored = await finishFile(
              ctx,
              await ctx.client(),
              p.spaceId,
              created,
            );
            persisted.push({ id: stored.id, path: outputPath });
          }
          return { job_id: handle, state: "succeeded", output: persisted };
        } catch (e) {
          if (e instanceof CliError) throw e;
          if ((e as { status?: number }).status)
            throw Object.assign(e as object, {
              operation: { job_id: handle, results: persisted },
            });
          throw new CliError(
            "BACKEND_UNAVAILABLE",
            t("等待超时，服务端任务未取消"),
            9,
            { job_id: handle },
          );
        }
      },
      (c) =>
        c
          .option("--if-version <version>")
          .option(
            "--idempotency-key <key>",
            t("当前不支持处理任务的调用方幂等键"),
          )
          .requiredOption("--to <format>")
          .option("--output <path>")
          .option("--pages <range>", t("当前不支持：处理任务始终处理整份文件"))
          .option("--force"),
    );
  }
  for (const action of [
    "extract",
    "resize",
    "crop",
    "trim",
    "transcribe",
    "thumbnail",
  ]) {
    stub(app, `${action} <file>`, (c) =>
      c
        .option("--type <type>")
        .option("--width <n>")
        .option("--height <n>")
        .option("--x <n>")
        .option("--y <n>")
        .option("--start <duration>")
        .option("--end <duration>")
        .option("--language <language>")
        .option("--at <duration>")
        .option("--output <path>"),
    );
  }
  const jobs = root.command("jobs").description(t("处理任务"));
  stub(jobs, "ls", (c) => paginate(c).option("--state <state>"));
  stub(jobs, "cancel <job-id>");
  for (const action of ["status", "result"]) {
    add(jobs, `${action} <job-id>`, t("读取任务"), async (ctx, [id]) => {
      const p = jobData(id);
      if (p.spaceId !== (await ctx.space()))
        throw usage(t("任务不属于选定空间"));
      const api = await ctx.client();
      const task =
        p.type === "deletion"
          ? await api("deletionJob.detail", { spaceId: p.spaceId, id: p.id })
          : p.type === "conversion"
            ? await api("conversion.detail", {
                spaceId: p.spaceId,
                fileId: p.fileId,
                revisionId: p.revisionId,
                operationId: p.operationId,
              })
            : fail("JOB_NOT_FOUND", t("未知任务类型"), 5);
      if (action === "result" && p.type === "conversion")
        requireCompleteRender(task, id);
      if (action === "result" && ["failed", "cancelled"].includes(task.status))
        throw new CliError("JOB_FAILED", t("任务已失败或取消"), 9, {
          job_id: id,
          state: task.status,
          serverCode: "errorCode" in task ? task.errorCode : undefined,
        });
      if (
        action === "result" &&
        p.type === "conversion" &&
        task.status === "succeeded" &&
        "outputs" in task &&
        !task.outputs.length
      )
        throw new CliError("RESULT_NOT_AVAILABLE", t("任务产物已不可用"), 6, {
          job_id: id,
        });
      if (
        action === "result" &&
        !["succeeded", "completed"].includes(task.status)
      )
        fail("JOB_NOT_READY", t("任务尚未成功完成"), 6);
      if (
        action === "result" &&
        "target" in task &&
        task.target === "screenshots" &&
        task.outputs.length >= 100
      ) {
        const outputs = await screenshotOutputs(
          api,
          {
            spaceId: p.spaceId,
            fileId: p.fileId,
            revisionId: p.revisionId,
            operationId: p.operationId,
          },
          task.outputs,
        );
        return { job_id: id, ...task, outputs, state: task.status };
      }
      return {
        job_id: id,
        ...task,
        state:
          task.status === "completed"
            ? "succeeded"
            : task.status === "cancelRequested"
              ? "running"
              : task.status,
      };
    });
  }
  const version = root.command("version").description(t("文件历史"));
  add(
    version,
    "token <file>",
    t("读取条件写入的对象版本令牌"),
    async (ctx, [path]) => {
      const row = await file(ctx, path);
      return { file_id: row.id, version: row.version };
    },
  );
  add(
    version,
    "ls <file>",
    t("列出历史版本"),
    async (ctx, [path], o) => {
      await objectPage(ctx, path, o, "versions");
      const row = await file(ctx, path);
      const key = JSON.stringify([
        await ctx.apiUrl(),
        await ctx.space(),
        row.id,
        "versions",
      ]);
      const { limit, offset } = pagination(o, key);
      const raw = await (
        await ctx.client()
      )("revision.list", {
        spaceId: await ctx.space(),
        fileId: row.id,
        _maxResults: limit,
        _startIndex: offset,
      });
      const next = offset + raw.rows.length;
      return {
        items: raw.rows,
        next_cursor:
          raw.rows.length && next < raw.count
            ? Buffer.from(JSON.stringify({ key, offset: next })).toString(
                "base64url",
              )
            : null,
      };
    },
    paginate,
  );
  add(
    version,
    "restore <file>",
    t("恢复为新版本"),
    async (ctx, [path], o) => {
      if (o.ifVersion !== undefined)
        throw unsupported(
          t("恢复时的完整对象版本条件；后端仅支持当前内容版本条件"),
        );
      const row = await file(ctx, path);
      guard(row, o);
      await (
        await ctx.client()
      )("revision.detail", {
        spaceId: await ctx.space(),
        fileId: row.id,
        revisionId: o.to!,
      });
      const preview = await ctx.confirm(t("恢复文件版本"), {
        file_id: row.id,
        to: o.to,
      });
      if (preview) return preview;
      let request = {
        spaceId: await ctx.space(),
        fileId: row.id,
        revisionId: o.to!,
        expectedCurrentRevisionId: row.currentRevisionId ?? null,
        idempotencyKey: o.idempotencyKey ?? randomUUID(),
      };
      if (o.idempotencyKey !== undefined) {
        const key = createHash("sha256")
          .update(
            JSON.stringify([
              await ctx.apiUrl(),
              await ctx.credentialScope(),
              request.spaceId,
              o.idempotencyKey,
            ]),
          )
          .digest("hex");
        const path = join(ctx.stateDir, "restore-requests", key + ".json");
        await mkdir(dirname(path), { recursive: true, mode: 0o700 });
        const release = await lockfile.lock(path, {
          realpath: false,
          retries: { retries: 30, minTimeout: 25, maxTimeout: 250 },
        });
        try {
          const previous = await readJson<typeof request>(path);
          if (
            previous &&
            ["spaceId", "fileId", "revisionId", "idempotencyKey"].some(
              (key) =>
                previous[key as keyof typeof request] !==
                request[key as keyof typeof request],
            )
          )
            throw new CliError(
              "IDEMPOTENCY_CONFLICT",
              t("此幂等键已用于不同的版本恢复请求"),
              6,
            );
          if (previous) request = previous;
          else await saveJson(path, request);
        } finally {
          await release();
        }
      }
      return (await ctx.client())("revision.restore", request);
    },
    (c) =>
      c
        .option(
          "--if-version <version>",
          t("不支持完整对象版本条件，恢复时仅检查当前内容版本"),
        )
        .option("--idempotency-key <key>")
        .requiredOption(
          "--to <revision-id>",
          t("目标内容版本 ID（从 version ls 获取）"),
        ),
  );
  for (const format of ["pptx", "docx"]) {
    const group = unavailableCommand(
      root.command(format).description(t("结构化文件能力")),
    );
    add(group, "capabilities", t("结构化能力"), async () => ({
      items: [],
      next_cursor: null,
      implemented: false,
    }));
    stub(group, "info <file>");
  }
  registerManifest(root, add);
}
