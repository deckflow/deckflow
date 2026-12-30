import {
  formatReference,
  parseReference,
  ReferenceError,
  validateReference,
  type DocumentRef,
  type ReferenceBinding,
} from "@deckflow/sdk/reference";

type Hit = {
  fileId: string;
  revisionId?: unknown;
  format?: unknown;
  location?: unknown;
  [key: string]: unknown;
};

type Target = Pick<DocumentRef, "child" | "selectors"> & {
  precision: "file" | "page" | "sheet" | "cell" | "table" | "chart" | "lines";
};

function record(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function index(value: unknown, min = 1): value is number {
  return (
    typeof value === "number" && Number.isSafeInteger(value) && value >= min
  );
}

// Search labels count tables from one but rows and columns from zero.
function cellName(row: number, col: number): string {
  let letters = "";
  for (let n = col; n >= 0; n = Math.floor(n / 26) - 1) {
    letters = String.fromCharCode(65 + (n % 26)) + letters;
  }
  return letters + (row + 1);
}

function pageTarget(
  page: number,
  format: string,
  label: unknown,
): Target | null {
  const child: DocumentRef["child"] = {
    kind: ["pptx", "keynote", "key"].includes(format) ? "slide" : "page",
    id: String(page),
  };
  if (label == null) return { child, precision: "page" };
  if (!record(label)) return null;
  if (label.kind === "cell") {
    const { table, row, col } = label;
    if (!index(table) || !index(row, 0) || !index(col, 0)) return null;
    return {
      child,
      selectors: { table: String(table), cell: cellName(row, col) },
      precision: "cell",
    };
  }
  if (label.kind === "element" && index(label.ordinal)) {
    if (label.type === "chart" || label.type === "table") {
      return {
        child,
        selectors: { [label.type]: String(label.ordinal) },
        precision: label.type,
      };
    }
    return { child, precision: "page" };
  }
  // A shape name such as "Chart 2" is editable text, not an ordinal.
  return label.kind === "shape" ? { child, precision: "page" } : null;
}

function target(
  location: unknown,
  format: string,
  hasTextReference: boolean,
): Target | null {
  if (location == null) return { precision: "file" };
  if (!record(location)) return null;
  const { page, pages, line, lines, sheet, cell, range } = location;
  // These describe the index. Never derive a page, line or sheet from them.
  const metadata = [
    "level",
    "segmentKind",
    "segmentId",
    "locatorVersion",
    "textUnit",
    "headingPath",
  ];
  const fields = Object.keys(location).filter(
    (key) => location[key] != null && !metadata.includes(key),
  );
  const only = (...keys: string[]) => fields.every((key) => keys.includes(key));
  if (!fields.length) {
    return location.level == null || location.level === "doc1"
      ? { precision: "file" }
      : null;
  }
  // A text hit may carry only character offsets and a service-pinned file.
  // Keep the exact offsets on the hit. They cannot be converted to line numbers.
  const span = location.span;
  if (
    hasTextReference &&
    only("span") &&
    record(span) &&
    index(span.start, 0) &&
    index(span.end, span.start)
  )
    return { precision: "file" };
  if (!format) return null;
  // imagePage omits hidden slides. Spans are code point offsets, not lines.
  // These annotations remain on the raw hit even for a page-level reference.
  if (
    index(page) &&
    only(
      "page",
      "imagePage",
      "label",
      "span",
      "objectId",
      "highlightBoxes",
      "boxSpace",
    )
  ) {
    return pageTarget(page, format, location.label);
  }
  if (typeof pages === "string" && only("pages")) {
    return { selectors: { pages }, precision: "page" };
  }
  if (index(line) && only("line")) {
    return { selectors: { lines: String(line) }, precision: "lines" };
  }
  if (typeof lines === "string" && only("lines")) {
    return { selectors: { lines }, precision: "lines" };
  }
  if (
    typeof sheet === "string" &&
    (only("sheet", "cell") || only("sheet", "range"))
  ) {
    const child = { kind: "sheet" as const, id: sheet };
    const address = cell ?? range;
    if (address == null) return { child, precision: "sheet" };
    if (typeof address === "string") {
      return { child, selectors: { cell: address }, precision: "cell" };
    }
  }
  // An unknown or mixed selection must not silently turn into a broader one.
  return null;
}

export function pinnedEvidence(
  ref: DocumentRef,
  precision: Target["precision"],
  supplied: unknown,
) {
  const expected = formatReference(ref);
  if (supplied !== undefined) {
    let matches = false;
    try {
      matches =
        typeof supplied === "string" &&
        formatReference(parseReference(supplied, ref)) === expected;
    } catch (error) {
      if (!(error instanceof ReferenceError)) throw error;
    }
    if (!matches)
      return {
        revision_id: ref.revisionId,
        ref: null,
        ref_status: "invalid_reference",
        ref_precision: null,
      } as const;
  }
  return {
    revision_id: ref.revisionId,
    ref: typeof supplied === "string" ? supplied : expected,
    ref_status: "pinned",
    ref_precision: precision,
  } as const;
}

export function evidenceReference(
  binding: ReferenceBinding,
  hit: Hit,
  format?: unknown,
) {
  const revisionId = hit.revisionId;
  if (typeof revisionId !== "string" || !revisionId.trim()) {
    return {
      revision_id: null,
      ref: null,
      ref_status: "missing_revision",
      ref_precision: null,
    } as const;
  }
  const unavailable = {
    revision_id: revisionId,
    ref: null,
    ref_precision: null,
  };
  // A path lookup may describe a newer revision with a different format.
  const hitFormat =
    hit.ref === undefined
      ? undefined
      : hit.kind === "slides"
        ? "pptx"
        : hit.kind === "document"
          ? "pdf"
          : undefined;
  const source = hit.format ?? hitFormat ?? format;
  const resolved =
    typeof source === "string" ? source.trim().toLowerCase() : "";
  const destination = target(
    hit.location,
    resolved,
    hit.kind === "text" && hit.ref !== undefined,
  );
  if (!destination)
    return { ...unavailable, ref_status: "unsupported_location" } as const;
  const { precision, ...selection } = destination;
  const document: DocumentRef = {
    version: 1,
    instance: binding.instance,
    spaceId: binding.spaceId,
    fileId: hit.fileId,
    revisionId,
  };
  const ref: DocumentRef = { ...document, ...selection };
  try {
    validateReference(ref, resolved);
    return pinnedEvidence(ref, precision, hit.ref);
  } catch (error) {
    if (!(error instanceof ReferenceError)) throw error;
    try {
      validateReference(document, resolved);
    } catch (identityError) {
      if (!(identityError instanceof ReferenceError)) throw identityError;
      return { ...unavailable, ref_status: "invalid_reference" } as const;
    }
    return { ...unavailable, ref_status: "unsupported_location" } as const;
  }
}
