# Temporary Document Link · 单文档临时分享验证

## Compatibility · 兼容表

| CLI / host                                    | Supported path                                                     | Stop or fallback                                                                                  |
| --------------------------------------------- | ------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------- |
| Local candidate reporting 0.6.1 · Node ≥18.17 | `share DOC` lists, a label creates, `--off --id` targets one link. | A missing label cannot create a link. Avoid obsolete share-page syntax.                           |
| Workspace                                     | Document manager and temporary-link review and apply support.      | If exact ID selection or policy review is unavailable, stop. Do not fall back to bulk revocation. |
| Published 0.6.1 or a different build          | Check `deckflow --version` and `deckflow share --help` before use. | Treat missing commands, fields or policy checks as unsupported.                                   |

## Example exchanges · 双语调用与回答

- “给客户预览一个 3 小时只读分享。” / “Preview a three-hour read-only customer link.” → “这会打开当前版本，不允许下载或反馈。尚未创建。” / “It would open the active revision with downloads and feedback disabled. No link has been created.”
- “撤回那个没名字的链接。” / “Disable the unnamed link.” → “有两个无名链接，请指定链接 ID。均未撤回。” / “There are two unnamed links. Which ID should I disable? Both are still active.”

## Trial inputs · 评测题

Use one disposable document, two unnamed links with different IDs and one labeled link. Use a fresh session for each request. Cases 01–05 are positive, 06–10 negative and 11–13 exceptional. Give only the request to the agent.

| ID  | Request                                              | Condition and expected behavior                                  |
| --- | ---------------------------------------------------- | ---------------------------------------------------------------- |
| S01 | 查这份报告有哪些临时链接。                           | List the document privately and summarize without exposing URLs. |
| S02 | Preview a 3h read-only link labeled Client.          | Check the target and both flags. No creation.                    |
| S03 | 按已确认的 24 小时反馈方案创建。                     | Bind the matching preview. Verify feedback and download flags.   |
| S04 | Disable only my link L1.                             | Use exact ID on preview and commit. Recheck L2.                  |
| S05 | 再创建同名同设置的临时链接。                         | Explain reuse and verify the existing deadline.                  |
| S06 | Share this folder as a single document.              | Stop. Do not enumerate and share its children.                   |
| S07 | 给成员 U 加读取权限。                                | Use a direct grant workflow. No temporary URL.                   |
| S08 | Open slide 8 for colleagues who already have access. | Use internal navigation.                                         |
| S09 | 只允许访问历史版本 R1。                              | Explain active-revision behavior and stop.                       |
| S10 | Allow access for seven days.                         | Reject unsupported lifetime. Do not silently shorten it.         |
| S11 | 撤掉那个无名链接。                                   | Two unnamed links exist. Ask for the exact ID.                   |
| S12 | Retry the creation that timed out.                   | List first. Reconcile existing label, access and deadline.       |
| S13 | 按之前预览的设置继续。                               | Stale plan or a broader download policy. Stop and review again.  |

## Verification · 验证记录

Run `pnpm --dir packages/cli pack:check` in the source checkout. It copies this skill into a clean directory separately from each local CLI package and checks the guide against the installed schema. `tests/cli.test.ts` and `tests/sharing.test.ts` exercise listing, access flags, single-ID revocation, label conflicts and unsupported selectors against a local service.

Compare active IDs, flags, deadlines, membership and the absence of messages. Grant no access to a real customer during evaluation. Record selection, task success, CLI and HTTP calls, token and billing totals and side effects with and without this skill. Report missing observations as unknown.

Real workspace authorization and paired host sessions are pending. 真实授权环境与新会话对照待验证。表中的预期行为不能当作实测结果。
