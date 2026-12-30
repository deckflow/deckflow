---
name: deckflow-process-files
description: Review DeckFlow file processing, local ZIP downloads, workspace archives, same-format compression and job recovery (文件处理、本地打包、云端解压、同格式瘦身、任务恢复). Use for explicit processing requests. Reading existing previews needs no job.
---

# File Processing · 文件处理

## Choose the output before acting

Ask whether “compress” means bundling original files, extracting them or shrinking a document in its original format. Confirm the source revision, destination, overwrite policy, download or upload permission, acceptable quality and cost ceiling. Do not upload a workspace copy to a local-input app to bypass an unavailable feature. Keep job tokens, signed URLs, receipts and keys private.

Run only the relevant preview using the configured workspace. Replace the example paths, whole-file references and options with the requested ones.

```sh
deckflow get /Reports Reports.zip --zip --dry-run --no-input --json
deckflow zip /bundle.zip /Reports -r --dry-run --no-input --json
deckflow app create extract --source-ref "$ZIP_REF" --destination /Reports --dry-run --no-input --json
deckflow app capabilities compress --input-format pptx --json
deckflow app create compress --source-ref "$REF" --target-size 10MB --quality balanced --dry-run --no-input --json
```

- Local ZIP uses `get`. Check the item paths and pinned revisions. Local storage and network transfer are required. Traffic charges and download rights are checked at execution. Workspace ZIP and extraction create workspace files and can use billable storage. Inspect entry names, extraction conflicts and actual output paths.
- `compress` creates a PDF or PPTX copy and may reduce image quality. A smaller copy can be billed even when it misses the target. Inspect `ready`, `reason`, `target` and `cost`. Capability discovery alone cannot establish authorization or price.
- For an explicit local-file job like merging two PDFs, check `deckflow app capabilities merge-docs --json` for support and pricing. With permission to inspect the files, use `deckflow app create merge-docs "$A" "$B" --dry-run --no-input --json`. Preserve input order. Upload and output delivery require their own scope and fee checks.

## Submit once after confirmation

Stop on unsupported formats, uncertain permissions, changed inputs or costs outside the approved budget. Show the proposed output, exposure and costs first. Wait for approval before writing locally, uploading, enqueuing or requesting delivery. For local ZIP repeat the approved command without `--dry-run`. For workspace archive jobs bind the approved `data.action_id` and a unique 8–128 character retry key to the unchanged request. For the reviewed compression use the following commands.

```sh
deckflow app create compress --source-ref "$REF" --target-size 10MB --quality balanced --plan "$ACTION_ID" --idempotency-key "$KEY" --yes --no-input --json
deckflow app get compress "$JOB_ID" --no-input --json
```

For local-file apps use the confirmed options with `--yes` and a unique idempotency key. Inspect the job before any delivery. Check actual output size, `targetMet`, `skipped` and `chargedUnits` where returned. Report missing charges as unknown. Never infer success from submission.

## Interrupted or partial

- For a local ZIP ending with exit 10, inspect `error.details.results`. After resolving failures use `deckflow get /Reports Reports.zip --resume "$MANIFEST_ID" --no-input --json` with the original source, target and `error.details.manifest_id`. Check the final path.
- For workspace jobs poll the known ID. A timeout can leave the job running. If the response was lost, inspect the original `recovery_file` via `deckflow recover "$RECEIPT" --ws "$WS" --no-input --json`. If unconfirmed, check later without resubmitting. Verify `billing_status` and `charged_units`. If recovery is unavailable, keep the receipt and request reconciliation.
- For local-input app jobs use the matching app's list or get and original job credentials. Reuse keys only for an approved identical retry. Do not create a second charge to diagnose uncertainty.

See [version support, bilingual examples and validation](references/validation.md) for compatibility or evaluation.
