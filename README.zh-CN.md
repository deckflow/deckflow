# DeckFlow

[English](https://github.com/deckflow/deckflow/blob/main/README.md) | **简体中文**

在云端工作空间查找文件、读取预览、管理版本和跟踪处理任务。在终端或 CI 中使用 DeckFlow CLI，应用中使用 JavaScript 和 TypeScript SDK，Agent 可直接使用任务 Skill。本仓库维护工作空间客户端，云端服务单独运行。

[CLI 源码](https://github.com/deckflow/deckflow/tree/main/packages/cli) · [文件查找 Skill](https://github.com/deckflow/deckflow/blob/main/skills/deckflow-find-file/SKILL.md) · [JavaScript 与 TypeScript SDK](https://github.com/deckflow/deckflow/tree/main/packages/sdk#quick-start) · [npm 版本](https://www.npmjs.com/package/deckflow?activeTab=versions) · [反馈问题](https://github.com/deckflow/deckflow/issues)

访问工作空间需要授权，搜索会发送查询内容，上传会发送文件，处理任务可能消耗额度。需要在本地处理时，可用 [DeckProbe](https://github.com/deckflow/deckprobe) 检查文件，用 [DeckUse](https://github.com/deckflow/deckuse) 编辑 Office 文档。

## 快速开始

需要 Node.js 18.17 或更高版本。安装包已内置 SDK。以下检查无需登录。

```sh
npm install -g deckflow --registry=https://registry.npmjs.org
deckflow --version
deckflow --help
deckflow --no-input --json config get lang
```

最后一条命令应返回 `ok: true`，且 `data.key` 为 `lang`。源码与公共 npm 的版本可能不同。请用 `deckflow --help` 核对当前版本支持的命令。若同名命令已被旧包占用，参阅[迁移说明](https://github.com/deckflow/deckflow/blob/main/docs/migration-v03.md)。

直接运行 `deckflow` 可查看 API 实例、当前工作空间和建议的下一步命令。脚本可从 `deckflow --json` 读取 `data.status` 和 `data.next_commands`。入口只读取本地配置。需要向服务端验证凭据时，请运行 `deckflow auth status --json`。

### 只读查询

按[认证指南](https://github.com/deckflow/deckflow/blob/main/docs/auth-and-workspaces.md)登录。自动化环境通过受保护的环境变量提供 `DECKFLOW_API_URL` 和 `DECKFLOW_TOKEN`。先列出工作空间，再用获授权的 ID 设置 `DECKFLOW_WORKSPACE`，执行第二条命令。

```sh
deckflow --no-input --json ws ls
deckflow --ws "$DECKFLOW_WORKSPACE" --no-input --json find --name '*.pptx' --limit 5
```

结果为空也可能是正常查询。失败时检查退出码和 `error.code`，缺少授权时停止。向 [GitHub Issues](https://github.com/deckflow/deckflow/issues) 反馈时移除凭证、签名链接和私人文件名。

## 选择接入方式

| 任务                             | 入口                                                                                                                    | 使用条件                                                                                      |
| -------------------------------- | ----------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------- |
| 在终端或 CI 中查询文件           | [CLI 自动化](https://github.com/deckflow/deckflow/blob/main/docs/automation.md)                                         | 使用 `--no-input --json`，检查退出码和 `ok`。                                                 |
| 在应用中浏览文件、上传和接收事件 | [`@deckflow/sdk`](https://github.com/deckflow/deckflow/blob/main/packages/sdk/README-zh-CN.md)                          | 提供服务地址和授权。长期密钥仅存放在服务端。                                                  |
| 让 Agent 查找、阅读、整理、处理、临时分享文件或管理成员访问 | [任务清单](https://github.com/deckflow/deckflow/blob/main/skills/README.md) | 通过 `npx skills add deckflow/deckflow --list` 查看任务。执行变更前核对权限与费用。 |
| 通过远程 MCP 操作演示文稿        | [远程 MCP](#远程-mcp)                                                                                                    | 选择 HTTP 端点，通过 OAuth 授权，发送文档前用 `tools/list` 核对工具。                        |

### 可选的 GitHub Packages 渠道

仅当使用 GitHub Packages 时才安装 `@deckflow/deckflow-cli`。两个渠道都提供 `deckflow` 命令，同一个全局安装目录只选一个渠道。使用 GitHub Packages 时，在用户级 `.npmrc` 中配置读取权限，通过环境变量注入 GitHub 凭据。

```ini
@deckflow:registry=https://npm.pkg.github.com
//npm.pkg.github.com/:_authToken=${GITHUB_PACKAGES_TOKEN}
```

```sh
npm install -g @deckflow/deckflow-cli
```

## 远程 MCP

在支持 HTTP 的 MCP 客户端中直接添加一个[服务端点](https://docs.deckflow.com/platform/mcp/overview)，无需安装 npm 包或运行本地服务。工作空间检索使用 CLI 或 SDK。

| 任务 | 服务地址 | 核对工具 |
| --- | --- | --- |
| 检查演示文稿 | `https://mcp.deckflow.com/v1/pptx` | `inspect_pptx` |
| 将 HTML 转为幻灯片 | `https://mcp.deckflow.com/v1/html2pptx` | `html_to_pptx` |
| 转换文件或识别文字 | `https://mcp.deckflow.com/v1/tools` | `convert_file` 或 `ocr_image` |

在 Claude Code 中可以这样添加演示文稿工具。

```sh
claude mcp add --transport http deckflow-pptx https://mcp.deckflow.com/v1/pptx
```

在客户端完成 OAuth 授权，调用 `tools/list` 并确认可以找到 `inspect_pptx`。检查工具列表无需上传文档。若未找到工具，先检查端点和授权。实际处理时会向云端发送内容，并可能消耗额度。提交文件或链接前请确认权限和费用。

## 界面语言

默认自动检测系统语言；中文系统使用简体中文，其他不支持的语言回退英文。

```sh
deckflow config set lang zh
deckflow config set lang en
deckflow config set lang auto
deckflow --lang en --help
```

优先级：`--lang` → `DECKFLOW_LANG` → 已保存的 `lang` → 系统语言。任一层显式设置 `auto` 时直接读取系统语言。系统检测识别 `LANGUAGE`、`LC_ALL`、`LC_MESSAGES`、`LANG`，缺失时读取 Intl 默认 locale；`C/POSIX` 使用英文。语言设置无需登录或配置服务端。命令名、参数名、错误码及 JSON 字段保持固定；CLI 生成的错误说明和提示跟随语言，用户内容及服务端原始原因保持原文。本地授权回调页跟随 CLI，授权网页有独立的语言设置。

## 登录和上传

默认 API 为 `https://app.deckflow.com/v1`，Web 为 `https://app.deckflow.com`。使用官方服务时跳过下面两条配置命令。使用私有服务时，向管理员核对两个地址后再配置。示例会创建文件夹并上传文件，请使用已获授权的测试空间和示例 PDF。

```sh
deckflow config set apiUrl "${DECKFLOW_API_URL:?Set DECKFLOW_API_URL}"
deckflow config set webUrl "${DECKFLOW_WEB_URL:?Set DECKFLOW_WEB_URL}"
deckflow auth login
deckflow ws ls
deckflow ws use WORKSPACE_ID
deckflow mkdir /Reports
deckflow put ./report.pdf /Reports/report.pdf
deckflow ls /Reports --json
deckflow get id:FILE_ID ./downloaded-report.pdf
deckflow open id:FILE_ID
```

将 `WORKSPACE_ID`、`FILE_ID` 替换为实际 ID。`ws use` 会保存默认工作空间，后续命令可省略 `--ws`。需要临时切换时使用：

```sh
deckflow ls / --ws OTHER_WORKSPACE_ID --json
```

工作空间优先级为 `--ws` → `DECKFLOW_WORKSPACE` → 已保存的用户默认值。临时覆盖不修改默认配置。没有任何选择时先登录。只有一个可用空间时，CLI 只在本次调用中使用它。零个、多个候选或列表不完整时返回 `WORKSPACE_REQUIRED`。默认空间失权时返回 `WORKSPACE_UNAVAILABLE`，在写入前停止。

主要命令入口：

- 诊断：`doctor --json` 检查配置、凭据来源、只读 API 和选定空间，不修改本地状态。
- 对象管理：`ls/info/mkdir/new/put/get/cp/mv/trash`；`cat` 按版本和位置读取原文、已有解析正文或大纲，见[读取示例](docs/commands.md#读取与保存已有内容)，`view` 读取已有预览；`get/cat/view` 均支持 `--revision <id>` 读取历史版本。
- 参阅[文档发现](docs/discovery.md)、[预览](docs/view.md)、[打包与压缩](docs/archive.md)及[批量整理](docs/batch.md)。
- 用 `find` 查属性，`grep` 查原文，`search` 默认按关键词排序。语义检索加 `--mode semantic`，混合检索加 `--mode hybrid`。`ask` 单独生成回答。[查看器链接](docs/open.md) 固定版本，访问时须登录。
- 工作空间：`ws`；文件处理：`app`；任务查询：`jobs`；版本历史：`version`。
- 结构化文件：`pptx/docx` 提供能力查询，深度结构读取和编辑尚未实现。

后端未提供的功能会明确返回 `NOT_IMPLEMENTED` 或 `UNSUPPORTED_OPERATION`。用 `trash` 移入废纸篓，永久删除须使用 `trash delete` 并指定 `--yes`。`app` 默认返回处理产物，指定 `--output` 才创建受管文件。完整支持范围见命令参考。

使用 `app` 管理应用任务，`page` 管理分享页，`album` 管理工作区专辑。专辑草稿创建与退订限制、Bash 和 Zsh 补全安装见[命令参考](https://github.com/deckflow/deckflow/blob/main/docs/commands.md)。

```sh
deckflow share /Reports/report.pdf "客户 A" --ttl 3h
deckflow page create "AI Research"
deckflow album ls
```

业务和配置命令通过 `--json` 返回成功或失败对象。`help`、`--help` 和 `--version` 即使带有 `--json` 也输出纯文本。JSON 结果写入 stdout。`share --json` 失败时只向 stderr 输出错误对象，stdout 为空。Agent 和 CI 可使用 `--no-input --json`，并通过 `ok`、`error.code` 和退出码判断结果。

`doctor --json` 返回完整的[诊断报告](https://github.com/deckflow/deckflow/blob/main/docs/commands.md#配置与连接诊断)时，`ok: true` 表示诊断已完成。请检查 `data.healthy` 和 `data.exit_code`。有检查失败或跳过时，进程退出码为 1。

`deckflow auth login` 默认通过浏览器一次确认，签发独立的工作空间读写 CLI Token，默认有效期 30 天，可用 `auth logout --revoke` 单独撤销，不复用或退出浏览器会话。显式导入使用 `auth login --with-token`，`--token-stdin` 保留为别名。`DECKFLOW_TOKEN` 仅覆盖当前环境，不会自动保存；登录或切换前应清除该变量。使用 `auth accounts` 与 `auth switch --user ACCOUNT_ID` 管理按 API 实例隔离的账号。参见[认证与迁移说明](https://github.com/deckflow/deckflow/blob/main/docs/auth-and-workspaces.md)。

- [v0.3 迁移说明](https://github.com/deckflow/deckflow/blob/main/docs/migration-v03.md)
- [命令参考与支持矩阵](https://github.com/deckflow/deckflow/blob/main/docs/commands.md)
- [在命令之间复用文档版本和页码](https://github.com/deckflow/deckflow/blob/main/docs/references.md)
- [认证与工作空间](https://github.com/deckflow/deckflow/blob/main/docs/auth-and-workspaces.md)
- [Agent 与 CI](https://github.com/deckflow/deckflow/blob/main/docs/automation.md)

## 本地开发

使用 Node.js 24 和 `package.json` 中指定的 pnpm 版本。CLI 构建会打入[主仓中的 SDK](https://github.com/deckflow/deckflow/tree/main/packages/sdk)。

```sh
pnpm install --frozen-lockfile
pnpm ci:check
node packages/cli/dist/cli.js --help
pnpm pack:cli
```

[贡献指南](https://github.com/deckflow/deckflow/blob/main/CONTRIBUTING.md) 介绍了双渠道验包、[标签发布流程](https://github.com/deckflow/deckflow/blob/main/.github/workflows/npm-publish.yml)及手动发布方式。

## 许可证

CLI 采用 [MIT 许可证](https://github.com/deckflow/deckflow/blob/main/LICENSE)。[SDK 清单](https://github.com/deckflow/deckflow/blob/main/packages/sdk/package.json) 沿用 `UNLICENSED` 标记。
