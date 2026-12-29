# 基于工作区证据回答

[English](ask.en.md) · [统一引用](references.md) · [融资材料核查](financing-check.md)

`grep` 查找原文，`search` 返回排序后的材料，`ask` 用已有向量检索证据并请模型综合作答。每次独立提问。成功回答会计费。省略范围会查询当前工作区内有权读取的文件。

```sh
deckflow ask '毛利率变化了多少？' /Reports --dry-run --json
deckflow ask '毛利率变化了多少？' /Reports --index-policy require_ready
deckflow ask '采用哪种口径？' id:file1 --revision R1 --page 18 --json
deckflow ask '计算毛利率变化并列出冲突' --ref "$Q1_REF" --ref "$Q2_REF" --json
```

## 限定来源

指定文件、版本、选区或最多 12 个 `--ref` 时默认 `require_ready`。目录、工作区默认 `allow_partial`。也可显式给出 `--index-policy`。部分模式下只使用已就绪项，零项可用时停止。引用集合与位置参数不能混用。标签、星标等筛选条件与范围取交集。

文件可选 `--page 18`、`--pages 17-19`、`--lines 3-5`、`--page 18 --table 2 --range B3`、`--page 18 --chart 1`、`--sheet Revenue --range B3:C4`。位置从 1 开始。转写可用 `--at 15` 或 `--start 15 --end 30`，单位为秒，返回相交句子。时间范围保留在结构化定位中，当前 URI 不表达时间。

当前服务需要选区对应的文本向量。工作表即使能用 `cat` 读取单元格，若尚无可检索向量仍会拒绝。旧版向量回收后，不能靠重建活动版本恢复旧版问答。问答不会自动建索引、解析、渲染、OCR 或转写。

## 逐项复核

`claims` 用 `fact`、`calculation`、`inference` 标记事实、计算和推断，`hitIds` 指向 `hits`。计算的 `inputs` 给出数值、单位和各自的 `hitId`。比较 40% 与 45% 时，应能分别找到两个输入，并核对上升 5 个百分点。查看 `conflicts` 中的期间、口径和来源。只有文字时请按页核对画面，不能据此判断象限。

`raw_citations` 保留原始命中顺序及重复关系。`citations[].ref` 只使用命中的版本。可把同一个页引用交给 `info`、`cat`、`view` 和 `open`，各命令仍需有权访问和相应产物。没有答案时可在 `verification` 查看候选证据。旧服务缺少逐项映射时 `claim_status=unverified`。

| 字段                        | 解释                                                                                                                      |
| --------------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| `ok=true`、退出 0           | 命令正常结束，仍要检查回答状态                                                                                            |
| `status=answered`           | 返回答案，按 `chargedUnits` 查看本次结果的费用                                                                            |
| `status=no_answer`          | 无可靠回答。无强命中、证据为空、依据不足、缺失引证、模型异常和需要视觉核实分别见 `reason`。不能据此断言资料中不存在该信息 |
| `coverage`                  | 授权范围内可检索的文件数，明确列出引用时按项计算。检查 `missing` 和 `warnings`                                            |
| `citation_status`           | `complete` 仅表示引用映射完整。另有 `partial`、`uncited` 和拒答时的 `not_applicable`                                      |
| `ref_status`、`path_status` | 证据缺失、版本未固定、定位不支持和路径不可用分别记录。路径失败不重复提交                                                  |
| `ok=false`、非零退出        | 请求未成功。检查权限、索引策略、超时和服务错误                                                                            |

终端中的来源编号对应 `hits` 从 1 开始的序号。明确引用缺少选区映射时报告 `missing_selection`，版本或定位与映射不符时报告 `selection_mismatch`，两种情况都不生成对应的定位链接。旧版索引缺失时可用 `cat` 复核已保存的正文。

## 预检、费用和重试

`--dry-run` 只解析来源并请求只读的 `search.answerCoverage`。检查 `target`、`verified`、`unverified`、`cost` 与 `ready`。预估未知不能视为免费。旧服务无法验证指定条件时停止。实际提交会在预扣前重新检查。正常拒答退回预扣。

响应保留服务端 `requestId` 和 `chargedUnits`。超时或网关 504 后费用可能未知。使用错误详情提供的 `idempotency_key` 配合 `--idempotency-key` 重试同一账号、工作区、问题、范围、版本、筛选和策略。自定义键须为 8 至 128 个字符，预检时也会校验长度。服务会复查权限，已保留的结果不会再次扣费。
