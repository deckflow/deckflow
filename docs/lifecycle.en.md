# Move, copy and restore

```sh
deckflow mv /Drafts/final.pptx '/Reports/Annual report.pptx' --dry-run --json
deckflow mv /Drafts/final.pptx '/Reports/Annual report.pptx' --plan "$ACTION_ID" --yes --no-input --json
deckflow cp '/Reports/Annual report.pptx' --idempotency-key draft-2026-1
deckflow cp /Reports --recursive --idempotency-key reports-copy-1
deckflow cp /Reports /Archive/Reports --recursive --dry-run --json
deckflow trash /Reports --recursive --dry-run --json
deckflow trash restore id:folder_123 --dry-run --json
deckflow trash restore id:folder_123 --plan "$RESTORE_ACTION_ID" --yes --no-input --json
```

## Check who gains access

Pass `data.action_id` from the matching `--dry-run --json` as `--plan`. The server reviews moves between folders, in-place copies and restores. Changes to the source, descendants, ancestors, destination or relevant access rules invalidate the plan. You can also use a plan to protect the subtree before sending it to the trash. Check the object, destination and access impact before supplying `--yes` in a script.

`impact.other_members` counts people other than you. Each field counts a person once if any item changes for them. `gained` and `lost` count new and lost access. `upgraded` and `downgraded` count changed roles where access remains. A person can count in multiple fields. Moves and restores require confirmation for gains or upgrades. Folder reviews cover descendants and related attachments without listing member identities.

Moving or renaming an object in its workspace preserves the ID, revision history, direct grants, tags and personal stars. Inherited rights follow the actual destination. When moving and renaming together, a name conflict or permission failure cancels both changes. Keep the file extension. The CLI rejects overwrites and cross-workspace moves or copies.

Older clients calling `file.move`, `folder.move` or `trash.restore` receive HTTP 409 if another member would gain access or a higher role. The object stays in place. Integrations can check the impact with `lifecycle.review` and submit the same plan to `lifecycle.apply` after confirmation.

## Copy options

Omit the destination to create a uniquely named sibling. Files and recursive folders, including empty folders, are copied in one transaction. Supply `--idempotency-key` in advance. Retry the same arguments and key after a network interruption. Use a fresh key for a second copy. The preview includes a reusable `idempotency_key`.

With an explicit destination the CLI copies one item at a time. Check `destination` and `destination_parent_id` in the `--dry-run --json` preview. When `plan_usable` is `true`, pass `--plan "$ACTION_ID"` to recheck the API instance, credential, source revisions and tree, destination folder and ancestor grants, workspace policy and membership before the first write. Changes invalidate the plan. If the CLI cannot read the full policy or membership list, the preview reports `plan_usable: false` and lists outstanding checks in `unverified`. The CLI rejects attempts to use such a plan.

The server checks write permissions on each write. Plan verification is separate from the write, so it cannot lock the policy against later changes. A recursive failure can leave completed items in place. Inspect the receipts in the error details. For same-folder renames the CLI checks the resolved identities, versions and paths locally.

Both options create new IDs and pin each source revision. Creator rights and inherited permissions follow the destination. Direct grants, personal stars, tags and temporary links stay with the original.

## Trash and restore

Trashing blocks regular reads, search and temporary links. Restoring preserves IDs, versions and attachments. You need permission to manage the trashed items and move them into their original locations. If a parent is unavailable, access is insufficient or a name conflicts, the entire batch stays in the trash. Current permissions determine access. Old reading sessions remain invalid. A valid link may reopen before cleanup. Revoked, expired and cleaned-up links stay unavailable. Previously issued storage URLs expire on their original schedule. Downloaded copies cannot be recalled.
