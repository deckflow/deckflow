# 工作区打包、解包与压缩

[English](archive.en.md) · [文档引用](references.md) · [离线能力](manifest.md)

三个操作都在当前工作区内创建新对象，保留原文件。打包和解包不收处理费，所有交付物照常占用存储空间。压缩可能损失细节，交付较小副本时收费。

## 打包

```sh
deckflow zip /out.zip /summary.pdf /Reports -r --dry-run --json
deckflow zip /out.zip /summary.pdf /Reports -r --plan "$ACTION_ID" --idempotency-key zip-example-1 --yes --wait --json
deckflow zip --job "$JOB_ID" --json
```

第一项是新 ZIP 的绝对路径，后面跟 1–100 个文件或目录。来源可以使用路径或完整引用。目录须加 `-r`，会包含全部后代及空目录。不能选工作区根目录，目标不能放在来源目录树内。打包保存原始字节，不能保证减少体积。来源重名造成归档路径冲突或目标已存在时，换名或调整来源后再预检。

## 解包

```sh
deckflow app capabilities extract --json
deckflow app create extract --source-ref "$ZIP_REF" --destination /Reports --dry-run --json
deckflow app create extract --source-ref "$ZIP_REF" --destination /Reports --yes --wait --json
deckflow app get extract "$JOB_ID" --json
```

从 `info` 或 `ls` 的 JSON 结果复制整个 ZIP 的 `ref`。省略 `--destination` 时使用源文件所在目录。解包保留目录层级，首层任一名称冲突时，所有条目一起进入新的子目录，依次尝试 ZIP 主名、主名加空格和 2、3 等序号。并发写入可能改变落点，以返回的 `baseDir` 和 `entries` 为准。路径越界、符号链接、加密、重复路径或校验错误会阻止解包。归档及单项上限各为 512 MiB，展开总量 1 GiB，最多 10000 项、32 层，账户与区域还可能有更低限制。

## 压缩 PDF 或 PPTX

```sh
deckflow app capabilities compress --input-format pptx --json
deckflow app create compress --source-ref "$PPTX_REF" --target-size 10MB --quality balanced --dry-run --json
deckflow app create compress --source-ref "$PPTX_REF" --target-size 10MB --quality balanced --yes --wait --json
deckflow app get compress "$JOB_ID" --json
```

传入不带选区的文件引用。默认在同目录创建名称带 ` compressed` 的同格式副本，可用 `--destination` 和 `--name` 指定位置及名称。输入上限 64 MiB。体积须带单位，支持 B、KB、MB、GB 和 KiB、MiB、GiB。未设目标时只使用指定档位。设置目标时从 `detail` 开始，依次尝试至指定的 `balanced`（默认）或 `small` 档，达标即止。选择 `detail` 时只尝试该档。

目标体积必须能精确换算成正整数字节。例如 `1.001MB` 等于 1,001,000 字节。源文件已达标或无法减小时，`skipped=true`，不创建副本，不收费。若生成了较小的有效副本，即使 `targetMet=false` 也会交付并结算一次处理费。核对 `quality`、`inputBytes`、`outputBytes`、`reduction_ratio` 与 `chargedUnits`。服务检查 PDF 页数、尺寸及页面内容流是否存在，还会比对 PPTX 幻灯片、母版、版式和关系文件。重要图表仍需目视核对。

## 预检、恢复与权限

先用 `--dry-run --json` 核对 `data.ready`、`reason`、`entries`、`target` 和 `cost`。预检不提交任务。可将 `data.action_id` 作为 `--plan` 传回相同请求，来源快照或请求条件改变时须重新预检。需要可重试的执行时，指定 8–128 个字符的 `--idempotency-key`，同键仅重试原请求。默认返回 `job_id`，可用对应查询命令跟进。等待超时不代表任务取消。

需要读到每份原件、目标目录可创建，执行还需可写凭据。只读 API Key 可以预检，服务返回 `ready=false` 和 `reason=read_only_key`。预检不会预留权限、容量或费用。执行时服务再次校验版本与权限。权限变化、存储限制、源文件不可用或处理节点离线均可能阻止交付。失败时先按任务 ID 查询，避免用新键重复提交。

### 提交结果不确定时

对打包、解包和压缩，CLI 在确认后、提交前将恢复记录保存到 `~/.deckflow/recovery/<uuid>.json`。成功时从 `data.recovery_file` 取路径，提交或等待异常时查看 `error.details.recovery_file`。需要在进程退出前留存路径时，加 `--verbose` 捕获标准错误里的 `recovery_file=` 行。写入记录失败时，CLI 停止提交。预检不会创建记录。

```sh
deckflow recover "$RECOVERY_FILE" --ws "$WORKSPACE_ID" --json
```

此命令只核对这一笔任务的状态和处理费用，不提交、重试或下载。恢复记录包含服务实例摘要、空间和创建者 ID、操作类型、阶段，以及绑定幂等键、输入版本和参数的请求摘要。记录不包含登录凭据、原始幂等键、路径或文件内容。请只向获准查询的人传递记录，保留原实例和空间配置。

| 结果 | 下一步 |
| --- | --- |
| `submission_status=not_submitted` | 该次执行在发出请求前停止。核对请求与权限后再决定是否提交。 |
| `submission_status=unconfirmed` | 暂时没有匹配记录，提交可能仍在途中。稍后用同一记录复查，避免重发。 |
| `status=queued`、`running` 或 `cancelRequested` | 等待后再次查询。等待超时不会取消任务。 |
| `status=succeeded` | 用原用户的 `job_id` 查询交付物。核对目标大小与实际处理费用。 |
| `status=failed`、`cancelled` 或 `partial_failed` | 先检查失败原因与已交付部分。无权读取产物不能据此判断任务失败。 |

`billing_status` 为 `charged` 或 `not_charged` 时，`charged_units` 给出已核对的处理费。若为 `unknown`，本次无法确认金额，不能当作零费用。按 `next_step` 提示复查或请管理员核账。旧服务没有 `library.archiveLookup` 时，保留记录并核对服务版本。若已取得任务 ID，可沿用原查询命令。

原用户可用另一台设备上的独立凭据查询，原空间成员关系必须有效。退出空间后重新加入无法恢复旧身份。同空间当前所有者、`leader` 或 `manager` 以登录凭据代查时，即使原用户已经离开也可核账。API Key 仅能核对自己的任务。服务端对代查保留脱敏审计。恢复命令不展示文件名、路径、产物或链接，读取产物需另行验证权限。
