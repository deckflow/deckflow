# Workspace ZIP and document compression

[中文](archive.md) · [References](references.en.md) · [Offline capabilities](manifest.en.md)

All three operations create new objects in the current workspace and leave originals intact. Packing and extraction incur no processing fee. Normal storage charges apply to delivered files. Document compression can reduce image quality and incurs a processing fee when a smaller copy is delivered.

## Create a ZIP

```sh
deckflow zip /out.zip /summary.pdf /Reports -r --dry-run --json
deckflow zip /out.zip /summary.pdf /Reports -r --plan "$ACTION_ID" --idempotency-key zip-example-1 --yes --wait --json
deckflow zip --job "$JOB_ID" --json
```

Start with the absolute path of a new ZIP, then pass 1–100 workspace paths or whole-object references. Directories require `-r` and include all descendants and empty directories. You cannot select the workspace root or write into a source tree. Entries preserve original bytes. The ZIP may be larger than its inputs. Resolve duplicate entry paths or choose a new output name before submitting.

## Extract

```sh
deckflow app capabilities extract --json
deckflow app create extract --source-ref "$ZIP_REF" --destination /Reports --dry-run --json
deckflow app create extract --source-ref "$ZIP_REF" --destination /Reports --yes --wait --json
deckflow app get extract "$JOB_ID" --json
```

Copy the whole ZIP's `ref` from `info` or `ls` JSON. The default destination is the source folder. Extraction preserves the tree. A top-level conflict moves the entire tree under a new directory named after the ZIP stem, adding a space and 2, 3 and so on as needed. Check the final `baseDir` and `entries` because concurrent writes can change this choice. Unsafe paths, links, encryption, duplicate paths and integrity errors block extraction. The archive and each entry are limited to 512 MiB, with 1 GiB expanded in total, 10,000 entries and 32 levels. Account and region limits may be lower.

## Compress a PDF or PPTX

```sh
deckflow app capabilities compress --input-format pptx --json
deckflow app create compress --source-ref "$PPTX_REF" --target-size 10MB --quality balanced --dry-run --json
deckflow app create compress --source-ref "$PPTX_REF" --target-size 10MB --quality balanced --yes --wait --json
deckflow app get compress "$JOB_ID" --json
```

Use a whole-file reference. The copy keeps its format and defaults to the source folder with ` compressed` before the extension. Override with `--destination` and `--name`. Input is limited to 64 MiB. Include a unit in the target size, using B, KB, MB, GB, KiB, MiB or GiB. Without a target the service tries only the chosen quality. With a target it starts at `detail`, proceeds through the selected level of `balanced` (default) or `small`, and stops on success. Selecting `detail` allows a single attempt.

The target must convert to a positive whole number of bytes. For example, `1.001MB` means 1,001,000 bytes. If the original fits or no smaller candidate is available, `skipped=true` means no copy or processing charge. A smaller valid copy incurs one processing charge even if `targetMet=false`. Check `quality`, `inputBytes`, `outputBytes`, `reduction_ratio` and `chargedUnits`. The service checks PDF page count, dimensions and the presence of page content streams. For PPTX it compares slides, masters, layouts and relationships. Inspect important charts visually.

## Preview, recovery and permissions

First use `--dry-run --json` and inspect `data.ready`, `reason`, `entries`, `target` and `cost`. This does not enqueue a job. Optionally pass `data.action_id` back as `--plan` on the same request. Preview again if the source snapshot or request changes. Choose an 8–128 character `--idempotency-key` for safe retries and reuse it only with the original request. Without `--wait`, use the returned `job_id` to poll the corresponding command. A wait timeout leaves the job running.

Read access to all originals and creation rights at the destination are required. Execution also requires a writable credential. A read-only API key can preview the operation and receives `ready=false` with `reason=read_only_key`. Preview reserves no permissions, capacity or funds. The service checks access and revisions again. Changes to permissions, storage limits, unavailable originals or offline processors can block delivery. Check job status before considering a new submission.

### Recover a job after an interrupted submission

For ZIP, extract and compress, the CLI saves a receipt at `~/.deckflow/recovery/<uuid>.json` after confirmation and before submission. Find the path in `data.recovery_file` on success or `error.details.recovery_file` after a submission or wait error. To capture the path before the process exits, use `--verbose` and retain the `recovery_file=` line from stderr. If the CLI cannot save the receipt it stops before submission. A dry run creates no receipt.

```sh
deckflow recover "$RECOVERY_FILE" --ws "$WORKSPACE_ID" --json
```

This reads only the job's status and processing fee. It never submits, retries or downloads the job. The receipt stores an instance digest, workspace and creator IDs, action, phase and a request digest that covers the idempotency key, input revisions and parameters. It contains no credentials, raw key, paths or file content. Give the receipt only to authorized readers and use the original instance and workspace.

| Result | Next step |
| --- | --- |
| `submission_status=not_submitted` | This attempt stopped before dispatch. Review the request and permissions before deciding whether to submit. |
| `submission_status=unconfirmed` | No matching record is visible yet. The request might still be in flight. Check the same receipt again later without resubmitting. |
| `status=queued`, `running` or `cancelRequested` | Wait and check again. A wait timeout does not cancel the job. |
| `status=succeeded` | As the creator, inspect the delivered files using `job_id`. Check the actual size and fee. |
| `status=failed`, `cancelled` or `partial_failed` | Check the failure and any delivered outputs. Lack of access to a file does not imply a job failure. |

When `billing_status` is `charged` or `not_charged`, `charged_units` gives the verified processing fee. An `unknown` state gives no evidence of zero cost. Follow `next_step` to check again or ask a manager to verify billing. On older services without `library.archiveLookup`, keep the receipt and check the service version. If you have the job ID, you can still use the existing job commands.

The creator may use another device or credential under the original, active workspace membership. Leaving and rejoining does not restore the original membership. A current owner, `leader` or `manager` signed in to that workspace may reconcile the cost even after the creator leaves. API keys can check only their own user's jobs. The service records a redacted audit event for delegated queries. Recovery returns no names, paths, outputs or links. Reading outputs requires a separate permission check.
