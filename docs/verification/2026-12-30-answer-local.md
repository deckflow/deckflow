# 2026-12-30 指定证据问答与超时重放

[#175](https://github.com/deckflow/deckflow/issues/175) 的本地检查覆盖了**回答已入账、网关丢失响应**的情形。两个独立 CLI 进程发起两次问答请求，使用相同幂等键。测试服务只调用一次本机模型替身，只产生一笔 100 测试单位的扣款。真实模型、授权测试空间和真实计费记录仍待联验，工单保持开放。

## 预检、超时与重放

| 阶段                             | 观察结果                                                                                                                          |
| -------------------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| 指定两份报告，先执行 `--dry-run` | `ready=true`、`submitted=false`。预估 100，实扣 0。生成请求和模型调用均为 0。                                                     |
| 首次提交                         | 服务已提交回答。回环网关将成功响应替换为 HTTP 504。CLI 退出 5，返回原 `idempotency_key` 和 `billing_status=unknown`，未自动重试。 |
| 新进程原样重试                   | 退出 0，拿回原 `requestId`，`chargedUnits="100"`。测试库仅一条已提交的尝试和一笔对应扣款，余额净减 100。                          |
| 服务自身超时                     | 另一个独立用例验证超期尝试退款并丢弃晚到答案。同键重试成功时，服务只保留新尝试的扣款。                                            |

两份合成报告的毛利率分别为 40% 和 45%。本地模型返回预设的上升 5 个百分点。测试核对两个计算输入的单位、各自的 `hitId` 和引用。第一份只取第 3 行，CLI 把 `#lines=3` 传为单行闭区间，服务回传 `#lines=3-3`。第二份保留版本引用。两条 `citations[].ref` 均与实际命中一致且不含服务实例。服务端另用受限账号确认无权访问的 47% 报告及未选行没有进入模型提示。授权两份同季度、同口径且互相矛盾的材料时，45% 与 47% 均保留来源。伪造的输入触发 `NO_CITATION`，费用为零。

## 证据与访问边界

- 先索引 R1 第 18 页，再切到 R2 第 12 页。用原引用提问，只向模型提供 R1 选中页。回传的同一个页引用可直接用于 `info`、`cat`、`view` 和 `open`。Chromium 经本机登录跳转后显示 R1 第 18 页，页图摘要一致。
- 只有文字却询问象限时，安装包成功返回 `no_answer` 和 `VISUAL_VERIFICATION_REQUIRED`。`verification` 保留 R1 第 18 页引用，模型调用与测试钱包净支出均未增加。实际看图结果另见[融资文稿复测](2026-12-30-financing-local.md)。
- 撤权后重放被拒。更换账号、选区或索引策略后，不能复用旧键领取回答。三项证据中只有一项就绪时，严格模式停止。部分模式返回覆盖 1/3，明确列出两项缺失。旧版索引回收后不转向新版。
- 回环夹具另外核对缺命中、缺版本、无引用、路径不可用、模型故障和显式位置冲突。单个文件的 4 个或 50 个位置均只补查一次文件详情，重复证据保留原顺序。路径失败不丢失已返回的回答。

## 版本与复现

最终复验使用 `f4723c7` 的本地安装包 `deckflow@0.6.1` 和 SDK 0.5.2。[安装包与入口摘要](2026-12-30-financing-local.md#复验条件)与融资文稿复测一致。主站 0.5.1 和 Viewer 0.1.0，依赖 [#172](https://github.com/deckflow/deckflow/issues/172) 的主站 `6920f3e1` 和 CLI `c422188`。本次仅使用临时 PostgreSQL 17、pgvector 0.8.1、Redis、本机 HTTP、预设向量及回答、Playwright 1.64.1 和 Chromium。此前独立安装的 `4b5456c` 交叉验证不再计数。

安装包的 `deckflow ask --help` 在 `--lang zh` 和 `--lang en` 下均说明成功回答计费、部分覆盖及原键重试。参见[中文用例](../ask.md)和[英文用例](../ask.en.md)。以下示例只预检。两条引用必须来自同一服务和同一工作空间。

```sh
deckflow ask '毛利率上升了几个百分点？' --ref "$Q1_REF" --ref "$Q2_REF" --dry-run --json
deckflow ask 'Gross margin change?' --ref "$Q1_REF" --ref "$Q2_REF" --dry-run --json
```

按[本地隔离步骤](../financing-check.md)准备同一安装包、浏览器与空白测试库。**下列主站测试重建测试库，只能在已核对进程、端口和目录的一次性实例上执行。** 进入主站仓库后，在同一终端使用已安装的 `DECKFLOW_TEST_BINARY` 和 `DECKFLOW_FINANCING_BROWSER=yes`。确认网关丢失响应的用例实际运行。

```sh
suite=src/domain/search/spec/integration
pnpm test:domain --runTestsByPath "$suite/answer-references.domain.test.ts" "$suite/answer-billing.domain.test.ts"
pnpm test:cli --runTestsByPath "$suite/collection-cli.domain.test.ts"
```

CLI 仓库中的定向检查共 85 项，含 `ask`、`evidence`、`search-references`、`preflight`、`view` 五套 78 项和另选的 7 项。主站提交 `3511cca4` 补上网关丢失响应和看图拒答联验。问答与账本两套共 37 项通过，资料集筛选另 12 项通过。融资文稿的两项浏览器检查另计。真实授权空间仍需验证正常回答、拒答和超时的账本，复核部署版本、实际模型生成质量和授权读者的落点。
