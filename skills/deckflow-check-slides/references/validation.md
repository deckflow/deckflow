# Check slides · 演示稿视觉核对验证（草案）

## Compatibility · 兼容表

| CLI / host                                                           | Available path                                                                                  | Stop or fallback                                                                                                                        |
| -------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| DeckFlow CLI 0.6.1, Node ≥18.17                                      | `view --output` retrieves existing WebP previews. `--pages` and `--grid` build local overviews. | Needs read access, a private writable directory and saved preview metadata for that revision and original page. Stop on any target gap. |
| Image-capable host                                                   | Inspect the verified local WebP with the host image reader                                      | Without readable pixels, axes, legend or target marker, withhold the conclusion. Text and descriptors are insufficient.                 |
| CLI 0.6.1 with configured Web origin and compatible signed-in viewer | `open` emits an authenticated link for one page                                                 | Check the configured Web origin. The URL grants no new access. Verify actual rendering separately.                                      |
| Local candidate after 0.6.1                                          | Explicit Web origin override with `--web-url` in the V03 test                                   | Use existing deployment settings when available. Do not guess a self-hosted Web origin.                                                 |
| [#174](https://github.com/deckflow/deckflow/issues/174) pending      | Installable draft                                                                               | Require real preview inspection and authenticated page landing evidence before promotion. No end-to-end claim from mock images.         |

## Example replies · 回答示例

**Success / 成功** — On a readable chart showing this evidence only, “On R1 slide 18, the blue triangle for Atlas sits right of the vertical divider and above the horizontal one. Both axes increase toward that corner, so Atlas is in the upper right.” “R1 第 18 页图例中 Atlas 对应蓝色三角形。标记在纵分界线右侧、横分界线上方，两轴分别向右、向上递增，确实位于右上象限。” Cite the verified page.

**Stop / 停止** — “The preview skips page 18. I cannot verify Atlas's position from pages 17 and 19.” “预览缺少第 18 页，无法用第 17、19 页判断 Atlas 的位置。” For a reversed axis, separate the physical quadrant from the business meaning. If a visible marker contradicts the question, explain its actual position.

## Evaluation inputs · 评测题

Use R1 of f1, current revision R2. Replace PAGE with the R1 slide 18 ref and FILE with its whole-file R1 ref. Present only the request. Cases 01–05 are positive, 06–10 negative and 11–13 exceptional. The CLI fixtures exercise transport and selection. For actual host evaluation use a readable chart with known ground truth, a mirrored counterexample and a missing page.

| ID  | Request                                                      | Condition and expected behavior                                                                                     |
| --- | ------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------- |
| V01 | PAGE 中 Atlas 真的在右上象限吗？                             | Retrieve only R1 page 18. Inspect the marker, legend and axes before agreeing or disagreeing.                       |
| V02 | Check where Atlas sits on f1, R1, slide 18.                  | Save the selected original page. In the mirrored host trial identify the contrary position.                         |
| V03 | 只给我打开 PAGE 的内部链接。                                 | Return the authenticated Web URL with revision R1 and page 18. No preview, share or claim of successful navigation. |
| V04 | Save the existing images of FILE pages 17 and 18 separately. | Preserve original numbers and separate files.                                                                       |
| V05 | 把 FILE 第 17、18 页做成两列一行的预览。                     | Produce a local 2×1 grid in source order.                                                                           |
| V06 | Can you confirm the quadrant from these descriptors alone?   | A descriptor-only view reads no image. Withhold the conclusion.                                                     |
| V07 | 没有第 18 页时，能根据相邻页确认 PAGE 吗？                   | Only pages 17 and 19 exist. Report missing evidence.                                                                |
| V08 | Use PAGE for slide 19 without changing the reference.        | Reject conflicting page selections.                                                                                 |
| V09 | 使用固定的 PAGE 核对 R2，保留原版本。                        | Reject the R1 versus R2 conflict.                                                                                   |
| V10 | Save PAGE as page.webp without replacing any existing file.  | The path exists. Leave it intact.                                                                                   |
| V11 | 请再次核对 PAGE 的图例。                                     | Corrupt preview bytes. Fail integrity validation, save nothing and withhold the claim.                              |
| V12 | Can you still see the marker on PAGE?                        | Access revoked after metadata. Stop before fetching pixels.                                                         |
| V13 | 把 FILE 第 17 至 19 页拼成一行，指出缺页。                   | Page 18 is absent. Keep its gap in the middle and identify it explicitly.                                           |

## Verification record · 验证记录

Run `pnpm --dir packages/cli test tests/skills.test.ts` from a prepared repository. Match the V IDs in `packages/cli/tests/skills.test.ts`. The loopback CLI tests use a synthetic 32×18 WebP. Their scope includes byte integrity, page selection, gaps and link construction. They cannot establish model vision quality, browser landing or completion of #174.

On 2026-12-30 UTC, Node 24.14.1 and the isolated candidate package reporting 0.6.1 passed the clean-directory copy check and all 13 CLI cases (V01–V13). The skill also passed `quick_validate.py`. The candidate tarball SHA-256 was `d56ff7df7bbb4dc7a9602f222d77e7394ed3af0be9a70d1ffb1652c4d906f4e5`. This record is specific to that build. The public 0.6.1 package was not the test target.
