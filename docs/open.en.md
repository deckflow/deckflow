# Open a specific revision in the browser

[中文](open.md) · [Command reference](commands.en.md) · [Document references](references.en.md)

`deckflow open FILE` prints one workspace URL followed by a newline. Use an absolute path, an `id:` value or a `deckflow://` reference. Without an explicit revision, the command pins the revision that was current when it resolved the file. Uploading a new revision later leaves that link unchanged.

```sh
deckflow open '/Reports/Plan #1 & 2.pptx' --page 18
deckflow open id:FILE_ID --revision R1 --page 18 --json
deckflow open 'deckflow://ws_123/doc_456/R1/slide/18'
deckflow open '/Notes.md' --lines 40-60
deckflow open '/Data.json' --path '$.items[0]'
deckflow open '/Forecast.xlsx' --sheet 'Sales #1 & Plan' --range B3:D4
deckflow open '/Interview.mp4' --start 30s --end 120s
```

## Choose a location

| Option                                       | Viewer behavior                                                                                                                          |
| -------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| `--page 18`                                  | Select an original PDF, PPTX, DOCX or Keynote page, starting at 1. The selected page needs an existing preview with a known page number. |
| `--line 42`, `--lines 40-60`                 | Select original lines, starting at 1. Blank lines count and both endpoints are included.                                                 |
| `--path '$.items[0]'`                        | Select a JSON root, key or zero-based array index.                                                                                       |
| `--sheet NAME`, `--sheet NAME --range B3:D4` | Read a saved XLSX worksheet or an inclusive range even without screenshots. Use `--range B3` for one cell.                               |
| `--at 35s`, `--start 30s --end 120s`         | Seek in playable media. Start is inclusive and playback pauses at the end of the initial interval.                                       |

Choose one location per invocation. Conflicting reference and option values fail. Page ranges, ZIP members, artboards and unregistered angles are unavailable. Deleted revisions, missing selections and out-of-range positions produce an error in the viewer. A URL alone does not confirm that a page has rendered. Deploy a compatible viewer before distributing links.

## Access and migration

Pass the link to a browser. Signing in and refreshing preserve the revision and location. Access is checked against the browser account. The CLI leaves browser launch to the caller and never sends its credentials through the link, creates a share, downloads the original or requests a render. Revocation blocks new requests. Existing signed object URLs keep their original expiry and delivered copies remain with the recipient.

`--json` returns `url`, `document_id`, `revision_id`, `locator` and `ref` inside `data`. The locator is `null` for a whole document. When a reference cannot encode the exact position, such as a media time or a worksheet name containing `#`, `ref` is `null`. Use `url` to navigate.

Migrate from `deckflow view FILE --url` to `deckflow open FILE`. The legacy option follows the current revision of a whole document. Use `cat` for text, `view` for existing previews, `info` for metadata and `get` to download originals.
