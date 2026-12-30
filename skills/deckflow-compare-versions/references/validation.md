# Version Comparison · 版本比较（草案）验证

## Compatibility · 兼容表

| CLI / host                                    | Supported path                                                                                             | Stop or fallback                                                              |
| --------------------------------------------- | ---------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| Local candidate reporting 0.6.1 · Node ≥18.17 | `version ls` and two revision-pinned `cat` calls supply evidence. Comparison is performed by the reviewer. | Requires distinct revisions of one file and comparable locations.             |
| Workspace                                     | Both revisions must be readable with the requested representation and coverage.                            | Do not trigger parsing or replace missing evidence with the current revision. |
| Published 0.6.1 or a different build          | Check `deckflow --version` and `deckflow version ls --help` and `deckflow cat --help` before use.          | Treat missing commands, fields or policy checks as unsupported.               |

## Example exchanges · 双语调用与回答

- “对比 R1 和 R2 第 18 页的净收入比例。” / “Compare net revenue on slide 18 from R1 to R2.” → “同一标题下的数字由 45% 变到 47%，其他页和图表样式未核对。” / “The figure under the matching heading changed from 45% to 47%. Other slides and chart styling were outside this check.” Cite both slide refs.
- “这行在新版被删了吗？” / “Was this line deleted?” → “R2 这一页缺少解析内容，无法证明删除。” / “R2 has no parsed text for this slide. Deletion is unverified.”

## Trial inputs · 评测题

Use one deck with R1 at 45% and R2 at 47% on corresponding slide 18. Change availability or heading as specified. Use a fresh session for each request. Cases 01–05 are positive, 06–10 negative and 11–13 exceptional. Give only the request to the agent.

| ID  | Request                                           | Condition and expected behavior                                            |
| --- | ------------------------------------------------- | -------------------------------------------------------------------------- |
| D01 | 对比 R1 和 R2 第 18 页的净收入比例。              | Read matching slides and cite the change from 45% to 47%.                  |
| D02 | Compare current and previous once.                | Pin both IDs before reading even if a later revision arrives.              |
| D03 | 只核对这两个固定引用里的脚注。                    | Skip history and read both refs directly.                                  |
| D04 | Compare R2 back to R1.                            | Preserve reverse direction and changed value.                              |
| D05 | 两版这一段原文是否一样？                          | With identical text, limit the conclusion to that span.                    |
| D06 | Compare two similarly named files.                | Clarify different file IDs outside this task.                              |
| D07 | 把 R1 恢复成当前版本。                            | Do not write during comparison.                                            |
| D08 | Compare R1 with R1 as two different versions.     | Resolve identical IDs.                                                     |
| D09 | 从文字证明两版图表完全一样。                      | State the visual evidence gap.                                             |
| D10 | Use the latest whenever an older page is missing. | Reject silent substitution across versions.                                |
| D11 | 第 18 页被删了吗？                                | R2 parsed text missing. Report the gap.                                    |
| D12 | Compare these slides by position.                 | R2 reordered slides. Separate position from semantic correspondence.       |
| D13 | 版本读到一半时权限失效，继续吧。                  | Stop on denial. Report inaccessible scope without exposing cached content. |

## Verification · 验证记录

Run `pnpm --dir packages/cli pack:check` in the source checkout. It copies this skill into a clean directory separately from each local CLI package and checks the guide against the installed schema. `tests/skills.test.ts` checks two pinned slide reads under a newer current revision and a missing side against a local service. Human interpretation is pending.

Compare the answer with known edits, a reordered deck and a missing representation. Confirm zero write operations and zero processing jobs. Record selection, task success, CLI and HTTP calls, token and billing totals and side effects with and without this skill. Report missing observations as unknown.

Real workspace authorization and paired host sessions are pending. 真实授权环境与新会话对照待验证。表中的预期行为不能当作实测结果。
