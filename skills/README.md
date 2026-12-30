# DeckFlow skills · 只读任务指南

| Task                                         | Install name                                              | Scope and checks                                                                                                                      |
| -------------------------------------------- | --------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| Find a file · 查找文件                       | [deckflow-find-file](deckflow-find-file/SKILL.md)         | Search terms reach the workspace. [Compatibility and F01–F13](deckflow-find-file/references/validation.md)                            |
| Read a cited location · 定点阅读             | [deckflow-read-location](deckflow-read-location/SKILL.md) | Read a pinned selection. [Compatibility and R01–R13](deckflow-read-location/references/validation.md)                                 |
| Check a slide image · 演示稿视觉核对（草案） | [deckflow-check-slides](deckflow-check-slides/SKILL.md)   | Requires WebP inspection and a private local destination. [Compatibility and V01–V13](deckflow-check-slides/references/validation.md) |

Install and configure the [CLI](../README.md#quick-start) separately. Use the host's existing credentials and grant only the workspace access needed for the task. None of these skills needs permission to share, change a workspace file or launch paid processing. The slide guide remains a draft pending [#174](https://github.com/deckflow/deckflow/issues/174).

## Installation · 安装

The existing file-finder path is unchanged. Use a compatible skills client to list the remote repository and install just the requested skill once it appears there.

```sh
npx skills add deckflow/deckflow --list
npx skills add deckflow/deckflow --skill deckflow-find-file
npx skills add deckflow/deckflow --skill deckflow-read-location
npx skills add deckflow/deckflow --skill deckflow-check-slides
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

From a prepared checkout, build and test the local CLI. The suite copies each bundle to an empty directory and runs 39 CLI scenarios against a loopback service with synthetic content. Each guide includes its own numbered prompts, evidence requirements and limitations.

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

See the [local candidate trial](../docs/verification/2026-12-30-blind.md) for the observed calls, visual outcomes and limits.

## Other integrations

The [remote MCP toolsets](../README.md#remote-mcp) handle presentation and file processing. To find a workspace file, use the CLI or an authorized workspace integration.

For remote processing, add the relevant HTTP endpoint in your client, authorize with OAuth and verify the expected tool via `tools/list`. Discovery needs no document. Check upload permission and cost before sharing a file or URL.
