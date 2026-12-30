# DeckFlow

**English** | [简体中文](https://github.com/deckflow/deckflow/blob/main/README.zh-CN.md)

Find files in a cloud workspace, read previews, manage revisions and track processing jobs. Use the DeckFlow CLI in a terminal or CI, the JavaScript and TypeScript SDK in an app, or a task skill with your agent. This repository contains the workspace clients. The cloud service runs separately.

[CLI source](https://github.com/deckflow/deckflow/tree/main/packages/cli) · [Find a file skill](https://github.com/deckflow/deckflow/blob/main/skills/deckflow-find-file/SKILL.md) · [JavaScript and TypeScript SDK](https://github.com/deckflow/deckflow/tree/main/packages/sdk#quick-start) · [npm versions](https://www.npmjs.com/package/deckflow?activeTab=versions) · [Issues](https://github.com/deckflow/deckflow/issues)

Workspace operations require an authorized service connection. Searches send query text, uploads send file contents and processing may consume credits. For local work, use [DeckProbe](https://github.com/deckflow/deckprobe) to inspect files or [DeckUse](https://github.com/deckflow/deckuse) to edit Office documents.

## Quick start

Use Node.js 18.17 or later. The installer bundles the SDK. Check the installed version and local language setting without signing in.

```sh
npm install -g deckflow --registry=https://registry.npmjs.org
deckflow --version
deckflow --help
deckflow --no-input --json config get lang
```

Expect `ok: true` and `data.key` equal to `lang`. Source and registry versions can differ. Consult `deckflow --help` for installed commands. If another package owns the command, follow the [migration guide](https://github.com/deckflow/deckflow/blob/main/docs/migration-v03.en.md).

Run `deckflow` on its own to see the API instance, selected workspace and suggested next commands. Scripts can read `data.status` and `data.next_commands` from `deckflow --json`. This reads local settings only. Run `deckflow auth status --json` to verify your credentials with the service.

### Find a file without making changes

Follow the [sign-in guide](https://github.com/deckflow/deckflow/blob/main/docs/auth-and-workspaces.en.md). In automation, supply `DECKFLOW_API_URL` and `DECKFLOW_TOKEN` through the runner's protected environment. Run the first command, then set `DECKFLOW_WORKSPACE` to an authorized ID before the second.

```sh
deckflow --no-input --json ws ls
deckflow --ws "$DECKFLOW_WORKSPACE" --no-input --json find --name '*.pptx' --limit 5
```

An empty page can be a valid result. On failure, check the exit code and `error.code`. Stop if access is missing. Remove tokens, signed links and private filenames before [reporting an issue](https://github.com/deckflow/deckflow/issues).

## Choose an integration

| Task                                                   | Entry point                                                                                                                | What you need                                                                                            |
| ------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------- |
| Search from a terminal or CI                           | [CLI automation](https://github.com/deckflow/deckflow/blob/main/docs/automation.en.md)                                     | Use `--no-input --json` and check the exit status and `ok`.                                              |
| Browse files, upload and subscribe to events in an app | [`@deckflow/sdk`](https://github.com/deckflow/deckflow/tree/main/packages/sdk#quick-start)                                 | Supply the API address and an authorized session. Keep long-lived keys on the server.                    |
| Ask an agent to find, read, organize, process or share files and manage access | [Task skills](https://github.com/deckflow/deckflow/blob/main/skills/README.md) | List tasks with `npx skills add deckflow/deckflow --list`. Review permissions and costs before changes. |
| Work on presentations through remote MCP               | [Remote MCP](#remote-mcp)                                                                                                  | Choose an HTTP endpoint, authorize with OAuth and check `tools/list` before sharing a document.           |

### Optional GitHub Packages installation

Only use `@deckflow/deckflow-cli` for the GitHub Packages channel. Both packages provide the same `deckflow` command, so install one per global npm prefix. If you use that channel, configure package read access in your user `.npmrc` and supply the GitHub credential through the environment.

```ini
@deckflow:registry=https://npm.pkg.github.com
//npm.pkg.github.com/:_authToken=${GITHUB_PACKAGES_TOKEN}
```

```sh
npm install -g @deckflow/deckflow-cli
```

## Remote MCP

Connect an HTTP MCP client directly to one [hosted endpoint](https://docs.deckflow.com/platform/mcp/overview). No npm package or local server is required. For workspace search, use the CLI or SDK.

| Task | Server URL | Tool to check |
| --- | --- | --- |
| Inspect a presentation | `https://mcp.deckflow.com/v1/pptx` | `inspect_pptx` |
| Convert HTML to slides | `https://mcp.deckflow.com/v1/html2pptx` | `html_to_pptx` |
| Convert files or run OCR | `https://mcp.deckflow.com/v1/tools` | `convert_file` or `ocr_image` |

For example, register the presentation endpoint in Claude Code.

```sh
claude mcp add --transport http deckflow-pptx https://mcp.deckflow.com/v1/pptx
```

Complete OAuth in your client. Call `tools/list` and check for `inspect_pptx`. Discovery needs no document. If the tool is missing, verify the endpoint and authorization before continuing. Processing sends content to the cloud and may consume credits. Confirm permission and cost before submitting any file or URL.

## Language

The CLI automatically detects your system language. Chinese locales use Simplified Chinese; unsupported languages fall back to English.

```sh
deckflow config set lang en
deckflow config set lang zh
deckflow config set lang auto
deckflow --lang en --help
```

Precedence: `--lang` → `DECKFLOW_LANG` → saved `lang` → system language. `auto` at any level selects system detection directly. System detection respects the message locale environment and falls back to the default Intl locale. `C` and `POSIX` use English. Language changes need no server credentials. Commands, option names, error codes and JSON keys are stable. CLI-generated messages are translated; user content and original server reasons are preserved. The local login callback follows the CLI; the authorization page has its own language setting.

## Sign in and upload

The default API is `https://app.deckflow.com/v1` and the default Web app is `https://app.deckflow.com`. For a private service, verify both addresses with your administrator and run the two configuration commands below. Skip those two commands for the official service. The example creates a folder and uploads a file. Use an authorized test workspace and a sample PDF.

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

Replace IDs with actual values. `ws use` persists the default workspace. Override it temporarily with `--ws OTHER_WORKSPACE_ID`. Workspace precedence is `--ws` → `DECKFLOW_WORKSPACE` → saved default. Without a selection, sign in first. The CLI uses a single accessible workspace for that invocation only. Zero or multiple matches or an incomplete list return `WORKSPACE_REQUIRED`. A lost default returns `WORKSPACE_UNAVAILABLE` and stops before writing.

- Diagnostics: `doctor --json` reports configuration, credential source, read API access and selected workspace checks without changing local state.
- Objects: `ls/info/mkdir/new/put/get/cp/mv/trash`. `cat` reads original text, saved parses and outlines by revision and location. See the [command examples](docs/commands.en.md). `view` reads existing previews. All three read commands (`get/cat/view`) accept `--revision <id>` for historical content.
- See [document discovery](docs/discovery.en.md), [previews](docs/view.en.md), [workspace archives](docs/archive.en.md) and [batch actions](docs/batch.en.md).
- Use `find` for metadata, `grep` for exact matches, `search` for ranked keywords (default), `--mode semantic` for meaning or `--mode hybrid` for both. Only `ask` generates an answer. [Viewer links](docs/open.en.md) pin a revision and require sign-in.
- Workspaces: `ws`; file processing: `app`; jobs: `jobs`; history: `version`.
- Structured files: `pptx/docx` expose capabilities; deep structure reading and editing are not implemented.

Unavailable backend capabilities return `NOT_IMPLEMENTED` or `UNSUPPORTED_OPERATION`. Use `trash` to move items to the trash. Permanent deletion requires `trash delete` and `--yes`. Processing returns artifacts unless `--output` requests managed files.

Use `app` for app jobs, `page` for share pages and `album` for workspace albums. See the [command reference](https://github.com/deckflow/deckflow/blob/main/docs/commands.en.md) for draft creation and unsubscribe limits, and instructions for Bash and Zsh completion.

```sh
deckflow share /Reports/report.pdf "Customer A" --ttl 3h
deckflow page create "AI Research"
deckflow album ls
```

Business and configuration commands use the `--json` success or error envelope. `help`, `--help` and `--version` print plain text even with `--json`. JSON results go to stdout. A failed `share --json` writes its error to stderr and keeps stdout empty. Agents and CI should use `--no-input --json` and inspect `ok`, `error.code` and exit status.

A completed [diagnostic report](https://github.com/deckflow/deckflow/blob/main/docs/commands.en.md#configuration-and-connectivity-diagnostics) from `doctor --json` has `ok: true`. Check `data.healthy` and `data.exit_code`. Failed or skipped checks cause exit status 1.

Browser login defaults to a dedicated workspace read/write CLI token, valid for 30 days and independently revocable with `auth logout --revoke`. It does not reuse or end your browser session. Use `auth login --with-token` to explicitly import an existing API key or compatible token (`--token-stdin` remains an alias). `DECKFLOW_TOKEN` overrides the active local account without being saved: unset it before login or switching. Use `auth accounts` and `auth switch --user ACCOUNT_ID` to manage accounts per API instance. See [authentication and migration](https://github.com/deckflow/deckflow/blob/main/docs/auth-and-workspaces.en.md).

- [Migration](https://github.com/deckflow/deckflow/blob/main/docs/migration-v03.en.md)
- [Command reference and support matrix](https://github.com/deckflow/deckflow/blob/main/docs/commands.en.md)
- [Reuse a document revision or page across commands](https://github.com/deckflow/deckflow/blob/main/docs/references.en.md)
- [Authentication and workspaces](https://github.com/deckflow/deckflow/blob/main/docs/auth-and-workspaces.en.md)
- [Agents and CI](https://github.com/deckflow/deckflow/blob/main/docs/automation.en.md)

## Development

Use Node.js 24 and the pnpm version pinned in `package.json`. The CLI bundles the [SDK in this workspace](https://github.com/deckflow/deckflow/tree/main/packages/sdk).

```sh
pnpm install --frozen-lockfile
pnpm ci:check
node packages/cli/dist/cli.js --help
pnpm pack:cli
```

[Contributing](https://github.com/deckflow/deckflow/blob/main/CONTRIBUTING.md) covers the two package checks, the [tag workflow](https://github.com/deckflow/deckflow/blob/main/.github/workflows/npm-publish.yml) and manual releases.

## License

The CLI uses the [MIT License](https://github.com/deckflow/deckflow/blob/main/LICENSE). The [SDK manifest](https://github.com/deckflow/deckflow/blob/main/packages/sdk/package.json) retains its own `UNLICENSED` designation.
