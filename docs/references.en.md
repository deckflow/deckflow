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

| Command      | Accepted references                                                   | Result and limits                                                                                                        |
| ------------ | --------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| `ls`, `find` | Space, folder or supported document                                   | Use `items[].ref` to reopen a result. Check `parent_ref`, `enumerable` and `member_id` for members.                      |
| `info`       | Workspace, folder, file, revision or a selection valid for the format | Returns metadata and preserves the selection. Check separately whether a particular page, table or cell exists.          |
| `open`       | File or supported selection                                           | [Pinned viewer link](open.en.md), sign-in required                                                                       |
| `view`       | File, revision, single slide, single page or `#pages=N-M`             | Reads existing previews. Omit `--url` when using a reference. Check `status`, `coverage` and `missing` for completeness. |
| `cat`        | File, revision, lines, pages, slide, worksheet, table range or chart  | Reads authorized originals or saved text. Use `--outline` for stored structure.                                          |
| `get`        | Whole file or whole revision                                          | Requires a local destination. Download authorization, billing and audit rules apply. Any partial selection is rejected.  |
| `grep`       | Space, folder, file or supported selection                            | Exact matches preserve revision and location where available.                                                            |
| `search`     | Workspace, directory or file                                          | Ranked evidence is returned in `items[]`.                                                                                |
| `ask`        | Workspace, folder, file, revision or supported selection              | Pass several `--ref` values for a fixed evidence set. Inspect `citations[]`.                                             |

[`open FILE`](open.en.md) always pins a revision, including for plain paths and IDs. The viewer requires sign-in and access. Supported locations include a page, source lines, a JSON path, a sheet or a media timestamp. `view FILE --url` follows the current revision.

`view` prefers the original page number in the artifact's `locator.page`. Hidden slides can shift screenshot numbers. For presentation references, the CLI rejects ambiguous page mappings instead of guessing from screenshot order. A result can be `partial` even when `next_cursor` is null. Inspect `missing` for gaps.

## URI and workspace binding

```text
deckflow://<spaceId>/<fileId>[/<revisionId>][/<kind>/<id>][?instance=<encodedApiBase>][#<selectors>]
deckflow://<spaceId>/@folder/<folderId>?instance=<encodedApiBase>
deckflow://<spaceId>/@root?instance=<encodedApiBase>
```

- `instance` is the trusted HTTP(S) API base URL, including any deployment path prefix. The SDK normalizes the scheme, hostname, default port and trailing slash before encoding the value with `encodeURIComponent`. Paths are case-sensitive. Omit credentials, query parameters and fragments from the base URL.
- `search.find`, `search.query` and `search.answer` return `hits[].ref` without an instance. For example, `deckflow://ws_123/doc_456/rev_7/slide/18` names the original slide, even if hidden slides change the screenshot number. Keep the originating service with the reference when saving it or handing it to another person. Resolve it on that service with the reader’s own authorization. The URI alone cannot detect matching IDs on another service.
- The CLI validates an explicit instance against trusted configuration and checks the workspace, file, revision and supported position against the hit. It preserves a matching evidence URI. A conflicting URI yields `invalid_reference` in the normalized result. When an older server omits the field, the CLI builds the reference from the hit.
- Both `--compact` and `--fields` preserve the instance binding when present. To reduce repeated encoding in list entries, `ls` and `find` use literal `:` and `/` in the instance portion of projected `ref` values. Pass the entire URI to the CLI unchanged. To compare different spellings, parse and format them with the SDK. For older references without `?instance=`, verify the originating service independently. Projection never assigns an instance to an unbound reference.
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

If a text hit supplies only character offsets in `location.span`, the service-provided revision reference has `ref_precision: "file"`. Keep the offsets separate from line numbers.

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

Paths, `id:`, `hit` and `location` remain available. Existing scripts can migrate to `ref` incrementally. For audio and video hits, `location.tStart` and `location.tEnd` are nonnegative seconds from the start of the media, with millisecond precision. If both are present, the end must be at or after the start. Version 1 keeps these fields outside the URI. A raw hit can identify the revision alone. For a time-only selection the normalized CLI result returns `unsupported_location` and preserves the original fields.

The accompanying service keeps existing PDF, PPTX, DOCX and Keynote text and structure with each revision after a revision change or when search is disabled. These results still count towards workspace storage. Search-only copies of OCR results, transcripts, figures, frames and vectors follow the existing cleanup rules. Permanent revision deletion removes the corresponding artifacts. This change cannot restore previously discarded data.

- [#153](https://github.com/deckflow/deckflow/issues/153) uses `revision.parsed` for complex documents. Check availability of original text, parsed text, page images and vectors separately.
- [#175](https://github.com/deckflow/deckflow/issues/175) tracks questions scoped to a selection. `ask` depends on a ready vector index and may incur charges. Retained parsed text cannot replace a reclaimed index.

Shared cases verify parsing and formatting. Validate the live service, MCP resources and the Viewer after sign-in separately. See the [financing deck check](financing-check.md) for revision changes, revoked access and missing screenshots.
