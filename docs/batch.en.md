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

Each pending step checks identity, revision, location and permissions again. New matches do not enter the plan. A same-name replacement cannot stand in for the original ID. Completed steps remain in place. A failed step skips dependent steps on that object while processing continues on other objects. Partial success exits with status 10. Inspect steps, reasons, receipts and paths in `error.details.results`.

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
```

The summary includes scope, filters, explicit additions, count, the first three examples, omitted count, renamed conflicts, blocked steps and reasons, access impact and expiry. Changes from moves and trash operations count occurrences across actions. A member can appear more than once. Check `unknown_steps` for missing detail or blocked reviews and `restricted_steps` and hidden member occurrences for limited visibility. Details read the local snapshot bound to the current service, workspace and credential. They neither refresh authorization nor select or modify remote objects.

Confirm within 30 minutes of review. For expired or undated legacy plans, run `batch --plan "$PLAN_ID" --summary --json`, review again and confirm the new ID. Reserve `--yes` for execution without summary or detail switches. A root selection requires filters.
