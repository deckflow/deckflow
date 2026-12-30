# Agent 与 CI

**中文** | [English](automation.en.md)

已知授权空间和命令时直接执行。只缺参数时先看 `deckflow find --help` 或[单命令契约](manifest.md) `deckflow schema find --compact --json`。查文件属性用 `find`，排序检索当前版用 `search`，固定版本核对原文用 `grep --literal`。查看页图用 `view`，获取同一位置的链接用 `open`。保留命中引用中的版本、选区和实例。

按[查找文件的 Skill](https://github.com/deckflow/deckflow/blob/main/skills/deckflow-find-file/SKILL.md) 操作且工作区尚未确定时，先查看可用空间。在运行第二条命令之前，设置已授权的 `DECKFLOW_WORKSPACE`。

```sh
deckflow --no-input --json ws ls
deckflow --ws "$DECKFLOW_WORKSPACE" --no-input --json find --name '*.pptx' --limit 5
```

可设置 `DECKFLOW_LANG=en` 或传入 `--lang en` 固定诊断语言。CLI 生成的 message 和重试说明随语言变化；JSON 字段、错误码、协议枚举和服务端原始原因保持固定。

注入 `DECKFLOW_API_URL`、`DECKFLOW_TOKEN`、`DECKFLOW_WORKSPACE`，并使用 `--no-input --json`。并行 Agent 推荐显式使用 `--ws`。

远程写入前，用 `--dry-run --json` 核对 `data.instance`、`workspace_id`、`target`、`impact`、`cost` 和 `unverified`。支持 `--plan` 的单项命令使用本次预检返回的 `action_id`。切换实例、凭据或目标后请重新预检，旧版本返回的服务端计划 ID 也需更新。批量操作继续使用 `batch` 返回的 `plan_id`。应用预检仅核对文件路径与参数，执行时才会读取并上传本地文件。

业务和配置命令通过 `--json` 返回成功或失败对象。`help`、`--help` 和 `--version` 即使带有 `--json` 也输出纯文本。JSON 结果写入 stdout 并以换行结尾。唯一例外是 `share --json` 失败，此时错误对象写入 stderr，stdout 为空。诊断也写入 stderr，解析该流时请关闭 `--verbose`。

用 `data.operation` 区分 `temporaryLink.list`、`temporaryLink.create` 和 `temporaryLink.disable`。查询返回 `items`。创建返回 `id`、`doc_id`、`url`、`expires_at`、`label`、`allow_download` 和 `allow_feedback`。相同有效名称和策略可重试，原链接不续期。撤销返回 `scope` 和 `deleted_count`，重试单条时按 `--id` 精确选择。多条请核对[预检范围](sharing.md)，再带上 `--plan` 和 `--yes`。

```json
{
  "ok": true,
  "data": { "items": [], "next_cursor": null },
  "meta": { "request_id": "uuid" }
}
```

```json
{
  "ok": false,
  "error": {
    "code": "WORKSPACE_REQUIRED",
    "message": "请选择工作空间",
    "details": {},
    "retryable": false
  },
  "meta": { "request_id": "uuid" }
}
```

[进程退出码](manifest.md)由 `schema` 的 `data.exit_codes` 提供。0 表示成功，1 表示内部错误或诊断不健康，2 表示用法有误或不支持，3 表示认证或权限问题，4 表示不存在或冲突，5 表示后端、任务、网络或额度失败。10 表示批量操作部分成功，或多文件读取有已交付结果且存在失败或缺页。全部读取失败时，退出码取首个错误。请逐项检查状态和缺页。`doctor --json` 返回完整的[诊断报告](commands.md#配置与连接诊断)时，`ok: true` 表示诊断已完成。请检查 `data.healthy` 和 `data.exit_code`。有检查失败或跳过时，进程退出码为 1。

遇到 HTTP 429（`RATE_LIMITED`）时，CLI 将有效的 `Retry-After` 响应头换算成至少需要等待的整秒数，写入 `error.details.retry_after_seconds`。没有该字段时请退避等待。`error.details.retry_action` 为 `retry_read` 时，等待后可重试该读取请求。为 `check_status` 时，提交状态未知，`error.retryable` 为 false。请先核对操作结果，确需重试时沿用原参数和原有的幂等键。

```sh
deckflow ls / --json --no-input
deckflow trash /Reports/old.pdf --dry-run --json
deckflow trash /Reports/old.pdf --yes --json
deckflow jobs status JOB_HANDLE --json
```

处理超时不会取消服务器任务。保留返回的任务句柄查询 status/result。旧转换恢复不自动继续创建受管文件。

新上传须通过 `put LOCAL DEST` 指定来源和目标。使用 `put --resume OPERATION_ID` 恢复已保存的上传时，CLI 会核验原 API、工作空间、凭据和本地文件指纹。恢复时不能传入路径参数、`--force`、`--if-version` 或 `--idempotency-key`。

`grep` 使用服务端 RE2：扫描预算 2000 个候选片段、64 MiB、3 秒，最多 1000 命中；最终覆盖状态与警告保留在 provenance。`search` 默认按关键词检索。语义和混合模式用 `--mode semantic` 和 `--mode hybrid`。ask 可能计费，使用 `--idempotency-key` 安全重放。

真实冒烟使用专用工作空间，设置 `DECKFLOW_SMOKE_SPACE` 和认证环境，先构建再运行 `cd packages/cli && node scripts/live-smoke.mjs`。脚本永久删除自己创建的资源并等待删除完成。
