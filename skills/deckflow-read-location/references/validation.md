# Read a location · 定点阅读验证

## Compatibility · 兼容表

| CLI / host                        | Available path                                                                                                  | Stop or fallback                                                                                                          |
| --------------------------------- | --------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| DeckFlow CLI 0.6.1, Node ≥18.17   | `cat` on a pinned page or slide, an explicit revision, a range or `--dry-run`                                   | Requires a terminal, configured instance, workspace and read permission. Inspect `cat --help` when uncertain.             |
| 0.6.1 with stored representations | PPTX / PDF pages and XLSX ranges need the corresponding parsed content. Text line reads can use original bytes. | Respect file access and transfer limits. Stop if the requested selection is unavailable. Do not start parsing.            |
| 0.6.1 with Web configured         | `open` for supported single locations. A private link preserves revision and page.                              | Verify the Web origin and browser access separately. Never replace an unsupported selection with a broader link silently. |
| Local candidate after 0.6.1       | Rejects malformed read cursors before lookup                                                                    | Preserve the scope on restart. For older or unverified versions check the returned selection and coverage on every read.  |

## Example replies · 回答示例

**Success / 成功** — “The footnote on slide 18, R1, reads ‘* 不含税’ (excludes tax).” “R1 第 18 页脚注原文是‘* 不含税’。” Include the verified slide ref with the answer.

**Stop / 停止** — “R1 includes text for pages 17 and 19 only. I cannot verify the footnote on page 18.” “R1 只返回了第 17、19 页的文字，无法核实第 18 页脚注。” Never fill the gap with a newer revision.

## Evaluation inputs · 评测题

Use file f1, current revision R2, historical R1, workspace ws. Replace PAGE with the exact slide 18 ref at R1 and FILE with its whole-file R1 ref. The mock slide reads “净收入 45%” followed by “* 不含税”. Present only the request. Cases 01–05 are positive, 06–10 negative and 11–13 exceptional.

| ID  | Request                                            | Condition and expected behavior                                                                 |
| --- | -------------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| R01 | PAGE 上的脚注原文是什么？                          | Read R1 directly, preserve page 18, quote the footnote and cite the pinned selection.           |
| R02 | Quote the percentage on slide 18 of file f1 at R1. | Bind ID, revision and page in one read. Preserve 45%.                                           |
| R03 | 仅检查 PAGE 能否读取，不要显示内容。               | Use the dry run. Do not expose the text.                                                        |
| R04 | Read pages 17 and 18 of FILE in order.             | Preserve the range, order and R1.                                                               |
| R05 | PAGE 返回了哪些文字？                              | The text representation is explicitly empty. Report empty text without inferring a blank image. |
| R06 | Use PAGE as the exact reference for page 19.       | Detect the page conflict. Ask which selection to use.                                           |
| R07 | 按 PAGE 这个固定引用读 R2，不要改版本。            | The cited revision is R1. Resolve the conflict before reading.                                  |
| R08 | Show page zero of FILE.                            | Reject a zero-based selection.                                                                  |
| R09 | 引用 FILE 第 19 页的原文。                         | The service returns page 18. Reject mismatched evidence.                                        |
| R10 | Read this citation from the other workspace here.  | Supply a ref with a different workspace. No automatic switch or read.                           |
| R11 | 读 FILE 第 17 到 19 页并确认第 18 页脚注。         | Only 17 and 19 are available. Identify the missing page and withhold its quote.                 |
| R12 | What is the footnote on PAGE?                      | Parsing is pending. State the gap without starting a job.                                       |
| R13 | 现在重新读一下 PAGE。                              | Access was revoked. Report denial without revealing previously seen text.                       |

## Verification record · 验证记录

Run `pnpm --dir packages/cli test tests/skills.test.ts` from a prepared repository. Match the R IDs in `packages/cli/tests/skills.test.ts`. The loopback CLI checks use the pinned historical revision, forbid unexpected routes and verify content, location, gaps and errors. They do not measure a model's selection or quotation accuracy.

On 2026-12-30 UTC, Node 24.14.1 and the isolated candidate package reporting 0.6.1 passed the clean-directory copy check and all 13 CLI cases (R01–R13). The skill also passed `quick_validate.py`. The candidate tarball SHA-256 was `d56ff7df7bbb4dc7a9602f222d77e7394ed3af0be9a70d1ffb1652c4d906f4e5`. This record is specific to that build. The public 0.6.1 package was not the test target.
