# 文件和目录权限

`info` 默认读取对象信息。具备对象管理权的账号可以加 `--permissions` 列出直接规则，或指定一位成员查看实际权限和来源。授权前先看 `--dry-run` 的 `before` 和 `after`，尤其是 `still_has_access`。

```sh
deckflow info /Finance --permissions --limit 25 --json
deckflow info /Finance/report.pptx --permissions --user user_123 --json
deckflow grant /Finance --user user_123 --role reader --dry-run --json
deckflow grant /Finance --user user_123 --role reader --plan "$ACTION_ID" --no-input --json
deckflow grant /Finance/report.pptx --user user_123 --role editor
deckflow revoke /Finance/report.pptx --user user_123
deckflow grant /Finance --subject-role guest --role reader
deckflow revoke /Finance --subject-role guest
```

- `--user` 可传成员 ID、完整成员名或账号邮箱。只匹配已有的活跃成员。重名时使用 ID，不会自动邀请外部账号。
- `--subject-role` 仅在新版空间可用，接受 `manager`、`teammate`、`restricted`、`guest`。规则对当前和以后符合角色的成员生效。个人规则可以覆盖角色规则，因此角色查询中的个人实际权限为 `null`。
- 普通文件的 `reader` 可预览、读取正文、下载及复制当前和历史版本。保存副本还需有目标创建权。`capabilities.download` 同时核对当前版本的原件是否可用。仅供预览的转换产物即使由管理者查看，该值也为 `false`。实际预览、正文和下载还取决于产物、配额与服务状态。文件编辑需要 `editor` 或更高权限。管理授权及创建文档临时链接需要 `manager`。
- 新版优先匹配最近一级的规则。同一级优先个人设置。旧版取适用规则中的最高权限。新版明确拒绝用 `--role none`，撤销拒绝后可能恢复上级权限。没有直接规则时 `direct_role` 为 `null`。不能通过此命令切断目录对全部上级规则的继承。
- 授权和撤销只改变选中的直接规则，保留已有到期时间，不改变空间成员或临时链接。已经签发的存储地址可能持续有效至到期。目录变更不复制规则到后代。
- 目标支持绝对路径、`id:` 和对象级引用。版本或局部选区引用会被拒绝。执行时自动重新预检，传入上次返回的 `action_id` 作为 `--plan` 可防止误用旧预检。续页使用同一对象和 `--cursor`，规则变化后需重新查询。

需要后端提供 `accessGrant.review` 和 `accessGrant.apply`。只读 API Key 无法执行管理操作。
