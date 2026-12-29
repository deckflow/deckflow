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
| open | 输出固定版本的文档链接，不启动浏览器 |

旧 api/action 入口已移除。`--space` 改为 `--ws`，`DECKFLOW_SPACE` 改为 `DECKFLOW_WORKSPACE`，timeout 改为整数秒。除 `share` 外，JSON 失败从 stderr 移到 stdout，并使用 ok/error/meta envelope；旧退出码映射不再适用。

后续验收：回收站的跨端部署、恢复保真与 30 天清理；原子覆盖及移动并改名；跨文件目录名称唯一约束；空间 slug/创建/删除/统计；lexical/hybrid 控制；问答会话；完整缓存文本接口；任务列表及取消；媒体处理和结构化 Office API。

构建从主仓内 `@deckflow/sdk` 的类型声明及运行时代码生成方法清单。升级 SDK 后运行 `pnpm ci:check`。

## 分享命令迁移

旧命令直接报错并提示迁移。升级前请更新脚本。文档 ID 若与旧子命令同名，例如 `list`，请显式写成 `id:list`。

| 旧命令                                                                     | 新命令                                     |
| -------------------------------------------------------------------------- | ------------------------------------------ |
| `tool …`                                                                   | `app …`                                    |
| `temp-link create DOC --ttl 3 --allow-download true --allow-feedback true` | `share DOC LABEL --ttl 3h --download --feedback` |
| `share list/get`                                                           | `page ls/info`                             |
| `share create --title TITLE`                                               | `page create TITLE`                        |
| `share update/revoke`                                                      | `page edit/unpublish`                      |
| `share open/delete/item`                                                   | `page open/delete/item`                    |

`share DOC` 改为查询，创建时必须提供名称。单条删除改用 `share DOC --off --id LINK_ID`。不指定选择条件时 `--off` 覆盖本人创建的有效链接。文档管理者使用 `--all` 才包含其他创建者。详见[文档临时链接](sharing.md)和[命令参考](commands.md)。

发布前运行 `pnpm ci:check`。安装包验证直接检查打包后的根帮助（含 trash、不含旧 rm），并记录源码提交、工作区是否有未提交改动、CLI 与归档的 SHA-256；有未提交改动的记录不能作为某个提交的可复现发布证明。

### 复现旧版安装包

本地 CLI 标签 `v0.5.0`（`09764f16492325db7b0dda982bd1b88d190cbb24`）搭配 deckflow `33e9119fb2c9577ea976f77a87008c36c957935e`，重建的归档与公开的 `@deckflow/deckflow-cli@0.5.0` 逐字节一致。先从该 deckflow 提交构建 SDK，使用该 SDK 和锁文件安装 CLI 依赖，再执行 `pnpm build` 和 `pnpm pack`。验证环境使用 Node 24.14.1、pnpm 11.21.0 和 esbuild 0.28.2。核验时 GitHub 尚无该标签。

- `deckflow-deckflow-cli-0.5.0.tgz` SHA-256 `1cc47d7c8174822873dc856a5f407e0d0aef1e908abf02bc0326f82ed26d0298`
- `dist/cli.js` SHA-256 `6fe94b1a43f9ac18e30226ad20723e1e3fda06f81c604077a32f7d15b19d59f6`

## 命令迁移

将 `ops convert`、`ops render`、`ops capabilities` 分别迁至 `app convert`、`app render`、`app capabilities`。指定应用 ID 时仍查询该应用。文档链接请使用 `open FILE`。原 `ws rm ID --confirm ID` 脚本须追加 `--yes`。只传一项确认会失败，两项都不传时仅预检。

## 语义检索迁移

将 `deckflow seek "竞品" /Reports --limit 5` 改为 `deckflow search "竞品" /Reports --mode semantic --limit 5`。首次查询去掉旧游标。
