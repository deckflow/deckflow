import { createHash, randomUUID } from "node:crypto";
import { dirname as localDir, join } from "node:path";
import { basename, dirname } from "node:path/posix";
import type { Command } from "commander";
import type { Params, Result } from "@deckflow/sdk";
import { exactBytes } from "./byte-size.js";
import { confirmationId } from "./preflight.js";
import {
  CliError,
  type Context,
  poll,
  readJson,
  saveJson,
  usage,
} from "./core.js";
import { t } from "./i18n.mjs";
import {
  containerPath,
  isContainerReference,
  listingReference,
  readInput,
  referenceBinding,
} from "./references.js";
import { directory, resolveObject, type Add, type Options } from "./runtime.js";

type Request = Params<"library.archivePreview">;
type Action = Request["action"];
type Job = Result<"library.archiveJob">;
type Receipt = Params<"library.archiveLookup"> & {
  version: 1;
  instance: string;
  phase: "prepared" | "dispatching";
};

const sha = (s: string) => createHash("sha256").update(s).digest("hex");
const hashPattern = /^[0-9a-f]{64}$/;
const idPattern = /^[a-zA-Z0-9_]{1,64}$/;

// Same sorted object keys and NFC name as the archive processor. The digest
// binds the idempotency key and version snapshot without exporting either.
function requestDigest(request: Params<"library.archive">) {
  return sha(
    JSON.stringify(
      ["library.archive", { ...request, name: request.name?.normalize("NFC") }],
      (_, v) =>
        v && typeof v === "object" && !Array.isArray(v)
          ? Object.fromEntries(
              Object.keys(v)
                .sort()
                .map((k) => [k, v[k]]),
            )
          : v,
    ),
  );
}

async function persistReceipt(
  ctx: Context,
  request: Params<"library.archive">,
) {
  const api = await ctx.client();
  const { id: creatorId } = await api("user.self", { _full: "no" }).catch(
    (error) => {
      throw Object.assign(error, {
        operation: {
          submission_status: "not_submitted",
          billing_status: "not_charged",
          next_step: "review_request",
        },
      });
    },
  );
  const path = join(
    localDir(ctx.credentialsPath),
    "recovery",
    randomUUID() + ".json",
  );
  const receipt: Receipt = {
    version: 1,
    instance: sha(await ctx.apiUrl()),
    spaceId: request.spaceId,
    creatorId,
    action: request.action,
    requestDigest: requestDigest(request),
    phase: "prepared",
  };
  try {
    if (
      !idPattern.test(receipt.spaceId) ||
      typeof creatorId !== "string" ||
      !idPattern.test(creatorId)
    )
      throw new Error();
    await saveJson(path, receipt);
    await saveJson(path, { ...receipt, phase: "dispatching" });
  } catch {
    throw new CliError(
      "RECOVERY_WRITE_FAILED",
      t("未能保存恢复记录，未提交任务"),
      6,
      {
        submission_status: "not_submitted",
        billing_status: "not_charged",
        next_step: "review_request",
      },
    );
  }
  if (ctx.opts.verbose) process.stderr.write("recovery_file=" + path + "\n");
  return path;
}

async function recover(ctx: Context, path: string) {
  const receipt = await readJson<Receipt>(ctx.path(path));
  const selected = (await ctx.spaceInfo()).id;
  if (
    !receipt ||
    receipt.version !== 1 ||
    receipt.instance !== sha(await ctx.apiUrl()) ||
    typeof receipt.spaceId !== "string" ||
    !idPattern.test(receipt.spaceId) ||
    typeof receipt.creatorId !== "string" ||
    !idPattern.test(receipt.creatorId) ||
    typeof receipt.requestDigest !== "string" ||
    !hashPattern.test(receipt.requestDigest) ||
    !["zip", "extract", "compress"].includes(receipt.action) ||
    !["prepared", "dispatching"].includes(receipt.phase) ||
    (selected !== undefined && receipt.spaceId !== selected)
  )
    throw usage(t("恢复记录无效或与当前实例、工作空间不符"));
  const { spaceId, creatorId, requestDigest, action } = receipt;
  if (receipt.phase === "prepared")
    return {
      action,
      submission_status: "not_submitted",
      status: "not_started",
      billing_status: "not_charged",
      charged_units: "0",
      next_step: "review_request",
    };
  const result = await (
    await ctx.client()
  )("library.archiveLookup", {
    spaceId,
    creatorId,
    requestDigest,
    action,
  });
  if (
    result?.action !== action ||
    ![
      "queued",
      "running",
      "succeeded",
      "failed",
      "partial_failed",
      "cancelRequested",
      "cancelled",
      "unknown",
    ].includes(result.status) ||
    ![
      "check_again",
      "verify_billing",
      "inspect_outputs",
      "review_failure",
      "done",
    ].includes(result.nextStep) ||
    !["submitted", "unconfirmed"].includes(result.submissionStatus) ||
    (result.submissionStatus === "submitted") !== !!result.operationId ||
    (result.operationId !== undefined &&
      (typeof result.operationId !== "string" ||
        !idPattern.test(result.operationId))) ||
    (result.submissionStatus === "unconfirmed" &&
      (result.status !== "unknown" ||
        result.billingStatus !== "unknown" ||
        result.nextStep !== "check_again")) ||
    !["charged", "not_charged", "unknown"].includes(result.billingStatus) ||
    (result.billingStatus === "charged" &&
      !/^[1-9][0-9]*$/.test(result.chargedUnits ?? "")) ||
    (result.billingStatus === "not_charged" && result.chargedUnits !== "0") ||
    (result.billingStatus === "unknown" && result.chargedUnits !== undefined)
  )
    throw new CliError("JOB_MISMATCH", t("任务类型不匹配"), 6);
  return {
    action,
    job_id: result.operationId,
    submission_status: result.submissionStatus,
    status: result.status,
    billing_status: result.billingStatus,
    charged_units: result.chargedUnits,
    next_step: result.nextStep,
  };
}

function targetBytes(input: string | undefined): number | undefined {
  if (input === undefined) return;
  const match = /^(\d+(?:\.\d+)?)(B|KB|MB|GB|KiB|MiB|GiB)$/i.exec(input);
  if (!match) throw usage(t("请输入带单位的目标大小，例如 10MB 或 10MiB"));
  const bytes = exactBytes(match[1], match[2]);
  if (bytes === undefined || bytes < 1)
    throw usage(t("请输入带单位的目标大小，例如 10MB 或 10MiB"));
  return bytes;
}

async function source(
  ctx: Context,
  text: string,
  recursive: boolean,
): Promise<Request["sources"][number]> {
  const container = isContainerReference(text);
  const resolved = await readInput(
    ctx,
    container ? await containerPath(ctx, text) : text,
    {},
    "get",
  );
  const row = await resolveObject(
    ctx,
    resolved.path,
    container ? "directory" : resolved.ref ? "file" : undefined,
  );
  if (row.kind === "directory") {
    if (row.id === "root" || !recursive)
      throw usage(t("打包目录需要 -r，不能选择工作区根目录"));
    return { type: "folder", id: row.id };
  }
  const revisionId = resolved.ref?.revisionId ?? row.currentRevisionId;
  if (!revisionId)
    throw new CliError("CONTENT_NOT_AVAILABLE", t("文件尚无可下载版本"), 6);
  return { type: "file", id: row.id, revisionId };
}

async function present(ctx: Context, job: Job, expected: Action) {
  if (job.action !== expected)
    throw new CliError("JOB_MISMATCH", t("任务类型不匹配"), 6);
  const binding = await referenceBinding(ctx);
  const entries = job.entries.map((e) => ({
    ...e,
    ...listingReference(binding, {
      kind: e.directory ? "directory" : "file",
      id: (e.directory ? e.folderId : e.fileId)!,
      currentRevisionId: e.revisionId,
    }),
  }));
  const result = {
    ...job,
    entries,
    job_id: job.operationId,
    ...(expected === "compress" &&
    job.inputBytes &&
    job.outputBytes &&
    !job.skipped
      ? { reduction_ratio: 1 - job.outputBytes / job.inputBytes }
      : {}),
  };
  if (["failed", "cancelled"].includes(job.status))
    throw new CliError("JOB_FAILED", t("工作区文件任务失败"), 5, result);
  return result;
}
async function status(
  ctx: Context,
  action: Action,
  operationId: string,
  wait = false,
) {
  const spaceId = await ctx.space();
  const api = await ctx.client();
  const read = (signal?: AbortSignal) =>
    api("library.archiveJob", { operationId, spaceId }, signal);
  const job = wait
    ? await poll(
        read,
        (j) => ["failed", "cancelled", "succeeded"].includes(j.status),
        ctx.waitMs,
      )
    : await read();
  if (job.operationId !== operationId)
    throw new CliError("JOB_MISMATCH", t("任务类型不匹配"), 6);
  return present(ctx, job, action);
}
function validateSubmission(o: Options) {
  if (o.plan !== undefined && !o.plan.trim()) throw usage("--plan <id>");
  const idempotencyKey = o.idempotencyKey;
  if (idempotencyKey === undefined) return;
  if (
    !idempotencyKey.trim() ||
    idempotencyKey.length < 8 ||
    idempotencyKey.length > 128
  )
    throw usage("--idempotency-key <8-128>");
}
async function submit(ctx: Context, request: Request, o: Options) {
  const idempotencyKey = o.idempotencyKey ?? randomUUID();
  const api = await ctx.client();
  const preview = await api("library.archivePreview", request);
  if (
    preview?.action !== request.action ||
    !preview.planId ||
    typeof preview.ready !== "boolean"
  )
    throw new CliError("ARCHIVE_UNAVAILABLE", t("服务无法验证工作区任务"), 4);
  const action_id = await confirmationId(
    ctx,
    o.plan,
    "library.archive",
    request,
    preview.planId,
  );
  const report = {
    ...preview,
    action_id,
    target: {
      folder_id: preview.folderId,
      name: preview.name,
      base_dir: preview.baseDir,
    },
    sources: request.sources,
    quality: request.quality,
    target_bytes: request.targetBytes,
    impact: {
      new_objects: preview.ready && preview.reason !== "already_within_target",
      source_changed: false,
      may_charge: preview.estimatedUnits !== "0",
    },
    verified: ["sources", "versions", "destination", "conflicts", "capacity"],
    unverified: ["final_capacity", "final_size", "delivery"],
    cost: {
      status: preview.estimatedUnits === "0" ? "free" : "estimated",
      estimated_units: preview.estimatedUnits,
    },
  };
  if (ctx.opts.dryRun) return { ...report, dry_run: true };
  // A retry can see its own output in the destination. The server resolves prior keys before planning a new job.
  if (
    !preview.ready &&
    !(o.idempotencyKey && preview.reason === "name_conflict")
  )
    throw new CliError(
      "ARCHIVE_UNAVAILABLE",
      t("工作区文件任务当前不可执行"),
      6,
      report,
    );
  await ctx.confirm(request.action, {
    target: report.target,
    source_count: request.sources.length,
    estimated_units: preview.estimatedUnits,
  });
  const submission = { ...request, planId: preview.planId, idempotencyKey };
  const recovery_file = await persistReceipt(ctx, submission);
  let operationId: string | undefined;
  try {
    ({ operationId } = await api("library.archive", submission));
    if (!operationId)
      throw new CliError("JOB_MISMATCH", t("任务类型不匹配"), 6);
    return {
      recovery_file,
      idempotency_key: idempotencyKey,
      ...(o.wait
        ? await status(ctx, request.action, operationId, true)
        : {
            action: request.action,
            job_id: operationId,
            operationId,
            status: "submitted",
            target: report.target,
          }),
    };
  } catch (error) {
    if (!(error instanceof Error)) throw error;
    throw Object.assign(error, {
      operation: {
        recovery_file,
        retryable: false,
        submission_status: operationId ? "submitted" : "unconfirmed",
        billing_status: "unknown",
        next_step: "recover",
        idempotency_key: idempotencyKey,
        job_id: operationId,
        action: request.action,
      },
    });
  }
}
export function registerZip(root: Command, add: Add) {
  add(
    root,
    "recover <receipt>",
    t("按本地恢复记录只读核对工作区任务和费用"),
    (ctx, [path]) => recover(ctx, path),
  );
  add(
    root,
    "zip [destination] [sources...]",
    t("将工作区文件或目录打包为新的 ZIP"),
    async (ctx, args, o) => {
      await ctx.bindReadContext();
      const [dest, ...paths] = args.flat().filter(Boolean);
      if (o.job) {
        if (
          dest ||
          o.recursive ||
          o.plan ||
          o.idempotencyKey ||
          ctx.opts.dryRun
        )
          throw usage("zip --job <id> [--wait]");
        return status(ctx, "zip", o.job, Boolean(o.wait));
      }
      if (
        !dest?.startsWith("/") ||
        !/^.+\.zip$/i.test(basename(dest)) ||
        dest.endsWith("/") ||
        /\/\/(?:.*)|\/(?:\.\.?)(?:\/|$)/.test(dest) ||
        !paths.length ||
        paths.length > 100
      )
        throw usage("zip /output.zip <source...> [-r]");
      validateSubmission(o);
      const parent = await directory(ctx, dirname(dest));
      const sources: Request["sources"] = [];
      for (const path of paths)
        sources.push(await source(ctx, path, !!o.recursive));
      return submit(
        ctx,
        {
          spaceId: await ctx.space(),
          action: "zip",
          folderId: parent.id,
          name: basename(dest),
          recursive: !!o.recursive,
          sources,
        },
        o,
      );
    },
    (c) =>
      c
        .option("-r, --recursive", t("包含目录及全部后代"))
        .option("--job <id>", t("查询打包任务"))
        .option("--wait", t("等待工作区任务完成"))
        .option("--plan <id>", t("执行前核对 --dry-run 返回的 action_id"))
        .option("--idempotency-key <key>", t("仅用同一请求重试")),
  );
}

export function workspaceOptions(c: Command) {
  return c
    .option(
      "--source-ref <uri>",
      t("工作区文件引用，适用于 extract 和 compress"),
    )
    .option("--destination <folder>", t("工作区目标目录，默认源文件所在目录"))
    .option("--quality <quality>", "detail | balanced | small")
    .option("--target-size <size>", t("期望体积，例如 10MB，不能保证达到"))
    .option("--name <name>", t("同格式副本文件名"))
    .option("--plan <id>", t("执行前核对 --dry-run 返回的 action_id"))
    .option("--wait", t("等待工作区任务完成"));
}
export async function workspaceApp(
  ctx: Context,
  command: string,
  action: "extract" | "compress",
  targets: string[],
  o: Options,
) {
  if (command === "capabilities") {
    const formats = action === "extract" ? ["zip"] : ["pptx", "pdf"];
    if (
      o.inputFormat &&
      !formats.includes(o.inputFormat.toLowerCase().replace(/^\./, ""))
    )
      throw usage(t("不支持的工作区输入格式"));
    return {
      app_id: action,
      input_formats: formats,
      source: "workspace_reference",
      destination: "workspace_folder",
      default_destination: "source_parent",
      supports_idempotency_key: true,
      availability: "check_with_dry_run",
      ...(action === "extract"
        ? {
            output_type: "files_and_folders",
            conflict: "numbered_subdirectory",
            overwrite: false,
          }
        : {
            output_type: "same_format_copy",
            quality: ["detail", "balanced", "small"],
            default_quality: "balanced",
            lossy: true,
            target_size: "best_effort",
            units: ["B", "KB", "MB", "GB", "KiB", "MiB", "GiB"],
            charged_on: "smaller_copy_delivered",
          }),
    };
  }
  await ctx.bindReadContext();
  if (command === "get" && targets.length === 1)
    return status(ctx, action, targets[0]);
  if (
    command !== "create" ||
    !o.sourceRef ||
    !/^deckflow:/i.test(o.sourceRef) ||
    isContainerReference(o.sourceRef) ||
    o.input !== undefined ||
    targets.length
  )
    throw usage("app create " + action + " --source-ref <uri>");
  if (
    action === "extract" &&
    [o.quality, o.targetSize, o.name].some((option) => option !== undefined)
  )
    throw usage(t("解包不能设置压缩参数或输出文件名"));
  const quality = o.quality;
  if (
    quality !== undefined &&
    quality !== "detail" &&
    quality !== "balanced" &&
    quality !== "small"
  )
    throw usage("--quality detail | balanced | small");
  validateSubmission(o);
  const size = targetBytes(o.targetSize);
  if (o.name !== undefined && (!o.name.trim() || /[\\/\x00-\x1f]/.test(o.name)))
    throw usage("--name <name>");
  const folderId =
    o.destination === undefined
      ? undefined
      : (await directory(ctx, await containerPath(ctx, o.destination))).id;
  const sources = [await source(ctx, o.sourceRef, false)];
  return submit(
    ctx,
    {
      spaceId: await ctx.space(),
      action,
      sources,
      folderId,
      ...(action === "compress"
        ? {
            targetBytes: size,
            quality: quality ?? "balanced",
            name: o.name,
          }
        : {}),
    },
    o,
  );
}
