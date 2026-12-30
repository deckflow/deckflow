---
name: deckflow-manage-access
description: Inspect or change direct grants for an existing DeckFlow member on a workspace file or folder (查看有效权限、成员授权、移除直接规则). Excludes invitations, temporary links and workspace membership changes.
---

# Member Access · 成员访问管理

## Verify the subject and effective access

Use one whole file or folder in the configured workspace and one active member. Prefer a stable member ID. Resolve duplicate names before proceeding. Do not use a revision, selection, role cohort or invitation as a substitute. Management access is required.

```sh
deckflow info "$OBJECT" --permissions --user "$MEMBER_ID" --no-input --json
```

Check direct and effective roles, inheritance sources, the policy and descendant impact. A missing direct rule can coexist with inherited access. The nearest applicable rule wins under the newer policy and personal rules take priority at the same level. Legacy workspaces use the highest applicable role.

- `reader` on an ordinary file allows viewing, reading, history, downloading and copying source content when available. Saving a copy requires destination rights. If the user explicitly forbids downloads, copying or history, stop. Do not promise a preview-only role or create a temporary link.
- `editor` allows editing. `manager` can manage permissions and links. Choose only the requested level.
- Revocation removes the direct rule. An explicit denial (`--role none`) changes access differently and needs the newer policy and explicit approval. Removing a denial can restore inherited access.

## Review one change before applying

```sh
deckflow grant "$OBJECT" --user "$MEMBER_ID" --role reader --dry-run --no-input --json
deckflow revoke "$OBJECT" --user "$MEMBER_ID" --dry-run --no-input --json
```

Show the member, object, `before` and `after` including `still_has_access`, descendant effects and expiry. Stop if the predicted result conflicts with the request or the identity or policy is ambiguous. A temporary link is unaffected. Wait for confirmation even if the CLI would allow an immediate write.

## Apply the matching preview and verify

Use only the chosen operation with the same arguments and its `data.action_id`. Changing roles or targets requires a fresh review.

```sh
deckflow grant "$OBJECT" --user "$MEMBER_ID" --role reader --plan "$ACTION_ID" --no-input --json
deckflow revoke "$OBJECT" --user "$MEMBER_ID" --plan "$ACTION_ID" --no-input --json
```

Read effective access again. Report the direct rule, remaining access and any discrepancy. Previously issued signed URLs may still work until expiry. On stale plans, denial or lost responses, recheck current state before proposing another change. Never silently escalate, remove inherited permissions or revoke links.

See [version support, bilingual examples and validation](references/validation.md) for compatibility or evaluation.
