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

`impact.other_members` 统计除自己以外的成员。有人在至少一个对象上获得或失去访问权时，分别计入 `gained` 或 `lost`。仍可访问但权限变化时计入 `upgraded` 或 `downgraded`。每类人数分别去重。移动与恢复出现新增或升级时需要确认。目录汇总全部后代和相关附件。

用 `impact.access_details.members` 核对可见成员的 `userId` 和空间内姓名 `userName`。每条 `changes` 都列出变化类型和前后角色，`source` 标明个人授权、角色授权、受保护授权、默认规则、附件限制或无权限。比如 `before.role=none`、`after.role=reader` 且 `after.resourceType=folder`，表示这位成员将从所列目录继承读取权。即使人数相同，受影响的成员改变后也要重新预检。

核对 `access_details.coverage`。值为 `complete` 时明细完整。值为 `restricted` 时，`hiddenMembers` 只统计无权查看的受影响人数。受限成员和访客只看汇总。其他用户也需获准查看相关授权来源。旧服务缺少明细时显示 `unavailable`。后两种情况的 `unverified` 包含 `member_access`，不可据空列表断定无人获得权限。

同空间移动和改名保留 ID、历史版本、直接授权、标签和个人星标。继承权限随实际位置变化。跨目录移动可以同时改名，命名冲突或无权时整个操作失败。文件后缀保持不变。覆盖和跨空间移动或复制均不支持。

无后缀标题的文件可以只改标题。若目标附带已核实的原件后缀，CLI 会去掉该后缀再提交标题。例如标题为 `notes`、原件为 TXT，目标 `/new-notes.txt` 会在预检中显示为 `/new-notes`。输入目标和实际标题任一冲突时拒绝。不会通过后缀自动补全源路径。

旧客户端直接调用 `file.move`、`folder.move` 或 `trash.restore` 时，如果其他成员将获得访问或权限提升，服务端返回 HTTP 409，保留原状态。自动化集成可使用 `lifecycle.review` 核对影响，取得确认后再用同一计划调用 `lifecycle.apply`。

## 两种复制

省略目标时，在原目录自动选择可用的副本名称。文件和递归目录都在同一事务内完成，包含空目录。提前指定 `--idempotency-key`，遇到网络中断时使用同一个键和相同参数重试。需要另一份副本时换键。预检返回可复用的 `idempotency_key`，无需提前指定名称。

明确目标时，用 `--dry-run --json` 核对 `destination` 和 `destination_parent_id`。支持 `namedCopyReview` 的服务按实际目标目录及其祖先计算访问变化。将 `action_id` 和 `idempotency_key` 分别传入 `--plan` 和 `--idempotency-key`。CLI 核对实例、凭据和路径，服务端在同一事务内核对源版本、子树、目标、空间成员及规则，再创建副本。过期或中途失败会整体回滚。若响应丢失，先按目标路径核查副本和内容版本。已完成的复制在再次预检时可能报重名冲突，不能据此断定首次提交失败。避免改名或更换幂等键重发。

指定目标但未提供 `--plan` 时，或与旧服务配合时，CLI 逐项复制。旧服务的预检会在 `unverified` 中标出 `destination_policy_at_write`。CLI 只能在首次写入前复核可见快照，不能锁定后续变化。缺少完整规则或成员列表时，`plan_usable` 为 `false`，CLI 拒绝使用该计划。每次写入都检查权限，递归复制失败时停止并列出已完成项。同目录改名在本地核对对象、版本和路径。

两种副本均使用新 ID，文件内容固定于本次复制的源版本。新建者权限与目标位置继承按现行规则计算。副本不带原件的直接授权、个人星标、标签或临时链接。

## 回收和恢复

回收后普通读取、检索和临时链接停止提供内容。恢复保留原 ID、版本和附件。你需要能管理回收项，也需要有权将对象移入原位置。原父目录不可用、权限不足或同名冲突时，整批留在回收站。当前规则决定恢复后的可见范围。旧阅读会话保持失效。未过期且尚未清理的链接可能重新打开，已撤销、过期或清理的链接不会重建。已签发的资源地址按原有期限自然失效，已经下载的副本无法收回。
