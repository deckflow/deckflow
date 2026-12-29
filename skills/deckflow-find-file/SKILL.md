---
name: deckflow-find-file
description: Locate an existing file in a DeckFlow cloud workspace by name and verify its ID and location before reading, sharing or processing. Use for workspace lookup and ambiguous matches. For properties of a local document, use DeckProbe.
compatibility: Requires the deckflow CLI, a terminal, network access and read permission for the requested workspace.
---

# Find a workspace file

1. Confirm the workspace and filename pattern. Search terms go to the configured service. If network access is forbidden or the input is only a local path, stop. This task does not upload, change or share a file.
2. Check `deckflow --version` and `deckflow find --help`. If a terminal is unavailable, use an authorized workspace integration that can list files. Do not assume the hosted presentation MCP tools provide file search.
3. Use the host's existing sign-in or protected credentials. Run `deckflow --no-input --json ws ls`. Select only the requested workspace and set `DECKFLOW_WORKSPACE` to its ID for this session. Do not switch the saved workspace.
4. Pass a quoted pattern. The following example looks for presentations.

```sh
deckflow --ws "$DECKFLOW_WORKSPACE" --no-input --json find --name '*.pptx' --limit 5
```

5. Check the exit status and `ok`. Follow the returned cursor with `--cursor` if needed. If several files match, show just the names and locations needed to disambiguate them. Never choose by list order. If none match, check the pattern and scope.
6. Verify a selected ID using `deckflow --ws "$DECKFLOW_WORKSPACE" --no-input --json info "id:$FILE_ID"`. Set `FILE_ID` to the returned identifier. Report the confirmed file ID, location and any revision supplied. Stop before any separate share, write or paid operation.

For an exact phrase, use `deckflow grep PHRASE SCOPE --literal --json`. For ranked evidence use `deckflow search QUERY SCOPE --json`. Choose `--mode semantic` for conceptual similarity or `--mode hybrid` to combine signals. Check coverage and preserve `ref` when passing a hit to the reader.

If access fails, report the error code and request the missing workspace access. Retry only a transient read failure. Never print a credential, signed link or full private listing.
