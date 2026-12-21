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

| Old command                    | New command                                      |
| ------------------------------ | ------------------------------------------------ |
| space list/get/use             | ws ls/info/use                                   |
| file list/get, folder list/get | ls/info                                          |
| upload / download              | put LOCAL DEST / get SOURCE LOCAL                |
| folder create                  | mkdir PATH                                       |
| file move/update --name        | mv SOURCE DEST                                   |
| file delete, folder delete     | rm TARGET --permanent; soft deletion unavailable |
| file convert                   | ops convert; no managed file by default          |
| revision list/restore          | version ls/restore                               |
| usage                          | ws usage/quota/balance                           |
| open file                      | view FILE --url                                  |

Legacy api/action commands are removed. `--space` becomes `--ws`; `DECKFLOW_SPACE` becomes `DECKFLOW_WORKSPACE`; timeout accepts integer seconds. JSON failures except for `share` move from stderr to stdout with an ok/error/meta envelope. Old exit mappings no longer apply.

Future backend work: trash; atomic overwrite and simultaneous move/rename; cross-file/folder unique names; workspace slugs, creation, deletion and statistics; lexical/hybrid controls; answer sessions; complete cached text APIs; job listing/cancellation; media processing and structured Office APIs.

The build generates the method manifest from the pinned public `@deckflow/sdk` declarations and runtime routes. Run `pnpm ci:check` whenever you change SDK versions.

## Sharing migration

Old commands exit with a migration hint. Move scripts before upgrading. Use `id:list` when a document ID matches a retired subcommand such as `list`.

| Previous command                                                           | Replacement                                |
| -------------------------------------------------------------------------- | ------------------------------------------ |
| `tool …`                                                                   | `app …`                                    |
| `temp-link create DOC --ttl 3 --allow-download true --allow-feedback true` | `share DOC --ttl 3h --download --feedback` |
| `share list/get`                                                           | `page ls/info`                             |
| `share create --title TITLE`                                               | `page create TITLE`                        |
| `share update/revoke`                                                      | `page edit/unpublish`                      |
| `share open/delete/item`                                                   | `page open/delete/item`                    |

Manage individual links on the web. **Never replace a single-link deletion with `share DOC --off`.** It closes every active link to that document, including web links. See the [command reference](commands.en.md) for album support and shell completion.
