import {
  parseContainerReference,
  parseReference,
  ReferenceError,
  type ReferenceBinding,
} from "@deckflow/sdk/reference";
import type { Command } from "commander";
import { usage } from "./core.js";
import { t } from "./i18n.mjs";
import type { Options } from "./runtime.js";

type Row = Record<string, unknown>;
const commands = new Set(["ls", "find", "info", "grep", "search", "ask"]);
const identity = [
  "id",
  "member_id",
  "file_id",
  "revision_id",
  "ref",
  "ref_status",
  "ref_precision",
  "locator",
  "location",
  "hit_id",
  "path_status",
  "revision_status",
  "metadata_scope",
  "lookup_error",
  "selection",
  "fragment",
];
const signals = [
  "discovery",
  "scope",
  "workspace_id",
  "filters",
  "parent_ref",
  "subset",
  "snapshot",
  "coverage",
  "index_status",
  "status",
  "source",
  "partial",
  "unavailable_items",
  "missing",
  "truncated",
  "truncation",
  "next_cursor",
  "budget",
  "cost",
  "danger",
  "risks",
  "impact",
  "expires_at",
  "warnings",
  "warning",
  "conflicts",
  "risk",
  "requires_confirmation",
  "billing_status",
  "chargedUnits",
  "requestId",
  "retrieval_mode",
  "reason",
  "verified",
  "unverified",
];
const referenceSignals = [
  ...signals.filter((key) => key !== "workspace_id" && key !== "parent_ref"),
  "revision_scope",
  "source_coverage",
  "billingStatus",
];
const defaults = [
  "name",
  "kind",
  "format",
  "path",
  "rank",
  "score",
  "source",
  "snippet",
  "matched_text",
  "updatedAt",
  "page_count",
  "sheet_count",
  "content_status",
  "size_bytes",
  "bytes",
];
export const projectionFields = [
  ...new Set([
    ...identity,
    ...defaults,
    "currentRevisionId",
    "current_revision_id",
    "mime_type",
    "revision_format",
    "duration_seconds",
    "createdAt",
    "version",
    "rowVersion",
    "capabilities",
    "actions",
    "starred",
    "tags",
    "enumerable",
    "parent_ref",
    "extension",
    "score_type",
    "mode",
    "title",
    "diagnostics",
  ]),
];
export function projectionOptions(command: Command) {
  if (!commands.has(command.name())) return;
  command
    .option("--compact", t("精简 JSON，保留定位、覆盖与续页信息"))
    .option("--fields <names>", t("选择逗号分隔的 JSON 字段，保留必要信息"));
  if (command.name() === "ls" || command.name() === "find")
    command.option("--refs-only", t("仅输出可复用引用与必要状态，需 --json"));
}
const row = (v: unknown): v is Row =>
  !!v && typeof v === "object" && !Array.isArray(v);
function pick(v: Row, keys: Iterable<string>) {
  const selected: Row = {};
  for (const k of keys) if (Object.hasOwn(v, k)) selected[k] = v[k];
  return selected;
}
// A listing repeats the API base for every item. The v1 SDK accepts literal
// ':' and '/' in its query value. Leave all other escapes and selectors alone.
function compactListingRef(ref: string) {
  return ref.replace(/\?instance=[^#&]+/, (value) =>
    value.replaceAll("%3A", ":").replaceAll("%2F", "/"),
  );
}
// Only elide IDs repeated by a bound, fixed file or folder reference. A
// document member or link can have a distinct identity even with a valid ref.
function redundantId(v: Row, binding?: ReferenceBinding) {
  if (
    !binding ||
    typeof v.ref !== "string" ||
    !v.ref.includes("?instance=") ||
    !v.id ||
    v.ref_status
  )
    return false;
  try {
    if (v.kind === "directory")
      return parseContainerReference(v.ref, binding).folderId === v.id;
    if (v.kind !== "file") return false;
    const ref = parseReference(v.ref, binding);
    return (
      ref.fileId === v.id &&
      !!ref.revisionId &&
      !ref.child &&
      !ref.selectors &&
      (!v.currentRevisionId || ref.revisionId === v.currentRevisionId)
    );
  } catch (error) {
    if (error instanceof ReferenceError) return false;
    throw error;
  }
}
export function project(command: string, o: Options, json: boolean) {
  const refsOnly = !!o.refsOnly && (command === "ls" || command === "find");
  if (
    !commands.has(command) ||
    (!refsOnly && !o.compact && o.fields === undefined)
  )
    return;
  if (refsOnly && (o.compact || o.fields !== undefined))
    throw usage(t("--refs-only 不能与 --compact 或 --fields 同时使用"));
  if (
    !json ||
    o.permissions ||
    o.user !== undefined ||
    o.subjectRole !== undefined
  )
    throw usage(t("精简输出需要 --json，不能与权限查询同时使用"));
  const requested = o.fields?.split(",").map((f) => f.trim());
  if (requested?.some((f) => !projectionFields.includes(f)))
    throw usage("--fields " + projectionFields.join(","));
  const fields = refsOnly
    ? referenceSignals
    : (requested?.filter((k) => k !== "diagnostics") ??
      (command === "ls"
        ? ["name", "kind"]
        : command === "find"
          ? ["name", "kind", "updatedAt"]
          : defaults));
  const item = (v: Row, index: number, binding?: ReferenceBinding) => {
    const x = pick(v, [
      ...identity,
      ...fields,
      "warnings",
      "truncated",
      "partial",
      "cost",
      "billing_status",
      "requires_confirmation",
    ]);
    if ((command === "ls" || command === "find") && typeof x.ref === "string")
      x.ref = compactListingRef(x.ref);
    if (refsOnly && redundantId(v, binding)) delete x.id;
    else if ((refsOnly || !x.ref) && v.currentRevisionId)
      x.currentRevisionId = v.currentRevisionId;
    if (row(v.hit))
      x.hit_id = v.hit.hitId ?? v.hit.hit_id ?? v.hit_id ?? String(index + 1);
    if (x.snippet === x.matched_text) delete x.matched_text;
    return x;
  };
  return (v: unknown, binding?: ReferenceBinding) => {
    if (!row(v) || v.dry_run || v.dryRun) return v;
    const out = pick(
      v,
      refsOnly
        ? [...signals, "sort", "source_coverage", "billingStatus"]
        : signals,
    );
    if (command === "info") Object.assign(out, item(v, 0));
    if (Array.isArray(v.items))
      out.items = v.items.map((entry, index) => item(entry, index, binding));
    if (row(v.provenance)) {
      const raw = v.provenance;
      if (raw.sourceCoverage) out.source_coverage = raw.sourceCoverage;
      if (row(raw.diagnostics)) {
        if (raw.diagnostics.warnings) out.warnings = raw.diagnostics.warnings;
        if (requested?.includes("diagnostics"))
          out.diagnostics = pick(raw.diagnostics, [
            "elapsedMs",
            "tookMs",
            "total",
            "truncated",
            "retryable",
          ]);
      }
      if (raw.warnings)
        out.warnings =
          Array.isArray(raw.warnings) && Array.isArray(out.warnings)
            ? [...out.warnings, ...raw.warnings]
            : raw.warnings;
      for (const key of [
        "cost",
        "chargedUnits",
        "billingStatus",
        "requestId",
        "truncated",
        "scope",
      ])
        if (key in raw) out[key] = raw[key];
    }
    if (command === "ask") {
      Object.assign(
        out,
        pick(v, [
          "answer",
          "claims",
          "claim_status",
          "citation_status",
          "filters",
          "index_policy",
          "idempotency_key",
          "confidence",
        ]),
      );
      const evidence = new Map<string, Row>();
      for (const key of ["citations", "verification"]) {
        const list = v[key];
        if (!Array.isArray(list)) continue;
        out[key] = list.map((entry: Row, i: number) => {
          const id = String(entry.hit_id);
          if (!evidence.has(id)) evidence.set(id, item(entry, i));
          return id;
        });
      }
      out.evidence = [...evidence.values()];
    }
    return out;
  };
}
