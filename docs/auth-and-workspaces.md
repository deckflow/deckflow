# 认证与工作空间

**中文** | [English](auth-and-workspaces.en.md)

语言偏好同样保存在用户配置中，登录和退出不会清除。无需登录即可使用 `config set lang en|zh|auto`；`--lang` 和 `DECKFLOW_LANG` 可临时覆盖。本地授权回调页跟随 CLI，授权网站使用独立网页语言设置。

沿用 `~/.deckflow/credentials`，权限 0600；凭据绑定 API 地址。API Key 不会出现在正常诊断中。

单次调用可用 `--api-url` 和 `--web-url`。每个地址依次取命令行参数、对应环境变量（`DECKFLOW_API_URL` 或 `DECKFLOW_WEB_URL`）、保存的配置和官方默认值。Web 配置按 API 实例保存。私有 API 的浏览器登录和 `open` 需要指定对应的 Web 地址。显式传空或无效地址会报错，断网不会切换到其他服务。用 `deckflow doctor --json` 检查来源。帮助、`capabilities` 和 `schema` 可离线查看。

默认 API 为 `https://app.deckflow.com/v1`，Web 为 `https://app.deckflow.com`。使用官方服务时跳过下面两条配置命令。使用私有服务时，向管理员核对两个地址后再配置。

```sh
deckflow config set apiUrl "${DECKFLOW_API_URL:?Set DECKFLOW_API_URL}"
deckflow config set webUrl "${DECKFLOW_WEB_URL:?Set DECKFLOW_WEB_URL}"
deckflow auth login
deckflow config get space
deckflow ls /
```

在网页授权时选择首选空间，CLI 会把兑换响应中的 `preferredSpaceId` 和凭据一起保存，并在终端显示本地默认空间 ID。未选择时保留该账号已有的默认空间。仅当旧服务端没有返回这个字段时，CLI 才调用 `user.self` 查询。若仍未设置，可用 `deckflow ws ls` 查看可选空间，再用 `deckflow ws use WORKSPACE_ID` 选定一个。

默认工作空间按 API 实例和账号分别保存。浏览器登录或导入凭据时，非空的 `preferredSpaceId` 只更新该账号的默认值。环境令牌与本地活动凭据不同时使用独立默认值。旧版全局默认值仅在已保存凭据能确定唯一归属时迁移。归属不明时请用 `deckflow ws use WORKSPACE_ID` 重新选择，用 `deckflow config get space` 查看当前账号的默认值。

`--ws` 是可选参数。也可运行 `deckflow ws use WORKSPACE_ID` 保存默认值，后续可直接运行 `deckflow ls /`、`deckflow put ./file.txt /file.txt` 等命令。只有需要临时切换空间时才传 `--ws`；显式参数不会修改已保存的默认值。没有任何选择时先登录。只有一个可用空间时，CLI 只在本次调用中使用它。零个、多个候选或列表不完整时返回 `WORKSPACE_REQUIRED`。默认空间失权时返回 `WORKSPACE_UNAVAILABLE`，在写入前停止。 可从 `error.details.candidates` 核对空间 ID、名称和角色，再用 `--ws` 指定。

`ws edit WORKSPACE_ID --name NAME` 的位置参数与各次显式 `--ws` 必须一致，空间 ID 最多 25 个字符。名称长度为 1–64 个 Unicode 码点，至少含一个非空白字符，首尾空白按主站规则去除。预检与执行都在本地检查，预检的 `unverified` 列出仍待确认的权限、目标状态和费用。`auth logout --revoke --dry-run` 同样检查环境身份、活动凭据和凭据类型，不会撤销凭据。

优先级：`--ws` → `DECKFLOW_WORKSPACE` → 用户默认空间。旧 `--space`、`DECKFLOW_SPACE`、`.deckflow.json` 和 `space use --local` 已移除。显示名称不作为 slug；当前接口以稳定空间 ID 使用。

## 登录、账号与迁移

```sh
deckflow auth login
deckflow auth login --no-browser
cat /secure/path/key | deckflow auth login --with-token
deckflow auth accounts
deckflow auth switch --user ACCOUNT_ID
deckflow auth status --json
deckflow auth logout --revoke
```

`auth status --json` 中的 `data.account_id` 是可传给 `auth switch --user` 的本地活动账号 ID，环境令牌生效时为 null。`data.user.id` 表示服务端用户 ID（若可获取）。切换时精确匹配的账号 ID 优先于显示名称。

默认只需在已登录的浏览器确认一次；授权页显示账号和工作空间读写范围。后端签发独立 CLI Token，默认 30 天有效，不复用浏览器会话；有效权限仍取决于实时工作空间角色。到期或撤销后重新运行 `auth login`，不自动续期，也不影响浏览器会话。`auth logout` 只移除本地活动账号；`--revoke` 先撤销当前 Token，API Key 应在 WebUI Key 管理页撤销。显式导入的历史 Token 仍遵循原发行方的期限与撤销语义。

`--with-token` 从标准输入显式导入已有 API Key 或适用 Token；`--token-stdin` 是兼容别名。`--mode` 已弃用：`--mode token` 提示弃用后使用专用 Token 流程；`--mode apikey` 提示迁移并拒绝执行，不能静默改变类型或权限。旧脚本改为 `--with-token`，已有 Key 的权限不会自动提升。浏览器登录要求工作空间服务和授权页支持签发 CLI 专用 Token。CLI 会拒绝旧版共享浏览器 Token 的响应。

业务与状态优先使用 `DECKFLOW_TOKEN`，其次本地活动账号。环境凭据不会隐式导入；设置该变量时 `auth login` 和 `auth switch` 明确拒绝并提示清除覆盖，保留本地凭据。`auth status` 展示实际账号、API 实例、来源与可取得的到期时间，不输出凭据。账号在权限为 0600 的 credentials 文件中按 API 实例保存，原有配置和旧单账号凭据兼容保留；首次保存新账号时迁移旧凭据，API A 的切换不影响 API B。

CLI 监听随机 loopback 端口并校验 state/Host，回调后兑换，不轮询。`--no-browser` 只显示链接；Ctrl+C、SIGTERM 或超时取消交接并关闭监听，失败保留原活动凭据。远端终端可转发回调端口，或显式标准输入导入。令牌到期与工作空间只读拒绝是不同错误，不会自动绕过服务端授权。

## API Key 与命令兼容性

工作空间的 `leader` 等角色不代表 API Key 可调用所有接口。`ws members` 使用 `space.users`；`ws usage`、`ws quota`、`ws balance` 使用 `billing.detail`，能否用 API Key 调用取决于部署的服务端允许列表。部分部署会拒绝这些 API Key 请求，即使同一密钥能正常执行 `ws info`。

遇到 HTTP 403 时，检查 JSON 的 `error.details.server_reason`：`API key is not allowed for this method` 表示该接口不接受当前凭据类型；普通授权拒绝则需检查账号权限或 API Key 的 scope。前者需要服务端支持该接口的凭据类型，提升工作空间角色不会解除接口级限制。CLI 保留服务器原因，不会绕过其授权规则。

## 删除空间

仅当前创始人可以执行。先运行 `deckflow ws rm <workspace>` 预检。检查通过后加 `--confirm <workspace> --yes` 申请删除。若有充值余额或预付期限，须明确传入 `--waive-units <rechargeUnits>` 和相应的 `--waive-plan-end <planEnd>`，表示放弃这些权益。自动续费须先关闭。可用 `--idempotency-key <key>` 重试同一申请。仅当响应为 pending_deletion 时才进入 30 天等待期。

运行 `deckflow ws deletion-status <workspace>` 查询。在清理开始前可运行 `deckflow ws cancel-deletion <workspace> <request-id>` 撤销。回收站文件自移入起满 30 天独立清理。

预检结果包含 `can_delete`。提交时服务端重新检查阻断项。存在阻断时，CLI 非零退出并返回 `WORKSPACE_DELETE_BLOCKED` 和 `error.details.blockers`。响应未确认待删除申请及期限时，重试前先查询进度。显式 `--ws` 与目标冲突时本地拒绝。
