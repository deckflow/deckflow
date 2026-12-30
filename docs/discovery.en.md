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

Pass `next_cursor` as `--cursor` with the same command and filters. Restart queries when the account, scope, revision, visibility or snapshot changes. Inspect `coverage` and `partial` before interpreting empty results.

## Evidence

`grep` defaults to case-sensitive RE2. Choose either `--regex` or `--literal`. Explicit files and pinned selections use saved content or original text. Workspace and folder requests use the authorized search scope. Single-file scans have a 64 MiB text budget and collect up to 10,000 matches. A match time limit may leave partial results.

`search` defaults to `lexical` keyword ranking. Use `semantic` for vectors or `hybrid` for reciprocal rank fusion with segment deduplication. Compare scores only within a mode. Check `source`, `score_type`, `revision_status`, `coverage` and `provenance` before using evidence. Verify stale results against their pinned revision. Use `ask` separately for a generated answer and preview its costs and coverage first.

For a whole-file reference, `deckflow find "$REF" --name "*.pptx" --json` matches the current name and keeps the pinned content revision in `ref` and `revision_id`. The field `metadata_scope: "current"` marks current metadata. A selected page cannot serve as a file search scope. When only existing preview assets can be listed, `ls` may report `source: "preview"` with `partial: true`. Missing pages and empty names say nothing about the underlying text.
