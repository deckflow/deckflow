---
name: deckflow-check-slides
description: Draft for inspecting a saved DeckFlow slide image to check placement, axes, legend, color or layout (核对演示稿视觉位置、象限、图例和排版). Use for a specific slide or a small contact sheet and an optional authenticated viewer link. Requires an image-capable host and existing previews.
---

# Check a slide image · 演示稿视觉核对（草案）

**Draft pending [#174](https://github.com/deckflow/deckflow/issues/174).** Use only in a host that can inspect local WebP files. Require existing read access to the intended instance and workspace, plus permission to save a preview in a private temporary directory. Never create a share, upload the image, start rendering or download the original.

## Locate a slide when only the deck is known

Use the pinned whole-file reference returned by discovery. Look up a short literal from the topic in that version. If a workspace search reported incomplete coverage, this scoped lookup can still use the saved text. Check the candidate title, product name and page in the extracted text. Read just that page when the snippet lacks context. Keep the returned page reference intact for the image and the viewer.

```sh
deckflow grep "$PHRASE" "$FILE_REF" --literal --no-input --json
deckflow cat "$SLIDE_REF" --no-input --json
```

If the text is unavailable, use `deckflow ls "$FILE_REF" --no-input --json` to check saved page titles and coverage. Do not read an entire deck to locate one figure. When the page cannot be identified, ask for the page or explain the gap.

## Retrieve the smallest useful image

With an exact slide reference, pass it intact to `view`. Skip `ws ls`, discovery and `info`. Use a fresh private WebP path for `IMAGE`. Check for a conflicting workspace, revision or page before making a request.

```sh
deckflow view "$SLIDE_REF" --output "$IMAGE" --no-input --json
```

For a known file and revision use the requested one-based page. For a small range, a contact sheet can locate a candidate page. Inspect its original preview separately before judging small marks or labels. Keep the same revision throughout.

```sh
deckflow view "id:$FILE_ID" --revision "$REV" --page 18 --output "$IMAGE" --no-input --json
deckflow view "$FILE_REF" --pages 17-18 --grid 2x1 --output "$GRID" --no-input --json
```

Check exit status, `ok`, `revision`, `ref`, `coverage`, `missing` and original page numbers. Crossed grid cells are gaps. Stop on conflicting identity, absent page, failed integrity check, revoked access or a save error. Leave existing outputs intact. A descriptor from `view` without `--output`, a text extraction or a URL cannot establish visual placement.

## Inspect and answer

Open the saved file with the host's image reader. If it cannot actually display the pixels, say the claim is unverified. Read the title, both axes and their directions, scale, quadrant boundaries, legend and the target's marker. Distinguish a label from the point it annotates. Check the claim against visible evidence even when the user suggests a conclusion. If the target is obscured, ambiguous or unreadable, state what is missing and stop. Do not guess from text, a nearby slide or the sequence of thumbnails.

Give the finding, visible evidence, page and revision. Keep local paths, temporary URLs and credentials private. Remove temporary copies you made when finished unless the user wants to keep them.

If the user only asks to open the slide, skip image retrieval and return the authorized viewer link directly.

```sh
deckflow open "$SLIDE_REF" --no-input --json
```

Check the Web origin, document, revision and page. The link requires access and creates no share. Report browser success only after observing the matching slide in the signed-in viewer.

See [compatibility, bilingual examples and checks](references/validation.md) for draft limits and evaluation.
