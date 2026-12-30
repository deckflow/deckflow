---
name: deckflow-find-file
description: Locate existing files by name, format or date in an authorized DeckFlow workspace. Use for file lookup, partial names and same-name ambiguity (找文件、查去年的融资演示稿、区分重名文件). Skip discovery when the user already supplies a pinned reference and wants its contents or image.
---

# Find a DeckFlow file · 查找文件

Use the configured CLI and existing credentials. Keep the request within the authorized instance and workspace. Search terms and filters can reach the service. Stop for a local-only file, forbidden network access, missing authorization or an unknown instance. Never upload, modify, share or run paid jobs.

## Take the shortest path

- Already have an unambiguous fixed `ref`? Preserve it exactly, including the revision and any selection, for the requested reader. If the goal is only to verify its identity or fetch missing metadata, run `deckflow info "$REF" --no-input --json` once.
- Known workspace? Reuse the active selection or pass `--ws "$WS"` on this invocation. Only use `deckflow ws ls --no-input --json` to resolve an unknown workspace. Ask if more than one matches. Leave saved settings untouched.
- Known pattern? Search directly. Set `PATTERN` to the narrowest matching name or glob, for example `*融资*.pptx`. Quote shell inputs. Supply an authorized folder after `find` if the user limits the search.

```sh
deckflow find --name "$PATTERN" --limit 5 --no-input --json
```

Use `--type pptx` when the format matters and names can lack extensions. For “last year”, distinguish the year in a title, creation date and modification date. Resolve the calendar year from the user's time zone. For creation use `--after` and `--before`, for modification use `--modified-after` and `--modified-before`. Start is inclusive and end exclusive. Date-only inputs start at UTC midnight. Use timestamps with offsets for local boundaries. Clarify a material ambiguity before filtering.

For an exact quote in a pinned revision, use `deckflow grep "$PHRASE" "$FILE_REF" --literal --no-input --json`. Keep its revision and selection. Ranked search cannot honor a pinned revision or selection. Explain that limitation and stop if the user needs ranking within that version.

Only if the user requested ranked results for a file's current version, use `deckflow search "$QUERY" "id:$FILE_ID" --no-input --json`. Verify the hit's revision, relevance and coverage before using it. Search an entire folder or workspace only when that scope was requested. Never drop a failed file scope and retry across the workspace.

查固定版本原文用 `deckflow grep "$PHRASE" "$FILE_REF" --literal --no-input --json`。固定版本或选区不支持排序检索，遇到限制时说明原因并停止。只有用户要求在当前版内排序检索时才用 `deckflow search "$QUERY" "id:$FILE_ID" --no-input --json`，核对命中版本与覆盖。不能因检索失败而自动改查整个空间。

## Report or stop

Check the process exit, `ok`, `data.items`, any coverage gaps and `next_cursor`. Continue only as needed with the identical query and `--cursor "$CURSOR"`. Do not call a first-page match unique while unseen results remain. Restart an invalidated query without its cursor, within the original scope. Stop on permission failure or unsupported filters. Do not broaden silently.

Return the minimum useful name, path, ID and pinned `ref` from a confirmed hit. Use `info` only if needed. For multiple candidates, show the minimum distinguishing paths or IDs and ask which one. For zero results, state the scope and any gaps. Never guess by recency or print credentials, signed URLs or a full private listing.

See [compatibility, bilingual examples and checks](references/validation.md) for version differences or evaluation.
