---
name: deckflow-compare-versions
description: Compare two pinned revisions of the same DeckFlow file and report text differences with coverage gaps (比较同一文件两个固定版本、说明未覆盖内容). Draft for read-only evidence. Excludes restore, merge and inferred visual changes.
---

# Version Comparison · 版本比较（草案）

**Draft · 草案** — End-to-end authorized comparison is pending. Use this procedure for evidence review only. Keep both originals unchanged. Never restore, merge, upload, render, share or start paid processing to complete a comparison.

## Bind both sides

Check workspace, file ID, direction and requested scope. If the user supplied two fixed references, keep them intact. Otherwise resolve relative choices such as “the previous and current versions” once from history. Continue with the same file and `--cursor` if needed. Save two distinct revision IDs in context. Stop on ambiguity, different files or unavailable history.

```sh
deckflow version ls "id:$FILE_ID" --limit 10 --no-input --json
```

## Compare like evidence

Read only the selected evidence for each pinned revision. For fixed slide references run one `deckflow cat "$REF" --no-input --json` per side. For file IDs use matching selectors, adapting the location to the request.

```sh
deckflow cat "id:$FILE_ID" --revision "$FROM" --page 18 --no-input --json
deckflow cat "id:$FILE_ID" --revision "$TO" --page 18 --no-input --json
```

Check both exit codes, `ok`, identity, `ref`, `locator`, `status`, `coverage`, `missing` and `next_cursor`. Keep cursors within one side and selection. Never switch to a newer revision mid-comparison. A shared page number can refer to different slides after reordering. Use headings or stable identifiers to establish correspondence, or report the two positions separately.

## Report evidence and gaps

State the direction and exact locations. Cite both pinned references for a change. Separate quoted words and numbers from interpretation. Report additions and deletions only with sufficient coverage of both sides. Missing, denied or unparsed evidence cannot establish removal. “No change” applies only to matched, inspected evidence. List excluded pages, text, formatting, charts, notes and any failed reads. Text alone cannot establish a visual match. If neither side can be matched, return the gaps and keep the comparison a draft.

See [version support, bilingual examples and validation](references/validation.md) for compatibility or evaluation.
