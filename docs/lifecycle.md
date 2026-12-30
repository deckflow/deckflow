# 移动、复制和恢复

```sh
deckflow mv '/Drafts/final.pptx' '/Reports/2026 年报.pptx' --dry-run --json
deckflow mv '/Drafts/final.pptx' '/Reports/2026 年报.pptx' --plan "$ACTION_ID" --yes --no-input --json
deckflow cp '/Reports/2026 年报.pptx' --idempotency-key draft-2026-1
deckflow cp /Reports --recursive --idempotency-key reports-copy-1
deckflow cp /Reports /Archive/Reports --recursive --dry-run --json
deckflow trash /Reports --recursive --dry-run --json
deckflow trash restore id:folder_123 --dry-run --json
deckflow trash restore id:folder_123 --plan "$RESTORE_ACTION_ID" --yes --no-input --json
```

## 核对访问范围

将同一次 `--dry-run --json` 返回的 `data.action_id` 交给 `--plan`。跨目录移动、原处复制和恢复会在服务端预检。原件、子树、祖先、目标位置或相关授权变化会让旧计划失效。入废纸篓可使用相同方式保护预检后的子树。自动化脚本应确认预检中的对象、目标和影响范围，再提供 `--yes`。

`impact.other_members` 统计除自己以外的成员。有人在至少一个对象上获得或失去访问权时，分别计入 `gained` 或 `lost`。仍可访问但权限变化时计入 `upgraded` 或 `downgraded`。每类人数分别去重。移动与恢复出现新增或升级时需要确认。目录汇总全部后代和相关附件。预检不会列出其他成员的身份。

同空间移动和改名保留 ID、历史版本、直接授权、标签和个人星标。继承权限随实际位置变化。跨目录移动可以同时改名，命名冲突或无权时整个操作失败。文件后缀保持不变。覆盖和跨空间移动或复制均不支持。

旧客户端直接调用 `file.move`、`folder.move` 或 `trash.restore` 时，如果其他成员将获得访问或权限提升，服务端返回 HTTP 409，保留原状态。自动化集成可使用 `lifecycle.review` 核对影响，取得确认后再用同一计划调用 `lifecycle.apply`。

## 两种复制

省略目标时，在原目录自动选择可用的副本名称。文件和递归目录都在同一事务内完成，包含空目录。提前指定 `--idempotency-key`，遇到网络中断时使用同一个键和相同参数重试。需要另一份副本时换键。预检返回可复用的 `idempotency_key`，无需提前指定名称。

明确目标目录或名称时，CLI 逐项复制。用 `--dry-run --json` 核对 `destination` 和 `destination_parent_id`。当 `plan_usable` 为 `true` 时，使用 `--plan "$ACTION_ID"` 可在首次写入前重新核对 API 实例、凭据、源文件版本和目录树、目标目录及其祖先的授权规则、空间策略和成员。变化会使计划失效。无法读取完整规则或成员列表时，预检列出 `unverified`，`plan_usable` 为 `false`，使用该计划会被拒绝。

服务端在每次写入时检查写权限。计划核对与写入分开进行，无法锁定核对后发生的权限变化。递归复制失败可能留下已完成的项，错误结果会列出各项回执。同目录改名在本地核对对象、版本和路径。

两种副本均使用新 ID，文件内容固定于本次复制的源版本。新建者权限与目标位置继承按现行规则计算。副本不带原件的直接授权、个人星标、标签或临时链接。

## 回收和恢复

回收后普通读取、检索和临时链接停止提供内容。恢复保留原 ID、版本和附件。你需要能管理回收项，也需要有权将对象移入原位置。原父目录不可用、权限不足或同名冲突时，整批留在回收站。当前规则决定恢复后的可见范围。旧阅读会话保持失效。未过期且尚未清理的链接可能重新打开，已撤销、过期或清理的链接不会重建。已签发的资源地址按原有期限自然失效，已经下载的副本无法收回。
