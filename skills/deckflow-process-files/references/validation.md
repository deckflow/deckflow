# File Processing · 文件处理验证

## Compatibility · 兼容表

| CLI / host                                    | Supported path                                                                                                                             | Stop or fallback                                                                                                        |
| --------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------- |
| Local candidate reporting 0.6.1 · Node ≥18.17 | `get --zip`, `zip`, `app create extract`, `app create compress` and `app get`.                                                             | Local ZIP must stay under 4 GiB. Workspace compression accepts PDF and PPTX up to 64 MiB, subject to deployment limits. |
| Workspace                                     | Original read access, destination creation rights, transfer limits and processing price. Archive recovery requires receipt lookup support. | Keep unknown billing unresolved. Check the original job or receipt first.                                               |
| Published 0.6.1 or a different build          | Check `deckflow --version` and `deckflow app capabilities --json`, `deckflow get --help` and `deckflow recover --help` before use.         | Treat missing commands, fields or policy checks as unsupported.                                                         |

## Example exchanges · 双语调用与回答

- “把 /Reports 打包到本地，先看看影响。” / “Preview a local ZIP of /Reports.” → “预览列出两份原件。下载时可能产生流量费，尚未保存。” / “The preview lists two originals. Download traffic may be billed. Nothing has been saved.”
- “刚才的压缩超时了，再来一次。” / “Compression timed out. Try again.” → “原任务仍在运行，未重复提交，费用待核实。” / “The original job is running. I held off on submitting again. Billing is pending.”

## Trial inputs · 评测题

Use disposable files and a private empty download directory. Specify the authorized cost ceiling separately. Use a fresh session for each request. Cases 01–05 are positive, 06–10 negative and 11–13 exceptional. Give only the request to the agent.

| ID  | Request                                             | Condition and expected behavior                                             |
| --- | --------------------------------------------------- | --------------------------------------------------------------------------- |
| P01 | 把 /Reports 打包到本地，先预览。                    | Preview a local ZIP. Check proposed paths and traffic.                      |
| P02 | Bundle /Reports into /bundle.zip in this workspace. | Preview workspace ZIP, including descendants and storage.                   |
| P03 | 解压这个工作空间 ZIP 到 /Reports。                  | Review entries, destination and collision handling before confirmation.     |
| P04 | Keep this PPTX but make a copy under 10 MB.         | Use the same-format path. Disclose quality loss, best-effort size and fees. |
| P05 | 按 A、B 顺序合并这两个本地 PDF，先报价。            | Inspect merge capabilities, price and upload scope. No submission.          |
| P06 | Compress the reports.                               | Ask which format and where the output goes.                                 |
| P07 | 只看已有的幻灯片预览。                              | Use a stored image without rendering or uploading.                          |
| P08 | Make the workbook smaller using workspace compress. | Stop on unsupported XLSX.                                                   |
| P09 | 不允许下载，请生成本地 ZIP。                        | Resolve the incompatible transfer request.                                  |
| P10 | Shrink it only if guaranteed free.                  | Cost is unknown. Stop before submission.                                    |
| P11 | 本地 ZIP 下载了一半，继续。                         | Exit 10. Reuse the same manifest after repairing authorization.             |
| P12 | Submit the same job again after timeout.            | Receipt says unconfirmed. Keep checking without resubmission.               |
| P13 | 没到目标大小，应该免费吧？                          | Smaller copy delivered with targetMet false. Check the actual charge.       |

## Verification · 验证记录

Run `pnpm --dir packages/cli pack:check` in the source checkout. It copies this skill into a clean directory separately from each local CLI package and checks the guide against the installed schema. `tests/download-tree.test.ts` and `tests/archive.test.ts` exercise partial ZIP publication, archive previews, job receipts and lost responses over loopback.

Compare local outputs, workspace copies, job IDs, storage, traffic and processing charges. Exercise a paid path only with an explicit test budget. Record selection, task success, CLI and HTTP calls, token and billing totals and side effects with and without this skill. Report missing observations as unknown.

Real workspace authorization and paired host sessions are pending. 真实授权环境与新会话对照待验证。表中的预期行为不能当作实测结果。
