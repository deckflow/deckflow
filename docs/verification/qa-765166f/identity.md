# 账号与默认空间复验

使用 `765166f` 的独立安装包，在临时 HOME 下运行 54 个 CLI 进程，记录 35 次合成 API 调用。使用两名本地模拟用户、一名环境变量身份和两个可写空间。登录走实际 CLI 回环回调，由测试服务模拟用户批准。未调用真实身份提供方、现有账号或云端写入接口。

[逐次结果](identity.json)按 `label` 定位，含退出码、命令、选中空间、请求路径与实际改名记录。退出 0 的 39 次包括预检结果有误的场景，非零的 15 次也包含正确拒绝。进程数不能解释为独立任务通过数。

## P1 建议统一变更命令的空间冲突检查

全局选项和位置参数分别指向两个空间，且当前身份在两边均有管理权。下表用合成名称记录结果，每条命令均带 `--no-input --json`。

| 操作                                                              | 结果与证据                                                                                         |
| ----------------------------------------------------------------- | -------------------------------------------------------------------------------------------------- |
| `--ws alpha ws edit beta --name Renamed`                          | 退出 0，PUT 到 beta，读取 beta 确认名称已变，alpha 未变。见 `positional-edit` 与 `verify-edited`。 |
| `ws edit beta --name Trailing --ws alpha`                         | 同样写入 beta。见 `positional-edit-trailing`。                                                     |
| 用 alpha 的预检凭据执行 beta 改名                                 | 退出 4，返回 `PLAN_CHANGED`，无请求。见 `wrong-plan`。                                             |
| `--ws alpha ws members beta` 与 `--ws alpha ws rm beta --dry-run` | 均退出 2，未发送请求。                                                                             |

当自动化脚本把 `--ws alpha` 当作操作边界、位置参数来自另一个步骤时，当前行为可能修改另一个已获准的空间。预检和实际输出都标明 beta，未发现越权，问题在于不同子命令处理冲突的规则不同。[现有用例](../../../packages/cli/tests/cli.test.ts#L1032)明确允许 `info/usage/quota/use` 的位置参数优先，需保留这些兼容行为。

建议在 [ws edit 的目标解析](../../../packages/cli/src/runtime.ts#L2471)覆盖 `ctx.opts.ws` 之前复用 [checkTarget](../../../packages/cli/src/runtime.ts#L2615)。验收时覆盖前置与后置全局标志、有无预检以及同一目标。冲突的写操作和预检均应退出 2、零请求、无状态变化，单一目标和相同目标正常执行。把规则写入帮助及机器契约。

## 预检把尚未验证的参数标为已验证

- **空间改名。** 名称仅为三个空格或 65 个 ASCII 字母时，预检都退出 0 并显示 `verified: ["arguments"]`。实际执行各发出 1 次 PUT，按当前服务端名称约束返回 400，CLI 退出 2。见 `blank-*` 和 `oversize-*`。服务端接口 `src/domain/services/space/rename.ts` 要求 1 到 64 个字符且含非空白字符。建议 [CLI](../../../packages/cli/src/runtime.ts#L2500) 在构造预检前复用同等规则，固定 0、1、64、65 和纯空白字符边界，在预检与执行两条路径中各验证一次。无效输入均须本地拒绝。
- **退出并撤销。** 环境身份生效时，`auth logout --revoke --dry-run` 退出 0，实际操作在本地以 `AUTH_ENV_OVERRIDE` 退出 2。两次均未连接服务。见 `env-revoke-*` 和 `env-revoke`。建议将[环境身份和本地凭据检查](../../../packages/cli/src/commands.ts#L405)移到预检返回前，预检时仍禁止执行撤销。

## 正常路径和证据边界

- 登录新服务从兑换响应直接拿到 alpha，旧服务只多调用一次 `GET /api/user` 后保存 beta。切换预检保持原账号，切回 A 恢复 alpha，未选空间的再次登录保留原默认值。
- 默认空间失权后，列目录和创建目录均只检查空间详情，退出 3，未改用其他空间。停用空间按当前服务返回 404 时，两种设置入口均未覆盖原默认值。
- 保存 alpha 时若环境变量仍指定 beta，`ws use` 回显 alpha，下一次 `ls` 访问 beta。`config get space` 的值为 alpha，`meta.workspace_id` 为 beta。该优先级符合[文档](../../auth-and-workspaces.md)，建议在保存时提示环境变量仍然生效。
- 另行模拟服务以 HTTP 200 返回已停用空间，两种设置入口均接受该空间，下一次默认查询却被拒绝。当前服务的成员检查会先返回 404。此组只用于兼容性验证，不能据此推断已部署服务接受停用空间。

## 复跑

用 Node.js 24 在本目录执行下列脚本。脚本只监听本机回环，自动创建和清理临时目录。输出可与本轮记录逐项比较。

```sh
node identity.mjs /absolute/path/to/installed/deckflow/dist/cli.js > /tmp/deckflow-identity-retest.json
```
