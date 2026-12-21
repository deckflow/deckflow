# DeckFlow skills

| Task                                                           | Skill                                             | Access                                                           |
| -------------------------------------------------------------- | ------------------------------------------------- | ---------------------------------------------------------------- |
| Locate a file and verify its identity before another operation | [deckflow-find-file](deckflow-find-file/SKILL.md) | Workspace read access. Search terms go to the workspace service. |

With a compatible skills client, list the available tasks and install the one you want.

```sh
npx skills add deckflow/deckflow --list
npx skills add deckflow/deckflow --skill deckflow-find-file
```

You can also copy the entire task directory into your host's skills directory. Install and configure the [CLI](../README.md#quick-start) separately. Keep credentials in the host environment. The [remote MCP toolsets](../README.md#remote-mcp) handle presentation and file processing. To find a workspace file, use the CLI or an authorized workspace integration.

For remote processing, add the relevant HTTP endpoint in your client, authorize with OAuth and verify the expected tool via `tools/list`. Discovery needs no document. Check upload permission and cost before sharing a file or URL.
