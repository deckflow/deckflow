---
name: deckflow-share-document
description: List, preview, create or disable a temporary DeckFlow link for one document (单文档临时分享、查询或撤回临时链接). Excludes folders, internal navigation, public pages and member permissions.
---

# Temporary Document Link · 单文档临时分享

Use the configured workspace and a single verified document ID or absolute path. Stop on ambiguous names, folders, multiple documents or a requirement to bind one historical revision. Temporary links follow the active revision. They can be used by up to three browser identities. Labels identify links and do not restrict recipients. An internal link, a grant to a named member and a public page are separate tasks.

## Inspect or preview

A bare document argument lists active links. Keep secret URLs out of logs and summaries. For creation confirm the intended label, lifetime (3h, 24h or 48h), download and feedback settings. Start with read-only defaults. Only include `--download` or `--feedback` when explicitly requested.

```sh
deckflow share "$DOC" --no-input --json
deckflow share "$DOC" "$LABEL" --ttl 3h --dry-run --no-input --json
deckflow share "$DOC" --off --id "$LINK_ID" --dry-run --no-input --json
```

Use only the requested operation. To revoke one link match its unique ID, creator, expiry and policy. Never choose by position or use an unqualified `--off` for one link. If another creator's link is explicitly in scope, verify manager rights and retain both `--all` and that exact ID throughout. Stop on unclear identity, a label conflict, unexpected permissions or unsupported policy.

## Commit one approved operation

Check the exit status first. In JSON mode read successful output from stdout and a nonzero `share` error from stderr. An empty stdout alone cannot establish that there are no active links.

Show the document, who can use the link, lifetime and access flags or the single affected ID. Wait for confirmation even when the CLI could apply immediately. Use the matching preview's `data.action_id` with the exact approved arguments. Choose one command.

```sh
deckflow share "$DOC" "$LABEL" --ttl 3h --plan "$ACTION_ID" --no-input --json
deckflow share "$DOC" --off --id "$LINK_ID" --plan "$ACTION_ID" --no-input --json
```

Verify document, flags, expiry and `changed`. Matching active labels can reuse the existing deadline. Return a requested URL only to its authorized requester. Creation sends no invitation. After disabling, check `deleted_count` and list again to confirm other links survived. Existing signed downloads can persist until expiry. If the response is lost, list first and reconcile. Re-preview changed policy or scope. Never broaden a revoke, change membership or invent a different label on failure.

See [version support, bilingual examples and validation](references/validation.md) for compatibility or evaluation.
