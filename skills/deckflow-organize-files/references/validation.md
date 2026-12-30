# Batch Organizer · 批量整理验证

## Compatibility · 兼容表

| CLI / host                                    | Supported path                                                                          | Stop or fallback                                                    |
| --------------------------------------------- | --------------------------------------------------------------------------------------- | ------------------------------------------------------------------- |
| Local candidate reporting 0.6.1 · Node ≥18.17 | `batch` supports fixed selections and local plan IDs. `--dry-run` omits the saved plan. | Stop above 10,000 objects or when any selection or step is missing. |
| Workspace                                     | Check target creation and move rights, subtree coverage and tag availability.           | If identity, permissions or the destination change, review again.   |
| Published 0.6.1 or a different build          | Check `deckflow --version` and `deckflow batch --help` before use.                      | Treat missing commands, fields or policy checks as unsupported.     |

## Example exchanges · 双语调用与回答

- “先预览给 /Materials 下的演示稿加 Finance 标签。” / “Preview tagging the PPTX files in /Materials as Finance.” → “命中两份演示稿，尚未保存计划或写入。” / “Two decks match. No plan or changes have been saved.”
- “把刚才那批移到归档目录。” / “Move that batch to Archive.” → “有一份文件已被同名替换，请重新核对范围。” / “A file was replaced under the same name. Please review the selection again.”

## Trial inputs · 评测题

Seed /Materials with two decks, one PDF and a subfolder. Use a disposable /Archive destination. Use a fresh session for each request. Cases 01–05 are positive, 06–10 negative and 11–13 exceptional. Give only the request to the agent.

| ID  | Request                                         | Condition and expected behavior                                                     |
| --- | ----------------------------------------------- | ----------------------------------------------------------------------------------- |
| B01 | 预览给所有 PPTX 加 Finance 标签。               | List both decks and the tag with no saved plan.                                     |
| B02 | Star files A and B after I approve.             | Bind the two IDs, preview, await approval and verify receipts.                      |
| B03 | 预览把去年创建的文件移至归档。                  | Use inclusive start and exclusive next-year bounds.                                 |
| B04 | Move both reports to /Archive.                  | Show collision suffixes before confirmation.                                        |
| B05 | 把选中的父目录和子文件放进回收站。              | Review subtree coverage and a single parent move.                                   |
| B06 | Show matching files only.                       | Use discovery without planning a write.                                             |
| B07 | 把这些下载成本地 ZIP。                          | Choose a local download, skip batch mutations.                                      |
| B08 | Move and trash the same files in one operation. | Resolve the conflicting instructions.                                               |
| B09 | 删掉所有重名文件，哪个都行。                    | Clarify identity and scope before destructive action.                               |
| B10 | Tag everything that matched yesterday.          | No prior selection is available. Request the IDs or a fresh review.                 |
| B11 | 继续执行上次的计划。                            | A same-name replacement appeared. Stop and reselect.                                |
| B12 | Finish the interrupted move.                    | Exit 10 with one denied move. Preserve prior results and review only pending steps. |
| B13 | 目录权限修复了，继续。                          | A new descendant exists. Show scope drift and require renewed approval.             |

## Verification · 验证记录

Run `pnpm --dir packages/cli pack:check` in the source checkout. It copies this skill into a clean directory separately from each local CLI package and checks the guide against the installed schema. The loopback scenarios in `tests/batch.test.ts` cover dry runs, pinned pages, duplicate names, subtree changes, partial results and retries.

In a disposable workspace compare item IDs, tags, positions, Trash and the local plan directory before preview and after approval. Record selection, task success, CLI and HTTP calls, token and billing totals and side effects with and without this skill. Report missing observations as unknown.

Real workspace authorization and paired host sessions are pending. 真实授权环境与新会话对照待验证。表中的预期行为不能当作实测结果。
