# Contributing to DeckFlow

Use Node.js 24 with the pnpm version in the root `package.json`. The CLI in `packages/cli` bundles the local `@deckflow/sdk` from [packages/sdk](packages/sdk). Update the implementation and declarations together. Keep cloud service code and credentials out of this repository. The contracts step generates the method list from SDK declarations and HTTP routes.

```sh
pnpm install --frozen-lockfile
pnpm ci:check
node packages/cli/dist/cli.js --help
pnpm pack:cli
```

`pnpm ci:check` checks translations, formatting, types, tests and both package installations. Tests use a temporary local workspace and HTTP fixtures. Keep all real credentials and documents out of fixtures. Add a regression test for changed command behavior and update both languages.

## Package verification

- `pnpm pack:cli` builds an archive of the public manifest, `deckflow`. Run `pnpm build` first to refresh the executable and shell completions.
- `pnpm pack:check` also stages `@deckflow/deckflow-cli` for GitHub Packages in a temporary directory. Both archives must expose the same `deckflow` command and pass a local SDK request.
- `pnpm install:global` rebuilds the public package and installs it into your active npm prefix. Use an isolated prefix if you already have an installed release.
- The root README and its Chinese translation are the only CLI originals. The CLI prepack and postpack hooks stage these guides, the CLI license and the offline docs. Both CLI archives keep the translation under `docs/README.zh-CN.md` so the registry uses the shared root `README.md`. The SDK ships its own guides. Change tasks in [skills](skills/README.md).
- Test the SDK in isolation with `node packages/sdk/test/workspace.mjs`. The SDK workflow also installs the tarball and exercises both CommonJS and ESM imports.

## Releases

For the CLI, use [npm-publish.yml](.github/workflows/npm-publish.yml). An npm maintainer must first register the exact repository and workflow filename for [trusted publishing](https://docs.npmjs.com/trusted-publishers/). A version tag must match `v` followed by the stable version in `packages/cli/package.json`. The workflow checks the public registry, skips an existing version, and stops if the registry cannot confirm the package history. Only the publishing job gets permission to request a short-lived OIDC credential.

For `@deckflow/sdk` use [sdk-npm-publish.yml](.github/workflows/sdk-npm-publish.yml) with `sdk-v` followed by the stable version from `packages/sdk/package.json`. Configure the trusted publisher for each package separately under `deckflow/deckflow`. Branch pushes test both clients without publishing.

For manual release maintenance, `pnpm release --dry-run` previews public npm and `pnpm release --github --dry-run` previews GitHub Packages. Removing `--dry-run` publishes the selected archive. A successful manual public release creates a local version tag without pushing it. GitHub Packages uses its own scoped manifest and creates no tag. Select one release path per version.

Before any release, review the packaged files, confirm that the target service supports the required API methods and run `pnpm ci:check`. After release, verify the published version with a clean install and the local checks in the [README](README.md).

For every release candidate and changes to discovery, document access, permissions, references, previews, the SDK or Viewer, follow the [financing deck check](docs/financing-check.md) for [#174](https://github.com/deckflow/deckflow/issues/174). Run the installed candidate with a fresh agent in an authorized test workspace. Record the observed browser destination, visual evidence and redacted operation counts. Keep #174 open while live checks are pending. The offline fixtures and packaged CLI tests cover only part of this scenario.

## Remote MCP configuration

This workspace publishes the `deckflow` CLI and `@deckflow/sdk`. The [remote MCP toolsets](README.md#remote-mcp) run as a separate HTTP service. This repository only documents how clients connect. Keep endpoint URLs, OAuth instructions and tool discovery checks in sync in [English](README.md#remote-mcp) and [Chinese](README.zh-CN.md#远程-mcp). Use synthetic data for documentation tests. Never include credentials or private file URLs in examples.
