import assert from "node:assert/strict";
import { createRequire } from "node:module";
import {
  ReferenceError,
  parseReference,
  formatReference,
  validateReference,
  parseContainerReference,
  formatContainerReference,
} from "@deckflow/sdk/reference";

const require = createRequire(import.meta.url);
const cjs = require("@deckflow/sdk/reference");
const schema = require("@deckflow/sdk/reference.schema.json");
const examples = require("@deckflow/sdk/reference.examples.json");
const { binding } = examples;

for (const [name, method] of Object.entries({
  ReferenceError,
  parseReference,
  formatReference,
  validateReference,
  parseContainerReference,
  formatContainerReference,
}))
  assert.equal(cjs[name], method);
assert.equal(schema.properties.version.const, examples.version);

function rejects(fn, code = "INVALID_REFERENCE") {
  assert.throws(
    fn,
    (error) => error instanceof ReferenceError && error.code === code,
  );
}

for (const { uri, canonical, ref, format } of examples.positive) {
  assert.deepEqual(parseReference(uri, binding), ref, uri);
  validateReference(ref, format);
  assert.equal(formatReference(ref), canonical, uri);
  assert.deepEqual(cjs.parseReference(canonical, binding), ref);
  rejects(() => parseContainerReference(canonical, binding));
}
for (const { uri, code, format } of examples.negative) {
  if (code === "UNSUPPORTED_REFERENCE") {
    const ref = parseReference(uri, binding);
    rejects(() => validateReference(ref, format), code);
  } else {
    rejects(() => parseReference(uri, binding), code);
  }
}
for (const { uri, canonical, ref } of examples.containerPositive) {
  assert.deepEqual(parseContainerReference(uri, binding), ref);
  assert.equal(formatContainerReference(ref), canonical);
  assert.deepEqual(cjs.parseContainerReference(canonical, binding), ref);
  rejects(() => parseReference(canonical, binding));
}
for (const { uri, code } of examples.containerNegative) {
  rejects(() => parseContainerReference(uri, binding), code);
}

const prefix = "deckflow://ws_123/F";
const base = parseReference(prefix, binding);
const local = {
  instance: "http://localhost:8080/Tenant/V2/",
  spaceId: "Tenant_1",
};
const bound = formatReference({ ...base, ...local });
assert.equal(
  bound,
  "deckflow://Tenant_1/F?instance=http%3A%2F%2Flocalhost%3A8080%2FTenant%2FV2",
);
assert.equal(parseReference(bound, local).spaceId, "Tenant_1");
rejects(
  () =>
    parseReference(bound, {
      ...local,
      instance: "https://localhost:8080/Tenant/V2",
    }),
  "REFERENCE_INSTANCE_MISMATCH",
);
rejects(() => parseReference(prefix, undefined));
for (const instance of [
  "https://demo:example@api.example.com/api",
  "https://@api.example.com/api",
  "https://api.example.com/api?key=example",
  "https://api.example.com/api#example",
  "https://api.example.com/../api",
  "https://api.example.com/%2E/api",
  "https://api.example.com/api%2Ftenant",
  "https://api.example.com/api\\tenant",
  "https://api.example.com/%252e%252e/api",
  "https://api.example.com/\napi",
  "https:////api.example.com/api",
  "https://api.example.com:99999",
  "file:///api",
  "",
]) {
  rejects(() => formatReference({ ...base, instance }));
  rejects(() => parseReference(prefix, { ...binding, instance }));
  rejects(() =>
    parseReference(
      prefix + "?instance=" + encodeURIComponent(instance),
      binding,
    ),
  );
}

for (const suffix of [
  "/",
  "//slide/1",
  "/page/01",
  "/page/-1",
  "/page/9007199254740992",
  "/sheet/.",
  "/sheet/%5C",
  "/sheet/%",
  "/sheet/%00",
  "/sheet/%20",
  "/slide/1#table=1&lines=2",
  "/slide/1#chart=0",
  "/slide/1#table=1&cell=B2&cell=B4",
  "/sheet/B#cell=XFE1",
  "/sheet/B#cell=A1048577",
  "/sheet/B#cell=C1:B3",
  "#lines=2-3-4",
  "#pages=2-",
  "#lines=1&",
  "#",
  "#token=example",
  "#__proto__=1",
  "?instance=invalid&instance=invalid",
  "?pages=1",
  "?instance=%",
  "/rev%2Fslide",
])
  rejects(() => parseReference(prefix + suffix, binding));

for (const ref of [
  null,
  {},
  { ...base, version: 2 },
  { ...base, token: "example" },
  { ...base, fileId: "A".repeat(65) },
  { ...base, revisionId: null },
  { ...base, child: { kind: "slide", id: 3 } },
  { ...base, child: { kind: "sheet", id: "\ud800" } },
  {
    ...base,
    child: { kind: "slide", id: "1", child: { kind: "page", id: "2" } },
  },
  { ...base, child: { kind: "entry", id: "index" } },
  { ...base, selectors: {} },
  { ...base, selectors: { lines: 3 } },
]) {
  rejects(() => formatReference(ref));
  rejects(() => validateReference(ref, "pptx"));
}
rejects(() => formatContainerReference(base));
rejects(() => formatContainerReference({ ...binding, folderId: "root" }));

for (const format of ["", null, undefined, "my-format", "htmlPackage", "zip"]) {
  validateReference(base, format);
  rejects(
    () =>
      validateReference(parseReference(prefix + "#pages=1", binding), format),
    "UNSUPPORTED_REFERENCE",
  );
}
for (const [suffix, formats] of [
  ["/slide/1", ["PPTX", "keynote", "key"]],
  ["/page/3#table=1", ["pdf", "docx"]],
  ["#pages=1-2", ["pdf", "docx", "pptx", "keynote"]],
  ["#lines=3", ["text", "txt", "md", "markdown", "json"]],
  ["/sheet/A#cell=XFD1048576", ["xlsx"]],
]) {
  for (const format of formats)
    validateReference(parseReference(prefix + suffix, binding), format);
}
const table = parseReference(prefix + "/slide/1#cell=B3&table=2", binding);
assert.ok(formatReference(table).endsWith("#table=2&cell=B3"));
console.log(
  "Document and container reference vectors passed with ESM and CommonJS.",
);
