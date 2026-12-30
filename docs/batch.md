# 批量整理已选对象

[English](batch.en.md) · [下载到本地](download-tree.md)

```sh
deckflow batch /材料 --name '*.pptx' --after 2025-01-01 --before 2026-01-01 --tag Finance --move /归档 --json
deckflow batch --plan "$PLAN_ID" --yes --json
```

先运行第一条命令核对全部命中及每项操作的影响。示例按创建时间筛选，包含起点，不含终点。修改时间筛选用 `--modified-after` 和 `--modified-before`。贴标签后再移动。预检遇到同批同名文件会为后续目标加序号，执行前请核对 `destination`。检查 `steps` 中的 `blocked` 及其原因，以免错过只能贴标签、无权移动的文件。

预检不改动工作区，返回 `plan_id`。确认后把该 ID 传给第二条命令。显式 `--dry-run` 只展示预检，不保存可执行清单。首次选择不能直接用 `--yes` 跳过预检。空选择不会创建可执行清单。

## 指定对象

```sh
deckflow batch id:file1 --include id:folder2 --include "/项目/评审 版.pdf" --star --json
deckflow batch /草稿 --name '*.pptx' --before 2025-01-01 --trash --json
```

重复的对象按 ID 去重。标签和星标逐个作用于选中对象。父目录及子项同时选中时，移动或移入废纸篓由父目录统一完成，子项标明 `covered_by`。移动和移入废纸篓互斥。一个清单最多 1 万项。

## 失败和重试

每一步重新核对对象、版本、位置和权限。查询后新增的命中不会进入清单，同名替代文件不会接替原 ID。已成功的操作会保留。一步失败时，跳过该对象后续依赖步骤并继续处理其他对象。部分成功退出 10，查看 `error.details.results` 中的步骤、原因、回执及位置。

修复权限后，按原清单重新预检。只检查未完成的步骤，核对新返回的 `plan_id` 后再确认。只影响单个文件的权限变化可在此步复核。移动目标改名、目录快照失效或从未取得完整目录快照时，请重新选择并确认范围。

```sh
deckflow batch --plan "$PLAN_ID" --json
deckflow batch --plan "$REVIEWED_PLAN_ID" --yes --json
```

原选择的对象或目录树已变化时，需重新选择并确认范围。同一清单不会把新增后代带入已批准的操作。计划及回执存放在本机配置目录的 `deckflow/batches/` 下，绑定服务、凭据和工作区。不要公开含路径和权限信息的计划清单。

## 先读摘要，再核对明细

```sh
deckflow batch / --name '*.pptx' --star --summary --json
deckflow batch --details "$PLAN_ID" --json
```

摘要给出范围、条件、额外指定数、命中数、前三项样本、未展示项数、重名调整、阻塞步骤及原因、权限影响和到期时间。移动或移入废纸篓的权限变化按操作累计，同一成员可能涉及多项。服务没有提供明细或预检受阻时查看 `unknown_steps`。只可见部分成员时查看 `restricted_steps` 和隐藏人次。详情读取当前服务、工作区及凭据绑定的本地快照，不重新筛选或写入远端，不代表实时授权。

计划从预检完成起 30 分钟内可确认。到期或旧版无到期时间的计划请运行 `batch --plan "$PLAN_ID" --summary --json`，重新核对后使用新 ID 确认。仅在实际执行时传 `--yes`，不能与摘要或明细查询同时使用。批量选根目录须有筛选条件。
