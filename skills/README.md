# DeckFlow skills

| Task                                                           | Skill                                             | Access                                                           |
| -------------------------------------------------------------- | ------------------------------------------------- | ---------------------------------------------------------------- |
| Locate a file and verify its identity before another operation | [deckflow-find-file](deckflow-find-file/SKILL.md) | Workspace read access. Search terms go to the workspace service. |

With a compatible skills client, list the available tasks and install the one you want.

```sh
npx skills add deckflow/deckflow --list
npx skills add deckflow/deckflow --skill deckflow-find-file
```

You can also copy the entire task directory into your host's skills directory. Install and configure the [CLI](../README.md#quick-start) separately. Keep credentials in the host environment. A host with only the presentation MCP tools cannot run this workspace task.
