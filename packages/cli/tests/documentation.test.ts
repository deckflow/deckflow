import { readFile, readdir } from "node:fs/promises";
import { join, resolve, dirname } from "node:path";
import { describe, it, expect, afterEach } from "vitest";
import { objectCLI } from "./object-cli.js";

type Option = {
  name: string;
  short?: string;
  value_required: boolean;
  supported: boolean;
  enum?: string[];
};
type Schema = {
  global_options: Option[];
  commands: {
    id: string;
    kind: string;
    implemented: boolean;
    options: Option[];
  }[];
};
const installed = process.env.DECKFLOW_TEST_BINARY;
const base = installed ? resolve(dirname(installed), "..") : resolve("../..");
const examples = (text: string) =>
  text
    .replace(/\\\n\s*/g, " ")
    .split("\n")
    .flatMap((line) => {
      const command = line.match(
        /^(?:\w+="\$\()?deckflow\s+(.+?)(?:\)")?$/,
      )?.[1];
      return command ? [command] : [];
    });
const apikey = "auth login --mode apikey --no-input --json";
const mime = "new /a.txt --type text/plain --dry-run --json";
const token = "auth login --mode token --dry-run --json";

// Inspect every literal flag against the installed executable. Never execute shell text from a document.
function validate(file: string, text: string, schema: Schema) {
  const find = (options: Option[], flag: string) =>
    options.find((o) => o.name === flag || o.short === flag);
  for (const line of examples(text)) {
    if ([apikey, mime, token].includes(line)) continue;
    const tokens = line.match(/"[^"]*"|'[^']*'|\S+/g)!;
    const fail = (reason: string) => {
      throw new Error(file + " → deckflow " + line + " (" + reason + ")");
    };
    let name = "";
    for (let i = 0; i < tokens.length; i++) {
      const word = tokens[i];
      if (word === "--help" || word === "--version") break;
      if (word === "--" || word === "|" || word === ">") break;
      if (word.startsWith("-") && word !== "-") {
        const flag = word.split("=")[0];
        const option =
          find(schema.global_options, flag) ??
          find(schema.commands.find((c) => c.id === name)?.options ?? [], flag);
        if (!option || option.supported === false) fail(flag);
        if (option?.value_required) {
          const value = word.includes("=")
            ? word.slice(word.indexOf("=") + 1)
            : tokens[++i];
          if (!value || value.startsWith("--")) fail(flag);
          if (
            option.enum &&
            !value.includes("$") &&
            !option.enum.includes(value.replace(/^['"]|['"]$/g, ""))
          )
            fail(flag);
        }
      } else if (
        !name ||
        schema.commands.find((c) => c.id === name)?.kind === "group"
      ) {
        name = name ? name + "." + word : word;
        const cmd = schema.commands.find((c) => c.id === name);
        if (!cmd || cmd.implemented === false) fail(name);
      }
    }
  }
}
let client: Awaited<ReturnType<typeof objectCLI>>;
afterEach(async () => {
  await client?.close();
});
describe("issue 167 packaged documentation", () => {
  it("exercises both languages of the find guide without widening a pinned search", async () => {
    const guide = await readFile(
      resolve("../../skills/deckflow-find-file/SKILL.md"),
      "utf8",
    );
    const commands = [
      ...guide.matchAll(/`deckflow ((?:grep|search) [^`\n]+)`/g),
    ].map((m) => m[1]);
    const literal = 'grep "$PHRASE" "$FILE_REF" --literal --no-input --json';
    const ranked = 'search "$QUERY" "id:$FILE_ID" --no-input --json';
    expect(commands).toEqual([literal, ranked, literal, ranked]);
    client = await objectCLI(({ route }) => {
      if (route === "/files/f1")
        return {
          id: "f1",
          name: "Report",
          currentRevisionId: "r2",
          format: "pdf",
          spaceId: "ws",
        };
      if (route === "/files/f1/revisions/r1")
        return { id: "r1", fileId: "f1", format: "pdf" };
      if (route.endsWith("/r1/parsed"))
        return {
          fileId: "f1",
          revisionId: "r1",
          source: "parse",
          status: "ready",
          snapshot: "s",
          items: [{ page: 1, text: "Revenue 收入" }],
          missing: [],
          coverage: { total: 1, returned: 1, offset: 0 },
          nextCursor: null,
        };
      if (route === "/search/query")
        return {
          hits: [],
          requestedMode: "lexical",
          executedModes: ["fulltext"],
          coverage: {
            completeness: "complete",
            eligibleFiles: 1,
            searchedFiles: 1,
          },
        };
    });
    const ref = "deckflow://ws/f1/r1";
    for (const term of ["Revenue", "收入"]) {
      const start = client.calls.length;
      const hits = await client.data("grep", term, ref, "--literal");
      expect(hits.items[0].ref).toContain("/f1/r1/page/1");
      expect(client.calls.slice(start).map((c) => c.route)).toEqual([
        "/files/f1",
        "/files/f1/revisions/r1",
        "/files/f1/revisions/r1/parsed",
      ]);
      const before = client.calls.length;
      expect((await client.run("search", term, ref, "--json")).code).toBe(2);
      expect(client.calls).toHaveLength(before);
      await client.data("search", term, "id:f1");
      expect(client.calls.at(-1)).toMatchObject({
        route: "/search/query",
        body: { scope: { type: "file", fileId: "f1" }, query: term },
      });
    }
  });
  it.each(["zh", "en"])(
    "issue 213: discovers find page bounds offline in %s",
    async (lang) => {
      client = await objectCLI(() => undefined);
      const help = await client.run("--lang", lang, "--help");
      expect(help.code).toBe(0);
      expect(help.stdout).toContain("deckflow find --help");
      expect(help.stdout).toContain("deckflow schema find --json");
      const find = await client.run("--lang", lang, "find", "--help");
      expect(find.code).toBe(0);
      const schema = await client.data("schema", "find");
      const limit = schema.commands[0].options.find(
        (option: Option) => option.name === "--limit",
      );
      expect(limit).toMatchObject({ minimum: 1, maximum: 100, default: 50 });
      const line = find.stdout.split("\n").find((s) => s.includes("--limit"));
      expect(line).toContain(`${limit.minimum}–${limit.maximum}`);
      expect(line).toContain(`"${limit.default}"`);
      expect(client.calls).toEqual([]);
    },
  );
  it("issue 214: checks independently installed skill examples against this CLI schema", async () => {
    client = await objectCLI(() => undefined);
    const schema = (await client.data("schema")) as Schema;
    const skills = resolve("../../skills");
    for (const dir of await readdir(skills, { withFileTypes: true })) {
      if (!dir.isDirectory() || !dir.name.startsWith("deckflow-")) continue;
      const guide = join(skills, dir.name, "SKILL.md");
      const source = await readFile(guide, "utf8");
      const inline = [...source.matchAll(/`(deckflow [^`\n]+)`/g)].map(
        (match) => match[1],
      );
      expect(examples(source).length, guide).toBeGreaterThan(0);
      validate(guide, [source, ...inline].join("\n"), schema);
    }
    expect(client.calls).toEqual([]);
  });
  it.each(["zh", "en"])(
    "issue 203: matches visible actions, completions and migrations in %s",
    async (lang) => {
      client = await objectCLI(({ route, method }) =>
        method === "GET" && route === "/deletion/preflight"
          ? { state: "active", blockers: [] }
          : undefined,
      );
      const { commands } = (await client.data(
        "--lang",
        lang,
        "capabilities",
      )) as Schema;
      const text = await readFile(
        join(base, "docs", lang === "zh" ? "commands.md" : "commands.en.md"),
        "utf8",
      );
      expect(text).not.toContain("ws new/rm/stats");
      for (const term of [
        "deckflow ws rm WORKSPACE_ID --json",
        "--confirm WORKSPACE_ID --yes",
        "share DOC LABEL",
        "page ls",
        "trash",
        "app create extract",
      ])
        expect(text).toContain(term);
      const dist = installed ? dirname(installed) : resolve("dist");
      const shells = await Promise.all(
        ["deckflow.bash", "_deckflow"].map((file) =>
          readFile(join(dist, file), "utf8"),
        ),
      );
      for (const parent of ["", "ws", "app", "jobs"]) {
        const help = await client.run(
          "--lang",
          lang,
          ...(parent ? [parent] : []),
          "--help",
        );
        expect(help.code).toBe(0);
        // The app catalog below the subcommands lists a valid app ID named "extract".
        const section = help.stdout
          .split(lang === "zh" ? "命令：\n" : "Commands:\n")[1]
          .split("\n\n")[0];
        const visible = [...section.matchAll(/^  ([a-z][a-z-]*)\s/gm)].map(
          (m) => m[1],
        );
        const choices = shells.map((shell) =>
          shell
            .match(
              new RegExp('^    "' + parent + '"\\) choices="([^"]*)"', "m"),
            )?.[1]
            .split(" "),
        );
        for (const { id, implemented } of commands) {
          const path = id.split(".");
          const child = path.pop()!;
          if (path.join(".") !== parent) continue;
          for (const list of [visible, ...choices])
            expect(list?.includes(child), id).toBe(implemented);
        }
      }
      for (const args of [
        ["jobs", "ls"],
        ["ws", "stats"],
        ["app", "extract", "id:f"],
        ["pptx", "info", "id:f"],
      ]) {
        const failure = await client.run("--lang", lang, ...args, "--json");
        expect(failure.code).toBe(2);
        expect(JSON.parse(failure.stdout).error.code).toBe("NOT_IMPLEMENTED");
      }
      for (const [args, replacement] of [
        ["share list", "page ls"],
        ["rm id:f", "trash"],
        ["ops convert", "app"],
        ["tool create", "app"],
      ]) {
        const failed = await client.run(
          "--lang",
          lang,
          ...args.split(" "),
          "--json",
        );
        expect(failed.code).toBe(2);
        const channel = args.startsWith("share ")
          ? failed.stderr
          : failed.stdout;
        expect(JSON.parse(channel).error.message).toContain(replacement);
      }
      expect(client.calls).toEqual([]);
      const preview = await client.data("--lang", lang, "ws", "rm", "ws");
      expect(preview).toMatchObject({
        dry_run: true,
        submitted: false,
        can_delete: true,
      });
      expect(client.calls.map((c) => [c.method, c.route])).toEqual([
        ["GET", "/deletion/preflight"],
      ]);
    },
    30000,
  );
  it("checks both READMEs and references and diagnoses a broken example", async () => {
    client = await objectCLI(() => undefined);
    const schema = (await client.data("schema")) as Schema;
    for (const file of [
      "README.md",
      installed ? "docs/README.zh-CN.md" : "README.zh-CN.md",
      "docs/commands.md",
      "docs/commands.en.md",
    ]) {
      const text = await readFile(join(base, file), "utf8");
      expect(examples(text).length).toBeGreaterThan(10);
      validate(file, text, schema);
      expect(() =>
        validate(file, text + "\ndeckflow ls / --broken-option", schema),
      ).toThrow(file + " → deckflow ls / --broken-option");
      expect(() =>
        validate(file, "deckflow search query --mode broken", schema),
      ).toThrow(file + " → deckflow search query --mode broken");
      if (file.includes("README")) {
        const good = "--no-input --json config get lang";
        expect(examples(text)).toContain(good);
        const result = await client.run(...good.split(" "));
        expect(result.code).toBe(0);
        expect(JSON.parse(result.stdout)).toMatchObject({
          ok: true,
          data: { key: "lang" },
        });
      } else {
        for (const command of [
          apikey,
          mime,
          "new /a.txt --dry-run --json",
          token,
          "ls / --ws WORKSPACE_ID --json",
        ])
          expect(examples(text)).toContain(command);
      }
    }
    expect(client.calls).toEqual([]);
  });
  it.each(["zh", "en"])(
    "keeps search, grep and ask help aligned with offline rejections in %s",
    async (lang) => {
      client = await objectCLI(() => undefined);
      for (const command of [[], ["ask"]]) {
        const help = await client.run("--lang", lang, ...command, "--help");
        expect(help.code).toBe(0);
        if (!command.length)
          expect(help.stdout).toMatch(/^ls .+find .+grep .+search .+ask .+$/m);
        for (const text of [
          "grep",
          "search",
          "ask",
          ...(command.length
            ? [
                "ok=true",
                "answered",
                "no_answer",
                "coverage.completeness=partial",
                "--idempotency-key",
              ]
            : []),
        ])
          expect(help.stdout).toContain(text);
        expect(help.stdout).not.toMatch(/^\s+seek\b/m);
      }
      const legacy = await client.run(
        "--lang",
        lang,
        "seek",
        "foo",
        "--ignore-case",
        "--json",
      );
      expect(legacy.code).toBe(2);
      expect(JSON.parse(legacy.stdout).error.message).toMatch(
        /search .*--mode semantic/,
      );
      for (const flag of ["--session=a", "--session="]) {
        const result = await client.run(
          "--lang",
          lang,
          "ask",
          "foo",
          flag,
          "--json",
        );
        expect(result.code).toBe(2);
        expect(JSON.parse(result.stdout).error.code).toBe(
          "UNSUPPORTED_OPERATION",
        );
      }
      expect(
        (await client.run("--lang", lang, "search", "--help")).stdout,
      ).not.toContain("--ignore-case");
      expect(
        (await client.run("--lang", lang, "grep", "--help")).stdout,
      ).toContain("--ignore-case");
      expect(client.calls).toEqual([]);
    },
  );
  it.each(["zh", "en"])(
    "exercises successful, unsupported and deprecated examples in %s with isolated credentials",
    async (lang) => {
      client = await objectCLI(({ route, method }) => {
        if (method !== "GET") return undefined;
        if (route === "") return { regionId: "reg" };
        if (route.includes("/regions"))
          return { rows: [{ id: "reg", capabilities: {} }], count: 1 };
        if (route.match(/^\/(folders|files)$/)) return { rows: [], count: 0 };
        return undefined;
      });
      expect(
        await client.data("--lang", lang, "ls", "/", "--ws", "ws"),
      ).toMatchObject({ items: [] });
      const help = await client.run("--lang", lang, "new", "--help");
      expect(help.stdout).toMatch(/--type <mime>.*(Unsupported|不支持)/);
      expect(help.stdout).toContain("deckflow new /a.txt --dry-run --json");
      expect(
        await client.data("--lang", lang, "new", "/a.txt", "--dry-run"),
      ).toMatchObject({ dry_run: true, submitted: false });
      const unsupported = await client.run("--lang", lang, ...mime.split(" "));
      expect(unsupported.code).toBe(2);
      expect(JSON.parse(unsupported.stdout)).toMatchObject({
        ok: false,
        error: { code: "UNSUPPORTED_OPERATION" },
      });
      expect(client.calls.filter((c) => c.method !== "GET")).toMatchObject([
        { method: "POST", route: "/discovery", body: { sortBy: "name" } },
      ]);
      await client.close();
      client = await objectCLI(() => undefined, "");
      const invalid = await client.run("--lang", lang, ...apikey.split(" "));
      expect(invalid.code).toBe(2);
      expect(JSON.parse(invalid.stdout)).toMatchObject({
        ok: false,
        error: { code: "INVALID_ARGUMENT" },
      });
      const deprecated = await client.run("--lang", lang, ...token.split(" "));
      expect(deprecated.code).toBe(0);
      expect(deprecated.stderr).toMatch(/--mode/);
      expect(JSON.parse(deprecated.stdout)).toMatchObject({
        ok: true,
        data: { dry_run: true, submitted: false },
      });
      expect(client.calls).toEqual([]);
    },
  );
});
