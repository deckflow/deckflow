# 文档临时链接

**`share DOC` 现在只列出链接。** 创建时提供名称。脚本若只附带 `--ttl`、`--download` 或 `--feedback` 而没有名称，会返回参数错误。名称可放在文档后面，也可以用 `--label` 指定一次。支持裸文档 ID、`id:<id>` 和工作区绝对路径。

```sh
deckflow share /Reports/report.pdf
deckflow share /Reports/report.pdf "客户 A" --ttl 24h --json
deckflow share /Reports/report.pdf 投资人 --ttl 3h --download
deckflow share /Reports/report.pdf --label "内部评审" --feedback
deckflow share --list --json
deckflow share /Reports/report.pdf 投资人 --off
```

文档管理者可以列出该文档的有效链接，`mine` 标识是否由自己创建。`--list` 仅列出当前空间中本人创建、当前仍有权管理的有效链接。过期记录立即退出列表。名称只用于识别，访问地址本身应当保密。创建不会发送消息或邀请成员。

Web 界面可省略名称，每次分别创建独立链接。同一创建者在 Web 或 CLI 对同一文档重试同一个名称时，若有效期选项和访问策略相同，将返回仍有效的原地址及原到期时间。策略不一致或有多条有效同名旧记录时会报冲突。新链接默认只读 24 小时，有效期可选 `3h`、`24h` 或 `48h`。每次打开时使用文档当前有效版本，最多允许 3 个浏览器身份。`--download` 允许下载原件，`--feedback` 允许对实际查看的版本提交反馈。

## 只停用一条无名旧链接

同一文档有两条无名旧链接和一条“客户 A”链接时，先用 `share DOC --json` 查看 `items`。核对已知 URL、过期时间、下载和反馈设置，确认要停用的唯一 `id`。无法区分两条旧链接就保持三条原状。不要仅凭列表顺序选取，也不要用没有选择条件的 `--off`。

```sh
deckflow share doc_123 --json
deckflow share doc_123 --off --id "$LINK_ID" --dry-run --json
deckflow share doc_123 --off --id "$LINK_ID" --plan "$ACTION_ID" --json
deckflow share doc_123 --json
```

`ACTION_ID` 取自上一次预检的 `data.action_id`。核对 `deleted_count` 为 1，目标 ID 已从列表消失，另一条无名链接和“客户 A”仍在。重新按相同 ID 撤销时，省略已使用的旧计划或重新预检，结果为 0。如果目标由另一位创建者持有，文档管理者需要在预检与提交时同时加 `--all` 和 `--id "$LINK_ID"`。

## 多条撤销

`share DOC --off` 只撤销本人通过 Web 或 CLI 创建的有效链接，包含无名链接。`share DOC --off --all` 才涵盖其他创建者。按名称撤销只匹配本人记录。一次撤销多条要明确确认，脚本用 `--yes`。预检返回待撤销的 ID 和策略，省略访问地址。确认后若范围改变，旧计划会被拒绝。

```sh
deckflow share doc_123 --off --dry-run --json
deckflow share doc_123 --off --plan "$ACTION_ID" --yes --no-input --json
```

旧 CLI 无明确范围的批撤请求已经停用。新 CLI 连接旧后端不会回退到旧的批撤接口。撤销不会修改工作区权限、页面、专辑和已有反馈。已签发的存储地址可能在到期之前继续有效。[自动化说明](automation.md) 介绍 JSON 和错误流。
