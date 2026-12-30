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

`impact.other_members` counts people other than you. Each field counts a person once if any item changes for them. `gained` and `lost` count new and lost access. `upgraded` and `downgraded` count changed roles where access remains. A person can count in multiple fields. Moves and restores require confirmation for gains or upgrades. Folder reviews cover descendants and related attachments.

Check `impact.access_details.members` for visible members by `userId` and workspace `userName`. Each entry in `changes` lists the change and the roles before and after it. The `source` field identifies a personal, role, protected or default grant, an attachment restriction or no access. For example, `before.role=none`, `after.role=reader` and `after.resourceType=folder` mean the member will inherit read access from that folder. Review again if the people change, even when the counts stay the same.

Check `access_details.coverage`. A `complete` review lists every affected member. With `restricted` coverage, `hiddenMembers` counts people whose details you cannot see. Restricted members and guests see totals only. Other callers also need permission to inspect the relevant grants. Older services without details show `unavailable`. Both limited cases list `member_access` in `unverified`. An empty list alone cannot rule out new access.

Moving or renaming an object in its workspace preserves the ID, revision history, direct grants, tags and personal stars. Inherited rights follow the actual destination. When moving and renaming together, a name conflict or permission failure cancels both changes. Keep the file extension. The CLI rejects overwrites and cross-workspace moves or copies.

When a title has no suffix, supply a new title alone or append the verified original extension. The CLI removes that optional extension before submission. For a TXT file titled `notes`, a requested `/new-notes.txt` appears as `/new-notes` in the preview. Conflicts at either destination stop the operation. Source paths still require exact titles.

Older clients calling `file.move`, `folder.move` or `trash.restore` receive HTTP 409 if another member would gain access or a higher role. The object stays in place. Integrations can check the impact with `lifecycle.review` and submit the same plan to `lifecycle.apply` after confirmation.

## Copy options

Omit the destination to create a uniquely named sibling. Files and recursive folders, including empty folders, are copied in one transaction. Supply `--idempotency-key` in advance. Retry the same arguments and key after a network interruption. Use a fresh key for a second copy. The preview includes a reusable `idempotency_key`.

With an explicit destination, check `destination` and `destination_parent_id` in the `--dry-run --json` preview. Services with `namedCopyReview` evaluate the actual destination and its ancestors. Pass `action_id` to `--plan` and `idempotency_key` to `--idempotency-key`. The CLI verifies the instance, credential and paths. The server rechecks revisions, descendants, destination, workspace members and grants in the same transaction as the copy. A stale plan or a failure rolls back the entire copy. If the response is lost, inspect the destination and its content revision first. A successful copy can cause a name conflict during another preflight. This leaves the first submission uncertain. Avoid switching names or keys and resubmitting.

With a destination but no `--plan`, or on older services, the CLI copies one item at a time. Older services list `destination_policy_at_write` in `unverified`. The CLI rechecks the visible snapshot before the first write and cannot lock later changes. If rules or membership are incomplete, `plan_usable` is `false` and the CLI rejects that plan. Each write checks permissions. A recursive failure stops the operation and lists completed items. For same-folder renames the CLI checks the resolved identities, versions and paths locally.

Both options create new IDs and pin each source revision. Creator rights and inherited permissions follow the destination. Direct grants, personal stars, tags and temporary links stay with the original.

## Trash and restore

Trashing blocks regular reads, search and temporary links. Restoring preserves IDs, versions and attachments. You need permission to manage the trashed items and move them into their original locations. If a parent is unavailable, access is insufficient or a name conflicts, the entire batch stays in the trash. Current permissions determine access. Old reading sessions remain invalid. A valid link may reopen before cleanup. Revoked, expired and cleaned-up links stay unavailable. Previously issued storage URLs expire on their original schedule. Downloaded copies cannot be recalled.
