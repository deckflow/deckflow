# v0.3 迁移与能力缺口

**中文** | [English](migration-v03.en.md)

未设置语言的现有用户将自动读取系统语言。使用 `deckflow config set lang zh` 固定中文，`en` 固定英文，`auto` 恢复自动检测；凭据和默认空间均保留。

本次直接切换命令契约，不提供旧业务别名。登录凭据及用户默认空间保留。

## 从旧 npm 包迁移

旧包 `@deckflow/cli`、`@deckflow/deckflow-cli` 和新包 `deckflow` 都提供全局命令 `deckflow`。在同一 npm global prefix 中直接安装新包可能报 `EEXIST`；先卸载旧包，再安装新包：

```sh
npm uninstall -g @deckflow/cli @deckflow/deckflow-cli
npm install -g deckflow --registry=https://registry.npmjs.org
deckflow --version
```

两步应使用同一个 Node/npm 环境及 global prefix。无需删除 `~/.deckflow/credentials`；包卸载和凭据清理是独立操作。

| 旧入口                         | 新入口                            |
| ------------------------------ | --------------------------------- |
| space list/get/use             | ws ls/info/use                    |
| file list/get、folder list/get | ls/info                           |
| upload / download              | put LOCAL DEST / get SOURCE LOCAL |
| folder create                  | mkdir PATH                        |
| file move/update --name        | mv SOURCE DEST                    |
| file delete、folder delete     | trash TARGET                      |
| file convert                   | app convert；默认不创建受管文件   |
| revision list/restore          | version ls/restore                |
| usage                          | ws usage/quota/balance            |
| open 文件                      | open FILE                         |

旧 api/action 入口已移除。`--space` 改为 `--ws`，`DECKFLOW_SPACE` 改为 `DECKFLOW_WORKSPACE`，timeout 改为整数秒。除 `share` 外，JSON 失败从 stderr 移到 stdout，并使用 ok/error/meta envelope；旧退出码映射不再适用。

后续验收：回收站的跨端部署、恢复保真与 30 天清理；原子覆盖及移动并改名；跨文件目录名称唯一约束；空间 slug/创建/删除/统计；lexical/hybrid 控制；问答会话；完整缓存文本接口；任务列表及取消；媒体处理和结构化 Office API。

当前 SDK 源生成存在上游 embed.query 类型问题；本地适配使用已有 dist-sdk，方法清单从实际安装 SDK 的运行时和声明交集生成。升级 SDK 时必须重新运行 contracts/typecheck/test/pack:check。不得跳过类型检查发布。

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

发布前运行 `pnpm ci:check`。安装包验证直接检查打包后的根帮助（含 trash、不含旧 rm），并记录源码提交、工作区是否有未提交改动、CLI 与归档的 SHA-256；有未提交改动的记录不能作为某个提交的可复现发布证明。

### 复现旧版安装包

本地 CLI 标签 `v0.5.0`（`09764f16492325db7b0dda982bd1b88d190cbb24`）搭配 DeckBase `33e9119fb2c9577ea976f77a87008c36c957935e`，重建的归档与公开的 `@deckflow/deckflow-cli@0.5.0` 逐字节一致。先从该 DeckBase 提交构建 SDK，使用该 SDK 和锁文件安装 CLI 依赖，再执行 `pnpm build` 和 `pnpm pack`。验证环境使用 Node 24.14.1、pnpm 11.21.0 和 esbuild 0.28.2。核验时 GitHub 尚无该标签。

- `deckflow-deckflow-cli-0.5.0.tgz` SHA-256 `1cc47d7c8174822873dc856a5f407e0d0aef1e908abf02bc0326f82ed26d0298`
- `dist/cli.js` SHA-256 `6fe94b1a43f9ac18e30226ad20723e1e3fda06f81c604077a32f7d15b19d59f6`

## 命令迁移

将 `ops convert`、`ops render`、`ops capabilities` 分别迁至 `app convert`、`app render`、`app capabilities`。指定应用 ID 时仍查询该应用。文档链接请使用 `open FILE`。原 `ws rm ID --confirm ID` 脚本须追加 `--yes`。只传一项确认会失败，两项都不传时仅预检。
