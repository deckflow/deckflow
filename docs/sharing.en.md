# Temporary document links

**`share DOC` now only lists links.** Supply a label to create a link. Scripts passing only `--ttl`, `--download` or `--feedback` without a label get an argument error. Specify the label once, either after the document or with `--label`. Use a document ID, `id:<id>` or an absolute workspace path.

```sh
deckflow share /Reports/report.pdf
deckflow share /Reports/report.pdf "Customer A" --ttl 24h --json
deckflow share /Reports/report.pdf Investor --ttl 3h --download
deckflow share /Reports/report.pdf --label "Team review" --feedback
deckflow share --list --json
deckflow share /Reports/report.pdf Investor --off
```

Document managers can list active links for a document. The `mine` field indicates whether you created a link. `--list` shows active links you created in the current workspace and can still manage. Expired entries disappear immediately. Labels identify links. Keep the URLs secret. Creating a link sends no message or invitation.

The web interface also accepts an empty label to create independent unnamed links. Retrying the same active label for the same creator and document with the same lifetime and access flags returns the original URL and deadline. A policy mismatch or ambiguous legacy label causes a conflict. Links default to read-only access for 24 hours and support `3h`, `24h` or `48h`. A link opens the currently active revision and permits up to three browser identities. `--download` permits downloading the original. `--feedback` lets readers comment on the version they viewed.

## Revoke exactly one unnamed legacy link

Suppose two unnamed links and one labeled “Customer A” are active. Inspect `items` from `share DOC --json`. Match the URL, expiry and download or feedback settings to identify the intended `id`. If the two unnamed links are indistinguishable, keep all three. Never choose by position or use an unqualified `--off` for this task.

```sh
deckflow share doc_123 --json
deckflow share doc_123 --off --id "$LINK_ID" --dry-run --json
deckflow share doc_123 --off --id "$LINK_ID" --plan "$ACTION_ID" --json
deckflow share doc_123 --json
```

Take `ACTION_ID` from the preview's `data.action_id`. Check that `deleted_count` is 1 and that the other unnamed link and “Customer A” remain. Repeating the same ID without the old plan, or with a fresh review, returns zero. To revoke a link created by someone else, a document manager must include both `--all` and `--id "$LINK_ID"` in the preview and commit.

## Revoke multiple links

`share DOC --off` covers your own active links from the web or CLI, including unnamed links. `share DOC --off --all` also covers other creators. A label only matches your own records. Revoking multiple links requires explicit confirmation. Use `--yes` in scripts. The preview includes the selected IDs and policies without revealing their URLs. A change in scope invalidates the plan.

```sh
deckflow share doc_123 --off --dry-run --json
deckflow share doc_123 --off --plan "$ACTION_ID" --yes --no-input --json
```

Unscoped bulk revocation from old CLI versions is disabled. New clients never fall back to that endpoint on older servers. Revocation leaves workspace access, pages, albums and existing feedback unchanged. Previously issued storage URLs may remain valid until they expire. See [automation](automation.en.md) for JSON and error streams.
