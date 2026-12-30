# Download directories, selected files and local ZIP archives

[简体中文](download-tree.md) · [Batch plans](batch.en.md)

```sh
deckflow get /Project Reports --recursive --dry-run --json
deckflow get /Project Reports --recursive --json
deckflow get /A/a.pdf Reports --include /B/a.pdf --include "/B/Final copy.pdf" --json
deckflow get /Project Reports.zip --zip --json
deckflow get /Project Reports --name '*.pdf' --json
```

`--recursive` preserves the visible directory tree, empty directories and zero-byte files. Repeat `--include` to select objects across folders. Paths below their common parent stay distinct. A filtered selection collects all visible pages of matches. Use `--dry-run` to inspect original paths, pinned revisions, relative paths and proposed locations in `items`. Download authorization and traffic charges are checked at execution.

If a display name omits its file extension, the CLI appends the extension recorded for the pinned revision. Files without an extension keep their names. Resuming keeps the paths in the original manifest.

A batch uses a separate destination directory. If `Reports` and `Reports 2` already exist, the entire batch goes into `Reports 3`. If a concurrent job takes a name after the preview, use the actual returned `path`. Batch mode rejects `--force`. Single-file downloads retain the existing `get SOURCE LOCAL-PATH --force` option.

`--zip` creates one archive locally and recurses into selected directories. The CLI stages verified files privately, publishes the archive only after every item passes, then removes the staging directory. Entries use UTF-8 names and store the original bytes. A batch accepts up to 10,000 objects. ZIP output including metadata must stay below 4 GiB. Use the separate `zip` command to create a workspace archive.

## Resume an interrupted download

Partial success exits with status 10. Inspect `error.details.results` and `error.details.manifest_id` in JSON. Keep the original source and requested destination. Supply the returned manifest ID to `--resume`. For a ZIP, keep the original archive filename.

```sh
deckflow get /Project Reports --resume "$MANIFEST_ID" --json
deckflow get /Project Reports.zip --resume "$ZIP_MANIFEST_ID" --json
```

A manifest binds the server, identity, workspace, revisions, paths and per-file request IDs. The CLI verifies completed files, skips them and requests fresh authorization for unfinished files. Retries resume at file boundaries and reuse the original request IDs. Local edits or symbolic links produce conflicts without overwriting user content. An unavailable original is reported as a failure. Omit filters and `--include` when resuming.

Interactive sessions and `--verbose` print the manifest ID to standard error before downloads begin. The CLI records the hash before publishing each file or ZIP. If publication finished just before an interruption, resuming recognizes the existing file only when its hash matches.

Local manifests under `deckflow/downloads/` in the configuration directory contain paths and hashes. Tokens and signed URLs are excluded. Incomplete ZIP jobs retain private staging files for resumption. Treat both manifests and staged files as project data.
