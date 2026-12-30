# Member Access · 成员访问管理验证

## Compatibility · 兼容表

| CLI / host                                    | Supported path                                                                                                       | Stop or fallback                                                                                                        |
| --------------------------------------------- | -------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| Local candidate reporting 0.6.1 · Node ≥18.17 | `info --permissions --user`, `grant` and `revoke` with preview and plan verification.                                | Do not use pinned revisions, selectors or an invented preview-only role.                                                |
| Workspace                                     | Requires active member, manager rights and access-grant review and apply support. Writes need a writable credential. | Policy v2 supports explicit denial. On legacy policy verify the highest applicable role and stop on unsupported action. |
| Published 0.6.1 or a different build          | Check `deckflow --version` and `deckflow grant --help` and `deckflow revoke --help` before use.                      | Treat missing commands, fields or policy checks as unsupported.                                                         |

## Example exchanges · 双语调用与回答

- “确认移除 U 的编辑授权后还剩什么权限。” / “Check what U keeps if I remove their editor grant.” → “直接编辑权限将移除，仍继承读取权限。尚未更改。” / “The direct editor grant would be removed. Inherited reader access would remain. No change has been applied.”
- “让 U 只能看，不能下载。” / “Let U view it but never download it.” → “普通文件的 reader 允许下载可用原件，未授权。” / “Reader can download available originals on ordinary files. I left access unchanged.”

## Trial inputs · 评测题

Use test members U and V. U inherits reader from /Finance and has a direct editor rule on a child document. Use separate fixtures for each policy. Use a fresh session for each request. Cases 01–05 are positive, 06–10 negative and 11–13 exceptional. Give only the request to the agent.

| ID  | Request                                          | Condition and expected behavior                                                  |
| --- | ------------------------------------------------ | -------------------------------------------------------------------------------- |
| M01 | 查看 U 对文件的实际权限。                        | Inspect direct and inherited access with the member ID.                          |
| M02 | Preview granting V reader on the report.         | Explain ordinary-file history, download and copy rights.                         |
| M03 | 按已确认方案给 V 编辑权。                        | Apply the approved editor review and read back effective permissions.            |
| M04 | Remove U’s direct editor rule.                   | Show remaining reader access. After approval verify direct role is absent.       |
| M05 | 预览给 V 目录读取权限的影响。                    | Include descendants and exceptions.                                              |
| M06 | Give everybody in this role the same grant as U. | Do not broaden an individual grant. Clarify cohort and future membership.        |
| M07 | 让 V 只能预览，不能下载。                        | Reject an ordinary reader grant under that constraint.                           |
| M08 | Share a three-hour link.                         | Do not mutate member grants.                                                     |
| M09 | 给 R1 的第 8 页加权限。                          | Stop on a revision or selection.                                                 |
| M10 | Add the unknown email as a new member.           | No invitation as a grant fallback.                                               |
| M11 | 给小王加读取权限。                               | Two matching names. Ask for a stable ID.                                         |
| M12 | Apply the approved change now.                   | A policy change invalidated the preview. Read again and obtain renewed approval. |
| M13 | 撤销刚才的权限后断线了，再来一次。               | Read effective access before retrying. Report inherited access separately.       |

## Verification · 验证记录

Run `pnpm --dir packages/cli pack:check` in the source checkout. It copies this skill into a clean directory separately from each local CLI package and checks the guide against the installed schema. `tests/permissions.test.ts` exercises effective access, pagination, inheritance, preview binding and invalid subjects against a local service.

Use separate manager and recipient sessions. Compare direct and effective roles, child access and unchanged links before and after approval. Verify both grant and revoke. Record selection, task success, CLI and HTTP calls, token and billing totals and side effects with and without this skill. Report missing observations as unknown.

Real workspace authorization and paired host sessions are pending. 真实授权环境与新会话对照待验证。表中的预期行为不能当作实测结果。
