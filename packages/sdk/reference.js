"use strict";

class ReferenceError extends Error {
  constructor(code) {
    // References can come from untrusted inputs. Do not echo their contents.
    super(code);
    this.name = "ReferenceError";
    this.code = code;
  }
}

function check(ok, code = "INVALID_REFERENCE") {
  if (!ok) throw new ReferenceError(code);
}

function record(value, keys) {
  check(value && typeof value === "object" && !Array.isArray(value));
  check([Object.prototype, null].includes(Object.getPrototypeOf(value)));
  check(Object.keys(value).every((key) => keys.includes(key)));
}

function decode(value) {
  try {
    return decodeURIComponent(value);
  } catch {
    throw new ReferenceError("INVALID_REFERENCE");
  }
}

function identifier(value) {
  check(typeof value === "string" && /^[A-Za-z0-9_-]{1,64}$/.test(value));
}

function instanceBase(value) {
  check(typeof value === "string");
  const match = /^https?:\/\/[^/?#@%\\\s]+(\/[^?#\\\s]*)?$/i.exec(value);
  check(match && !/[\x00-\x1f\x7f]/.test(value));
  // Inspect the raw segments before URL can silently remove dot segments.
  for (const part of (match[1] || "").split("/")) {
    const segment = decode(part);
    check(
      segment !== "." &&
        segment !== ".." &&
        !/[/\\%?#\x00-\x1f\x7f]/.test(segment),
    );
  }
  let url;
  try {
    url = new URL(value);
  } catch {
    throw new ReferenceError("INVALID_REFERENCE");
  }
  return url.origin + url.pathname.replace(/\/+$/, "");
}

function parseBound(uri, binding) {
  check(binding && typeof uri === "string" && !/[\s\\\x00-\x1f\x7f]/.test(uri));
  identifier(binding.spaceId);
  const instance = instanceBase(binding.instance);
  // The authority is a case-sensitive space ID. A URL host parser may change it.
  const match =
    /^deckflow:\/\/([^/?#]+)\/([^?#]+)(?:\?instance=([^?#&]+))?(?:#([^?#]+))?$/.exec(
      uri,
    );
  check(match);
  const [, spaceId, path, encoded, fragment] = match;
  identifier(spaceId);
  check(spaceId === binding.spaceId, "REFERENCE_SPACE_MISMATCH");
  if (encoded !== undefined) {
    check(
      instanceBase(decode(encoded)) === instance,
      "REFERENCE_INSTANCE_MISMATCH",
    );
  }
  return { instance, spaceId, parts: path.split("/"), fragment };
}

function boundUri(spaceId, path, instance) {
  return (
    "deckflow://" +
    spaceId +
    "/" +
    path +
    "?instance=" +
    encodeURIComponent(instance)
  );
}

function folderIdentifier(value) {
  identifier(value);
  // The CLI reserves id:root for the entire space.
  check(value !== "root");
}

function parseContainerReference(uri, binding) {
  const { instance, spaceId, parts, fragment } = parseBound(uri, binding);
  check(fragment === undefined);
  if (parts.length === 1 && parts[0] === "@root") return { instance, spaceId };
  check(parts.length === 2 && parts[0] === "@folder");
  folderIdentifier(parts[1]);
  return { instance, spaceId, folderId: parts[1] };
}

function formatContainerReference(ref) {
  record(ref, ["instance", "spaceId", "folderId"]);
  identifier(ref.spaceId);
  if (ref.folderId !== undefined) folderIdentifier(ref.folderId);
  const path = ref.folderId === undefined ? "@root" : "@folder/" + ref.folderId;
  return boundUri(ref.spaceId, path, instanceBase(ref.instance));
}

function ordinal(value) {
  return (
    typeof value === "string" &&
    /^[1-9][0-9]*$/.test(value) &&
    Number.isSafeInteger(Number(value))
  );
}

function range(value) {
  check(typeof value === "string");
  const [start, end = start, ...extra] = value.split("-");
  check(
    !extra.length &&
      ordinal(start) &&
      ordinal(end) &&
      Number(start) <= Number(end),
  );
}

function cell(value) {
  const match = /^([A-Za-z]{1,3})([1-9][0-9]{0,6})$/.exec(value);
  check(match);
  let col = 0;
  for (const letter of match[1].toUpperCase())
    col = col * 26 + letter.charCodeAt(0) - 64;
  const row = Number(match[2]);
  check(col <= 16384 && row <= 1048576);
  return { col, row };
}

function cells(value) {
  check(typeof value === "string");
  const [first, last = first, ...extra] = value.split(":");
  const a = cell(first);
  const b = cell(last);
  check(!extra.length && a.col <= b.col && a.row <= b.row);
}

function checkChild(child) {
  record(child, ["kind", "id"]);
  const { kind, id } = child;
  if (kind === "sheet") {
    // Sheet names can contain spaces and Unicode but must stay one path component.
    check(typeof id === "string" && id.trim() && [...id].length <= 64);
    check(
      id !== "." && id !== ".." && !/[/\\%?#\x00-\x1f\x7f\p{Cs}]/u.test(id),
    );
  } else if (kind === "slide" || kind === "page") {
    check(ordinal(id));
  } else {
    check(["master", "layout", "theme"].includes(kind));
    identifier(id);
  }
}

function checkSelectors(kind, selectors) {
  record(selectors, ["pages", "lines", "table", "cell", "chart"]);
  const keys = Object.keys(selectors);
  if (!kind) {
    check(keys.length === 1 && ["pages", "lines"].includes(keys[0]));
    range(selectors[keys[0]]);
  } else if (kind === "sheet") {
    check(keys.length === 1 && keys[0] === "cell");
    cells(selectors.cell);
  } else {
    check(kind === "slide" || kind === "page");
    if (keys.includes("chart")) {
      check(keys.length === 1 && ordinal(selectors.chart));
    } else {
      check(ordinal(selectors.table));
      if (keys.includes("cell")) cells(selectors.cell);
      check(keys.every((key) => key === "table" || key === "cell"));
    }
  }
}

function checkReference(ref) {
  record(ref, [
    "version",
    "instance",
    "spaceId",
    "fileId",
    "revisionId",
    "child",
    "selectors",
  ]);
  check(ref.version === 1);
  identifier(ref.spaceId);
  identifier(ref.fileId);
  if (ref.revisionId !== undefined) identifier(ref.revisionId);
  if (ref.child !== undefined) checkChild(ref.child);
  if (ref.selectors !== undefined)
    checkSelectors(ref.child?.kind, ref.selectors);
  return instanceBase(ref.instance);
}

function parseReference(uri, binding) {
  const { instance, spaceId, parts, fragment } = parseBound(uri, binding);
  check(parts.length <= 4);
  const ref = { version: 1, instance, spaceId, fileId: parts[0] };
  if (parts.length === 2 || parts.length === 4) ref.revisionId = parts[1];
  if (parts.length >= 3) {
    const kind = parts.at(-2);
    const id = parts.at(-1);
    ref.child = { kind, id: kind === "sheet" ? decode(id) : id };
  }
  if (fragment !== undefined) {
    ref.selectors = {};
    for (const pair of fragment.split("&")) {
      const match = /^([a-z]+)=([^=]+)$/.exec(pair);
      check(match && !Object.hasOwn(ref.selectors, match[1]));
      ref.selectors[match[1]] = decode(match[2]);
    }
  }
  checkReference(ref);
  return ref;
}

function formatReference(ref) {
  const instance = checkReference(ref);
  const path = [ref.fileId];
  if (ref.revisionId !== undefined) path.push(ref.revisionId);
  if (ref.child) path.push(ref.child.kind, encodeURIComponent(ref.child.id));
  const uri = boundUri(ref.spaceId, path.join("/"), instance);
  if (!ref.selectors) return uri;
  // Validation constrains all selector values to URI-safe characters.
  const pairs = ["pages", "lines", "table", "cell", "chart"]
    .filter((key) => Object.hasOwn(ref.selectors, key))
    .map((key) => key + "=" + ref.selectors[key]);
  return uri + "#" + pairs.join("&");
}

function validateReference(ref, format) {
  checkReference(ref);
  if (!ref.child && !ref.selectors) return;
  const type = typeof format === "string" ? format.trim().toLowerCase() : "";
  const slides = ["pptx", "keynote", "key"].includes(type);
  const pages = ["pdf", "docx"].includes(type);
  let supported;
  if (ref.child) {
    switch (ref.child.kind) {
      case "slide":
        supported = slides;
        break;
      case "page":
        supported = pages;
        break;
      case "sheet":
        supported = type === "xlsx";
        break;
      default:
        supported = type === "pptx";
    }
  } else if (ref.selectors.pages) {
    supported = slides || pages;
  } else {
    supported = ["text", "txt", "md", "markdown", "json"].includes(type);
  }
  check(supported, "UNSUPPORTED_REFERENCE");
}

exports.ReferenceError = ReferenceError;
exports.parseReference = parseReference;
exports.formatReference = formatReference;
exports.validateReference = validateReference;
exports.parseContainerReference = parseContainerReference;
exports.formatContainerReference = formatContainerReference;
