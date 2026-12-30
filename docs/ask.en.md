# Answer from workspace evidence

[中文](ask.md) · [References](references.en.md) · [Financing checks](financing-check.md)

Use `grep` to locate text, `search` to rank documents and `ask` to synthesize indexed evidence. Each question stands alone. Successful answers incur a charge. Omitting the scope selects accessible files in the current workspace.

```sh
deckflow ask 'How did gross margin change?' /Reports --dry-run --json
deckflow ask 'How did gross margin change?' /Reports --index-policy require_ready
deckflow ask 'Which reporting basis is used?' id:file1 --revision R1 --page 18 --json
deckflow ask 'Calculate margin growth and list conflicts' --ref "$Q1_REF" --ref "$Q2_REF" --json
```

## Select the sources

A file, revision, selection or list of up to 12 `--ref` values defaults to `require_ready`. Folders and workspaces default to `allow_partial`. Override with `--index-policy`. Partial mode uses ready items only and stops if none are available. Supply location flags with a single file. Each repeated reference carries its own selection. Filters such as tags and stars narrow the scope.

Select a file location with `--page 18`, `--pages 17-19`, `--lines 3-5`, `--page 18 --table 2 --range B3`, `--page 18 --chart 1` or `--sheet Revenue --range B3:C4`. Positions start at 1. For transcripts, `--at 15` or `--start 15 --end 30` selects overlapping sentences in seconds. Time stays in the structured locator because the current URI format has no time selector.

Each selection needs corresponding text vectors. Worksheets readable with `cat` still require searchable vectors. Rebuilding the current version cannot restore collected vectors for a past revision. Asking never requests indexing, rendering, parsing, OCR or transcription.

## Verify the evidence

Each entry in `claims` identifies a fact, calculation or inference and provides `hitIds` linking to `hits`. A calculation lists the value, unit and `hitId` for each input. For a rise from 40% to 45%, verify both inputs and the difference of 5 percentage points. Check `conflicts` for periods, measurement basis and sources. Verify visual positions on the page itself.

`raw_citations` retains the order and repetitions from the service. Each `citations[].ref` uses the hit revision. Pass the same page reference to `info`, `cat`, `view` or `open`. Each operation requires access and its own available artifacts. When an answer is withheld, inspect `verification` for candidate evidence. Older services without claim mappings yield `claim_status=unverified`.

| Field                       | Meaning                                                                                                                                                                          |
| --------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `ok=true`, exit 0           | The command completed. Check the answer status separately                                                                                                                        |
| `status=answered`           | Inspect the answer and `chargedUnits`                                                                                                                                            |
| `status=no_answer`          | Check `reason` for weak matches, empty or insufficient evidence, missing citations, a model error or visual verification. This does not establish that the information is absent |
| `coverage`                  | Searchable files in the authorized scope, counted by item for explicit references. Inspect `missing` and `warnings`                                                              |
| `citation_status`           | `complete` concerns mapping only. Other values are `partial`, `uncited` and `not_applicable` for a refusal                                                                       |
| `ref_status`, `path_status` | Missing hits, unpinned revisions, unsupported locations and failed path lookups are distinct. Path failures do not resubmit an answer                                            |
| `ok=false`, nonzero exit    | Check permissions, index policy, timeouts and service errors                                                                                                                     |

Terminal source numbers are one-based positions in `hits`. An explicit reference without a selection mapping reports `missing_selection`. A conflicting revision or position reports `selection_mismatch`. Both leave the citation link unset. Use `cat` to review saved content when a historical index is unavailable.

## Preview costs and retry

`--dry-run` resolves sources and calls the read-only `search.answerCoverage` endpoint. Inspect `target`, `verified`, `unverified`, `cost` and `ready`. Unknown costs may incur charges. A service unable to validate explicit conditions blocks submission. Execution rechecks readiness before reserving funds. A normal refusal refunds the reservation.

The response retains `requestId` and `chargedUnits`. A timeout or gateway 504 can leave billing unknown. Reuse the reported `idempotency_key` with `--idempotency-key` and the same account, workspace, question, scope, revisions, filters and policy. A custom key must contain 8 to 128 characters, including during a dry run. The service checks access again and replays stored results without charging twice.
