# Organize a fixed selection

[简体中文](batch.md) · [Download files locally](download-tree.en.md)

```sh
deckflow batch /Materials --name '*.pptx' --after 2025-01-01 --before 2026-01-01 --tag Finance --move /Archive --json
deckflow batch --plan "$PLAN_ID" --yes --json
```

Run the first command to review all matches and the impact of each action. Creation dates include the lower bound and exclude the upper bound. Use `--modified-after` and `--modified-before` for modification times. Tags are applied before moving. Review each `destination` because duplicate names within the selection receive numeric suffixes. Check `steps` for blocked actions. For example, a user may be able to tag a file but lack permission to move it.

The review leaves the workspace unchanged and returns a `plan_id`. Pass that ID to the second command to confirm. Adding `--dry-run` displays the preview without saving an executable plan. The first selection cannot bypass review with `--yes`. An empty selection produces no executable plan.

## Select objects directly

```sh
deckflow batch id:file1 --include id:folder2 --include "/Project/Review copy.pdf" --star --json
deckflow batch /Drafts --name '*.pptx' --before 2025-01-01 --trash --json
```

Repeated IDs are deduplicated. Tags and stars apply individually. When a selection includes both a directory and its descendants, one move or trash action on the parent covers the subtree. Descendants report `covered_by`. Move and trash are mutually exclusive. A plan is limited to 10,000 objects.

## Inspect and retry failures

Each pending step checks identity, revision, location and permissions again. New matches do not enter the plan. A same-name replacement cannot stand in for the original ID. Completed steps remain in place. A failed step skips dependent steps on that object while processing continues on other objects. Partial success exits with status 10. The default receipt lists steps, reasons, receipts and paths in `error.details.results`.

After restoring permissions, review the original plan again. Check the pending steps and use the newly returned ID to confirm. You can review access changes affecting a single file here. Select the scope again if the destination was renamed or if a complete directory snapshot was missing or has changed.

```sh
deckflow batch --plan "$PLAN_ID" --json
deckflow batch --plan "$REVIEWED_PLAN_ID" --yes --json
```

If selected objects or subtrees have changed, select and confirm the scope again. New descendants cannot silently enter an approved operation. Local plans and receipts under `deckflow/batches/` in the configuration directory are bound to the server, credentials and workspace. Keep paths and permission summaries private.

## Review a summary and inspect the saved selection

```sh
deckflow batch / --name '*.pptx' --star --summary --json
deckflow batch --details "$PLAN_ID" --json
deckflow batch --details "$PLAN_ID" --limit 50 --json
deckflow batch --details "$PLAN_ID" --limit 50 --cursor "$CURSOR" --json
```

The summary includes scope, filters, explicit additions, count, the first three examples, omitted count, renamed conflicts, blocked steps and reasons, access impact and expiry. Changes from moves and trash operations count occurrences across actions. A member can appear more than once. Check `unknown_steps` for missing detail or blocked reviews and `restricted_steps` and hidden member occurrences for limited visibility. Details read the local snapshot bound to the current service, workspace and credential. They neither refresh authorization nor select or modify remote objects.

By default `--details` returns the entire saved selection. Set `--limit` to 1–100 and pass the returned `next_cursor` to read the next page. Cursors apply to one snapshot. Start at the first page again after execution.

Plans have a 30-minute review window ending at `expires_at`. For expired or undated legacy plans, run `batch --plan "$PLAN_ID" --summary --json`, review again and confirm the new ID. Reserve `--summary` for previews and `--details` for inspecting local data. Neither option confirms execution. A root selection requires filters.

## Request a compact execution receipt

```sh
deckflow batch --plan "$PLAN_ID" --yes --receipt summary --json
```

The default is `--receipt full`. With `--receipt summary`, check `data` for the number of completed and remaining objects, step counts and a `details` command. Failures put the same counts in `error.details` along with reason counts in `reasons`, up to three examples and a `retry` command to review the outstanding steps. The local plan retains the full receipts.

For filtered selections, compatible servers advertise `batchVersion: 1` in discovery responses. The CLI reviews and submits up to 50 objects per page. Each step commits independently and the CLI saves progress after each page. If a response is lost, repeat confirmation with the original plan ID before expiry. The CLI skips saved successes and reuses the same idempotency keys for outstanding steps. Older servers and direct selections continue to review and apply one object at a time.
