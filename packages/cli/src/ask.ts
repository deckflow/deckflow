import { createHash, randomUUID } from "node:crypto";
import type { Params, Result } from "@deckflow/sdk";
import type { DocumentRef, ReferenceBinding } from "@deckflow/sdk/reference";
import type { Command } from "commander";
import { CliError, type Context, integer, usage, unsupported } from "./core.js";
import {
  filterOptions,
  collectionFilters,
  requireCollectionSupport,
} from "./filters.js";
import { evidenceReference } from "./evidence.js";
import { t } from "./i18n.mjs";
import {
  checkFormat,
  containerPath,
  encodeReference,
  isContainerReference,
  readInput,
  referenceBinding,
  referenceConflict,
} from "./references.js";
import {
  file,
  readRevision,
  resolveObject,
  type Add,
  type ObjectRow,
  type Options,
} from "./runtime.js";

type Check = Params<"search.answerCoverage">;
type Selection = NonNullable<Check["references"]>[number];
type Answer = Result<"search.answer">;
type CheckResult = Result<"search.answerCoverage">;
const fields = [
  "page",
  "pages",
  "lines",
  "line",
  "sheet",
  "range",
  "table",
  "chart",
  "at",
  "start",
  "end",
];
function seconds(value: string | undefined) {
  if (value === undefined) return;
  if (
    !/^(?:0|[1-9]\d*)(?:\.\d+)?$/.test(value) ||
    !Number.isFinite(Number(value))
  )
    throw usage(t("请输入非负秒数"));
  return Number(value);
}
const position = (value?: string) =>
  value === undefined ? undefined : integer(value, 1, 2147483647);
function selection(fileId: string, revisionId: string, o: Options): Selection {
  const lines = o.lines ?? o.line;
  const at = seconds(o.at),
    start = seconds(o.start),
    end = seconds(o.end);
  const timed = at !== undefined || start !== undefined || end !== undefined;
  if (
    (o.lines && o.line) ||
    (o.page && o.pages) ||
    (o.table && o.chart) ||
    ((o.table || o.chart) && !o.page) ||
    (o.range && !o.sheet && !o.table) ||
    [o.page || o.pages, lines, o.sheet, timed].filter(Boolean).length > 1 ||
    (timed &&
      (at !== undefined
        ? start !== undefined || end !== undefined
        : start === undefined || end === undefined || start >= end))
  )
    referenceConflict();
  for (const [key, value] of Object.entries(o))
    if (fields.includes(key) && value === "") referenceConflict();
  for (const value of [o.pages, lines])
    if (value) {
      const [first, last = first] = value.split("-").map(Number);
      if (!/^[1-9]\d{0,8}(-[1-9]\d{0,8})?$/.test(value) || first > last)
        referenceConflict();
    }
  return {
    fileId,
    revisionId,
    page: position(o.page),
    pages:
      o.pages && !o.pages.includes("-") ? o.pages + "-" + o.pages : o.pages,
    lines,
    sheet: o.sheet,
    range: o.range?.toUpperCase(),
    table: position(o.table),
    chart: position(o.chart),
    at,
    start,
    end,
  };
}
function scopedRef(binding: ReferenceBinding, r: Selection, format: unknown) {
  const base: DocumentRef = {
    version: 1,
    ...binding,
    fileId: r.fileId,
    revisionId: r.revisionId,
  };
  if (r.sheet) base.child = { kind: "sheet", id: r.sheet };
  if (r.page)
    base.child = {
      kind: ["pptx", "keynote", "key"].includes(String(format).toLowerCase())
        ? "slide"
        : "page",
      id: String(r.page),
    };
  const selectors: Record<string, string> = {};
  if (r.lines) selectors.lines = r.lines;
  if (r.pages) selectors.pages = r.pages;
  if (r.table) selectors.table = String(r.table);
  if (r.chart) selectors.chart = String(r.chart);
  if (r.range) selectors.cell = r.range;
  if (Object.keys(selectors).length) base.selectors = selectors;
  return base;
}

async function resolveAsk(ctx: Context, path: string | undefined, o: Options) {
  if (o.revision !== undefined && !o.revision.trim()) referenceConflict();
  const filters = collectionFilters(o);
  const binding = await referenceBinding(ctx);
  const files = new Map<string, Promise<ObjectRow>>();
  function lookup(id: string) {
    if (!files.has(id)) files.set(id, file(ctx, "id:" + id));
    return files.get(id)!;
  }
  const versions = new Map<
    string,
    Promise<Awaited<ReturnType<typeof readRevision>>>
  >();
  const refs = (o.ref ?? []) as unknown as string[];
  const selected = fields.some((k) => o[k] !== undefined);
  if (
    refs.length &&
    (path !== undefined || selected || o.revision || refs.length > 12)
  )
    referenceConflict();
  let scope: Check["scope"];
  const references: Selection[] = [];
  const exact: DocumentRef[] = [];
  for (const target of refs.length ? refs : [path ?? "/"]) {
    const document =
      /^deckflow:/i.test(target) && !isContainerReference(target);
    if (refs.length && !document) throw usage(t("--ref 需要文件引用"));
    const input = await readInput(
      ctx,
      document ? target : await containerPath(ctx, target),
      o,
      "cat",
    );
    const row = input.ref
      ? await lookup(input.ref.fileId)
      : await resolveObject(
          ctx,
          input.path,
          isContainerReference(target)
            ? "directory"
            : selected || o.revision
              ? "file"
              : undefined,
        );
    if (row.kind === "directory") {
      if (selected || o.revision || refs.length) referenceConflict();
      scope =
        row.id === "root"
          ? { type: "space" }
          : { type: "folder", folderId: row.id };
      continue;
    }
    files.set(row.id, Promise.resolve(row));
    if (!document && !selected && !o.revision) {
      scope = { type: "file", fileId: row.id };
      continue;
    }
    const revisionId = input.options.revision ?? row.currentRevisionId;
    if (!revisionId)
      throw new CliError("CONTENT_NOT_AVAILABLE", t("文件尚无可下载版本"), 6);
    const chosen = selection(row.id, revisionId, input.options);
    const key = row.id + "/" + revisionId;
    if (!versions.has(key))
      versions.set(
        key,
        readRevision(ctx, row, {
          ...input,
          options: { ...input.options, revision: revisionId },
        }),
      );
    const detail = await versions.get(key)!;
    const ref = scopedRef(binding, chosen, detail?.format);
    // Validate against the evidence revision, even when a different version is active.
    if (
      input.ref &&
      input.ref.child &&
      input.ref.child.kind !== ref.child?.kind
    )
      referenceConflict();
    if (ref.child || ref.selectors) {
      checkFormat(ref, detail?.format);
    }
    references.push(chosen);
    exact.push(ref);
  }
  const indexPolicy =
    o.indexPolicy ??
    (references.length || scope?.type === "file"
      ? "require_ready"
      : "allow_partial");
  if (indexPolicy !== "require_ready" && indexPolicy !== "allow_partial")
    throw usage("--index-policy require_ready | allow_partial");
  const request: Check = {
    spaceId: binding.spaceId,
    filters,
    indexPolicy,
    ...(references.length ? { references } : { scope }),
  };
  return { binding, request, lookup, exact };
}
type Resolved = Awaited<ReturnType<typeof resolveAsk>>;

function inSelection(hit: Answer["hits"][number], chosen: Selection) {
  if (hit.fileId !== chosen.fileId || hit.revisionId !== chosen.revisionId)
    return false;
  const page = hit.location?.page;
  if (chosen.page) return page === chosen.page;
  if (chosen.pages) {
    const [start, end] = chosen.pages.split("-").map(Number);
    return page != null && page >= start && page <= end;
  }
  const start = chosen.at ?? chosen.start;
  if (start !== undefined) {
    const { tStart, tEnd } = hit.location ?? {};
    return (
      tStart != null &&
      tEnd != null &&
      tEnd > start &&
      (chosen.end === undefined ? tStart <= start : tStart < chosen.end)
    );
  }
  return true;
}

async function normalize(answered: Answer, resolved: Resolved) {
  const { request, binding, exact, lookup } = resolved;
  const hits = new Map((answered.hits ?? []).map((h) => [h.hitId, h]));
  const mapping = new Map(
    (answered.selectionHits ?? []).map((s) => [s.hitId, s.referenceIndex]),
  );
  const raw = answered.citations ?? [];
  const normalizeOne = async (id: string) => {
    const hit = hits.get(id);
    if (!hit)
      return {
        hit_id: id,
        ref: null,
        revision_id: null,
        ref_status: "missing_evidence",
        path: null,
        path_status: "unavailable",
        lookup_error: { code: "MISSING_EVIDENCE" },
      };
    const index = mapping.get(id);
    const ref = index === undefined ? undefined : exact[index];
    const chosen =
      index === undefined ? undefined : request.references?.[index];
    if (request.references && (!chosen || !ref || !inSelection(hit, chosen)))
      return {
        hit_id: id,
        ref: null,
        revision_id: hit.revisionId ?? null,
        ref_status:
          index === undefined ? "missing_selection" : "selection_mismatch",
        path: null,
        path_status: "unavailable",
      };
    let row: ObjectRow | undefined;
    let lookup_error;
    try {
      row = await lookup(hit.fileId);
    } catch (error) {
      lookup_error = {
        code: error instanceof CliError ? error.code : "CITATION_LOOKUP_FAILED",
        status: (error as { status?: number }).status,
      };
    }
    const timed = chosen?.at !== undefined || chosen?.start !== undefined;
    const target =
      chosen && ref && !timed && (ref.child || ref.selectors?.lines)
        ? {
            ref: encodeReference(ref),
            revision_id: hit.revisionId,
            ref_status: "pinned",
            ref_precision: chosen.range
              ? "cell"
              : chosen.table
                ? "table"
                : chosen.chart
                  ? "chart"
                  : chosen.lines
                    ? "lines"
                    : chosen.sheet
                      ? "sheet"
                      : "page",
          }
        : evidenceReference(
            binding,
            hit,
            row?.format ?? (hit.kind === "slides" ? "pptx" : undefined),
          );
    return {
      ...target,
      file_id: hit.fileId,
      path: row?.path_status === "unavailable" ? null : (row?.path ?? null),
      path_status:
        row && row.path_status !== "unavailable" ? "available" : "unavailable",
      lookup_error,
      location: hit.location,
      selection: chosen,
      hit_id: id,
      source: hit.location?.segmentKind ?? hit.kind ?? null,
      snippet: hit.evidence?.snippet ?? hit.evidence?.text ?? null,
    };
  };
  const citations = await Promise.all(raw.map(normalizeOne));
  const noAnswer = answered.status === "no_answer";
  const citation_status = noAnswer
    ? "not_applicable"
    : !citations.length
      ? "uncited"
      : citations.some(
            (c) => c.path_status !== "available" || c.ref_status !== "pinned",
          )
        ? "partial"
        : "complete";
  const claims = answered.claims ?? [];
  const claim_status = noAnswer
    ? "not_applicable"
    : claims.length &&
        claims.every(
          (c) =>
            c.hitIds?.length &&
            c.hitIds.every((id) =>
              citations.some(
                (entry) => entry.hit_id === id && entry.ref_status === "pinned",
              ),
            ) &&
            (c.kind !== "calculation" || c.inputs?.length) &&
            c.inputs?.every((i) => c.hitIds.includes(i.hitId)),
        )
      ? "mapped"
      : "unverified";
  const verification = noAnswer
    ? await Promise.all([...hits.keys()].map(normalizeOne))
    : [];
  return {
    raw_citations: raw,
    citations,
    citation_status,
    claim_status,
    verification,
  };
}

function coverageLine(coverage?: Answer["coverage"]) {
  return coverage
    ? (coverage.completeness === "partial" ? t("仅覆盖 ") : t("覆盖 ")) +
        coverage.searchedFiles +
        "/" +
        coverage.eligibleFiles
    : t("覆盖未知");
}
function printAnswer(
  answer: Answer,
  refs: Awaited<ReturnType<typeof normalize>>,
  request: Check,
) {
  const lines = [
    answer.status === "no_answer" || !answer.answer
      ? t("无法作答 ") + (answer.reason ?? "unknown")
      : answer.answer,
  ];
  if (answer.reason === "VISUAL_VERIFICATION_REQUIRED")
    lines.push(t("需打开页面核对画面"));
  lines.push(
    coverageLine(answer.coverage) +
      " · " +
      (request.scope?.type ?? "references") +
      " · " +
      request.indexPolicy,
  );
  for (const warning of answer.warnings ?? [])
    if (warning !== "INDEX_PARTIAL") lines.push(warning);
  for (const item of answer.missing ?? [])
    lines.push([item.fileId, item.revisionId, item.reason].join(" "));
  for (const c of answer.conflicts ?? [])
    lines.push(
      [t("冲突"), c.value, c.period, c.basis, ...c.hitIds]
        .filter(Boolean)
        .join(" · "),
    );
  if (refs.citation_status === "uncited" || refs.citation_status === "partial")
    lines.push(t("引用缺失或不完整"));
  const numbers = new Map(
    (answer.hits ?? []).map((hit, i) => [hit.hitId, i + 1]),
  );
  for (const c of refs.citations.length ? refs.citations : refs.verification)
    lines.push(
      "[" +
        (numbers.get(c.hit_id) ?? "?") +
        "] " +
        [c.path, c.ref ?? c.hit_id].filter(Boolean).join(" "),
    );
  lines.push(t("计费单位 ") + (answer.chargedUnits ?? "unknown"));
  return { text: lines.join("\n") + "\n" };
}
function preflight(
  result: CheckResult | undefined,
  request: Check,
  query: string,
  account: string,
  instance: string,
) {
  return {
    dry_run: true,
    action: "search.answer",
    action_id: createHash("sha256")
      .update(JSON.stringify([instance, account, request, query]))
      .digest("base64url"),
    target: {
      space_id: request.spaceId,
      scope: request.scope,
      references: request.references,
      filters: request.filters,
    },
    cost: {
      status: result?.estimatedUnits == null ? "unknown" : "estimated",
      estimated_units: result?.estimatedUnits ?? null,
    },
    query,
    ...request,
    index_policy: request.indexPolicy,
    ready: result?.ready ?? null,
    ...(request.references &&
    result?.missing?.some((m) => m.reason === "index_not_ready")
      ? { review_hint: t("历史版本索引不可用时，可用 cat 复核已保存的正文。") }
      : {}),
    coverage: result?.coverage ?? null,
    missing: result?.missing ?? [],
    impact: {
      may_charge: true,
      estimated_units: result?.estimatedUnits ?? "unknown",
      charged_units: "0",
    },
    verified: result ? ["scope", "index_policy", "vector_readiness"] : [],
    unverified: [
      ...(result ? [] : ["server_support", "vector_readiness"]),
      "generation",
      "final_charge",
    ],
    submitted: false,
  };
}

export function registerAsk(root: Command, add: Add) {
  add(
    root,
    "ask <query> [scope]",
    t("基于指定资料回答并列出证据，成功作答时计费"),
    async (ctx, [query, path], o) => {
      if (o.session !== undefined) throw unsupported(t("问答会话"));
      if (!query.trim() || [...query].length > 512) throw usage("ask <query>");
      if (o.idempotencyKey !== undefined) {
        const length = [...o.idempotencyKey].length;
        if (length < 8 || length > 128) throw usage("--idempotency-key");
      }
      const resolved = await resolveAsk(ctx, path, o);
      const { request } = resolved;
      await requireCollectionSupport(ctx, request.filters);
      const api = await ctx.client();
      if (
        ctx.opts.dryRun ||
        request.references ||
        request.filters ||
        request.scope?.type === "file" ||
        o.indexPolicy
      ) {
        const check = await api("search.answerCoverage", request).catch(
          (error) => {
            if (
              [404, 405, 501].includes(error?.status) &&
              !request.references &&
              !request.filters &&
              !o.indexPolicy &&
              request.scope?.type !== "file"
            )
              return undefined;
            throw error;
          },
        );
        const known =
          check &&
          check.indexPolicy === request.indexPolicy &&
          typeof check.ready === "boolean" &&
          check.coverage
            ? check
            : undefined;
        const report = preflight(
          known,
          request,
          query,
          await ctx.credentialScope(),
          await ctx.apiUrl(),
        );
        if (ctx.opts.dryRun)
          return ctx.opts.json
            ? report
            : {
                ...report,
                text:
                  [
                    t("问答预检"),
                    JSON.stringify(request),
                    coverageLine(known?.coverage),
                    ...(report.review_hint ? [report.review_hint] : []),
                    t("可能计费 ") + report.impact.estimated_units,
                    t("未提交，未计费"),
                  ].join("\n") + "\n",
              };
        if (!known) throw unsupported(t("此命令的文档版本或选区引用"));
        if (
          known.answerEnabled !== false &&
          known.coverage.eligibleFiles === 0 &&
          !known.missing?.some((m) => m.reason === "index_not_ready")
        )
          throw new CliError(
            "EMPTY_SCOPE",
            t(
              "当前授权和筛选范围内没有可用资料，无法回答。未提交问答，未计费。",
            ),
            4,
            report,
          );
        if (!known.ready)
          throw new CliError(
            known.answerEnabled === false
              ? "ANSWER_DISABLED"
              : "INDEX_NOT_READY",
            [t("所选资料暂不可用于问答"), report.review_hint]
              .filter(Boolean)
              .join(" "),
            4,
            report,
          );
      }
      const idempotencyKey = o.idempotencyKey ?? randomUUID();
      const answered = await api("search.answer", {
        ...request,
        query,
        idempotencyKey,
      }).catch((error) => {
        throw Object.assign(
          error instanceof Error ? error : new Error(t("问答请求失败")),
          {
            operation: {
              idempotency_key: idempotencyKey,
              index_policy: request.indexPolicy,
              billing_status:
                error?.code === "INDEX_NOT_READY" ? "zero" : "unknown",
              ...(error?.status === 429
                ? {}
                : {
                    retry_hint: t(
                      "使用相同查询、范围和此 --idempotency-key 重试",
                    ),
                  }),
            },
          },
        );
      });
      const refs = await normalize(answered, resolved);
      return ctx.opts.json
        ? {
            ...answered,
            ...refs,
            filters: request.filters,
            scope: request.scope ?? {
              type: "references",
              references: request.references,
            },
            index_policy: answered.indexPolicy ?? request.indexPolicy,
            idempotency_key: idempotencyKey,
            billing_status:
              answered.chargedUnits == null
                ? "unknown"
                : answered.chargedUnits === "0"
                  ? "zero"
                  : "charged",
          }
        : printAnswer(answered, refs, request);
    },
    (c) => {
      c.option("--session <id>", t("暂不支持多轮会话"))
        .option("--revision <id>", t("指定文件版本"))
        .option(
          "--ref <uri>",
          t("重复传入以限定多项证据，最多 12 项"),
          (value: string, previous: string[] = []) => [...previous, value],
        )
        .option("--index-policy <policy>", "require_ready | allow_partial")
        .option("--idempotency-key <key>", t("仅用同一请求重试"));
      for (const key of fields) c.option("--" + key + " <value>");
      return filterOptions(c).addHelpText("after", () =>
        t("省略范围时查询整个工作区。先用 --dry-run 核对覆盖与费用。"),
      );
    },
  );
}
