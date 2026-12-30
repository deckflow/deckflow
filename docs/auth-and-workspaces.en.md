# Authentication and workspaces

[中文](auth-and-workspaces.md) | **English**

Credentials remain at `~/.deckflow/credentials`, mode 0600, bound to the API endpoint. API keys do not appear in normal diagnostics. The same user configuration stores `lang`; login/logout retain it.

For one invocation, use `--api-url` and `--web-url`. Each flag overrides its environment variable (`DECKFLOW_API_URL` or `DECKFLOW_WEB_URL`), followed by the saved setting and the official default. The Web setting belongs to the selected API. Private APIs require their own Web address for browser sign-in and `open`. A blank or malformed address fails. Network failures never trigger a switch to a different service. Check the sources with `deckflow doctor --json`. Help, `capabilities` and `schema` are available offline.

The default API is `https://app.deckflow.com/v1` and the default Web app is `https://app.deckflow.com`. For a private service, verify both addresses with your administrator and run the two configuration commands below. Skip those two commands for the official service.

```sh
deckflow config set apiUrl "${DECKFLOW_API_URL:?Set DECKFLOW_API_URL}"
deckflow config set webUrl "${DECKFLOW_WEB_URL:?Set DECKFLOW_WEB_URL}"
deckflow auth login
deckflow config get space
deckflow ls /
```

Choose a workspace in the browser during authorization. The CLI saves the `preferredSpaceId` from the exchange response with the credential and displays the local default workspace ID. Leaving the selection blank keeps the account’s existing default. The CLI calls `user.self` only if an older server omits the field. If no default is set, run `deckflow ws ls` and choose one with `deckflow ws use WORKSPACE_ID`.

Defaults belong to one API instance and account. Login and imports update that account’s default when `preferredSpaceId` is present. An environment token has its own default unless it matches the active credential. The CLI migrates an old global default only when the saved credential identifies a single owner. If ownership is unclear, select the workspace again with `deckflow ws use WORKSPACE_ID`. Check the current default with `deckflow config get space`.

`--ws` is optional once a default exists. You can change the default with `ws use`. A temporary override does not modify saved settings. Without a selection, sign in first. The CLI uses a single accessible workspace for that invocation only. Zero or multiple matches or an incomplete list return `WORKSPACE_REQUIRED`. A lost default returns `WORKSPACE_UNAVAILABLE` and stops before writing. Check IDs, names and roles in `error.details.candidates`, then select an ID with `--ws`. Precedence: `--ws` → `DECKFLOW_WORKSPACE` → user default. Legacy `--space`, `DECKFLOW_SPACE`, `.deckflow.json` and `space use --local` are removed. Display names are not slugs; APIs use stable workspace IDs.

For `ws edit WORKSPACE_ID --name NAME`, the positional workspace must agree with every explicit `--ws`. The workspace ID may contain at most 25 characters. Names require 1–64 Unicode code points including a non-whitespace character. The CLI trims surrounding whitespace as the service does. Both preflight and execution validate locally. Check `unverified` for authorization, target state and charges still to be confirmed. `auth logout --revoke --dry-run` checks the environment identity, local account and credential type without revoking anything.

## Browser login, accounts and migration

```sh
deckflow auth login
deckflow auth login --no-browser
cat /secure/path/key | deckflow auth login --with-token
deckflow auth accounts
deckflow auth switch --user ACCOUNT_ID
deckflow auth status --json
deckflow auth logout --revoke
```

In `auth status --json`, `data.account_id` is the active local ID for `auth switch --user`. It is null when an environment token is active. `data.user.id` identifies the server user when available. Exact local IDs take precedence over display names.

Browser login requires one confirmation and issues a dedicated CLI token for workspace read/write, valid for 30 days. The authorization page identifies the account and scope. Actual permissions remain bounded by live workspace roles. Expired or revoked tokens require a fresh login; there is no implicit renewal and the browser session remains independent. Default logout removes the local active account only; `--revoke` first revokes its token. Manage API-key revocation in the WebUI. Imported legacy tokens retain their issuer's lifetime and revocation semantics.

`--with-token` explicitly imports an existing API key or compatible token from stdin; `--token-stdin` remains an alias. `--mode` is deprecated: token warns and uses dedicated authorization; apikey warns and fails with migration instructions rather than silently changing credential type or permissions. Migrate old scripts to `--with-token`. Browser login requires an authorization page and workspace service that issue a dedicated CLI token. The CLI rejects legacy responses that share the browser token.

Business commands and status prefer `DECKFLOW_TOKEN` over the local active account. The environment token is never implicitly persisted; login and switch refuse to modify credentials while it overrides the environment. Unset it to restore the local active account. Status displays the effective account, API instance, source and available expiry, without secrets. Accounts are stored per API instance in the mode-0600 credentials file; legacy single-account credentials and other configuration survive migration. Switching on API A does not change API B.

The CLI validates state and Host on a random loopback callback and exchanges after confirmation without polling. `--no-browser` prints the link. Interruptions, timeouts and failures preserve prior active credentials and close the listener. Remote terminals can forward the callback port or import via stdin. Expiry and read-only workspace denials remain distinct and never bypass server authorization.

## API key compatibility

A key that works for `ws info` may still fail for `ws members` or `ws usage`, `ws quota` and `ws balance`. The server decides which methods accept API keys. The members command calls `space.users`. The usage, quota and balance commands call `billing.detail`.

For HTTP 403, inspect `error.details.server_reason`. If it says `API key is not allowed for this method`, changing your workspace role will not enable the key for that method. For other permission errors, check the account's workspace role and the key's scopes.

## Delete a workspace

Only the current owner can run these commands. Run `deckflow ws rm <workspace>` to preview blockers. Add `--confirm <workspace> --yes` to request deletion. Disable auto-renewal first. To explicitly forfeit paid credits or remaining plan time, pass the corresponding `--waive-units <rechargeUnits>` or `--waive-plan-end <planEnd>` from the preview. Reuse `--idempotency-key <key>` on retry. Check for pending_deletion before assuming the 30-day wait has started.

Use `deckflow ws deletion-status <workspace>` to check progress and `deckflow ws cancel-deletion <workspace> <request-id>` to undo before cleanup starts. Trash expires separately 30 days after removal.

A preflight returns `can_delete`. The server rechecks before accepting a request. If blockers appear, the CLI returns `WORKSPACE_DELETE_BLOCKED` and `error.details.blockers` with a nonzero exit code. If the response does not confirm the pending request and deadline, check status before retrying. A conflicting explicit `--ws` is rejected locally.
