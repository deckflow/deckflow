import { budgetFlags } from "./content-budget.js";
import { projectionFields } from "./projection.js";
import type { Command, Option } from "commander";
import { apps } from "./apps.js";
import { configFields, usage } from "./core.js";
import { exitCodes } from "./exit-status.js";
import { t } from "./i18n.mjs";
import type { Add } from "./runtime.js";

// Mark the actual stub at registration time. A translated help string is not a capability.
const unavailable = new WeakSet<Command>();
export function unavailableCommand(command: Command) {
  unavailable.add(command);
  return command;
}
export function isImplemented(command: Command) {
  return !unavailable.has(command);
}

const local = new Set([
  "capabilities",
  "schema",
  "docx.capabilities",
  "pptx.capabilities",
  "config.get",
  "config.list",
  "auth.accounts",
]);
const write = new Set([
  "mkdir",
  "new",
  "put",
  "cp",
  "mv",
  "trash",
  "zip",
  "version.restore",
  "grant",
  "revoke",
  "share",
  "tag",
  "star",
  "batch",
  "ask",
  "app.create",
  "app.batch",
  "app.convert",
  "app.render",
  "app.delete",
  "app.delivery",
  "app.format-interest",
  "ws.edit",
  "ws.invite",
  "ws.remove",
  "ws.role",
  "ws.rm",
  "ws.cancel-deletion",
  "page.create",
  "page.edit",
  "page.publish",
  "page.unpublish",
  "page.add",
  "page.remove",
  "page.delete",
  "page.item.add",
  "page.item.update",
  "page.item.remove",
  "page.item.reorder",
  "album.create",
  "album.publish",
  "album.unpublish",
  "album.subscribe",
  "album.unsubscribe",
  "album.delete",
]);
const charges: Record<string, string[]> = {
  ask: ["answer"],
  "app.create": ["processing", "storage"],
  "app.batch": ["processing"],
  "app.delivery": ["delivery"],
  "app.convert": ["processing", "storage"],
  "app.render": ["processing", "storage"],
  get: ["egress"],
  cat: ["egress"],
  grep: ["egress"],
  view: ["egress"],
  zip: ["storage"],
  cp: ["storage"],
  put: ["storage"],
  new: ["storage"],
  "version.restore": ["storage"],
};
const formats: Record<string, [string[], string[]]> = {
  "version.token": [["workspace_file"], ["version_token"]],
  "app.convert": [["docx", "keynote"], ["pdf"]],
  "app.render": [["pptx", "docx", "pdf", "keynote"], ["webp"]],
  "app.create": [["workspace_reference", "local_file", "http_url"], ["job"]],
  "app.batch": [["json"], ["jobs"]],
  zip: [["workspace_file", "workspace_folder"], ["zip"]],
  recover: [["recovery_file"], ["job_status", "billing_status"]],
  cat: [["document"], ["text", "markdown", "json", "csv"]],
  info: [
    ["workspace_object", "document_reference"],
    ["metadata", "capabilities", "permissions"],
  ],
  ls: [
    ["workspace", "workspace_folder", "document_reference"],
    ["members", "references"],
  ],
  find: [
    ["workspace", "workspace_folder", "document_reference"],
    ["objects", "locations"],
  ],
  grep: [
    ["query", "scope", "document_reference"],
    ["matches", "locations"],
  ],
  search: [
    ["query", "scope"],
    ["ranked_hits", "references"],
  ],
  grant: [
    ["workspace_object", "member_or_role"],
    ["access_rule", "effective_permissions"],
  ],
  revoke: [
    ["workspace_object", "member_or_role"],
    ["access_rule", "effective_permissions"],
  ],
  tag: [["workspace_object", "tag_names"], ["tags"]],
  star: [["workspace_object"], ["starred"]],
  view: [["document"], ["preview"]],
  open: [["document"], ["url"]],
  get: [
    ["workspace_file", "workspace_folder"],
    ["original_bytes", "local_directory", "local_zip"],
  ],
  batch: [
    ["workspace_object", "scope", "plan_id"],
    ["action_plan", "receipts"],
  ],
  put: [
    ["local_file", "local_directory"],
    ["workspace_file", "workspace_folder"],
  ],
  share: [["workspace_file"], ["temporary_links", "url", "revocation_count"]],
  ask: [
    ["query", "scope", "document_reference"],
    ["answer", "citations"],
  ],
};
function condition(id: string, implemented: boolean) {
  const offline = local.has(id);
  const hybrid =
    id === "app.capabilities" ||
    id === "config.set" ||
    id.startsWith("auth.") ||
    id === "doctor";
  const permissions: Record<string, string[]> = {
    zip: ["read_sources", "create_at_destination"],
    recover: ["job_creator_or_workspace_admin"],
    cp: ["read_sources", "create_at_destination"],
    mv: ["manage_source", "write_at_destination"],
    get: ["read_sources", "download_original"],
    star: ["read", "write_credential"],
    tag: ["conditional"],
    view: ["read", "preview"],
    info: ["read"],
    search: ["read"],
    batch: ["read_selection", "authorize_each_action"],
    ask: ["read_sources", "write_credential", "vector_index"],
    grant: ["manage_access"],
    revoke: ["manage_access"],
    share: ["manage_temporary_links"],
    "app.create": ["create_task"],
  };
  return {
    implemented,
    availability: !implemented || offline ? "not_applicable" : "unknown",
    authorization: !implemented || offline ? "not_applicable" : "unknown",
    permissions:
      !implemented || offline
        ? []
        : (permissions[id] ?? [
            hybrid ? "conditional" : write.has(id) ? "write" : "read",
          ]),
    may_charge:
      !implemented || offline || id === "batch" || id === "recover"
        ? false
        : charges[id]
          ? true
          : null,
    charge_types: charges[id] ?? [],
    input_formats: implemented ? (formats[id]?.[0] ?? ["arguments"]) : [],
    output_formats: implemented ? (formats[id]?.[1] ?? ["json", "text"]) : [],
    ...(id === "tag" || id === "info"
      ? {
          permissions_by_operation:
            id === "tag"
              ? { list: ["read"], change: ["editor"] }
              : { inspect: ["read"], permissions: ["manage_access"] },
        }
      : {}),
    ...(id === "app.create"
      ? {
          apps: Object.keys(apps),
          workspace_apps: {
            extract: {
              input_formats: ["zip"],
              output_formats: ["files_and_folders"],
              permissions: ["read_source", "create_at_destination"],
              charge_types: ["storage"],
            },
            compress: {
              input_formats: ["pdf", "pptx"],
              output_formats: ["same_format_copy"],
              permissions: ["read_source", "create_at_destination"],
              charge_types: ["processing", "storage"],
            },
          },
        }
      : {}),
  };
}

const restrictions: Record<string, string[]> = {
  "app.convert": ["--force", "--pages", "--idempotency-key"],
  "app.render": ["--force", "--pages", "--idempotency-key"],
  "version.restore": ["--if-version"],
  "ws.edit": ["--description"],
  view: ["--entry"],
  ask: ["--session"],
  new: ["--type"],
  mv: ["--idempotency-key"],
  trash: ["--idempotency-key"],
};
const mandatory: Record<string, string[]> = {
  "ws.edit": ["--name"],
  "app.batch": ["--input"],
  grant: ["--role"],
};
const enums: Record<string, string[]> = {
  "--lang": ["en", "zh", "auto"],
  "--color": ["red", "orange", "yellow", "green", "blue", "purple", "gray"],
  "--subject-role": ["manager", "teammate", "restricted", "guest"],
  "grant.--role": ["reader", "editor", "manager", "none"],
  "ws.invite.--role": ["manager", "teammate"],
  "ws.role.--set": ["manager", "teammate"],
  "share.--ttl": ["3h", "24h", "48h"],
  "auth.login.--mode": ["token"],
  "search.--mode": ["lexical", "semantic", "hybrid"],
  "batch.--receipt": ["full", "summary"],
  "ls.--sort": ["updatedAt"],
  "find.--sort": ["updatedAt"],
  "ls.--subset": [
    "children",
    "slides",
    "pages",
    "sheets",
    "entries",
    "references",
  ],
  "cat.--format": ["text", "markdown", "json", "csv"],
  "ask.--index-policy": ["require_ready", "allow_partial"],
  "app.create.--quality": ["detail", "balanced", "small"],
  "app.render.--to": ["webp"],
  "app.convert.--to": ["pdf"],
};
const defaults: Record<string, string | number> = {
  "batch.--receipt": "full",
  "--limit": 50,
  "--offset": 0,
  "share.--ttl": "24h",
  "ws.invite.--role": "teammate",
  "app.create.--quality": "balanced",
  "cat.--format": "text",
};
const selectorFlags = [
  "--page",
  "--pages",
  "--line",
  "--lines",
  "--sheet",
  "--range",
  "--table",
  "--chart",
  "--at",
  "--start",
  "--end",
  "--path",
];
const selection = [
  "--include",
  "--name",
  "--type",
  "--format",
  "--size",
  "--modified-after",
  "--modified-before",
  "--after",
  "--before",
  "--starred",
  "--shared",
];
const batchActions = ["--tag", "--star", "--move", "--trash"];
function conflicts(id: string) {
  const pairs: Record<string, string[][]> = {
    share: [
      ["--off", "--ttl", "--download", "--feedback"],
      [
        "--list",
        "--ttl",
        "--label",
        "--download",
        "--feedback",
        "--off",
        "--id",
        "--all",
        "--plan",
      ],
      ["--label", "--all", "--id"],
    ],
    tag: [["--list", "--off", "--plan", "--if-version"]],
    "auth.login": [["--mode", "--token-stdin", "--with-token"]],
    info: [
      ["--user", "--subject-role", "--limit", "--cursor"],
      ["--subject-role", "--limit", "--cursor"],
      ["--permissions", "--revision"],
    ],
    grant: [["--user", "--subject-role"]],
    revoke: [["--user", "--subject-role"]],
    new: [["--content", "--from-stdin"]],
    put: [["--resume", "--force", "--if-version", "--idempotency-key"]],
    get: [
      ["--resume", ...selection],
      ["--force", ...selection, "--recursive", "--zip", "--resume"],
      ["--revision", ...selection, "--recursive", "--zip", "--resume"],
    ],
    batch: [
      ["--plan", ...selection, ...batchActions],
      ["--receipt", "--summary", "--details", "--dry-run"],
      [
        "--details",
        "--plan",
        "--summary",
        "--yes",
        ...selection,
        ...batchActions,
      ],
      ["--move", "--trash"],
    ],
    find: [
      ["--inside", "--size", "--modified-after", "--modified-before"],
      ["--page", "--sheet"],
    ],
    zip: [["--job", "--recursive", "--plan", "--idempotency-key", "--dry-run"]],
    view: [
      ["--page", "--pages"],
      [
        "--url",
        "--revision",
        "--output",
        "--page",
        "--pages",
        "--grid",
        ...selectorFlags,
        "--interval",
        "--artboard",
        "--angle",
      ],
      [
        "--grid",
        "--cursor",
        "--page",
        "--line",
        "--lines",
        "--sheet",
        "--range",
        "--at",
        "--start",
        "--end",
        "--interval",
        "--path",
        "--artboard",
        "--angle",
      ],
    ],
    cat: [
      [
        "--source",
        "--outline",
        "--page",
        "--pages",
        "--sheet",
        "--start",
        "--end",
        "--at",
      ],
      [
        "--outline",
        "--sheet",
        "--table",
        "--chart",
        "--path",
        "--line",
        "--lines",
        "--at",
        "--start",
        "--end",
      ],
      ["--path", "--cursor", "--limit"],
    ],
    ask: [["--ref", "--revision", ...selectorFlags]],
    grep: [["--regex", "--literal"]],
    "app.create": [["--source-ref", "--input"]],
  };
  const rules = pairs[id] ?? [];
  if (id === "find" || id === "ls")
    rules.push(["--refs-only", "--compact", "--fields"]);
  if (["open", "cat", "grep", "ask", "view"].includes(id)) {
    rules.push(
      ["--line", "--lines"],
      ["--page", "--pages"],
      ["--at", "--start", "--end"],
      ["--table", "--chart"],
    );
    const groups = [
      ["--page", "--pages"],
      ["--line", "--lines"],
      ["--at", "--start", "--end"],
      ["--sheet"],
      ["--path"],
      ["--artboard"],
      ["--angle"],
    ];
    groups.forEach((group, i) => {
      for (const flag of group)
        rules.push([flag, ...groups.slice(i + 1).flat()]);
    });
  }
  return rules;
}
function optionInfo(id: string, o: Option, known: Set<string>) {
  const name = o.long ?? o.short!;
  const key = id + "." + name;
  const boolean = !o.required && !o.optional;
  const type = boolean
    ? "boolean"
    : [
          "--limit",
          ...budgetFlags,
          "--timeout",
          "--offset",
          "--page",
          "--line",
          "--table",
          "--chart",
        ].includes(name)
      ? "integer"
      : ["--start", "--end", "--at", "--interval"].includes(name)
        ? "number"
        : "string";
  const raw = o.defaultValue ?? defaults[key] ?? defaults[name];
  const conflictsWith = conflicts(id)
    .flatMap(([flag, ...others]) =>
      flag === name ? others : others.includes(name) ? [flag] : [],
    )
    .filter((flag) => known.has(flag));
  return {
    name,
    short: o.short,
    key: o.attributeName(),
    type,
    required: o.mandatory || !!mandatory[id]?.includes(name),
    value_required: o.required,
    variadic: o.variadic,
    supported: !restrictions[id]?.includes(name),
    ...(o.negate ? { negated: true } : {}),
    ...(name === "--fields"
      ? { delimiter: ",", allowed_fields: projectionFields }
      : {}),
    ...(name === "--include" ? { repeatable: true } : {}),
    ...(name === "--tag" && id === "batch"
      ? { repeatable: true, min_length: 1, max_length: 64 }
      : name === "--tag" || name === "--ref"
        ? { repeatable: true, max_occurrences: name === "--tag" ? 32 : 12 }
        : {}),
    ...(name === "--label" ? { min_length: 1, max_length: 64 } : {}),
    ...(id === "ws.edit" && name === "--name"
      ? { min_length: 1, max_length: 64, pattern: "\\S" }
      : {}),
    ...(name === "--grid" ? { pattern: "^([1-9]|10)x([1-9]|10)$" } : {}),
    ...(budgetFlags.includes(name) ? { minimum: 1 } : {}),
    ...(name === "--limit" ? { minimum: 1, maximum: 100 } : {}),
    ...(name === "--timeout" ? { minimum: 1, maximum: 2147483 } : {}),
    ...(name === "--wait-timeout"
      ? { pattern: "^[0-9]+(ms|s|m|h)$", maximum_ms: 2147483647 }
      : {}),
    ...(name === "--offset" || type === "number" ? { minimum: 0 } : {}),
    ...(["--page", "--line", "--table", "--chart"].includes(name)
      ? { minimum: 1 }
      : {}),
    ...(name === "--revision" ? { pattern: "^[A-Za-z0-9_-]+$" } : {}),
    ...(name === "--target-size"
      ? { pattern: "^[0-9]+(\\.[0-9]+)?(B|[KMG]i?B)$", case_insensitive: true }
      : {}),
    ...(name === "--size"
      ? {
          pattern: "^(<=|>=|=|<|>)?[0-9]+(\\.[0-9]+)?(B|[KMGT]i?B)?$",
          case_insensitive: true,
        }
      : {}),
    ...(name === "--interval" ? { exclusive_minimum: 0 } : {}),
    ...(["--start", "--end", "--at", "--interval"].includes(name)
      ? { unit: "seconds", optional_suffix: "s" }
      : {}),
    ...(name === "--idempotency-key" && ["zip", "ask"].includes(id)
      ? { min_length: 8, max_length: 128 }
      : {}),
    enum: o.argChoices ?? enums[key] ?? enums[name],
    default:
      raw === undefined || (["cat", "batch"].includes(id) && name === "--limit")
        ? undefined
        : type === "integer"
          ? Number(raw)
          : raw,
    conflicts: [
      ...new Set([
        ...conflictsWith,
        ...(budgetFlags.includes(name)
          ? budgetFlags.filter((k) => k !== name)
          : []),
      ]),
    ],
  };
}

function rules(id: string, flags: Set<string>) {
  const constraints: Record<string, unknown[]> = {
    "auth.switch": [
      {
        if_non_interactive: true,
        unless_single_alternative: true,
        require: ["--user"],
      },
    ],
    "page.edit": [
      {
        if_non_interactive: true,
        at_least_one: ["--input", "--title", "--description"],
      },
    ],
    info: [
      {
        if_any: ["--limit", "--cursor", "--user", "--subject-role"],
        require: ["--permissions"],
      },
    ],
    put: [
      { if_any: ["--resume"], forbid: ["local-path", "destination"] },
      { unless: ["--resume"], require: ["local-path", "destination"] },
    ],
    tag: [
      { if_any: ["--list"], forbid: ["object", "names"] },
      { unless: ["--list"], require: ["object"] },
    ],
    share: [
      { if_any: ["--list"], forbid: ["doc", "label"] },
      { unless: ["--list"], require: ["doc"] },
      { if_any: ["--id", "--all"], require: ["--off"] },
      { if_any: ["--id", "--all", "--label"], forbid: ["label"] },
      {
        if_any: ["--ttl", "--download", "--feedback"],
        require_any: ["label", "--label"],
      },
      { if_any: ["--plan"], require_any: ["--off", "label", "--label"] },
    ],
    view: [
      { if_any: ["--grid"], require: ["--pages", "--output"] },
      { if_any: ["--interval"], require: ["--start", "--end"] },
    ],
    batch: [
      {
        if_any: ["--receipt"],
        require: ["--plan", "--yes"],
        forbid: ["--summary", "--dry-run"],
      },
      { if_any: ["--limit", "--cursor"], require: ["--details", "--json"] },
      { if_any: ["--plan", "--details"], forbid: ["scope"] },
      { unless: ["--plan", "--details"], require_any: ["scope", ...selection] },
      { unless: ["--plan", "--details"], require_any: batchActions },
      { if_any: ["--yes"], unless: ["--dry-run"], require: ["--plan"] },
    ],
    grant: [{ exactly_one: ["--user", "--subject-role"] }],
    revoke: [{ exactly_one: ["--user", "--subject-role"] }],
    find: [
      { if_any: ["--page", "--sheet"], require: ["--inside"] },
      { if_any: ["--inside"], enum: { "--type": ["image", "table", "chart"] } },
    ],
    search: [
      {
        scope: ["space", "folder", "current_file"],
        document_reference: false,
        pinned_literal: ["grep", "<query>", "<ref>", "--literal"],
      },
    ],
    cat: [
      {
        if_multiple: "file",
        allowed_formats: ["text", "markdown"],
        forbid: [
          "--revision",
          "--outline",
          "--cursor",
          "--limit",
          "--page",
          "--pages",
          "--line",
          "--lines",
          "--sheet",
          "--range",
          "--at",
          "--start",
          "--end",
          "--path",
          ...budgetFlags,
        ],
        pinned_references: false,
        selections: false,
      },
      { if_any: ["--limit", "--cursor"], require: ["--json"] },
      {
        if_equal: { "--format": "csv" },
        require_any: ["--sheet", "--table"].filter((f) => flags.has(f)),
      },
    ],
    ask: [
      { if_any: ["--ref"], forbid: ["scope"] },
      {
        default_by_scope: {
          "--index-policy": {
            file: "require_ready",
            references: "require_ready",
            folder: "allow_partial",
            space: "allow_partial",
          },
        },
      },
    ],
    zip: [
      {
        unless: ["--job"],
        require: ["destination", "sources"],
        min_items: 1,
        max_items: 100,
      },
      { if_any: ["--job"], forbid: ["destination", "sources"] },
    ],
    "ws.edit": [
      { if_present: ["--ws", "workspace"], equal: ["--ws", "workspace"] },
    ],
    "ws.rm": [
      { unless: ["--dry-run"], together: ["--confirm", "--yes"] },
      { equal: ["--confirm", "workspace"] },
    ],
    "app.create": [
      {
        if_in: { "app-id": ["extract", "compress"] },
        require: ["--source-ref"],
        forbid: ["file-or-url", "--input"],
      },
      {
        if_equal: { "app-id": "extract" },
        forbid: ["--target-size", "--quality", "--name"],
      },
      {
        unless_in: { "app-id": ["extract", "compress"] },
        require: ["file-or-url"],
        forbid: [
          "--source-ref",
          "--destination",
          "--target-size",
          "--quality",
          "--name",
          "--wait",
        ],
      },
    ],
  };
  const list = constraints[id] ?? [];
  if (flags.has("--max-chars"))
    list.push({
      if_any: budgetFlags,
      require: ["--json"],
      ...(id === "cat" ? { forbid: ["--path"] } : {}),
    });
  if (flags.has("--compact"))
    list.push({
      if_any: ["--compact", "--fields", "--refs-only"].filter((f) =>
        flags.has(f),
      ),
      require: ["--json"],
      ...(id === "info" ? { forbid: ["--permissions"] } : {}),
    });
  if (flags.has("--start") && flags.has("--end"))
    list.push({
      together: ["--start", "--end"],
      less_than: ["--start", "--end"],
    });
  if (flags.has("--range"))
    list.push({
      if_any: ["--range"],
      require_any: ["--sheet", "--table"].filter((f) => flags.has(f)),
    });
  if (flags.has("--table"))
    list.push({ if_any: ["--table", "--chart"], require: ["--page"] });
  for (const a of ["--after", "--modified-after"])
    if (flags.has(a))
      list.push({ less_than: [a, a.replace("after", "before")] });
  return list;
}
const obj = { type: "object" } as const;
const string = { type: "string" } as const;
const array = { type: "array" } as const;
const number = { type: "number" } as const;
const bool = { type: "boolean" } as const;
const textOrNull = { type: ["string", "null"] };
const coverage = {
  ...obj,
  properties: {
    total: number,
    returned: number,
    offset: number,
    completeness: string,
    reason: textOrNull,
    resumable: bool,
    eligibleFiles: number,
    searchedFiles: number,
  },
};
const budgetFields = { budget: obj, truncated: bool, truncation: textOrNull };
const pageFields = {
  next_cursor: textOrNull,
  snapshot: textOrNull,
  partial: bool,
  coverage: { anyOf: [string, coverage] },
};
const listResult = {
  ...obj,
  properties: { items: array, ...pageFields },
};
// A normalized preflight is a success payload. Ordinary reads need not return it.
const preflight = {
  ...obj,
  required: [
    "dry_run",
    "submitted",
    "command",
    "target",
    "impact",
    "cost",
    "verified",
    "unverified",
  ],
  properties: {
    dry_run: { const: true },
    submitted: { const: false },
    command: string,
    workspace_id: textOrNull,
    instance: string,
    target: { type: ["object", "string"] },
    impact: obj,
    cost: obj,
    verified: array,
    unverified: array,
  },
};
const receiptFields = {
  summary: bool,
  completed: number,
  remaining: number,
  steps: obj,
  reasons: obj,
  failures: array,
  details: array,
  retry: array,
};
const batchResults = {
  ...array,
  items: {
    ...obj,
    required: ["ok"],
    properties: { ok: bool, steps: array, error: obj, exitCode: number },
  },
};
const exportResult = {
  ...obj,
  required: ["schema_version", "cli_version", "commands", "global_options"],
  properties: {
    schema_version: { const: 1 },
    cli_version: string,
    commands: array,
    global_options: array,
    compact: { enum: ["index", "command"] },
  },
};
// JSON payloads also have dry-run and partial variants. Leave unknown backend fields open.
const objectResult = (properties: Record<string, unknown>) => ({
  ...obj,
  properties,
});
const nullableResult = (properties: Record<string, unknown>) => ({
  type: ["object", "null"],
  properties,
});
const objectFields = {
  id: string,
  name: string,
  workspace_id: string,
  ref: textOrNull,
  path: string,
};
const jobFields = { job_id: string, state: string, status: string };
function resultSchema(id: string) {
  switch (id) {
    case "schema":
    case "capabilities":
      return exportResult;
    case "version.token":
      return objectResult({ file_id: string, version: string });
    case "search":
    case "grep":
      return {
        ...listResult,
        properties: { ...listResult.properties, ...budgetFields },
      };
    case "ls":
    case "find":
      return {
        ...listResult,
        properties: {
          ...listResult.properties,
          ...(id === "find"
            ? { discovery: { enum: ["paged", "legacy"] } }
            : {}),
          items: {
            ...array,
            items: objectResult({
              ...objectFields,
              ref_status: string,
              currentRevisionId: textOrNull,
            }),
          },
        },
      };
    case "version.ls":
    case "ws.ls":
    case "ws.members":
      return listResult;
    case "batch":
      return {
        ...obj,
        properties: {
          items: array,
          count: number,
          plan_id: string,
          ...receiptFields,
          offset: number,
          next_cursor: textOrNull,
          expires_at: string,
          impact: obj,
          selection: obj,
          sample: array,
          blocked: obj,
          conflicts: obj,
          omitted: number,
          expired: bool,
          saved_snapshot: bool,
          dry_run: { const: true },
          batch: { const: true },
          results: batchResults,
        },
        oneOf: [
          {
            required: ["dry_run", "count", "submitted"],
            properties: { submitted: { const: false } },
          },
          { required: ["batch", "plan_id", "count", "results"] },
          {
            required: [
              "batch",
              "plan_id",
              "count",
              "summary",
              "completed",
              "remaining",
              "details",
            ],
            properties: { summary: { const: true } },
          },
        ],
      };
    case "get":
      return {
        ...obj,
        properties: { items: array, count: number, path: string, zip: bool },
      };
    case "config.list":
      return objectResult(
        Object.fromEntries(
          Object.keys(configFields).map((field) => [field, string]),
        ),
      );
    case "config.get":
    case "config.set":
      return objectResult({ key: string, value: textOrNull });
    case "auth.accounts":
      return { ...array, items: objectResult({ id: string, active: bool }) };
    case "auth.login":
    case "auth.status":
      return objectResult({
        authenticated: bool,
        account_id: textOrNull,
        source: string,
      });
    case "auth.logout":
      return objectResult({
        localCredentialRemoved: bool,
        environmentTokenActive: bool,
      });
    case "auth.switch":
      return objectResult({ account: obj, api_url: string });
    case "status":
      return objectResult({ apiUrl: string, webUrl: textOrNull, space: obj });
    case "info":
      return objectResult({
        ...objectFields,
        next_cursor: textOrNull,
        capabilities: obj,
        actions: obj,
        items: array,
        page_count: { type: ["number", "null"] },
        revision_id: textOrNull,
      });
    case "grant":
    case "revoke":
    case "star":
    case "tag":
      return objectResult({
        ...objectFields,
        action_id: string,
        changed: bool,
      });
    case "put":
      return nullableResult({
        ...objectFields,
        batch: bool,
        results: array,
        operationId: string,
        fileId: string,
        revisionId: string,
      });
    case "mkdir":
    case "new":
    case "mv":
    case "cp":
    case "trash":
    case "version.restore":
      return nullableResult(objectFields);
    case "view":
      return objectResult({
        file_id: string,
        revision: string,
        ref: textOrNull,
        viewer_url: textOrNull,
        pages: array,
        items: array,
        next_cursor: textOrNull,
        coverage: array,
      });
    case "app.capabilities":
      return objectResult({
        app_ids: array,
        items: array,
        input_formats: array,
        availability: string,
      });
    case "app.list":
      return objectResult({ items: array, next_cursor: textOrNull });
    case "app.batch":
      return objectResult({ jobs: array });
    case "app.get":
      return objectResult({ ...jobFields, entries: array });
    case "app.create":
      return objectResult({
        ...jobFields,
        entries: array,
        recovery_file: string,
      });
    case "recover":
      return objectResult({
        action: string,
        job_id: textOrNull,
        submission_status: string,
        status: string,
        billing_status: string,
        charged_units: textOrNull,
        next_step: string,
      });
    case "jobs.status":
    case "jobs.result":
    case "app.convert":
    case "app.render":
      return objectResult({ ...jobFields, outputs: array });
    case "app.delete":
    case "app.format-interest":
    case "app.delivery":
      return nullableResult({ job_id: string });
    case "page.open":
      return objectResult({ url: string, opened: bool });
    case "page.item.list":
      return { ...array, items: obj };
    case "page.ls":
    case "album.ls":
    case "album.subscribers":
      return objectResult({ rows: array, count: number });
    case "page.info":
      return objectResult({ page: obj, items: array });
    case "ws.use":
      return objectResult({ workspace_id: string, dry_run: bool });
    case "ws.balance":
      return objectResult({
        available: string,
        frozen: string,
        total: string,
        unit: { const: "credit_unit" },
      });
    case "ws.usage":
      return objectResult({ storage_bytes: string, egress_used_bytes: string });
    case "ws.quota":
      return objectResult({
        storage_bytes: objectResult({
          limit: string,
          used: string,
          remaining: string,
        }),
      });
    case "ws.rm":
    case "ws.deletion-status":
    case "ws.cancel-deletion":
      return objectResult({ state: string, blockers: array, can_delete: bool });
    case "zip":
      return {
        ...obj,
        properties: {
          job_id: string,
          status: string,
          action_id: string,
          recovery_file: string,
          entries: array,
          ready: bool,
        },
      };
    case "ask":
      return {
        ...obj,
        properties: {
          status: { type: "string", enum: ["answered", "no_answer"] },
          reason: textOrNull,
          index_policy: string,
          idempotency_key: string,
          billing_status: string,
          citation_status: string,
          verification: array,
          citations: array,
          claims: array,
          answer: textOrNull,
          coverage: { type: ["object", "null"] },
          chargedUnits: string,
        },
      };
    case "share":
      return {
        ...obj,
        properties: {
          items: array,
          count: number,
          operation: string,
          id: string,
          doc_id: string,
          url: string,
          deleted_count: number,
          expires_at: string,
        },
      };
    case "open":
      return {
        ...obj,
        properties: {
          url: string,
          document_id: string,
          revision_id: string,
          ref: textOrNull,
        },
      };
    case "cat":
      return {
        ...obj,
        properties: {
          text: string,
          text_chunks: array,
          status: string,
          source: string,
          ref: textOrNull,
          revision_id: textOrNull,
          items: {
            ...array,
            items: {
              ...obj,
              properties: {
                input: string,
                file_id: string,
                revision_id: textOrNull,
                ref: textOrNull,
                path: string,
                status: string,
                source: string,
                coverage,
                missing: array,
                locations: array,
                code: string,
                span: {
                  ...obj,
                  properties: {
                    start: number,
                    end: number,
                    unit: { const: "utf16" },
                  },
                },
              },
            },
          },
          ...budgetFields,
          fragment: obj,
          errors: array,
          ...pageFields,
          missing: array,
        },
      };
    case "doctor":
      return {
        ...obj,
        required: ["schema_version", "healthy", "exit_code", "checks"],
        properties: {
          schema_version: { const: 1 },
          healthy: bool,
          exit_code: {
            type: "integer",
            enum: [exitCodes.success, exitCodes.unhealthy],
          },
          checks: {
            ...array,
            items: {
              ...obj,
              required: ["id", "status", "code"],
              properties: {
                id: string,
                code: string,
                status: {
                  ...string,
                  enum: ["pass", "fail", "warning", "skipped"],
                },
                suggestion: string,
                source: string,
                http_status: number,
              },
            },
          },
        },
        oneOf: [
          {
            properties: {
              healthy: { const: true },
              exit_code: { const: exitCodes.success },
            },
          },
          {
            properties: {
              healthy: { const: false },
              exit_code: { const: exitCodes.unhealthy },
            },
          },
        ],
      };
    case "docx.capabilities":
    case "pptx.capabilities":
      return {
        ...listResult,
        properties: { ...listResult.properties, implemented: { const: false } },
      };
    default:
      if (
        id.startsWith("ws.") ||
        id.startsWith("page.") ||
        id.startsWith("album.")
      )
        return nullableResult({ id: string, rowVersion: number });
      return {};
  }
}
const envelopes = {
  success: {
    ...obj,
    required: ["ok", "data", "meta"],
    properties: {
      ok: { const: true },
      data: {},
      meta: {
        ...obj,
        required: ["request_id"],
        properties: { request_id: string, workspace_id: string },
      },
    },
  },
  failure: {
    ...obj,
    required: ["ok", "error", "meta"],
    properties: {
      ok: { const: false },
      error: {
        ...obj,
        required: ["code", "message", "details", "retryable"],
        properties: {
          code: string,
          message: string,
          details: obj,
          retryable: bool,
        },
      },
      meta: {
        ...obj,
        required: ["request_id"],
        properties: { request_id: string },
      },
    },
  },
};
const partialCommands = new Set([
  "batch",
  "cat",
  "get",
  "put",
  "page.create",
  "view",
]);
function exitSchema(id: string) {
  return {
    success: exitCodes.success,
    ...(id === "doctor" && { unhealthy: exitCodes.unhealthy }),
    ...(partialCommands.has(id) && {
      partial_success: exitCodes.partial_success,
    }),
  };
}
// Omit only documented defaults. In particular, false can be a meaningful
// default, and supported=false must survive even for a boolean option.
function compactOption(info: ReturnType<typeof optionInfo>) {
  const {
    required,
    value_required,
    variadic,
    supported,
    conflicts,
    key: _key,
    ...rest
  } = info;
  return {
    ...rest,
    ...(required && { required }),
    ...(value_required !== (info.type !== "boolean") && { value_required }),
    ...(variadic && { variadic }),
    ...(!supported && { supported }),
    ...(conflicts.length && { conflicts }),
  };
}

function manifest(
  root: Command,
  view: "capabilities" | "schema",
  input: string[],
  compact: boolean,
) {
  const selector = input.flat().join(".").trim().replace(/\s+/g, ".");
  if (input.flat().length && !selector) throw usage(t("请指定有效命令"));
  const all: { id: string }[] = [];
  let index = compact && !selector;
  const option = (id: string, o: Option, flags: Set<string>) => {
    const info = optionInfo(id, o, flags);
    return compact ? compactOption(info) : info;
  };
  const global = new Set(
    root.options.filter((o) => o.long && !o.hidden).map((o) => o.long!),
  );
  function visit(cmd: Command, id: string) {
    const group = cmd.commands.length > 0;
    const implemented = isImplemented(cmd);
    const nameOf = (name: string) => (id ? id + "." + name : name);
    if (!selector || id === selector || id.startsWith(selector + ".")) {
      if (compact && group && id === selector) index = true;
      if (index && id !== selector) {
        const { permissions, may_charge, charge_types } = condition(
          id,
          implemented,
        );
        const entry = group
          ? { id, kind: "group", implemented }
          : {
              id,
              kind: "command",
              implemented,
              permissions,
              may_charge,
              charge_types,
            };
        all.push(entry);
        return;
      }
      const options = cmd.options.filter((o) => !o.hidden);
      const flags = new Set([
        ...global,
        ...options.map((o) => o.long ?? o.short!),
      ]);
      const description = {
        id,
        kind: group ? "group" : "command",
        ...condition(id, implemented),
        ...(group
          ? { children: cmd.commands.map((c) => nameOf(c.name())) }
          : {}),
        arguments: cmd.registeredArguments.map((a) => {
          const name = a.name();
          return {
            name,
            type: "string",
            required: a.required,
            variadic: a.variadic,
            enum:
              a.argChoices ??
              (name === "key" && id.startsWith("config.")
                ? Object.keys(configFields)
                : name === "app-id"
                  ? Object.keys(apps).filter(
                      (key) =>
                        !["extract", "compress"].includes(key) ||
                        ["app.create", "app.get", "app.capabilities"].includes(
                          id,
                        ),
                    )
                  : undefined),
            default: a.defaultValue,
            ...(id === "share" && name === "label"
              ? { min_length: 1, max_length: 64 }
              : {}),
            ...(id === "ask" && name === "query"
              ? { min_length: 1, max_length: 512 }
              : {}),
          };
        }),
        options: options.map((o) => option(id, o, flags)),
        ...(view === "schema" && !group
          ? {
              rules: rules(id, flags),
              result: resultSchema(id),
              error:
                id === "batch"
                  ? {
                      ...envelopes.failure.properties.error,
                      properties: {
                        ...envelopes.failure.properties.error.properties,
                        details: objectResult({
                          batch: bool,
                          plan_id: string,
                          count: number,
                          ...receiptFields,
                          results: batchResults,
                        }),
                      },
                    }
                  : compact
                    ? undefined
                    : envelopes.failure.properties.error,
              exit_codes: exitSchema(id),
              channels: {
                json: {
                  success: "stdout",
                  failure: id === "share" ? "stderr" : "stdout",
                },
                text: { success: "stdout", failure: "stderr" },
              },
            }
          : {}),
      };
      all.push(description);
    }
    for (const child of cmd.commands) visit(child, nameOf(child.name()));
  }
  for (const cmd of root.commands) visit(cmd, cmd.name());
  if (!all.length) throw usage(t("未知命令 {0}", [selector]));
  return {
    schema_version: 1,
    cli_version: root.version(),
    ...(compact ? { compact: index ? "index" : "command" } : {}),
    commands: all,
    global_options: root.options
      .filter((o) => !o.hidden && o.long !== "--version")
      .map((o) => option("", o, global)),
    ...(view === "schema" &&
      (compact
        ? { exit_codes: exitCodes }
        : { envelopes, exit_codes: exitCodes, preflight })),
  };
}

export function registerManifest(root: Command, add: Add) {
  for (const view of ["capabilities", "schema"] as const) {
    add(
      root,
      view + " [command...]",
      view === "schema"
        ? t("离线查看命令参数和结果结构")
        : t("离线查看客户端能力、权限与潜在费用"),
      async (ctx, args, options) => {
        if (options.compact && !ctx.opts.json)
          throw usage(t("--compact 需要 --json"));
        return manifest(root, view, args, !!options.compact);
      },
      (c) =>
        c
          .option(
            "--compact",
            t("只看一层命令目录或单条命令的精简参数，需 --json"),
          )
          .addHelpText(
            "after",
            "\n  deckflow " +
              view +
              " find --compact --json\n  deckflow " +
              view +
              " app create --json\n",
          ),
    );
  }
}
