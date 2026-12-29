# File and folder permissions

Use `info --permissions` as a manager to list direct rules or inspect one member’s effective access. Review `before`, `after`, and `still_has_access` before making a change.

```sh
deckflow info /Finance --permissions --limit 25 --json
deckflow info /Finance/report.pptx --permissions --user user_123 --json
deckflow grant /Finance --user user_123 --role reader --dry-run --json
deckflow grant /Finance --user user_123 --role reader --plan "$ACTION_ID" --no-input --json
deckflow grant /Finance/report.pptx --user user_123 --role editor
deckflow revoke /Finance/report.pptx --user user_123
deckflow grant /Finance --subject-role guest --role reader
deckflow revoke /Finance --subject-role guest
```

- Use `--user` with a member ID, exact workspace name, or account email. Only active members qualify. Supply an ID for ambiguous names. No invitation is sent.
- Newer workspaces accept `--subject-role manager|teammate|restricted|guest` for current and future role holders. Individual rules can override role grants. A role review returns `null` for individual effective access.
- Readers of ordinary files may preview, read, download and copy the current and past revisions. Saving copies requires separate create access at the destination. `capabilities.download` also checks whether the current revision has an available original. For preview-only conversions it is `false` even for managers. Assets and quotas must be available. Editing a file requires editor access or higher. Managing access or creating a temporary link requires manager access.
- The newer model selects the nearest applicable rule and gives personal grants priority at the same level. Legacy workspaces use the highest applicable role. Use `--role none` for an explicit denial in the newer model. Removing it may restore inherited access. A missing direct rule has `direct_role: null`. There is no option to disable inheritance across a subtree.
- Each change affects only the direct rule. It preserves an existing expiration date and leaves workspace membership and temporary links alone. Previously signed storage URLs may remain usable until expiry. Folder grants apply through inheritance.
- Use absolute paths, `id:` or whole-object references. Revision and selection references are rejected. Each write runs a fresh review. Use the previous `action_id` as `--plan` to reject a changed plan. Continue listing with `--cursor` on the same object. Restart if its rules changed.

The server must provide `accessGrant.review` and `accessGrant.apply`. Read-only API keys cannot administer permissions.
