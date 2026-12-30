# Save existing previews and contact sheets

[简体中文](view.md) · [Check capabilities](info.en.md) · [Open the viewer](open.en.md)

```sh
deckflow view id:file1 --revision R1 --page 18 --output p18.webp --json
deckflow view id:file1 --revision R1 --pages 1-3 --output pages/ --json
deckflow view id:file1 --revision R1 --pages 1-16 --grid 4x4 --output contact.webp --json
deckflow view /Demo.mp4 --start 30s --end 60s --interval 10s --output frames/ --json
deckflow view /Data.xlsx --sheet Q1 --range B2:D9 --output cells.webp --json
```

Pages start at 1 and ranges include both endpoints. Omit `--output` for retrieval descriptors. Use a WebP filename for one image and a directory for groups. Page groups use names such as `page-0018.webp`. The CLI checks the revision, artifact, byte count, SHA-256 and dimensions without overwriting existing files. Inspect `coverage` and `missing` for gaps. If all requested images are missing, the command fails. A partial save reports completed paths.

With `--output`, the CLI also decodes the WebP and checks the pixel dimensions before saving. A decoding failure returns `PREVIEW_DECODE_FAILED` and preserves existing files. If earlier pages have already been saved, the command returns `PARTIAL_SAVE` and exits 10. Check `error.details` for the failed page and completed paths.

Add `--grid COLSxROWS` with `--pages` and `--output FILE.webp` to derive a numbered contact sheet locally. A missing page leaves a crossed cell in its original position. `overview.cells` maps one-based rows and columns to source pages. `overview.source_bytes` reports the input image bytes. Each axis accepts 1 to 10 cells. The selected range must fit both the grid and `--limit`. Existing WebP images are decoded sequentially. Each input is limited to 8 MiB and 1280 pixels on its longest side. A grid accepts up to 64 MiB of input and a canvas up to 1280 pixels per axis. Narrow the range instead of using a cursor for a grid.

Groups default to 50 images per batch. Set `--limit` from 1 to 100. Pass the unmodified `next_cursor` to `--cursor` with the same instance, identity, workspace, file and selection. Each call saves only that batch. The revision stays fixed. A changed preview snapshot or revoked permission stops continuation.

The JSON `ref` pins the revision and preserves supported page, line and worksheet selections. If it cannot encode a position such as a timestamp or JSON path, it is `null`. Check the individual `locator` values. Omit `--revision` for the current revision. An empty `--revision=` fails.

Use `--at` for a single frame. A video interval includes its start and excludes its end. Supply a positive `--interval`. The example requests 30, 40 and 50 seconds. Missing frames remain missing. An audio range selects a saved waveform for exactly that interval. Lines, sheets, JSON paths, artboards and angles require supported file families and explicit saved location metadata. Use `ls` for ZIP entries.

The service provides authorized previews and integrity metadata through `file.previews`. Earlier page workflows can use `conversion.list` and `conversion.content`. No source download or conversion job is used to fill gaps. For a browser link, run `deckflow open FILE`.
