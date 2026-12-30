# Agents and CI

[中文](automation.md) | **English**

If the authorized workspace and command are known, run the command directly. For a missing option, try `deckflow find --help` or the [single-command schema](manifest.en.md) with `deckflow schema find --compact --json`. Use `find` for metadata, `search` for ranking current files, and `grep --literal` for exact text in a pinned revision. Use `view` to check a page image and `open` to link to that location. Keep the revision, selection and instance in the reference.

For the [workspace file search skill](https://github.com/deckflow/deckflow/blob/main/skills/deckflow-find-file/SKILL.md), check the permitted workspace if it is unknown. Set `DECKFLOW_WORKSPACE` to one authorized ID before the second command.

```sh
deckflow --no-input --json ws ls
deckflow --ws "$DECKFLOW_WORKSPACE" --no-input --json find --name '*.pptx' --limit 5
```

Supply `DECKFLOW_API_URL`, `DECKFLOW_TOKEN`, `DECKFLOW_WORKSPACE` and use `--no-input --json`. Parallel agents should specify `--ws`. Set `DECKFLOW_LANG=en` or pass `--lang en` for deterministic English diagnostics.

Before remote writes, run `--dry-run --json` and review `data.instance`, `workspace_id`, `target`, `impact`, `cost` and `unverified`. For single operations supporting `--plan`, pass the preview’s `action_id`. Preview again after changing the instance, credential or target, or when upgrading from a CLI that returned raw server plan IDs. Use `plan_id` for the `batch` command. App upload previews check paths and parameters. The CLI reads and uploads local files only when you execute the job.

Business and configuration commands use the `--json` success or error envelope. `help`, `--help` and `--version` print plain text even with `--json`. JSON results go to stdout with a trailing newline. The exception is a failed `share --json`, which writes its error object to stderr and leaves stdout empty. Diagnostics also go to stderr. Avoid `--verbose` when parsing that stream.

Use `data.operation` to distinguish `temporaryLink.list`, `temporaryLink.create` and `temporaryLink.disable`. Lists return `items`. Creation returns `id`, `doc_id`, `url`, `expires_at`, `label`, `allow_download` and `allow_feedback`. Retry with the same active label and policy to recover the original link without extending it. Revocation returns `scope` and `deleted_count`. Prefer `--id` for an exact retry. For multiple links, inspect the [preview](sharing.en.md) and pass `--plan` and `--yes`.

```json
{
  "ok": true,
  "data": { "items": [], "next_cursor": null },
  "meta": { "request_id": "uuid" }
}
```

```json
{
  "ok": false,
  "error": {
    "code": "WORKSPACE_REQUIRED",
    "message": "Set a workspace with ws use <id> or specify --ws",
    "details": {},
    "retryable": false
  },
  "meta": { "request_id": "uuid" }
}
```

Read [process statuses](manifest.en.md) from `data.exit_codes` in `schema`. Status 0 means success, 1 internal failure or unhealthy diagnostics, 2 invalid usage or unsupported operation, 3 authentication or permission failure, 4 missing object or conflict, and 5 backend, job, network or billing failure. Status 10 signals partial batch success or a multi-file read with both delivered results and failed inputs or gaps. If all reads fail, the first error sets the exit code. Inspect each result and its missing items. A completed [diagnostic report](commands.en.md#configuration-and-connectivity-diagnostics) from `doctor --json` has `ok: true`. Check `data.healthy` and `data.exit_code`. Failed or skipped checks cause exit status 1.

For HTTP 429 (`RATE_LIMITED`), a valid `Retry-After` header sets `error.details.retry_after_seconds` to the minimum wait in whole seconds. If absent, use backoff. When `error.details.retry_action` is `retry_read`, retry the read after waiting. For `check_status`, submission is uncertain and `error.retryable` is false. Check the result first and reuse the original parameters and idempotency key if a retry is needed.

```sh
deckflow ls / --json --no-input
deckflow trash /Reports/old.pdf --dry-run --json
deckflow trash /Reports/old.pdf --yes --json
deckflow jobs status JOB_HANDLE --json
```

A processing timeout does not cancel the server job. Retain its handle for status/result queries. Legacy conversion resume does not automatically continue managed file creation.

New uploads require `put LOCAL DEST`. To restore a saved upload, run `put --resume OPERATION_ID` with the original API, workspace, credentials and unchanged local file. Omit both paths, `--force`, `--if-version` and `--idempotency-key`.

`grep` uses server RE2 with budgets of 2000 candidate chunks, 64 MiB and 3 seconds, returning at most 1000 hits. Final coverage and warnings are retained in provenance. `search` defaults to lexical. Choose `--mode semantic` or `--mode hybrid` explicitly. `ask` may incur charges; replay safely with `--idempotency-key`.

Real smoke tests require a dedicated workspace: set `DECKFLOW_SMOKE_SPACE` and authentication variables, build, then run `cd packages/cli && node scripts/live-smoke.mjs`. The script permanently deletes its own resources and waits for deletion.
