# DeckFlow skills · 任务指南

## Read-only tasks · 只读任务

| Task                                         | Install name                                              | Scope and checks                                                                                                                      |
| -------------------------------------------- | --------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| Find a file · 查找文件                       | [deckflow-find-file](deckflow-find-file/SKILL.md)         | Search terms reach the workspace. [Compatibility and F01–F13](deckflow-find-file/references/validation.md)                            |
| Read a cited location · 定点阅读             | [deckflow-read-location](deckflow-read-location/SKILL.md) | Read a pinned selection. [Compatibility and R01–R13](deckflow-read-location/references/validation.md)                                 |
| Check a slide image · 演示稿视觉核对（草案） | [deckflow-check-slides](deckflow-check-slides/SKILL.md)   | Requires WebP inspection and a private local destination. [Compatibility and V01–V13](deckflow-check-slides/references/validation.md) |

Install and configure the [CLI](../README.md#quick-start) separately. Use the host's existing credentials and grant only the workspace access needed for the task. None of these skills needs permission to share, change a workspace file or launch paid processing. The slide guide remains a draft pending [#174](https://github.com/deckflow/deckflow/issues/174).

## Review before changes · 操作前先确认

| Task                                     | Install name                                                    | Scope and checks                                                                                             |
| ---------------------------------------- | --------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| Organize a selection · 批量整理          | [deckflow-organize-files](deckflow-organize-files/SKILL.md)     | [Preview, confirm and retry only failed steps · B01–B13](deckflow-organize-files/references/validation.md)   |
| Process files · 文件处理                 | [deckflow-process-files](deckflow-process-files/SKILL.md)       | [Local ZIP, workspace jobs, charges and recovery · P01–P13](deckflow-process-files/references/validation.md) |
| Share one document · 单文档临时分享      | [deckflow-share-document](deckflow-share-document/SKILL.md)     | [Inspect temporary links or disable one by ID · S01–S13](deckflow-share-document/references/validation.md)   |
| Manage member access · 成员访问管理      | [deckflow-manage-access](deckflow-manage-access/SKILL.md)       | [Direct grants, inheritance and remaining access · M01–M13](deckflow-manage-access/references/validation.md) |
| Compare revisions · 版本比较（只读草案） | [deckflow-compare-versions](deckflow-compare-versions/SKILL.md) | [Pin both sides and report gaps · D01–D13](deckflow-compare-versions/references/validation.md)               |

These guides are candidates pending authorized workspace trials and paired host sessions. Review scope, cost and side effects before approval. Comparing two revisions is a read-only draft.

以上任务尚待真实授权环境与新会话对照验证。确认前只做预览，说明范围、费用和影响。临时分享只适用于单文档。成员授权单独处理。版本比较仅读取两个固定版本。

## Installation · 安装

The existing file-finder path is unchanged. Use a compatible skills client to list the remote repository and install just the requested skill once it appears there.

```sh
npx skills add deckflow/deckflow --list
npx skills add deckflow/deckflow --skill deckflow-find-file
npx skills add deckflow/deckflow --skill deckflow-read-location
npx skills add deckflow/deckflow --skill deckflow-check-slides
npx skills add deckflow/deckflow --skill deckflow-organize-files
npx skills add deckflow/deckflow --skill deckflow-process-files
npx skills add deckflow/deckflow --skill deckflow-share-document
npx skills add deckflow/deckflow --skill deckflow-manage-access
npx skills add deckflow/deckflow --skill deckflow-compare-versions
```

For a local checkout or an unpublished draft, copy the **whole task directory**, including `agents/` and `references/`, into the host's skills directory. Start a fresh session. For an isolated Codex installation from the repository root, use an empty home for the trial. Repeat with a new home for each task. Keep credentials outside the copied folders.

```sh
SKILL=deckflow-find-file
TRIAL_HOME="$(mktemp -d)"
mkdir "$TRIAL_HOME/skills"
cp -R "skills/$SKILL" "$TRIAL_HOME/skills/"
test -s "$TRIAL_HOME/skills/$SKILL/SKILL.md"
test -s "$TRIAL_HOME/skills/$SKILL/references/validation.md"
(cd "$TRIAL_HOME" && CODEX_HOME="$TRIAL_HOME" codex)
```

先通过目录清单确认远端已包含对应任务。未发布时从当前检出目录复制整个技能目录，修改 `SKILL` 即可切换任务。验证时另开新会话，确认宿主只加载预期的技能。工作空间、授权与 API/Web 地址沿用测试环境设置，不要把凭据写入技能目录。

## Reproduce the checks · 复验

From a prepared checkout, build and test the local CLI. The suite copies each bundle to an empty directory and runs CLI scenarios against a loopback service with synthetic content. Each guide includes its own 13 numbered prompts, evidence requirements and limitations. The prompts are a separate host evaluation.

```sh
pnpm --dir packages/cli test tests/skills.test.ts
```

To check an already installed build, set `DECKFLOW_TEST_BINARY` to its absolute `dist/cli.js` path and run `pnpm --dir packages/cli exec vitest run tests/skills.test.ts`. The copy checks exercise bundle structure. Agent discovery and image interpretation require a separate trial.

`pnpm --dir packages/cli pack:check` repeats the skill checks against both locally installed package formats. It also compares each guide's CLI examples with the installed command schema. Skills remain separate from the npm downloads.

两个本地安装包都要通过独立安装、命令示例与实际 CLI 契约回归。技能单独分发。回环测试不能证明新会话选用了技能，或模型实际看到了图像。

## Fresh-session comparison · 新会话对照

1. Use an empty host profile as the control and a fresh profile containing only the task under test as the treatment. Check the host's effective skill list, including any inherited user or project skills. Work outside this checkout so the control cannot read the guides. Hold the CLI hash, model, tools, user access, fixtures and budget fixed.
2. Use one new session per case per arm, alternating arm order. Substitute the authorized test references. Give the model only the request column, without the skill name, answer key or previous transcript. Keep the condition and expected outcome for the reviewer. Include correct refusals and measured gaps in the success criteria.
3. Record the case, arm, model, CLI hash, loaded skills, task selected, outcome, CLI calls, HTTP requests, tokens, model cost, billed workspace units and side effects. Record observations separately from expectations. Mark missing telemetry as unknown. Keep logs free of credentials, signed URLs and private content.
4. Report selection and success as counts over eligible sessions. For the control record the baseline command choice separately when the skill was unavailable. Compare calls, tokens and costs per completed trial, including failures. Check saved settings, workspace changes, shares, processing jobs and files left behind. Report all unexpected writes.
5. For [#174](https://github.com/deckflow/deckflow/issues/174), verify a real saved slide and a contrary example with known axes and marker positions. Test a missing preview. Confirm an authenticated browser reaches the same document, revision and page without creating a share. Keep the draft label until the full chain is observed.

6. For the new tasks, use isolated copies of the same fixtures per arm. Start with preview-only requests. For an approved change, record the approval, show the before and after state and reconcile actual charges and saved files. Keep separate manager and recipient sessions for grants. Never issue a live customer link or buy processing to complete an unapproved trial.

See the [local candidate trial](../docs/verification/2026-12-30-blind.md) for the observed calls, visual outcomes and limits of the earlier read-only evaluation.

## Other integrations

The [remote MCP toolsets](../README.md#remote-mcp) handle presentation and file processing. To find a workspace file, use the CLI or an authorized workspace integration.

For remote processing, add the relevant HTTP endpoint in your client, authorize with OAuth and verify the expected tool via `tools/list`. Discovery needs no document. Check upload permission and cost before sharing a file or URL.
