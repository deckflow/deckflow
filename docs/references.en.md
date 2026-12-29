# Workspace references v1

[中文](references.md) | **English** · [Command reference](commands.en.md) · [Authentication and workspaces](auth-and-workspaces.en.md)

To let another member review the same content, keep the `ref` and revision ID from the JSON result. A rename or move within a workspace can change the path. A reference with a `revisionId` still identifies the original revision. Each read depends on the caller's current access and the availability of that revision.

## Reuse a reference in the CLI

Check the active instance and workspace first. These examples use `https://api.example.com/api` and `ws_123`. Substitute a reference from your own results and quote the whole URI so the shell preserves `?`, `#` and `&`.

```sh
deckflow ls / --json
deckflow info /Reports/Deck.pptx --json

slide='deckflow://ws_123/doc_456/rev_7/slide/18?instance=https%3A%2F%2Fapi.example.com%2Fapi'
deckflow info "$slide" --json
deckflow cat "$slide" --json
deckflow view "$slide" --json
deckflow open "$slide" --json
```

If slide 18 came from an earlier revision, `info` can report `rev_7` in `data.revision_id` while `data.currentRevisionId` already names a newer revision. Use the former to verify the evidence. When `view` returns `data.pages[].retrieval`, follow those instructions to fetch the image before drawing visual conclusions.

| Command               | Accepted references                                                        | Result and limits                                                                                                                    |
| --------------------- | -------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| `ls`, `find`          | Workspace or folder                                                        | Read file and folder references from `data.items[].ref`. File references include the active revision when available.                 |
| `info`                | Workspace, folder, file, revision or a selection valid for the format      | Returns metadata and preserves the selection. Check separately whether a particular page, table or cell exists.                      |
| `open`                | File, revision, single slide, single page or a one-page `#pages` selection | Generates a Viewer URL that requires sign-in. Multi-page, table, chart and cell targets are unsupported.                             |
| `view`                | File, revision, single slide, single page or `#pages=N-M`                  | Reads existing previews. Omit `--url` when using a reference. Check `status`, `coverage` and `missing` for completeness.             |
| `cat`                 | File, revision, lines, pages, slide, worksheet, table range or chart       | Reads authorized originals or saved text. Use `--outline` for stored structure.                                                      |
| `get`                 | Whole file or whole revision                                               | Requires a local destination. Download authorization, billing and audit rules apply. Any partial selection is rejected.              |
| `grep`, `seek`, `ask` | Workspace or folder scope, plus existing paths and `id:<id>`               | File, revision and selection URIs are unsupported as scopes. Read hits in `data.items[]` and answer citations in `data.citations[]`. |

With a plain path, the URL from `open` follows the active revision. With a file reference, `--revision` or `--page`, the URL pins the revision and includes a page when selected, for example `/s/ws_123/files/doc_456?revision=rev_7&page=18`. The command prints the URL without launching a browser or creating a share. Landing on a particular page of a PPTX, Keynote, PDF or DOCX file depends on existing screenshots for that revision and support in the deployed Viewer. Check the actual revision and page after signing in.

`view` prefers the original page number in the artifact's `locator.page`. Hidden slides can shift screenshot numbers. For presentation references, the CLI rejects ambiguous page mappings instead of guessing from screenshot order. A result can be `partial` even when `next_cursor` is null. Inspect `missing` for gaps.

## URI and workspace binding

```text
deckflow://<spaceId>/<fileId>[/<revisionId>][/<kind>/<id>]?instance=<encodedApiBase>[#<selectors>]
deckflow://<spaceId>/@folder/<folderId>?instance=<encodedApiBase>
deckflow://<spaceId>/@root?instance=<encodedApiBase>
```

- `instance` is the trusted HTTP(S) API base URL, including any deployment path prefix. The SDK normalizes the scheme, hostname, default port and trailing slash before encoding the value with `encodeURIComponent`. Paths are case-sensitive. Omit credentials, query parameters and fragments from the base URL.
- Formatted URIs always include `instance`. A caller with a trusted instance and workspace can parse a shorthand URI without this parameter. The parser never switches instances or workspaces. Never derive the trusted binding from an incoming URI. Instance details and object IDs can themselves be sensitive.
- Workspace, file, folder and revision IDs are case-sensitive strings of 1–64 ASCII letters, digits, underscores or hyphens. Names and paths are display information. Only `@root` represents the whole workspace. `@folder/root` is invalid.
- Any file can be a resource, including files with unknown formats or no extensions. Without a revision ID, read commands resolve the active revision at the time of use. If none exists, `info` can still return a file reference with `content_status: "not_available"`. An explicitly requested revision that is unavailable or inaccessible fails without falling back to a newer revision.

## SDK fields and selections

A `DocumentRef` has `version: 1`, `instance`, `spaceId` and `fileId`. Optional fields are `revisionId`, a single `child: { kind, id }` and a `selectors` record of string values. The protocol version appears only in the structured object. A `ContainerReference` contains `instance`, `spaceId` and an optional `folderId`.

| Format reported by the service                          | Children and selector examples                                                                          |
| ------------------------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| `pptx`                                                  | `/slide/18`, `/master/M1`, `/layout/L1`, `/theme/T1` or file-level `#pages=1-2`                         |
| `keynote`, `key`                                        | `/slide/18` or file-level `#pages=1-2`                                                                  |
| `pdf`, `docx`                                           | `/page/3` or file-level `#pages=1-2`                                                                    |
| `xlsx`                                                  | `/sheet/Revenue`, `/sheet/Revenue#cell=B3`, `/sheet/Revenue#cell=B3:C4`                                 |
| `text`, `txt`, `md`, `markdown`, `json`                 | File-level `#lines=3` or `#lines=1-3`                                                                   |
| Other formats, including ZIP, unknown or absent formats | Whole file or revision only. ZIP trees are for display. Archive member paths are invalid in references. |

Pages, lines, tables and charts use one-based numbers. Ranges include both ends. A single `slide` or `page` can take `#table=2`, `#table=2&cell=B3` or `#chart=1`. Tables and charts are selectors. A path such as `/slide/18/table/2` is invalid. Encode sheet names as a single path segment. Use A1 cell addresses and specify ranges from top left to bottom right. Avoid duplicate keys and mixed selections.

```ts
import {
  formatReference,
  parseReference,
  validateReference,
} from "@deckflow/sdk/reference";

const binding = { instance: "https://api.example.com/api", spaceId: "ws_123" };
const ref = parseReference(
  "deckflow://ws_123/doc_456/rev_7/slide/18#table=2&cell=B3",
  binding,
);
validateReference(ref, "pptx");
console.log(formatReference(ref));
```

These functions run offline. In an application, pass the selected revision's server-reported format to `validateReference`. Matching is case-insensitive. Use `parseContainerReference` and `formatContainerReference` for workspaces and folders. Other clients can use the exported `@deckflow/sdk/reference.schema.json` and `@deckflow/sdk/reference.examples.json` to check the structure and run positive and negative cases.

## Missing evidence and errors

In hits and citations, `ref_status: "pinned"` identifies the revision returned by the search. Check `ref_precision` for the level of detail and `location` for the original position. A null `ref` can indicate `missing_revision`, `missing_evidence`, `unsupported_location` or `invalid_reference`. Check each result separately. Never substitute the latest revision at the current path for missing evidence.

The SDK throws a `ReferenceError` with a `code` property. In CLI JSON output, inspect `error.code`.

| Error                                                                         | Suggested response                                                                                                       |
| ----------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| `INVALID_REFERENCE`                                                           | Check path depth, encoding, selectors and numbering. Prefer the complete original URI.                                   |
| `REFERENCE_INSTANCE_MISMATCH`, `REFERENCE_SPACE_MISMATCH`                     | Verify the API base, path prefix and `--ws` independently. Keep the binding intact.                                      |
| `UNSUPPORTED_REFERENCE`                                                       | Check which selections the revision's actual format supports.                                                            |
| `REFERENCE_CONFLICT`, `UNSUPPORTED_OPERATION`                                 | Remove conflicting options or choose a command that can honor the complete selection.                                    |
| `REFERENCE_MISMATCH`, `REVISION_MISMATCH`                                     | The service returned a different object or revision. Discard the result.                                                 |
| `PREVIEW_LOCATION_UNAVAILABLE`, `PREVIEW_NOT_AVAILABLE`, `TEXT_NOT_AVAILABLE` | Check the original page mapping, screenshots or existing text for that revision. Report unavailable evidence explicitly. |

## Current limits and verification

Paths, `id:`, `hit` and `location` remain available. Existing scripts can migrate to `ref` incrementally. For audio and video hits, `location.tStart` and `location.tEnd` are nonnegative seconds from the start of the media, with millisecond precision. If both are present, the end must be at or after the start. Version 1 keeps these fields outside the URI. A time-only selection returns `unsupported_location` and preserves the original fields.

The accompanying service keeps existing PDF, PPTX, DOCX and Keynote text and structure with each revision after a revision change or when search is disabled. These results still count towards workspace storage. Search-only copies of OCR results, transcripts, figures, frames and vectors follow the existing cleanup rules. Permanent revision deletion removes the corresponding artifacts. This change cannot restore previously discarded data.

- [#153](https://github.com/deckflow/deckflow/issues/153) uses `revision.parsed` for complex documents. Check availability of original text, parsed text, page images and vectors separately.
- [#155](https://github.com/deckflow/deckflow/issues/155) tracks unified search. Today `search` returns `NOT_IMPLEMENTED`. The plan is to remove `seek` in the same release in which `search` passes equivalence checks.
- [#175](https://github.com/deckflow/deckflow/issues/175) tracks questions scoped to a selection. `ask` depends on a ready vector index and may incur charges. Retained parsed text cannot replace a reclaimed index.

Shared cases verify parsing and formatting. Validate the live service, MCP resources and the Viewer after sign-in separately. See the [financing deck check](financing-check.md) for revision changes, revoked access and missing screenshots.
