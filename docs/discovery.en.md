# From a folder to evidence in a document

[简体中文](discovery.md) · [References](references.en.md) · [Capabilities](info.en.md) · [Marks](marks.en.md) · [Answers](ask.en.md)

Use `ls` to enumerate an object's direct members, `find` to select by attributes, `grep` to verify exact text and `search` to rank evidence. These commands do not generate an answer or start a parsing, indexing or rendering job.

```sh
deckflow ls /Reports --name '*.pdf' --type document --limit 1 --json
deckflow ls /Reports --recursive --tag Finance --color red --starred --json
deckflow ls id:file1 --revision R1 --limit 10 --json
deckflow ls id:file1 --subset references --json
deckflow find /Reports --type PPTX --size '>100MB' --modified-after 2025-01-01 --json
deckflow find id:file1 --inside --revision R1 --type chart --page 18 --json
deckflow find /sales.xlsx --inside --sheet "Sales Q1" --type table --json
deckflow grep 'A.B' /Reports --literal --ignore-case --json
deckflow grep 'Q[1-4]' id:file1 --revision R1 --page 18 --regex --json
deckflow search 'cash flow' /Reports --mode hybrid --tag Finance --shared --json
```

## Five most recently updated files

```sh
deckflow find / --sort updatedAt --limit 5 --json
deckflow find /Reports --sort updatedAt --limit 5 --json
deckflow ls /Reports --sort updatedAt --limit 5 --json
```

With a configured default workspace, the first command sends a single request. Verify the actual workspace in `meta.workspace_id`. Use `--ws` to select a different workspace. Only accessible files are included. Results sort by `updatedAt` descending and then file ID ascending. Metadata changes such as renaming a file can affect this order.

`find` includes descendants. `ls` searches direct children unless you add `--recursive`. You can add file filters such as a name pattern. Keep the workspace, scope, sort and filters unchanged when continuing a page. Older servers that lack this ordering report an unsupported operation.

## Page through a directory

```sh
deckflow ls / --limit 1 --json
deckflow ls / --limit 1 --cursor "$NEXT_CURSOR" --json
deckflow ls / --recursive --limit 50 --json
```

Pass the previous page’s `next_cursor` unchanged to the same command. A null value ends the listing. You can change `--limit` between 1 and 100. Unfiltered listings sort siblings by name and then ID in ascending order. Recursive listings visit each folder and its descendants before continuing to the next sibling. Each page checks access again. If the membership, names, locations, revisions or visibility change, restart without the cursor and discard the earlier snapshot.

With a known workspace, listing its root takes one read-only request per page and returns at most the requested number of entries. A path also requires locating the directory. On older servers without this ordering, the first request can fall back to reading and sorting the entire directory locally. Once server paging begins, a failed continuation stops the listing.

## Objects and subsets

Workspace and folder listings default to `children`. Recursive listings traverse folders only. A PPTX or Keynote file lists slides, a PDF lists pages, an XLSX file lists worksheets and known ranges, and a ZIP lists archive paths. Plain text has no default subset. Check `info` for `subsets`, `default_subset` and member availability.

`--subset references` lists document sources after verifying access to both ends. Creation time sorts newest first and relation ID breaks ties in ascending order. Multiple references to one target remain separate. Document references are the first supported logical collection. A membership has its own `member_id`, a `parent_ref` and a target `ref` when available. A shortened response follows.

```json
{
  "subset": "slides",
  "items": [
    {
      "kind": "slide",
      "ordinal": 18,
      "member_id": "R1/slide/18/18",
      "parent_ref": "deckflow://ws/file1/R1",
      "ref": "deckflow://ws/file1/R1/slide/18",
      "enumerable": false
    }
  ]
}
```

Pass the entire returned reference to `info`, `cat`, `view` or `open`. Pages, worksheets and ZIP entries are leaves. Charts and tables have page-local ordinals. Image references point to the containing page. Only existing structure is inspected. For newly saved XLSX structure, worksheet tables link to their cell ranges. Charts and pictures link to the worksheet with a separate member ID. Earlier versions without an inventory report it as unavailable.

Pass a slide, page or worksheet reference directly to `find --inside` to restrict the search. New ZIP uploads without a preview entry point retain the directory from verification. Older versions without that directory report it as unavailable.

## Filtering and pagination

`ls`, `find`, `grep`, `search` and `ask` accept star, tag, tag color, active link, format and creation date filters. All conditions apply together. Each repeated `--tag` must exist and satisfy `--color` if supplied. Color alone matches any tag of that color. Stars belong to the current user. Shared items require an active temporary link the caller may inspect. Membership grants alone do not qualify.

With these filters, the CLI reads `search.capabilities` once per invocation and checks every requested field against `filters.collection`. If an older service lacks the declaration, the CLI returns `UNSUPPORTED_OPERATION` before submitting the query or any billable `ask` request. A service can advertise collection filters even with search disabled, so directory listing and single-file matching remain available.

Name patterns use `*` and `?`. Type accepts a known format, category or full MIME type. Formats and extensions ignore case and a leading period. Size accepts `< <= = >= >` and defaults to equality in bytes. MB is decimal and MiB is binary. Use `--after` and `--before` for creation, or `--modified-after` and `--modified-before` for modification. Starts are inclusive, ends exclusive. Dates start at UTC midnight and timestamps require a zone.

Name globs are case-sensitive. They can match the title or the title with the original extension. Paths still match exact titles. Use file IDs for ambiguous names.

For a name glob, an exact MIME type such as `--type application/pdf`, or both, the first page checks `search.capabilities`. A supported server verifies the original suffix and MIME type. With `discovery: "paged"`, traversal is depth-first with siblings ordered by title in UTF-16 code units, then ID. Keep the same filters on subsequent pages. If permissions, directory contents or revisions invalidate the cursor, restart without `--cursor`.

When an older server lacks this capability, `discovery: "legacy"` means the CLI may read individual revision metadata without downloading originals. Check `partial` and `unavailable_items`. Permission denials and failures of an advertised paging endpoint surface as errors.

Pass `next_cursor` as `--cursor` with the same command and filters. Restart queries when the account, scope, revision, visibility or snapshot changes. Inspect `coverage` and `partial` before interpreting empty results.

## Evidence

`grep` defaults to case-sensitive RE2. Choose either `--regex` or `--literal`. Explicit files and pinned selections use saved content or original text. Workspace and folder requests use the authorized search scope. Single-file scans have a 64 MiB text budget and collect up to 10,000 matches. A match time limit may leave partial results.

`search` defaults to `lexical` keyword ranking. Use `semantic` for vectors or `hybrid` for reciprocal rank fusion with segment deduplication. Compare scores only within a mode. Check `source`, `score_type`, `revision_status`, `coverage` and `provenance` before using evidence. Verify stale results against their pinned revision. Use `ask` separately for a generated answer and preview its costs and coverage first.

Supporting services return authorized paths and current revisions for this result page in the same response. A hidden ancestor produces `path: null` and `path_status: unavailable`. Stale hits retain their original revisions. If the service omits the metadata field, the CLI requests details once per distinct file and may also need to read parent folders. A denial or inconsistent metadata stops the lookup.

For a whole-file reference, `deckflow find "$REF" --name "*.pptx" --json` matches the current name and keeps the pinned content revision in `ref` and `revision_id`. The field `metadata_scope: "current"` marks current metadata. A selected page cannot serve as a file search scope. When only existing preview assets can be listed, `ls` may report `source: "preview"` with `partial: true`. Missing pages and empty names say nothing about the underlying text.

## Compact output

Use `--compact --json` with `ls`, `find`, `info`, `grep`, `search` or `ask`. Try `deckflow ls / --limit 20 --compact --json`. Choose optional fields with `--fields name,updatedAt`. The command schema lists `allowed_fields`. Identity, location, scope, coverage, pagination, warnings and charges remain visible when present. Permission queries require full output and previews retain safety information.

To pass references to another command, use `deckflow ls / --limit 20 --refs-only --json` or `deckflow find / --name '*.pdf' --refs-only --json`. Check `partial`, `coverage`, `next_cursor` and each item's `ref`. Instance-bound folder and pinned file references omit the redundant `id`. Files without a pinned revision keep their ID and a document-level reference points to current content. If `ref` is null, check the item's status before continuing. This mode conflicts with `--compact` and `--fields`.

Compact results retain [existing instance bindings](references.en.md#uri-and-workspace-binding). For references without `?instance=`, verify the originating service and pass that information along with the reference. Search identifies evidence by hit ID or a page-local ordinal. In answers, `citations` and `verification` point into `evidence` by ID. Selecting `diagnostics` returns only allowlisted metadata. Omit projection options to keep the full contract. Redact raw results before sharing.

The fixed samples in `tests/projection.test.ts` measure all stdout with js-tiktoken 1.0.21 and o200k_base, including request ID, cursor and newline. With instance bindings retained, five loopback runs using short IDs yielded medians of 142 tokens for one file, 988 for 20 entries and 1,247 for ten short hits. With 24-character hexadecimal IDs, the list used 1,761 tokens. Instance URLs, request IDs and content lengths affect totals.

### Per-call content budgets

Use one positive limit with any of `deckflow cat id:f1 --max-chars 500 --json`, `deckflow grep margin --max-bytes 1024 --json` or `deckflow search plan --max-tokens 800 --json`. The limit is shared across the returned text or snippets, independently of `--limit`. Characters count Unicode code points. Bytes use UTF-8. The conservative estimator `utf8-byte-upper-v1` counts one token per byte of content. Model tokenization, billing, JSON framing, identifiers, locations and network transfer are separate.

Repeat the query and item limit with `--cursor` set to `next_cursor` until null. Concatenate single-file text or join snippet fragments in hit order. Budget mode omits duplicate evidence. Use untransformed text, markdown or csv without JSON path selection. Evidence field selections must include snippet. A parsed page includes its preceding separator. Each fragment has zero-based, half-open code point offsets from/to within the source page or hit. The complete flag marks its end. The original coverage remains available. Inspect budget for consumption and truncated and truncation for cuts. Ordinary pagination may also return a cursor. Increase the limit if the next character cannot fit. Continuations reauthorize and reread the current page, checking the snapshot. Restart after a change in query or content.

### Resuming grep on a fixed revision

Each page rechecks permission, revision and content identity. New cursors mark the next match, code point offset and line without text or download URLs. Default JSON retains legacy fields. Use `--compact` to remove nested duplicate hits or a content budget to read shorter evidence. Check `coverage.reason` and `partial` before interpreting a budget stop as no matches.

The first direct storage read still verifies the full text. When a file with a service digest up to 1 MiB needs more pages, the local configuration directory keeps a single encrypted `grep-cache.json` slot. Reuse lasts up to five minutes. The next entry overwrites it and it is safe to delete. Unbounded line selections on larger files request the remaining bytes with short leading context. The client checks Content-Range, length and the suffix digest derived from the verified original. A 200 fallback is checked as a full download. Missing digests, explicit line bounds, cache misses or matches near the beginning may require a full read.

Parsed documents are read in batches. Once the requested number of hits is collected, the CLI stops at the first additional match. At a batch boundary it starts by checking one more record. Sparse or absent hits may require reading the remaining records. Each continuation verifies the revision, snapshot, coverage, offset and digest of the next matching record. It may reread the batch containing that record and skips completed batches. Restart the query after a snapshot or permission change.

Literals and RE2 expressions can match across line breaks within a parsed record. Separate pages, table rows and paragraphs remain distinct evidence. In `coverage.scan`, inspect `offset` for the zero-based starting record, `fetched` and `inspected` for record counts and `bytes` for the text bytes fetched during this invocation. Continue with `next_cursor` when present.
