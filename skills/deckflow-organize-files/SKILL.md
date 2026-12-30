---
name: deckflow-organize-files
description: Preview and apply a fixed DeckFlow selection for tagging, starring, moving or moving to Trash (批量打标、收藏、移动、移入回收站). Use for workspace changes. Route downloads and ZIP creation separately.
---

# Batch Organizer · 批量整理

Use the configured workspace. Resolve ambiguous folders, dates and actions first. Quoted patterns apply remotely. `--after` includes the creation date and `--before` excludes it. Use `--modified-after` and `--modified-before` for edits.

## Preview without saving a plan

```sh
deckflow batch /Materials --name '*.pptx' --tag Finance --dry-run --no-input --json
deckflow batch "id:$FIRST" --include "id:$SECOND" --star --dry-run --no-input --json
```

Choose one selection. Adapt the action to the request. `--move` requires a destination. `--trash` moves items into Trash and excludes `--move`. Keep a copy of the reviewed selection in context only. Explain IDs, counts, proposed paths including suffixes, blocked steps, and whether moving a folder covers descendants. Tags precede moves. Stop on empty, incomplete or overbroad scope, unexpected charges or blocked steps. Do not invent filters, split large sets or silently skip a denied item.

## Apply the approved scope

Wait for confirmation of the selection and exact effects. Re-run the same command without `--dry-run` to save a local plan. Compare the entire result with the approved preview, including revisions, descendants and destinations. If changed, show the difference and renew approval. Only then use its `data.plan_id` with `--yes`.

```sh
deckflow batch /Materials --name '*.pptx' --tag Finance --no-input --json
deckflow batch --plan "$PLAN_ID" --yes --no-input --json
```

Check exit status and per-step receipts. Exit 10 means partial completion. Report successes, failures and dependent skips from `error.details.results`. Keep the plan private. Once the cause is fixed, inspect `deckflow batch --plan "$PLAN_ID" --no-input --json` in the same account and workspace. Confirm only outstanding steps with the newly reviewed ID. Never replay successful steps or silently substitute a new file at the same path.

See [version support, bilingual examples and validation](references/validation.md) for compatibility or evaluation.
