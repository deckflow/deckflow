import type { Result } from "@deckflow/sdk";
import { CliError, type Context } from "./core.js";
import { t } from "./i18n.mjs";
import type { ObjectRow } from "./runtime.js";

type Metadata = Result<"file.capabilities">;
const capabilities = [
  "cat",
  "view",
  "open",
  "get",
  "search",
  "members",
] as const;
const actions = [
  "rename",
  "move",
  "copy",
  "pack",
  "star",
  "tag",
  "share",
  "download",
  "managePermissions",
  "trash",
] as const;

// A missing route and an unavailable index are different from a missing resource.
function missing(error: unknown) {
  const { status, code, name } = error as {
    status?: number;
    code?: string;
    name?: string;
  };
  if (
    status === 405 ||
    status === 501 ||
    (status === 404 &&
      (!code || code === "ROUTE_NOT_FOUND" || code === "FST_ERR_NOT_FOUND"))
  )
    return "service_unsupported";
  if (
    (status && status >= 500) ||
    status === 429 ||
    name === "TimeoutError" ||
    name === "TypeError"
  )
    return "metadata_unavailable";
  throw error;
}

export function memberCapabilities(
  format: string | undefined,
  folder: boolean,
) {
  const value = format?.toLowerCase();
  const subset = folder
    ? "children"
    : value === "pptx" || value === "keynote"
      ? "slides"
      : value === "pdf"
        ? "pages"
        : value === "xlsx"
          ? "sheets"
          : value === "zip"
            ? "entries"
            : null;
  return {
    subsets: folder
      ? ["children"]
      : subset
        ? ["references", subset]
        : ["references"],
    default_subset: subset,
  };
}

function unknown(reason: string, folder: boolean, format?: string) {
  return {
    ...memberCapabilities(format, folder),
    page_count: null,
    sheet_count: null,
    duration_seconds: null,
    capabilities: Object.fromEntries(
      capabilities.map((key) => [
        key,
        {
          supported: null,
          access: "unknown",
          state: "unknown",
          selectors: [],
          reason,
        },
      ]),
    ),
    actions: Object.fromEntries(
      actions.map((key) => [key, { state: "unknown", reason }]),
    ),
    ...(folder ? {} : { content_status: "unavailable" }),
  };
}

// Keep metadata lookups independent from signed content and preview endpoints.
export async function describeObject(
  ctx: Context,
  row: ObjectRow,
  revisionId?: string,
  detail?: Result<"revision.detail">,
) {
  const folder = row.kind === "directory";
  if (folder && row.id === "root") return unknown("workspace_root", true);
  const api = await ctx.client();
  const resourceType = folder ? "folder" : "file";
  const response = await api("file.capabilities", {
    spaceId: await ctx.space(),
    resourceType,
    resourceId: row.id,
    ...(revisionId ? { revisionId } : {}),
  }).catch(missing);
  const format =
    detail?.format ?? (typeof row.format === "string" ? row.format : undefined);
  const identity = folder
    ? {}
    : { file_id: row.id, revision_id: revisionId ?? null };
  if (typeof response === "string" || !response?.resourceId)
    return {
      ...identity,
      ...unknown(
        typeof response === "string" ? response : "invalid_metadata",
        folder,
        format,
      ),
      ...(detail?.detectedMediaType
        ? { mime_type: detail.detectedMediaType }
        : {}),
    };
  if (
    response.resourceType !== resourceType ||
    response.resourceId !== row.id ||
    response.revisionId !== (revisionId ?? null) ||
    (detail?.format && response.format && detail.format !== response.format)
  ) {
    throw new CliError("REVISION_MISMATCH", t("内容版本不匹配"), 6);
  }
  const data: Metadata = response;
  return {
    ...identity,
    ...(data.format ? { revision_format: data.format } : {}),
    ...(data.mediaType ? { mime_type: data.mediaType } : {}),
    ...(data.bytes != null ? { size_bytes: data.bytes } : {}),
    page_count: data.pageCount ?? null,
    sheet_count: data.sheetCount ?? null,
    duration_seconds: data.durationSeconds ?? null,
    role: data.role,
    subsets: data.subsets,
    default_subset: data.defaultSubset,
    capabilities: Object.fromEntries(
      capabilities.map((key) => {
        const item = data.capabilities?.[key];
        if (!item)
          return [
            key,
            {
              supported: null,
              access: "unknown",
              state: "unknown",
              reason: "metadata_unavailable",
              selectors: [],
            },
          ];
        const { supported, access, state, source, selectors, reason } = item;
        return [key, { supported, access, state, source, selectors, reason }];
      }),
    ),
    actions: Object.fromEntries(
      actions.map((key) => {
        const { state, reason } = data.actions?.[key] ?? {
          state: "unknown",
          reason: "metadata_unavailable",
        };
        return [key, { state, reason }];
      }),
    ),
  };
}
