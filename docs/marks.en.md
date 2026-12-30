# Workspace tags and personal stars

```sh
deckflow tag /Reports Finance
deckflow tag /Reports/report.pptx Finance Important "Legal review" --dry-run --json
deckflow tag /Reports/report.pptx Finance Important "Legal review" --plan "$ACTION_ID"
deckflow tag /Reports/report.pptx
deckflow tag --list --json
deckflow tag /Reports/report.pptx Finance --off
deckflow tag /Reports/report.pptx --off
deckflow star /Reports
deckflow star /Reports/report.pptx
deckflow info /Reports/report.pptx --json
deckflow ls /Reports --starred
deckflow find / --starred
deckflow star /Reports/report.pptx --off
```

Tags are shared workspace definitions. Add multiple names in one command while keeping unrelated associations. Object edits require edit access. Creating a definition requires a workspace administrator. Inspect `impact.reuse` and `impact.create` in the preview. Pass `data.action_id` to `--plan` to verify the same operation. Use `id:<tag-id>` if a name matches multiple definitions. Matching is exact after trimming and NFC normalization. Colors filter existing tags. Different names may share a color.

An object alone lists its own tags. `--list` shows workspace definitions. With names, `--off` removes only those associations and never creates a missing tag. Without names, it clears this object's associations while keeping definitions and other objects intact. Folder tags never propagate to children.

Tag and star previews are bound to the service, credentials, workspace and object state. Run a fresh preview after switching services, accounts or credentials.

Stars belong to the current member. Read access is sufficient. Repeating the same state returns `changed: false`. Tags and stars accept absolute paths, `id:` and whole-object references. They leave file content and revision history intact. Moving, renaming or uploading a revision preserves marks. Copies start without them. Objects disappear from personal results after losing access.
