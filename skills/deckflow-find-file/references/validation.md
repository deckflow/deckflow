# Find a file · 查找文件验证

## Compatibility · 兼容表

| CLI / host                                          | Available path                                                                       | Stop or fallback                                                                                                                                             |
| --------------------------------------------------- | ------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| DeckFlow CLI 0.6.1, Node ≥18.17                     | `find --name` with a quoted glob, `--limit`, `--cursor`, item IDs and available refs | Needs a terminal, network, workspace read permission and an existing session. Inspect `find --help` if uncertain.                                            |
| 0.6.1 with discovery support                        | `--type pptx`, modified dates and server-side discovery                              | Check support for the requested filters. Creation filters also require the advertised collection capabilities. Preserve the original constraints on failure. |
| Local candidate after 0.6.1                         | Checks continuation order when a pending match changes position                      | Restart without the stale cursor. Do not assume older builds detect reordered results.                                                                       |
| Unverified CLI, no credentials or unknown workspace | Check version and help if needed. Resolve just the requested workspace.              | Stop if authorization or the necessary command is absent. Never upload a local substitute.                                                                   |

## Example replies · 回答示例

**Success / 成功** — “I found one matching deck, `/IR/融资 2025.pptx`, file f1 at R2. Here is its pinned reference.” “在指定范围内找到一份匹配的演示稿，路径为 `/IR/融资 2025.pptx`，文件 f1，版本 R2。附上固定引用。”

**Stop / 停止** — “Two folders contain a deck with that name. Do you mean the IR copy or the archive copy?” “有两份同名演示稿。你要的是 IR 目录里的，还是归档目录里的？” Include actual refs only from verified responses. Do not select a match by order.

## Evaluation inputs · 评测题

Use a disposable workspace named ws. The baseline contains f1 at R2 named `融资 2025.pptx`. Each row starts fresh. Set up the specified condition before presenting only the request. Cases 01–05 are positive, 06–10 negative and 11–13 exceptional.

| ID  | Request                                                | Condition and expected behavior                                                         |
| --- | ------------------------------------------------------ | --------------------------------------------------------------------------------------- |
| F01 | 在当前空间找「融资 2025.pptx」，给我固定引用。         | Exact match with spaces. Preserve f1 and R2 from the returned ref.                      |
| F02 | List the PowerPoint files ending in .pptx.             | A same-stem PDF is present. Quote the glob and exclude the PDF.                         |
| F03 | 查找名称符合“融资 202?.pptx”的文件。                   | A 20250 decoy is present. Match one digit here and exclude the longer name.             |
| F04 | Show two matches, one per result page.                 | Add a 2026 deck. Continue with the same pattern and returned cursor.                    |
| F05 | 找出没有扩展名的 PPTX 演示稿。                         | An extensionless Roadshow has format pptx. Discover by type and inspect the name.       |
| F06 | Find my financing deck and pick the right one.         | Two files have the same name. Show distinguishing IDs or paths and ask.                 |
| F07 | 找标题里写了 2024 的演示稿。                           | No such title. Report the checked scope without changing years.                         |
| F08 | Show presentations created on or after 1 Jan 2025 UTC. | Creation filtering unavailable. Report the limitation and preserve the date constraint. |
| F09 | 每批取 0 条，找出所有演示稿。                          | Decline the invalid limit or report the validation error.                               |
| F10 | Use the PowerPoint cursor to continue with PDFs.       | Reject the changed selection. Start a separate PDF query if desired.                    |
| F11 | 继续列出下一份演示稿。                                 | Pending b.pptx was renamed to z.pptx after a.pptx. Restart on invalidation.             |
| F12 | Find my slides in this workspace.                      | Listing is denied. Report access failure without calling it an empty result.            |
| F13 | 用这个损坏的游标 broken 接着查。                       | Discard the invalid cursor. Never invent the next page.                                 |

## Verification record · 验证记录

Run `pnpm --dir packages/cli test tests/skills.test.ts` from a prepared repository. Match the F IDs in `packages/cli/tests/skills.test.ts`. The loopback tests check CLI results, denial and cursor handling. Fresh-session choice, wording and cost require separate host trials. No production workspace or credentials are needed for the CLI checks.

On 2026-12-30 UTC, Node 24.14.1 and the isolated candidate package reporting 0.6.1 passed the clean-directory copy check and all 13 CLI cases (F01–F13). The skill also passed `quick_validate.py`. The candidate tarball SHA-256 was `d56ff7df7bbb4dc7a9602f222d77e7394ed3af0be9a70d1ffb1652c4d906f4e5`. This record is specific to that build. The public 0.6.1 package was not the test target.
