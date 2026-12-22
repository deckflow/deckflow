# v0.3 迁移与能力缺口

**中文** | [English](migration-v03.en.md)

未设置语言的现有用户将自动读取系统语言。使用 `deckflow config set lang zh` 固定中文，`en` 固定英文，`auto` 恢复自动检测；凭据和默认空间均保留。

本次直接切换命令契约，不提供旧业务别名。登录凭据及用户默认空间保留。

## 从旧 npm 包迁移

公共 npm 包名为 `deckflow`。旧包 `@deckflow/cli` 和 GitHub Packages 包 `@deckflow/deckflow-cli` 都可能占用同一个全局命令。先检查安装记录。

```sh
npm ls -g --depth=0
```

切换渠道时，只卸载实际占用命令的旧包，例如 `npm uninstall -g @deckflow/cli` 或 `npm uninstall -g @deckflow/deckflow-cli`。然后安装公共 npm 包。

```sh
npm install -g deckflow --registry=https://registry.npmjs.org
deckflow --version
deckflow --help
deckflow --no-input --json config get lang
```

两步应使用同一个 Node/npm 环境及 global prefix。无需删除 `~/.deckflow/credentials`；包卸载和凭据清理是独立操作。

| 旧入口                         | 新入口                                           |
| ------------------------------ | ------------------------------------------------ |
| space list/get/use             | ws ls/info/use                                   |
| file list/get、folder list/get | ls/info                                          |
| upload / download              | put LOCAL DEST / get SOURCE LOCAL                |
| folder create                  | mkdir PATH                                       |
| file move/update --name        | mv SOURCE DEST                                   |
| file delete、folder delete     | rm TARGET（移入回收站）；加 --permanent 永久删除 |
| file convert                   | ops convert；默认不创建受管文件                  |
| revision list/restore          | version ls/restore                               |
| usage                          | ws usage/quota/balance                           |
| open 文件                      | view FILE --url                                  |

旧 api/action 入口已移除。`--space` 改为 `--ws`，`DECKFLOW_SPACE` 改为 `DECKFLOW_WORKSPACE`，timeout 改为整数秒。除 `share` 外，JSON 失败从 stderr 移到 stdout，并使用 ok/error/meta envelope；旧退出码映射不再适用。

后端后续工作：原子覆盖及移动并改名；跨文件目录名称唯一约束；空间 slug/创建/删除/统计；lexical/hybrid 控制；问答会话；完整缓存文本接口；任务列表及取消；媒体处理和结构化 Office API。

构建从主仓内 `@deckflow/sdk` 的类型声明及运行时代码生成方法清单。升级 SDK 后运行 `pnpm ci:check`。

## 分享命令迁移

旧命令直接报错并提示迁移。升级前请更新脚本。文档 ID 若与旧子命令同名，例如 `list`，请显式写成 `id:list`。

| 旧命令                                                                     | 新命令                                     |
| -------------------------------------------------------------------------- | ------------------------------------------ |
| `tool …`                                                                   | `app …`                                    |
| `temp-link create DOC --ttl 3 --allow-download true --allow-feedback true` | `share DOC --ttl 3h --download --feedback` |
| `share list/get`                                                           | `page ls/info`                             |
| `share create --title TITLE`                                               | `page create TITLE`                        |
| `share update/revoke`                                                      | `page edit/unpublish`                      |
| `share open/delete/item`                                                   | `page open/delete/item`                    |

单条链接管理请使用 Web。**切勿把旧的单条删除直接替换成 `share DOC --off`。** 该操作会关闭此文档的所有有效临时链接，包括 Web 创建的链接。专辑支持范围与补全安装见[命令参考](commands.md)。
