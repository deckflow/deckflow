# Offline capabilities and command schema

[中文](manifest.md) · [Workspace archives](archive.en.md) · [Questions](ask.en.md)

For the file search page size, run `deckflow find --help`. The `--limit` line shows the range of 1–100 and the default of 50. Scripts can use `deckflow schema find --compact --json` to get parameters, rules and result fields.

## Look up one command

If you know the command, query it directly. To discover entry points, use `deckflow capabilities --compact --json`. These examples all work offline.

```sh
deckflow schema find --compact --json
deckflow schema cat --compact --json
deckflow capabilities --compact --json
deckflow capabilities app --compact --json
```

Both commands accept `--compact --json`. With no selector or a group, `data.compact` is `index` and lists only the next level, plus the selected group itself. Use the index to choose a command. A leaf query returns `command` with permissions, possible charges and argument constraints. The compact schema also retains conditional rules, output channels, result structure and exit codes. Offline results cannot establish authorization.

Compact options omit the internal `key`. Missing `required` and `variadic` default to false, `supported` to true and `conflicts` to an empty array. An omitted `value_required` is false for booleans and true otherwise. Remove `--compact` to inspect shared error fields, envelopes and preflight structures, or for an older client. Keep the command selector.

## Full schemas

```sh
deckflow capabilities --json
deckflow capabilities app --json
deckflow schema --json
deckflow schema find --json
deckflow schema app create --json
deckflow schema page.item.add --json
```

Both commands inspect the installed command tree. They require no login, network or workspace. They do not initialize an identity, submit jobs or incur charges. Scripts should pass `--json` and inspect `data` on success. Language selection leaves machine fields unchanged. The surrounding `meta.request_id` varies per invocation.

| Field            | Meaning                                                                                     |
| ---------------- | ------------------------------------------------------------------------------------------- |
| `schema_version` | Contract version 1, independent of `cli_version`                                            |
| `commands`       | Commands and groups. A leaf query returns one entry. A group query includes all descendants |
| `commands[].id`  | Dotted command name. Both `app.create` and `app create` select the same command             |
| `global_options` | Global flags. Each command has its own `options`                                            |
| `envelopes`      | Outer JSON success and failure schemas provided by `schema`                                 |
| `exit_codes` | Process statuses in `schema`. The field on each command lists success and any special outcomes |
| `preflight` | Common result schema for plans that report `dry_run=true` |

## Capabilities

Check `kind` first. A group requires a subcommand. On a leaf, `implemented` describes client support. For example, `pptx.info` is unavailable and `pptx.capabilities` can report that status. Use `app create extract` for workspace ZIP extraction. The older `app.extract` placeholder is unimplemented. Removed commands are absent. Unknown selectors return `INVALID_ARGUMENT`.

`availability` and `authorization` describe service availability and current access independently. They are `unknown` offline or `not_applicable` for local operations and placeholders. Check `permissions`, `input_formats` and `output_formats` for prerequisites and primary data types. When `may_charge` is true, review `charge_types`. A null value leaves pricing undetermined. Check the actual file, access and cost with service preflight. Use `app capabilities <app-id>` for application parameters. Some applications require a service connection.

## Arguments and results

`schema` lists positional `arguments` in order. An option's `name` includes its leading dashes. `required` means the option is mandatory. `value_required` means it takes a value when present. Inspect `type`, `enum`, `default`, `minimum`, `maximum`, `conflicts`, `repeatable` and `supported`. For example, `find --limit` accepts integers from 1 through 100 with a default of 50. `share --off` conflicts with `--ttl` and allows selecting links by name.

`rules` adds conditional constraints using positional names and full flags. Match explicit arguments before applying defaults. `if_any`, `if_equal` and `if_in` describe conditions. `unless` and `unless_in` describe exceptions. `require`, `require_any`, `forbid`, `together` and `exactly_one` mean all, at least one, prohibited, supplied together and exactly one respectively.

`result` describes the success payload in `data`. `error` describes the failure payload in `error`. Schemas allow additional properties. An empty schema `{}` leaves the service payload unconstrained. Preflight and execution may return different shapes. Command handlers and the service still validate dynamic business rules.

`channels` specifies success and failure streams. JSON success uses stdout. JSON errors also use stdout except for `share`, which uses stderr. Text errors use stderr. Check exit status, `ok`, `error.code`, `error.details` and `error.retryable` in scripts instead of parsing localized messages.

## Interpreting diagnostic and batch results

Run `deckflow schema doctor --json` to read the [process statuses](automation.en.md) in `data.exit_codes`. With a single command selected, `data.commands[0].exit_codes` lists its special outcomes. Check the process status, output stream and task result separately.

| Outcome | Exit status | JSON fields |
| --- | --- | --- |
| Completed diagnostics, healthy environment | 0 | `ok=true`, `data.healthy=true`. Warnings are possible |
| Completed diagnostics, failed or skipped checks | 1 | `ok=true`, `data.healthy=false`. Inspect `id`, `status` and `code` in `data.checks` |
| Batch preflight | 0 | `data.dry_run=true`, `submitted=false`. Explicit `--dry-run` saves no executable plan |
| Successful batch execution | 0 | `data.batch=true`. Inspect `data.results` per item |
| Partial batch success | 10 | `ok=false`, `error.code=BATCH_FAILED`. Check completed and failed steps in `error.details.results` |

The report's `exit_code` matches the process status. An internal error can also exit 1 with a failure envelope. A multi-file `cat` that fails to read any input exits 10 and preserves the available text and `errors` in the success envelope's `data`.

For paginated reads, `next_cursor` tells you whether another page is available. Check `partial` and `coverage` for gaps. Directory listings may give a status string, text reads may give the total, offset and returned count, search can describe the actual scope, and `view` lists the selected locations. Treat missing counts as unknown.
