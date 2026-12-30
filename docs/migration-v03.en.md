# v0.3 migration and capability gaps

[中文](migration-v03.md) | **English**

The command contract changes directly, without legacy business aliases. Login credentials and the user default workspace are preserved. Existing users receive automatic system language detection unless they save `lang`; use `deckflow config set lang zh` to retain Chinese or `en` for English. `auto` restores automatic detection.

## Migrating from the old npm package

The public npm package is `deckflow`. The legacy `@deckflow/cli` and the GitHub Packages build `@deckflow/deckflow-cli` can both own the same command. Check which one is installed first.

```sh
npm ls -g --depth=0
```

When switching channels, remove only the previous package, for example `npm uninstall -g @deckflow/cli` or `npm uninstall -g @deckflow/deckflow-cli`. Then install the public package.

```sh
npm install -g deckflow --registry=https://registry.npmjs.org
deckflow --version
deckflow --help
deckflow --no-input --json config get lang
```

Use the same Node/npm environment and global prefix. Do not delete `~/.deckflow/credentials`; uninstalling packages does not require credential cleanup.

| Old command                    | New command                             |
| ------------------------------ | --------------------------------------- |
| space list/get/use             | ws ls/info/use                          |
| file list/get, folder list/get | ls/info                                 |
| upload / download              | put LOCAL DEST / get SOURCE LOCAL       |
| folder create                  | mkdir PATH                              |
| file move/update --name        | mv SOURCE DEST                          |
| file delete, folder delete     | trash TARGET                            |
| file convert                   | app convert; no managed file by default |
| revision list/restore          | version ls/restore                      |
| usage                          | ws usage/quota/balance                  |
| open | Print a pinned viewer URL without launching a browser |

Legacy api/action commands are removed. `--space` becomes `--ws`; `DECKFLOW_SPACE` becomes `DECKFLOW_WORKSPACE`; timeout accepts integer seconds. JSON failures except for `share` move from stderr to stdout with an ok/error/meta envelope. Old exit mappings no longer apply.

Trash still requires cross-client deployment, restoration fidelity and 30-day cleanup verification. Other backend follow-ups include atomic overwrite and simultaneous move/rename, cross-file/folder unique names, workspace slugs, creation and statistics, lexical/hybrid controls, answer sessions, complete cached text APIs, job listing and cancellation, media processing and structured Office APIs.

The build generates the method manifest from the workspace `@deckflow/sdk` declarations and runtime routes. Run `pnpm ci:check` whenever you change SDK versions.

## Sharing migration

Old commands exit with a migration hint. Move scripts before upgrading. Use `id:list` when a document ID matches a retired subcommand such as `list`.

| Previous command                                                           | Replacement                                |
| -------------------------------------------------------------------------- | ------------------------------------------ |
| `tool …`                                                                   | `app …`                                    |
| `temp-link create DOC --ttl 3 --allow-download true --allow-feedback true` | `share DOC LABEL --ttl 3h --download --feedback` |
| `share list/get`                                                           | `page ls/info`                             |
| `share create --title TITLE`                                               | `page create TITLE`                        |
| `share update/revoke`                                                      | `page edit/unpublish`                      |
| `share open/delete/item`                                                   | `page open/delete/item`                    |

`share DOC` now lists active links. Supply a label to create one. Replace a single deletion with `share DOC --off --id LINK_ID`. Without a selection, `--off` covers your own links. Document managers can include other creators explicitly with `--all`. See [temporary links](sharing.en.md) and the [command reference](commands.en.md).

Run `pnpm ci:check` before release. Package validation checks the packed command tree (trash present, legacy rm absent) and records the source commit, dirty state, CLI SHA-256 and archive SHA-256. A dirty build is not proof of reproducibility from that commit.

### Reproducing the legacy package

The local CLI tag `v0.5.0` (`09764f16492325db7b0dda982bd1b88d190cbb24`) and deckflow `33e9119fb2c9577ea976f77a87008c36c957935e` reproduce the published `@deckflow/deckflow-cli@0.5.0` archive byte for byte. Build the SDK from that deckflow revision, install the locked CLI dependencies against that SDK, then run `pnpm build` and `pnpm pack` with Node 24.14.1, pnpm 11.21.0 and esbuild 0.28.2. The tag was local at verification time.

- `deckflow-deckflow-cli-0.5.0.tgz` SHA-256 `1cc47d7c8174822873dc856a5f407e0d0aef1e908abf02bc0326f82ed26d0298`
- `dist/cli.js` SHA-256 `6fe94b1a43f9ac18e30226ad20723e1e3fda06f81c604077a32f7d15b19d59f6`

## Command migration

Replace `ops convert`, `ops render` and `ops capabilities` with `app convert`, `app render` and `app capabilities`. Supplying an app ID still queries that app. Use `open FILE` for document links. For workspace deletion, add `--yes` to scripts using `ws rm ID --confirm ID`. Either flag alone fails. Neither flag means read-only preflight.

## Semantic retrieval migration

Replace `deckflow seek "竞品" /Reports --limit 5` with `deckflow search "竞品" /Reports --mode semantic --limit 5`. Start without the old cursor.
