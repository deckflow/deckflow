# Command reference

[Discovery](discovery.en.md) · [Capabilities](info.en.md) · [References](references.en.md) · [Viewer](open.en.md) · [Previews](view.en.md) · [Answers](ask.en.md) · [Permissions](permissions.en.md) · [Copies and moves](lifecycle.en.md) · [Tags and stars](marks.en.md) · [Temporary links](sharing.en.md) · [ZIP and compression](archive.en.md) · [Downloads](download-tree.en.md) · [Batch actions](batch.en.md) · [Agent commands](manifest.en.md)

[中文](commands.md) | **English**

Business and configuration commands use the `--json` success or error envelope. `help`, `--help` and `--version` print plain text even with `--json`. Remote objects accept absolute workspace paths or `id:<id>`. Local paths apply to transfers and app input files. Relative remote paths are unsupported.

Use `--api-url` and `--web-url` to select endpoints for this invocation. See [authentication and workspaces](auth-and-workspaces.en.md).

Use `--lang en|zh|auto`, `DECKFLOW_LANG`, or `config set lang en|zh|auto` to select a language. These sources take precedence in that order; `auto` selects the system language. See [language configuration](../README.md#language).

| Command               | Behavior                                                                                                         |
| --------------------- | ---------------------------------------------------------------------------------------------------------------- |
| auth                  | Browser callback login; --with-token, --no-browser, --token-stdin; status/logout                                 |
| config                | list/get/set; apiUrl, webUrl, space and lang                                                                     |
| ls / info             | List direct members, inspect versions, check access and availability                                             |
| mkdir                 | Create directory; --parents creates ancestors                                                                    |
| new                   | Empty text, --content text or --from-stdin bytes; MIME is detected automatically                                 |
| put / get             | Raw upload/download; --force overwrites; remote overwrite appends a revision of the same type and retains the ID |
| cp                    | Copy to a specified destination or create a sibling copy. Folders require --recursive                            |
| mv                    | Move and rename in one request, with an access preview                                                           |
| trash                 | TARGET [--recursive] / ls / restore id:ID / delete id:ID --yes / empty --yes                                     |
| cat                   | Read original UTF-8 text or saved document text, worksheets, OCR, transcripts and outlines by revision           |
| open                  | Print a pinned viewer URL without launching a browser                                                            |
| view                  | Existing selected-revision previews; artifact retrieval descriptors; --url prints only the viewer link           |
| find                  | Match name, format, size, dates and marks. Use --inside to locate existing document elements                     |
| grep / search / ask   | Exact text or RE2, ranked retrieval and answers with citations                                                   |
| ws                    | ls/info/use, usage/quota/balance/members, invite/remove/role, edit --name, rm, deletion-status, cancel-deletion |
| app                   | capabilities, convert --to pdf, render --to webp; --output creates managed files                                 |
| jobs                  | status/result accept portable dfj1 handles; ls/cancel unsupported                                                |
| version               | token, ls and restore --to REVISION_ID. Restoring creates a new revision                                                |
| tag / star            | Manage workspace labels and personal stars                                                                       |
| grant / revoke        | Review or change a member or role grant                                                                          |
| recover               | Read the original task status and charges from an archive receipt. No submission or retry. |
| zip / app create      | Pack workspace objects, extract ZIP archives or compress PDF and PPTX files                                      |
| batch                 | Review a fixed selection and retry failed steps                                                                  |
| capabilities / schema | Offline command metadata and constraints                                                                         |
| share                 | List, create or revoke temporary document links                                                                  |
| page                  | Manage pages, documents, sections and their order                                                                |
| album                 | Manage workspace albums and subscriptions. See SDK limits below.                                                 |
| app create/list/get   | Run apps, inspect jobs and retrieve results                                                                      |

**Workspace deletion.** Only the creator can request deletion. By default, `deckflow ws rm WORKSPACE_ID --json` runs a read-only preflight. Review `can_delete`, `blockers` and entitlements. Submitting requires both `--confirm WORKSPACE_ID --yes`. An explicit `--dry-run` always performs preflight only. For a remaining balance, prepaid term or automatic renewal, see [workspace deletion](auth-and-workspaces.en.md). Only `pending_deletion` confirms the waiting period has begun.

**Compatibility.** Default help and completions hide unavailable commands. `capabilities` still lists entries with `implemented=false`, including `ws new`, `ws stats`, `jobs ls`, `jobs cancel`, `pptx` and `docx`. Calling a placeholder action returns `NOT_IMPLEMENTED`. Workspace description changes and answer sessions remain unavailable. Use `app create extract` for workspace ZIP files.

**Migration.** `share DOC` lists temporary links and `share DOC LABEL` creates one. Replace the old `share list` with `page ls`. Use `trash` in place of the old top-level `rm` and move `ops` and `tool` commands to `app`. See the [migration guide](migration-v03.en.md).

Prepare local files `./report.pdf` and `./report.docx` and a directory `./slides` before running this example.

```sh
deckflow ls / --ws WORKSPACE_ID --json
deckflow mkdir /Reports --parents
deckflow put ./report.pdf /Reports/report.pdf
deckflow put ./slides /Reports/ --yes
deckflow get /Reports/report.pdf ./downloaded.pdf
deckflow view /Reports/report.pdf --json
deckflow put ./report.docx /Reports/report.docx
deckflow app convert /Reports/report.docx --to pdf --output /Reports/export.pdf --yes
```

For a directory upload, specify an existing remote folder. The example creates `/Reports/slides/` and preserves subfolders. It skips empty directories, symbolic links, and files or directories whose names start with `.` or `~`. Preview with `--dry-run`. Noninteractive uploads require `--yes`. Directory uploads do not accept `--force`, `--if-version`, or `--idempotency-key`. Partial success returns exit code 10 with per-file results in `error.details.results`.

`put` runs DeckProbe locally on supported PDF, Office and iWork documents up to 64 MiB. The upload session includes the document summary, available creation and modification dates, and PDF page count. Uploads continue if probing fails.

Listings default to 50 entries; `--limit` accepts 1–100. Continue with `--cursor`. Cursors are bound to scope and filters. Offset adaptation does not provide snapshot consistency; large directory traversals read all accessible metadata.

`ls` entries include `id`, `name`, `kind`, `path`, `ref` and available `format` and `updatedAt` fields. Recursive output uses the same fields. Use `info` for full metadata. Object output (including `mkdir`, `mv`, `find` and directory copy previews) omits the internal `version` token. Full metadata retains `rowVersion` for backend concurrency control.

Run `deckflow version token /report.pdf --json` or use `id:FILE_ID` and pass `data.version` to `--if-version`. Ordinary object listings omit this token. It covers both the object state and the content revision. The CLI never refreshes stale conditions automatically.

`--dry-run` submits no jobs or resource writes. Permanent deletion and restoration require `--yes` or interactive confirmation. `--timeout` is positive integer seconds, default 30. `--wait-timeout` accepts a duration such as 10m, default 10m.

Retrieve previews and artifacts using returned SDK method/params or artifact IDs. Server authorization still applies; no public share is created. Processing produces backend artifacts by default. Persisting multiple render outputs requires an existing output directory; existing paths always conflict.

API key compatibility for `ws members` and `ws usage/quota/balance` depends on the server allowlist. Inspect `error.details.server_reason` for HTTP 403 to distinguish unsupported credential types from insufficient permissions. See [authentication](auth-and-workspaces.en.md#api-key-compatibility).

## Historical revisions

Use a content revision ID from `version ls` for `version restore FILE --to REVISION_ID`. Restore checks only the current content revision and rejects `--if-version`. Neither `info.currentRevisionId` nor a revision ID from `version ls` is an object version token.

`get`, `cat`, `view`, `info` and `open` accept `--revision <id>` with an absolute remote path, `id:<id>` or a [document reference](references.en.md). The current revision applies when both the reference and the flags omit the revision. Quote the entire `ref` from the search result to reuse the matched revision. Downloads require a whole file.

```sh
deckflow version ls /report.pdf --json
deckflow get /report.pdf ./report-old.pdf --revision REVISION_ID --json
deckflow cat id:FILE_ID --revision REVISION_ID --json
deckflow view /report.pdf --revision REVISION_ID --json
```

Downloads return `revisionId` and download audit/request IDs. Text and preview results return `revision`; preview retrieval parameters reference that revision. Downloads retain the existing authorization, billing and audit flow. Foreign, expired and inaccessible revisions return the standard error envelope and HTTP status without falling back to current content. A mismatched content response returns `REVISION_MISMATCH`. Historical `view --url` returns `UNSUPPORTED_OPERATION`; artifact descriptions provide access to existing previews without scheduling conversions.

Paginated `view` results include `requested: {from,to}`, `coverage` (available page numbers across the entire requested range), `missing` (inclusive `{from,to}` ranges), and `total_pages` (resolved document metadata or explicit server truncation metadata; null if unknown). Missing pages produce `status: partial`; partial results exit 0 and plain mode also warns on stderr. `--limit` batches available pages without changing coverage or missing ranges. A null `next_cursor` does not prove completeness. A single unavailable page returns `PREVIEW_NOT_AVAILABLE`; out-of-range errors require a known document length. Cursors bind the API, credential, workspace, file, selection, revision and output snapshot. They retain the original revision after the active revision changes, recheck authorization, and reject replaced outputs or changed selections. Reading never downloads originals or starts rendering.

## Configuration and connectivity diagnostics

```sh
deckflow doctor --json
deckflow doctor --ws WORKSPACE_ID --timeout 5 --json
```

The report is in the standard success envelope's `data`. Here `ok: true` means diagnostics completed; inspect `data.healthy` for health. `schema_version` is 1. `exit_code` is 0 for healthy results (possibly with warnings), or 1 for failed/skipped checks. Argument errors retain exit code 2.

Stable check IDs are `config`, `api_url`, `credentials`, `identity_api`, `workspaces_api`, `workspace` and `workspace_api`. Each includes `id`, `status` (`pass/fail/warning/skipped`) and a machine-readable `code`. Failed/skipped checks include `suggestion`; HTTP failures include `http_status`. `source` identifies configuration/credential precedence without exposing stored values.

If identity returns 401/403/404 while workspace listing succeeds, the identity check becomes an `IDENTITY_ROUTE_RESTRICTED` warning. Unsupported routes report `NOT_IMPLEMENTED`. Endpoint, authentication, permission, workspace and backend failures have distinct codes. Remote checks with unmet dependencies report `DEPENDENCY_FAILED`. Probes only call read APIs, never change configuration, create authentication files or request download grants, and omit tokens, signed URLs and server error bodies.

For `app convert/render`, `--pages` and `--idempotency-key` remain accepted for compatibility but are unsupported and return `UNSUPPORTED_OPERATION`. Both `supports_page_range` and `supports_idempotency_key` are false in `app capabilities`. `view --page` selects an existing preview; `app render` processes the whole file.

## Temporary document sharing

```sh
deckflow share doc_123
deckflow share --list --json
deckflow share /Reports/report.pdf "AI Weekly" --ttl 48h --feedback --download --json
url="$(deckflow share id:doc_123 Review --ttl 3h)"
deckflow share doc_123 --off --id "$LINK_ID" --json
deckflow share doc_123 --off --dry-run --json
```

`share DOC` lists active links. To create a link, provide a label after the document or use `--label`. Repeating an active label with the same policy returns your original link without extending it. Lifetimes are `3h`, `24h` (default) and `48h`. `--download` and `--feedback` grant separate permissions.

`--off` defaults to your own links from the web and CLI. Use `--id` to revoke one unnamed link. A document manager can include other creators with `--off --all`. Confirm bulk changes explicitly. See [temporary links](sharing.en.md) for exact selection, previews and retry behavior.

## Share pages

```sh
deckflow page create "AI Research" --files doc_123,doc_456
deckflow page ls
deckflow page info PAGE_ID
deckflow page add PAGE_ID DOC_ID
deckflow page remove PAGE_ID DOC_ID
deckflow page edit PAGE_ID
deckflow page edit PAGE_ID --title "AI Weekly" --description "Research" --yes
deckflow page edit PAGE_ID --input settings.json --dry-run
deckflow page publish PAGE_ID
deckflow page open PAGE_ID --url
deckflow page unpublish PAGE_ID
deckflow page delete PAGE_ID
```

Create a draft with a title and optional `--files` list or `--input` configuration. If a batch stops, check its result for the page ID and remaining files. Use page IDs from `page ls`. Add and remove accept the same document references as `share`. Removing a reference leaves the source file intact. Use `page open` to launch the browser and `--url` to print the address.

`page edit` prompts for title and description in an interactive terminal. Enter keeps a value. In scripts, use flags or pass a JSON object with `--input file.json` or `--input -`. Flags override JSON. Change publication state only with `publish` or `unpublish`. Page and album writes require confirmation or `--yes`. Use `--dry-run` for a preview.

```sh
deckflow page item list PAGE_ID
deckflow page item get PAGE_ID ITEM_ID
deckflow page item add PAGE_ID --type section --title "Research"
deckflow page item add PAGE_ID --type document --file /Reports/report.pdf
deckflow page item update PAGE_ID ITEM_ID --title "Results"
deckflow page item reorder PAGE_ID --input order.json
deckflow page item remove PAGE_ID ITEM_ID
```

Use item IDs from `page item list`. For reordering supply the full ordered set, for example `{"itemIds":["section1","item2"]}`. Item edits use the current page version. Reload the page after a conflict.

## Albums

```sh
deckflow album create "AI Weekly" --source /research --dry-run
deckflow album ls
deckflow album publish ALBUM_ID
deckflow album subscribe ALBUM_ID
deckflow album subscribers ALBUM_ID
deckflow album unpublish ALBUM_ID
deckflow album delete ALBUM_ID
```

`--source` accepts a workspace directory such as `/research` or `id:FOLDER_ID`. A local path like `./research` is invalid. The CLI never uploads this directory. Publication uses the service's resume and pause operations. The service controls access. `subscribe` acts as the current user. `subscribers` lists subscriptions for managers.

**SDK limitations.** Draft creation supports validation and preview only. The current SDK creates active albums and lacks a self-service unsubscribe operation. Actual `album create` and `album unsubscribe ALBUM_ID` return `UNSUPPORTED_OPERATION`. No active album is created and no administrative revocation is attempted.

## Shell completion

For a global installation from public npm, use the lines for your shell. For GitHub Packages, replace `/deckflow/dist` with `/@deckflow/deckflow-cli/dist`. For a local build, use the repository's `dist` directory instead.

```sh
# Bash
source "$(npm root -g)/deckflow/dist/deckflow.bash"

# Zsh
fpath=("$(npm root -g)/deckflow/dist" $fpath)
autoload -Uz compinit && compinit
```

## Apps

Run `deckflow app --help` for app descriptions. The offline command `deckflow app capabilities --json` lists `app_ids` alongside workspace conversion and rendering capabilities in `items`. Use `deckflow app capabilities <app-id> --json` to check server availability (`enabled`), formats, parameters, batch support and pricing.

| Type                       | App IDs                                                                                               |
| -------------------------- | ----------------------------------------------------------------------------------------------------- |
| Documents                  | `convert-docs`, `render-docs`, `split-docs`, `merge-docs`, `compress-docs`, `extract-docs`, `pdf-ocr` |
| Media                      | `convert-media`, `compress-media`, `resize-media`, `ocr-media`, `asr-media`                           |
| Office and HTML            | `office-to-html`, `html-to-office`                                                                    |
| Web rendering and clipping | `render-web`, `clip-web`                                                                              |

`app create` takes one local file by default. Merge accepts 2 to 30 PDFs or 2 to 30 PPTX files in command-line order. `html-to-office` accepts 1 to 30 HTML files or a single ZIP archive. Both web apps take one public HTTP or HTTPS URL that the server loads. Pass a JSON object containing `params` via `--input FILE` or `--input -`. Submissions may incur charges. Replace `--yes` with `--dry-run` to preview.

```sh
deckflow app capabilities resize-media --json
printf '%s\n' '{"params":{"width":800,"height":600}}' | deckflow app create resize-media photo.jpg --input - --yes
deckflow app create merge-docs cover.pdf report.pdf --yes
deckflow app create html-to-office slides.zip --yes
deckflow app create clip-web https://example.org/article --yes
deckflow app list merge-docs --json
deckflow app get merge-docs JOB_ID
deckflow app delivery merge-docs JOB_ID --yes
deckflow app delete merge-docs JOB_ID --yes
```

Run `app batch <app-id> --input jobs.json --yes` for 2 to 30 independent jobs with `compress-docs`, `compress-media` or `ocr-media`. A document compression example is `{"jobs":[{"file":"a.pdf"},{"file":"b.docx","params":{"quality":"small"}}]}`.

Use `--cursor` with `list`. Read the job IDs from `data.job_id` or `data.job_ids` to inspect jobs and retrieve results. Deleting a job removes its outputs and cancels it if queued. Jobs in progress cannot be deleted. The server does not support deletion for `ocr-media` or `asr-media`. Use `app format-interest <app-id> .xyz --yes` to request a format in the server's `observed` list.

Task credentials are stored locally with private permissions. Use the same `DECKFLOW_JOB_TOKEN` when submitting and accessing a task from another machine, together with the original account. Create, batch and delivery accept `--idempotency-key`; repeat uncertain requests with the same key and unchanged inputs. Delivery returns expiring download URLs and remaining delivery count. Ordinary output and JSON never include task tokens.

`ws invite <account> [--role teammate|manager]` adds a registered account immediately by user ID, email or mobile number. The default role is teammate. A truncated preview causes `app render` and `jobs result` to fail with `RENDER_INCOMPLETE` before any pages are saved.

Move-to-trash uses dedicated `POST /spaces/:spaceId/trash`. Unsupported or unknown servers stop with an upgrade hint; the CLI never falls back to file/folder DELETE. Deploy the corresponding deckflow `trash.add` endpoint first.

## Reading and saving existing content

[`open FILE`](open.en.md) always pins a revision, including for plain paths and IDs. The viewer requires sign-in and access. Supported locations include a page, source lines, a JSON path, a sheet or a media timestamp. `view FILE --url` follows the current revision.

### Read content at a specific revision

`cat` writes content to stdout. Multiple inputs retain their order and duplicates with no added headings or separators. Multiple inputs support text and markdown. Revisions, selections, outlines, pagination and content budgets require a single input. Run `deckflow cat "$REF" --json` separately for each pinned reference and check each exit code. Keep the original revision and selection.

For multiple files, `data.items` follows input order. Each item includes the original `input`. Successful reads include the path, available pinned reference, actual revision, source, status, coverage and missing items. The half-open `span` uses zero-based UTF-16 code units in the final `text`. Use JavaScript `text.slice(start, end)` even after applying line and whitespace options. Empty content has a zero-length span. Preflight omits body text and spans. Original line counts require a read. Failed items have `status: failed` and an error code.

**Exit code migration.** Single-file partial reads retain their existing behavior. For multiple inputs, a gap or failed input alongside a readable result (including valid empty content) exits 10 with `ok: true`, `data.status: partial` and `data.partial: true`. Plain output reports gaps and failures on stderr. If all inputs fail, the first error sets the exit code and the envelope has `ok: false` and `error.details.errors`. Update scripts to check the exit code, each item status and `missing`. Inconsistent parsed coverage raises `PARSE_COVERAGE_MISMATCH`.

| Target                      | Options and limits                                                                                                                                                                                                                                                                                                      |
| --------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Original UTF-8              | `--source` requires an authorized text original. `--line N` and `--lines N-M` are one-based and inclusive. The CLI verifies the complete text before slicing. BOM, CRLF and the original final newline behavior are preserved.                                                                                          |
| JSON nodes                  | `--path '$.items[0].name'` accepts the root, named keys and zero-based array indexes. Only stored keys are accessible. Expressions are never evaluated.                                                                                                                                                                 |
| PDF, PPTX, Keynote and DOCX | Use `--page N` or `--pages N-M` for one-based original pages, inclusive, up to 10,000 pages per range. Documents without page mapping support full text only. `--outline` reads existing bookmarks or heading levels without generating an outline.                                                                     |
| Tables                      | Select a worksheet with `--sheet 'Sales Q1' --range B3:D4` or use a full reference ending in `/slide/18#table=2&cell=B3:C4`. A chart reference such as `#chart=1` reads stored labels only.                                                                                                                             |
| Images and media            | Read available, authorized OCR or transcript data. Automatic transcription currently covers video. Audio requires an existing transcript. Use `--at 12.5` or `--start 10 --end 15` for sentences overlapping a point or interval. Times are seconds with up to three decimal places, inclusive start and exclusive end. |
| ZIP and artboards           | `cat` cannot read archive members or artboards. Use `ls` to inspect ZIP entries.                                                                                                                                                                                                                                        |

`-n`, `-b`, `-s`, `-E`, `-T` and `-A` adjust numbering and whitespace after selection and concatenation. `-b` overrides `-n`. `--format markdown` preserves body text and renders outline levels as headings. `--format csv` requires a single table or range and quotes commas, quotes and line breaks. `--format json` keeps structured records or parses JSON source. `--json` controls the envelope separately.

Single-file JSON includes `file_id`, `revision_id`, `source`, `locator`, `content`, `status`, `coverage`, `missing`, `snapshot` and `next_cursor`. By default the CLI follows all pages. For explicit pagination, pass one file with `--json` and `--limit 1` through `--limit 100`. Resume with `--cursor TOKEN` and the same identity, instance, revision, selection and format. Access is checked on every request. Items can be source lines, pages, paragraphs, headings, rows or sentences. Coverage includes total, returned and offset. Inspect `locations` for each item or use `--format json` to keep each location with its text.

`empty` means a valid empty result. `partial` means incomplete coverage. Check `missing` even on the last page. Unreadable selections, pending, failed or unsupported parses, expired revisions and access errors exit nonzero. `--dry-run` returns no body. For original text it checks access and representation metadata only. Bytes, line counts and JSON paths are checked at read time. Complex documents require the `revision.parsed` endpoint. No original download, page images or vectors are required. Reading never schedules recognition, rendering, indexing or paid processing.

XLSX cells are saved and counted toward storage on new uploads and revisions. Older revisions without saved cells report `worksheet_not_saved`. Only cached formula results are read. Extraction limits are 64 sheets, 50,000 cells, 4 MiB per XML part, 12 MiB total XML and 8 MiB of output. Invalid or oversized workbooks record an extraction failure. Select a smaller range if expansion exceeds 50,000 rows or one million cells.

`view` saves existing WebP previews up to 1280 px on the long side. Use a .webp file with --page and a directory for batches. Each batch saves only the returned pages, named page-0001.webp and so on. Existing files are never replaced. Check missing, coverage and next_cursor for gaps and continuation.

```sh
deckflow open id:FILE_ID
deckflow open 'deckflow://ws_123/doc_456/rev_7/slide/18' --json
deckflow cat /notes.txt --lines 2-5 -n
deckflow cat id:FILE_ID --revision R1 --page 18 --json
deckflow cat 'deckflow://ws_123/doc_456/rev_7/slide/18' --dry-run --json
deckflow cat /slides.pptx --outline --format markdown
deckflow cat /sales.xlsx --sheet 'Sales Q1' --range B3:D4 --format csv
deckflow cat /interview.mp4 --start 12 --end 20 --format json --json
deckflow view /slides.pptx --revision R1 --page 2 --output ./p2.webp
deckflow view /slides.pptx --pages 1-3 --output ./pages/ --json
```

## Ranked search

```sh
deckflow search "竞品" /Reports --limit 5
deckflow search "竞品" /Reports --mode semantic --limit 5
deckflow search "竞品" /Reports --mode hybrid --json
```

The first example uses lexical ranking. Semantic uses the vector index. Hybrid combines the two ranks with reciprocal rank fusion and merges hits on the same file revision and segment. Compare scores only within a mode. Check `revision_status`, `ref`, `coverage` and `provenance` before reusing evidence. A changed scope or index requires a new query without `--cursor`. Search never starts indexing or calls ask.

## Signing in and creating files

Run `deckflow auth login` to sign in interactively through a browser. Use `--with-token` to import an existing credential from standard input. The compatibility alias is `--token-stdin`. For automation, set `DECKFLOW_TOKEN` without saving a credential locally. The deprecated `--mode apikey` prints a warning and fails. The deprecated `--mode token` warns and continues with browser login.

The service detects the MIME type for `new`. An explicit `--type` is rejected. This preflight leaves the workspace unchanged.

```sh
deckflow new /a.txt --dry-run --json
```

## Preflight and compatibility

Use `ws role <member-id> --set manager` or `ws remove <member-id>`. An email is accepted by `ws invite <account>`. For writes, `--dry-run --json` reports `dry_run`, `command`, `action`, `target`, `impact`, `verified`, `unverified`, `cost.status` and `submitted: false`. The transitional alias `dryRun` remains available. Only `free` confirms zero cost. `unknown` means the estimate is unavailable. No job is submitted.

The first two examples below are rejected with exit code 2. The last one accepts the deprecated flag and warns on stderr.

```sh
deckflow auth login --mode apikey --no-input --json
deckflow new /a.txt --type text/plain --dry-run --json
deckflow auth login --mode token --dry-run --json
```
