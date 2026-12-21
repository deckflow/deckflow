# deckflow CLI

**English** | [简体中文](README.zh-CN.md)

`deckflow` is a cloud file command line client for developers, agents and CI. It manages files and directories, searches content, reads existing text and visual previews, submits processing jobs and manages revisions. The current package version is `0.3.0`.

## Installation

Node.js 18.17.0 or later is required. Public npm is the preferred installation channel:

```sh
npm install -g deckflow --registry=https://registry.npmjs.org
deckflow --version
```

Existing users should read the [migration guide](docs/migration-v03.en.md). A local archive can also be installed with `npm install -g ./deckflow-0.3.0.tgz`. SDK runtime code is bundled.

## Language

The CLI automatically detects your system language. Chinese locales use Simplified Chinese; unsupported languages fall back to English.

```sh
deckflow config set lang en
deckflow config set lang zh
deckflow config set lang auto
deckflow --lang en --help
```

Precedence: `--lang` → `DECKFLOW_LANG` → saved `lang` → system language. `auto` at any level selects system detection directly. System detection respects the message locale environment and falls back to the default Intl locale. `C` and `POSIX` use English. Language changes need no server credentials. Commands, option names, error codes and JSON keys are stable. CLI-generated messages are translated; user content and original server reasons are preserved. The local login callback follows the CLI; the deckflow website retains its own language setting.

## Quick start

```sh
deckflow config set apiUrl https://deckflow.example.com/api
deckflow config set webUrl https://deckflow.example.com
deckflow auth login
deckflow config get space
deckflow mkdir /Reports
deckflow put ./report.pdf /Reports/report.pdf
deckflow ls /Reports --json
deckflow get id:FILE_ID ./downloaded-report.pdf
deckflow open id:FILE_ID
```

Replace `FILE_ID` with the actual ID. Login saves the workspace selected on the authorization page as the default `space`. If none is set, run `deckflow ws ls` and `deckflow ws use WORKSPACE_ID`. Override it temporarily with `--ws OTHER_WORKSPACE_ID`. Workspace precedence is `--ws` → `DECKFLOW_WORKSPACE` → saved default; missing all three produces `WORKSPACE_REQUIRED`.

- Diagnostics: `doctor --json` reports configuration, credential source, read API access and selected workspace checks without changing local state.
- Objects: `ls/info/mkdir/new/put/get/cp/mv/trash`. `cat` reads existing UTF-8 text; `view` reads existing previews. All three read commands (`get/cat/view`) accept `--revision <id>` for historical content.
- Retrieval: `find` filters metadata, `grep` matches content with RE2, `seek` performs semantic retrieval and `ask` returns grounded answers. Lexical/hybrid `search` is not connected.
- Workspaces: `ws`; file processing: `app`; jobs: `jobs`; history: `version`.
- Structured files: `pptx/docx` expose capabilities; deep structure reading and editing are not implemented.

Unavailable backend capabilities return `NOT_IMPLEMENTED` or `UNSUPPORTED_OPERATION`. Use `trash TARGET`, `trash ls`, `trash restore id:ID`, `trash delete id:ID --yes` or `trash empty --yes`. Trash retention is 30 days. Processing returns artifacts unless `--output` requests managed files.

Use `app` for app jobs, `page` for share pages and `album` for workspace albums. See the [command reference](docs/commands.en.md) for draft creation and unsubscribe limits, and instructions for Bash and Zsh completion.

```sh
deckflow app capabilities merge-docs
deckflow app create merge-docs cover.pdf report.pdf --yes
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

Place deckflow at `../deckbase`. Development uses Node.js 24, TypeScript 7.0.2 and pnpm 11.21.0. Use the deckflow SDK with browser callback APIs, `user.self.preferredSpaceId` and `tool.delete` (tested with 0.5.1). Deploy the deckflow API and WebUI before publishing the CLI.

```sh
pnpm --dir ../deckbase install --frozen-lockfile
pnpm --dir ../deckbase build:sdk
pnpm --dir ../deckbase verify:sdk
pnpm install --frozen-lockfile
pnpm ci:check
node dist/cli.js --help
pnpm pack
```

When upgrading the SDK, rebuild and reinstall dependencies, then run all checks. The method manifest is generated from the intersection of installed SDK declarations and runtime routes, verifying adapter methods and HTTP verbs. Existing `dist-sdk` can be used directly. See the migration guide for the upstream `embed.query` generation limitation.

```sh
pnpm install:global
deckflow --version
deckflow --help
```

Global installation rebuilds and installs the same archive used for release, then cleans temporary files. Repeat after code changes. Install development dependencies first and ensure the npm global binary directory is on `PATH`.

## Publishing

Update the version in `package.json` and configure npm credentials for the target registry. Both commands run type checks, rebuild the CLI and pack the current version.

```sh
pnpm release --npm    # Publish deckflow to registry.npmjs.org
pnpm release --github # Publish @deckflow/deckflow to npm.pkg.github.com
```

`pnpm release` defaults to `--npm`. Choose one registry per run. Add `--dry-run` to preview the package and registry without publishing or creating a tag.

An npm release creates a local tag such as `v0.3.0` after publication and does not push it. If the tag already exists, the release stops before publishing. GitHub releases skip tag checks and creation.

Run `pnpm ci:check` before publishing to check translations, formatting, types, tests and the installable package.

The GitHub Actions workflow has been removed for now. Branch and version tag pushes do not automatically build or publish; use the local publishing commands above.

## License

This project is licensed under the [MIT License](LICENSE).
