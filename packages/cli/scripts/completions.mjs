// The build bundles this file with the CLI sources. Completing a command never
// runs deckflow or reads a user's credentials.
import { writeFile } from "node:fs/promises";
import { apps } from "../src/apps.js";
import { isImplemented } from "../src/manifest.js";
import { commands, rootCommand } from "../src/runtime.js";
const root = rootCommand("dev");
commands(root, () => {});
const required = new Set();
const cases = [];
const paths = [];
const appCommands = [];
function visit(cmd, path) {
  const words = new Set(["--help"]);
  for (const option of [...root.options, ...cmd.options]) {
    if (!option.long || option.hidden) continue;
    words.add(option.long);
    if (option.required) required.add(option.long);
  }
  for (const child of cmd.commands) {
    if (!isImplemented(child)) continue;
    words.add(child.name());
    visit(child, [...path, child.name()]);
  }
  if (path.length) paths.push(`"${path.join(" ")}"`);
  if (cmd.registeredArguments[0]?.name() === "app-id")
    appCommands.push(`"${path.join(" ")}"`);
  cases.push(`    "${path.join(" ")}") choices="${[...words].join(" ")}" ;;`);
}
visit(root, []);
const body = `  local key="" word next choices="" skip="" has_arg=""
  for word in "$@"; do
    if [[ -n "$skip" ]]; then skip=""; continue; fi
    case "$word" in
      --) return 1 ;;
      ${[...required].join("|")}) skip="$word"; continue ;;
      -*) continue ;;
    esac
    next="\${key:+$key }$word"
    case "$next" in
      ${paths.join("|")}) key="$next" ;;
      *) has_arg=1 ;;
    esac
  done
  case "$key" in
${cases.join("\n")}
  esac
  if [[ -n "$skip" ]]; then
    if [[ "$key" == share && "$skip" == --ttl ]]; then choices="3h 24h 48h"; else return 1; fi
  elif [[ -z "$has_arg" ]]; then
    case "$key" in
      ${appCommands.join("|")}) choices="$choices ${Object.keys(apps).join(" ")}" ;;
    esac
  fi`;
await writeFile(
  "dist/deckflow.bash",
  `_deckflow_complete() {
  set -- "\${COMP_WORDS[@]:1:COMP_CWORD-1}"
${body}
  COMPREPLY=( $(compgen -W "$choices" -- "\${COMP_WORDS[COMP_CWORD]}") )
}
complete -o default -F _deckflow_complete deckflow
`,
);
await writeFile(
  "dist/_deckflow",
  `#compdef deckflow
_deckflow() {
  set -- "\${(@)words[2,CURRENT-1]}"
${body}
  compadd -- \${=choices}
}
_deckflow "$@"
`,
);
