# DeckFlow CLI

**English** | [简体中文](README.zh-CN.md)

Use the DeckFlow CLI to find a file in a DeckBase workspace, read its preview, or submit it for processing. Scripts can use `--no-input --json` to check the result and track the job.

[DeckFlow](https://github.com/deckflow/deckflow) · [Find a file skill](https://github.com/deckflow/deckflow/blob/main/skills/deckflow-find-file/SKILL.md) · [JavaScript and TypeScript SDK](https://github.com/deckflow/sdk) · [npm versions](https://www.npmjs.com/package/deckflow?activeTab=versions) · [Issues](https://github.com/deckflow/deckflow-cli/issues)

Workspace operations require an authorized service connection. Searches send query text, uploads send file contents and processing may consume credits. For local work, use [DeckProbe](https://github.com/deckflow/deckprobe) to inspect files or [DeckUse](https://github.com/deckflow/deckuse) to edit Office documents.

## Install from public npm

Use Node.js 18.17 or later. The installer bundles the SDK. Check the installed version and local language setting without signing in.

```sh
npm install -g deckflow --registry=https://registry.npmjs.org
deckflow --version
deckflow --help
deckflow --no-input --json config get lang
```

Expect `ok: true` and `data.key` equal to `lang`. Source and registry versions can differ. Consult `deckflow --help` for installed commands. If another package owns the command, follow the [migration guide](docs/migration-v03.en.md).

### Optional GitHub Packages installation

Only use `@deckflow/deckflow-cli` for the GitHub Packages channel. Both packages provide the same `deckflow` command, so install one per global npm prefix. If you use that channel, configure package read access in your user `.npmrc` and supply the GitHub credential through the environment.

```ini
@deckflow:registry=https://npm.pkg.github.com
//npm.pkg.github.com/:_authToken=${GITHUB_PACKAGES_TOKEN}
```

```sh
npm install -g @deckflow/deckflow-cli
```

## Language

The CLI automatically detects your system language. Chinese locales use Simplified Chinese; unsupported languages fall back to English.

```sh
deckflow config set lang en
deckflow config set lang zh
deckflow config set lang auto
deckflow --lang en --help
```

Precedence: `--lang` → `DECKFLOW_LANG` → saved `lang` → system language. `auto` at any level selects system detection directly. System detection respects the message locale environment and falls back to the default Intl locale. `C` and `POSIX` use English. Language changes need no server credentials. Commands, option names, error codes and JSON keys are stable. CLI-generated messages are translated; user content and original server reasons are preserved. The local login callback follows the CLI; the DeckBase website retains its own language setting.

## Quick start

Set `DECKFLOW_API_URL` and `DECKFLOW_WEB_URL` to the addresses supplied by your workspace administrator. Confirm them before signing in. The example creates a folder and uploads a file. Use an authorized test workspace and a sample PDF.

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
deckflow view id:FILE_ID --url
```

Replace IDs with actual values. `ws use` persists the default workspace. Override it temporarily with `--ws OTHER_WORKSPACE_ID`. Workspace precedence is `--ws` → `DECKFLOW_WORKSPACE` → saved default; missing all three produces `WORKSPACE_REQUIRED`.

- Diagnostics: `doctor --json` reports configuration, credential source, read API access and selected workspace checks without changing local state.
- Objects: `ls/info/mkdir/new/put/get/cp/mv/rm`. `cat` reads existing UTF-8 text; `view` reads existing previews. All three read commands (`get/cat/view`) accept `--revision <id>` for historical content.
- Retrieval: `find` filters metadata, `grep` matches content with RE2, `seek` performs semantic retrieval and `ask` returns grounded answers. Lexical/hybrid `search` is not connected.
- Workspaces: `ws`; file processing: `ops`; jobs: `jobs`; history: `version`.
- Structured files: `pptx/docx` expose capabilities; deep structure reading and editing are not implemented.

Unavailable backend capabilities return `NOT_IMPLEMENTED` or `UNSUPPORTED_OPERATION`. Soft deletion is unavailable. Permanent deletion requires `rm --permanent` and confirmation. Processing returns artifacts unless `--output` requests managed files.

Use `app` for app jobs, `page` for share pages and `album` for workspace albums. See the [command reference](docs/commands.en.md) for draft creation and unsubscribe limits, and instructions for Bash and Zsh completion.

```sh
deckflow share /Reports/report.pdf --ttl 3h
deckflow page create "AI Research"
deckflow album ls
```

With `--json`, results go to stdout. A failed `share --json` writes its error to stderr and keeps stdout empty. Agents and CI should use `--no-input --json` and inspect `ok`, `error.code` and exit status.

Browser login defaults to a dedicated workspace read/write CLI token, valid for 30 days and independently revocable with `auth logout --revoke`. It does not reuse or end your browser session. Use `auth login --with-token` to explicitly import an existing API key or compatible token (`--token-stdin` remains an alias). `DECKFLOW_TOKEN` overrides the active local account without being saved: unset it before login or switching. Use `auth accounts` and `auth switch --user ACCOUNT_ID` to manage accounts per API instance. See [authentication and migration](docs/auth-and-workspaces.en.md).

- [Migration](docs/migration-v03.en.md)
- [Command reference and support matrix](docs/commands.en.md)
- [Authentication and workspaces](docs/auth-and-workspaces.en.md)
- [Agents and CI](docs/automation.en.md)

## Development

Use Node.js 24 and the pnpm version pinned in `package.json`. The build uses the public `@deckflow/sdk` package pinned in the lockfile.

```sh
pnpm install --frozen-lockfile
pnpm ci:check
node dist/cli.js --help
pnpm pack
```

[Contributing](https://github.com/deckflow/deckflow-cli/blob/main/CONTRIBUTING.md) covers the two package checks, the [tag workflow](https://github.com/deckflow/deckflow-cli/blob/main/.github/workflows/npm-publish.yml) and manual releases.

## License

This project is licensed under the [MIT License](LICENSE).
