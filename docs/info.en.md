# Check revision capabilities and permissions

[简体中文](info.md)

Use `deckflow info` before choosing a reader or action. You can also run `cat`, `view`, `open` or `get` directly. Each command checks access again.

```sh
deckflow info /Finance/Deck.pptx --json
deckflow info id:file1 --revision R1 --json
deckflow info /Finance --json
deckflow info id:file1 --permissions --json
```

The first command pins the active revision at discovery. The second checks R1. `currentRevisionId` reports the active revision at discovery. `revision_id` identifies the revision inspected. Pass the returned `ref` to `deckflow cat "$ref" --page 18`, `deckflow view "$ref" --page 18` or [open](open.en.md) to keep that revision. References grant no access. Files without a revision return `content_status=not_available`.

Read `supported`, `access`, `state` and `selectors` under each entry of `capabilities`. Check `cat`, `view`, `open`, `get`, `search` and `members` independently. A parsed file can be readable before indexing. A partial preview still requires checking the requested page. Unknown statistics are `null`. A measured zero remains 0.

`subsets` and `default_subset` describe the available `ls` listings. Directories offer children, PPTX and Keynote files offer slides, PDFs offer pages, XLSX files offer sheets and ZIP files offer an archive tree. Files also offer `references`. Unregistered formats have no default internal listing.

`actions` covers rename, move, copy, pack, star, tag, share, download, permission management and trash. `requires_target` means the destination still needs checking. Readers can download ordinary originals. A read-only API key or a preview-only conversion can block downloading with `read_only_key` or `preview_only`. Managers can add `--permissions` to review member grants.

The SDK calls `file.capabilities` at `GET /spaces/:spaceId/resource-capabilities`. The check reads metadata only and creates no signed links, processing jobs or charges. Older servers report `service_unsupported`. Temporary failures report `metadata_unavailable`. Such entries remain `unknown`. Revocation, a missing revision or a revision belonging to another file fails the request.
