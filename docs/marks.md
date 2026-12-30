# 工作区标签和个人星标

```sh
deckflow tag /Reports Finance
deckflow tag /Reports/report.pptx Finance Important "法务 待审" --dry-run --json
deckflow tag /Reports/report.pptx Finance Important "法务 待审" --plan "$ACTION_ID"
deckflow tag /Reports/report.pptx
deckflow tag --list --json
deckflow tag /Reports/report.pptx Finance --off
deckflow tag /Reports/report.pptx --off
deckflow star /Reports
deckflow star /Reports/report.pptx
deckflow info /Reports/report.pptx --json
deckflow ls /Reports --starred
deckflow find / --starred
deckflow star /Reports/report.pptx --off
```

标签是工作区共享定义。可按名称追加多个标签，已有的其他关联保留。编辑对象需要编辑权，新建定义需要工作区管理权。预检用 `impact.reuse` 和 `impact.create` 区分复用和新建。检查预检的 `data.action_id` 后可以用 `--plan` 核对相同操作。一个名称匹配多项时指定 `id:<标签ID>`。标签名称按首尾去空白、NFC 规范化后精确匹配。颜色只用于筛选已有标签，同色不同名的定义相互独立。

仅传对象时列出它的标签。`--list` 列出空间标签定义。按名称 `--off` 只解除指定关联，不会创建缺失标签。没有名称时 `--off` 清空当前对象的关联，标签定义和其他对象不变。目录关联不会传播给子项。

标签与星标的预检绑定当前服务、凭据、工作区及对象状态。切换服务、账号或凭据后，请重新预检。

个人星标只属于当前成员。有权查看即可标星，重复设置相同状态时 `changed` 为假。标签和星标接受绝对路径、`id:` 和整个对象的引用。操作不会改写文件内容或新增版本。移动、改名或更新内容保留标记，副本不继承。失去访问权后，个人结果不再显示该对象。
