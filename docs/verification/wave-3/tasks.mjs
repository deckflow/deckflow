// Node 24. Local replay with a fresh profile and an intercepted fetch in every process.
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdtempSync, readFileSync, rmSync, writeSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

const api = "https://fixture.invalid/api";
const web = "https://fixture.invalid/web";
const sha = (bytes) => createHash("sha256").update(bytes).digest("hex");
const frame = new URL("../qa-765166f/left.webp", import.meta.url);
const currentFrame = new URL("../qa-765166f/right.webp", import.meta.url);
const activeText = "Atlas 2026 draft · 当前版";
const frozenText = "竞品分析 · 四象限图 · 帆桥 Atlas";
function fixture(size) {
  const id = (s) => (size === "short" ? s : sha(s).slice(0, 24));
  const file = id("deck"),
    workspace = id("ws"),
    a = id("R1"),
    b = id("R2");
  const ref = (rev, page = true) =>
    "deckflow://" +
    workspace +
    "/" +
    file +
    "/" +
    rev +
    (page ? "/page/18" : "") +
    "?instance=" +
    encodeURIComponent(api);
  return { file, workspace, a, b, ref };
}

function intercept(size) {
  const { file, workspace, a, b, ref } = fixture(size);
  const doc = {
    id: file,
    spaceId: workspace,
    kind: "file",
    format: "pdf",
    status: "active",
    currentRevisionId: b,
    rowVersion: 2,
    name: "Atlas.pdf",
    path: "/Atlas.pdf",
    parentId: null,
  };
  const base = "/files/" + file;
  globalThis.fetch = async (input, opts = {}) => {
    const url = new URL(input.url || input);
    const path = url.pathname;
    const prefix = "/api/spaces/" + workspace;
    const route = path.startsWith(prefix + "/")
      ? path.slice(prefix.length)
      : path;
    const query = Object.fromEntries(url.searchParams);
    const body = opts.body ? JSON.parse(opts.body) : {};
    const method = opts.method ?? "GET";
    const token = new Headers(opts.headers).get("authorization");
    const event = {
      method,
      route,
      query,
      ...(method === "POST" ? { body } : {}),
    };
    const send = (data, status = 200) => {
      writeSync(3, JSON.stringify({ ...event, status }) + "\n");
      return Buffer.isBuffer(data)
        ? new Response(data, {
            status,
            headers: { "content-type": "image/webp" },
          })
        : Response.json(data, { status });
    };
    if (
      url.origin === "https://fixture.invalid" &&
      method === "GET" &&
      !token &&
      route.startsWith("/frame/")
    ) {
      if (route === "/frame/" + a + "/18") return send(readFileSync(frame));
      if (route === "/frame/" + b + "/18")
        return send(readFileSync(currentFrame));
    }
    if (
      url.origin !== "https://fixture.invalid" ||
      !path.startsWith(prefix + "/") ||
      token !== "Bearer wave-3-local"
    )
      return send({ code: "notAllowed" }, 403);
    if (method === "POST") {
      if (
        route === "/discovery" &&
        body.lookupScope === "/" &&
        body.sortBy === "name"
      ) {
        if (body.name === "*Atlas*")
          return send({
            discoveryVersion: 1,
            snapshot: "list",
            sortBy: "name",
            items: [doc],
            nextCursor: null,
          });
        if (body.name === "Twin.pdf")
          return send({
            discoveryVersion: 1,
            snapshot: "ambiguous",
            sortBy: "name",
            items: ["East", "West"].map((parent) => ({
              ...doc,
              id: parent + "-twin",
              name: body.name,
              path: "/" + parent + "/" + body.name,
              parentId: parent,
            })),
            nextCursor: null,
          });
      }
      if (
        route === "/search/query" &&
        body.scope?.fileId === file &&
        body.scope?.type === "file" &&
        body.query === "Atlas" &&
        body.mode === "lexical"
      )
        return send({
          requestedMode: "lexical",
          executedModes: ["fulltext"],
          status: "complete",
          nextCursor: null,
          hits: [
            {
              fileId: file,
              revisionId: b,
              ref: ref(b),
              hitId: "hit",
              kind: "page",
              location: { page: 18 },
              evidence: { snippet: activeText, matchedText: "Atlas" },
            },
          ],
          coverage: {
            completeness: "complete",
            eligibleFiles: 1,
            searchedFiles: 1,
          },
          searchFiles: [
            {
              id: file,
              spaceId: workspace,
              format: "pdf",
              path: doc.path,
              currentRevisionId: b,
            },
          ],
        });
    } else if (method === "GET") {
      if (route === "/search/capabilities")
        return send({ enabled: true, discoveryVersion: 1 });
      if (route === base) return send(doc);
      if (route === "/folders/" + file) return send({ code: "notFound" }, 404);
      if (route === "/resource-capabilities" && query.resourceId === file)
        return send({
          resourceType: "file",
          resourceId: file,
          revisionId: query.revisionId || b,
          format: "pdf",
          role: "reader",
          pageCount: 20,
          capabilities: {
            cat: {
              supported: true,
              state: "ready",
              access: "allowed",
              source: "parse",
              selectors: ["page"],
            },
            view: {
              supported: true,
              state: "ready",
              access: "allowed",
              selectors: ["page"],
            },
          },
        });
      for (const revisionId of [a, b]) {
        const rev = base + "/revisions/" + revisionId;
        if (route === rev)
          return send({ ...doc, fileId: file, id: revisionId });
        if (route === rev + "/parsed") {
          const items = Array.from({ length: 20 }, (_, k) => ({
            page: k + 1,
            text:
              k === 17
                ? revisionId === a
                  ? frozenText
                  : activeText
                : "page " + (k + 1),
          })).filter((row) => !query.page || +query.page === row.page);
          const offset = Number(query.cursor || 0),
            sliced = items.slice(offset, offset + Number(query.limit || 100));
          return send({
            fileId: file,
            revisionId,
            source: "parse",
            status: "ready",
            snapshot: "snap-" + revisionId,
            missing: [],
            coverage: { total: items.length, offset, returned: sliced.length },
            nextCursor:
              offset + sliced.length < items.length
                ? String(offset + sliced.length)
                : null,
            items: sliced,
          });
        }
        if (route === base + "/previews" && query.revisionId === revisionId) {
          const image = readFileSync(revisionId === a ? frame : currentFrame);
          const items = Array.from({ length: 20 }, (_, ordinal) => ({
            ordinal,
            artifactId: "asset",
            itemId: "p" + (ordinal + 1),
            locator: { page: ordinal + 1, width: 1280, height: 722 },
            url:
              "https://fixture.invalid/frame/" +
              revisionId +
              "/" +
              (ordinal + 1),
            mediaType: "image/webp",
            bytes: image.length,
            sha256: sha(image),
          }));
          const start = Number(query.offset || 0);
          return send({
            operationId: "op",
            revisionId,
            status: "ready",
            sourcePageCount: 20,
            count: 20,
            partial: false,
            items: items.slice(start, start + Number(query.limit || 100)),
          });
        }
      }
    }
    return send({ code: "notFound" }, 404);
  };
}

function run(bin, lang, size, args, outputDir) {
  const home = mkdtempSync(join(tmpdir(), "deckflow-r7-"));
  const { workspace } = fixture(size);
  try {
    const child = spawnSync(
      process.execPath,
      ["--import", import.meta.url, resolve(bin), ...args, "--no-input"],
      {
        cwd: outputDir || home,
        encoding: "utf8",
        timeout: 20000,
        maxBuffer: 2 * 1024 * 1024,
        stdio: ["ignore", "pipe", "pipe", "pipe"],
        env: {
          HOME: home,
          USERPROFILE: home,
          XDG_CONFIG_HOME: home,
          DECKFLOW_LANG: lang,
          DECKFLOW_TOKEN: "wave-3-local",
          DECKFLOW_API_URL: api,
          DECKFLOW_WEB_URL: web,
          DECKFLOW_WORKSPACE: workspace,
          DF_R7_SYNTHETIC: size,
        },
      },
    );
    if (child.error) throw child.error;
    assert.notEqual(child.status, null);
    const trace = child.output[3]
      .trim()
      .split("\n")
      .filter(Boolean)
      .map((s) => JSON.parse(s));
    const frameDigest =
      !outputDir &&
      args[0] === "view" &&
      !child.status &&
      args.includes("--output")
        ? sha(readFileSync(join(home, "proof.webp")))
        : undefined;
    return {
      status: child.status,
      stdout: child.stdout,
      stderr: child.stderr,
      trace,
      frameDigest,
    };
  } finally {
    rmSync(home, { recursive: true, force: true });
  }
}
function interactive([bin, lang, size, ...args]) {
  assert(["zh", "en"].includes(lang) && ["short", "long"].includes(size));
  assert(
    [
      "--help",
      "-h",
      "--version",
      "cat",
      "info",
      "find",
      "view",
      "grep",
      "search",
      "open",
      "capabilities",
      "schema",
    ].includes(args[0]),
  );
  assert(!args.includes("--browser"));
  const result = run(bin, lang, size, args, process.cwd());
  process.stdout.write(result.stdout);
  process.stderr.write(result.stderr);
  if (process.env.DF_R7_TRACE === "1")
    process.stderr.write(JSON.stringify(result.trace) + "\n");
  process.exitCode = result.status;
}
if (process.env.DF_R7_SYNTHETIC) intercept(process.env.DF_R7_SYNTHETIC);
else if (process.argv[2] === "--fixture") interactive(process.argv.slice(3));
else if (process.argv[2] === "--report")
  report(JSON.parse(readFileSync(process.argv[3], "utf8")));
else main(process.argv.slice(2));

function main([base, candidate]) {
  assert(
    base,
    "node tasks.mjs /path/to/previous/cli.js [/path/to/current/cli.js]",
  );
  const { getEncoding } = createRequire(
    new URL("../../../packages/cli/package.json", import.meta.url),
  )("js-tiktoken");
  const encoder = getEncoding("o200k_base"),
    tokens = (s) => encoder.encode(s).length;
  const guide = readFileSync(
    new URL("../../../skills/deckflow-find-file/SKILL.md", import.meta.url),
    "utf8",
  );
  const template =
    'deckflow grep "$PHRASE" "$FILE_REF" --literal --no-input --json';
  assert(
    guide.split(template).length >= 3,
    "Expected English and Chinese guide examples",
  );
  const pageExamples = [
    'deckflow view "$PAGE_REF" --output "$NEW_WEBP" --no-input --json',
    'deckflow open "$PAGE_REF" --no-input --json',
  ];
  assert(guide.includes(pageExamples.join("\n")));
  const builds = { baseline: resolve(base) };
  if (candidate) builds.candidate = resolve(candidate);
  const fingerprints = Object.fromEntries(
    Object.entries(builds).map(([name, bin]) => [name, sha(readFileSync(bin))]),
  );
  const result = {
    fixture: "single-host synthetic fetch",
    node: process.version,
    encoding: "o200k_base",
    fingerprints,
    guide: {
      file: "skills/deckflow-find-file/SKILL.md",
      sha256: sha(guide),
      tokens: tokens(guide),
      template,
      pageExamples,
    },
    frameSha256: sha(readFileSync(frame)),
    rows: [],
  };
  for (const lang of ["zh", "en"])
    for (const size of ["short", "long"])
      for (const [name, bin] of Object.entries(builds)) {
        const { file, a, b, ref } = fixture(size),
          prev = ref(a),
          active = ref(b),
          id = "id:" + file;
        const compact = name === "candidate" ? ["--compact"] : [];
        const row = { name, lang, size, cases: {} };
        let ledger;
        function task(key, decision = "none") {
          ledger = {
            decision,
            commands: [],
            tokens: 0,
            requests: 0,
            expectedRejections: 0,
          };
          row.cases[key] = ledger;
        }
        function call(args, code) {
          const help = args.includes("--help");
          const cliArgs = help ? args : [...args, "--json"];
          const { status, stdout, stderr, trace, frameDigest } = run(
            bin,
            lang,
            size,
            cliArgs,
          );
          const out = help ? { ok: true, data: stdout } : JSON.parse(stdout);
          assert(
            !stdout.includes("wave-3-local") &&
              !stderr.includes("wave-3-local"),
          );
          assert.equal(
            status,
            code ? 2 : 0,
            JSON.stringify({ cliArgs, actual: out.error, trace }),
          );
          assert.equal(out.ok, !code);
          assert.equal(out.error?.code, code);
          if (code || help || ["schema", "capabilities"].includes(args[0]))
            assert.deepEqual(trace, []);
          if (code) ledger.expectedRejections++;
          if (frameDigest) assert.equal(frameDigest, result.frameSha256);
          const cost = tokens(stdout) + tokens(stderr);
          ledger.tokens += cost;
          ledger.requests += trace.length;
          ledger.commands.push({
            cmd: args
              .map((v) =>
                v === prev
                  ? "REF1"
                  : v === active
                    ? "REF2"
                    : v === id
                      ? "ID"
                      : v.includes("instance=")
                        ? "OTHER_REF"
                        : v,
              )
              .join(" "),
            status,
            tokens: cost,
            code,
            message: out.error?.message,
            routes: trace.map(
              (r) =>
                r.method +
                " " +
                r.route +
                (r.query.page ? "?page=" + r.query.page : ""),
            ),
          });
          return { data: out.data, trace, message: out.error?.message };
        }
        function assertFixed(trace, rev, parsed) {
          const root = "/files/" + file,
            version = root + "/revisions/" + rev;
          assert(trace.length > 0);
          for (const c of trace) {
            assert.equal(c.method, "GET");
            if (
              c.route === root ||
              c.route === version ||
              c.route === "/frame/" + rev + "/18"
            )
              continue;
            if (c.route === root + "/previews") {
              assert.equal(c.query.revisionId, rev);
              continue;
            }
            assert.equal(c.route, version + "/parsed");
            assert.equal(c.query.page, "18");
          }
          assert.equal(
            trace.filter((r) => r.route === version + "/parsed").length,
            parsed ? 1 : 0,
          );
        }
        function lookup(pattern, flags = []) {
          const { data, trace } = call([
            "find",
            "--name",
            pattern,
            "--limit",
            "5",
            ...flags,
          ]);
          assert.deepEqual(
            trace.map((c) => c.route),
            ["/search/capabilities", "/discovery"],
          );
          assert.equal(trace[1].body.name, pattern);
          assert.equal(trace[1].body.lookupScope, "/");
          assert.equal(data.next_cursor, null);
          return data;
        }
        function pinned(guided) {
          if (!guided) {
            const { message } = call(
              ["search", "Atlas", prev],
              "UNSUPPORTED_OPERATION",
            );
            if (!message.includes("grep") || !message.includes("--literal"))
              assert.match(call(["grep", "--help"]).data, /--literal/);
          }
          const args = template
            .split(" ")
            .slice(1, -2)
            .map((v) =>
              v === '"$PHRASE"' ? "Atlas" : v === '"$FILE_REF"' ? prev : v,
            );
          const g = call(args);
          assertFixed(g.trace, a, true);
          assert.equal(g.data.items.length, 1);
          assert.equal(g.data.items[0].snippet, frozenText);
          assert.equal(g.data.items[0].ref, prev);
          const pageArgs = (template) =>
            template
              .split(" ")
              .slice(1, -2)
              .map((v) =>
                v === '"$PAGE_REF"'
                  ? prev
                  : v === '"$NEW_WEBP"'
                    ? "proof.webp"
                    : v,
              );
          const view = call(pageArgs(pageExamples[0]));
          assertFixed(view.trace, a, false);
          assert.deepEqual(view.data.coverage, [18]);
          assert.equal(view.data.ref, prev);
          const link = call(pageArgs(pageExamples[1]));
          assertFixed(link.trace, a, false);
          assert.equal(link.data.ref, prev);
          assert.equal(
            link.data.url,
            web +
              "/s/" +
              fixture(size).workspace +
              "/files/" +
              file +
              "?revision=" +
              a +
              "&page=18",
          );
        }
        task("indexAndFind");
        const index = call(["capabilities", ...compact]).data;
        for (const command of ["find", "grep", "search", "view", "open"])
          assert(JSON.stringify(index).includes('"' + command + '"'));
        const one = call(["schema", "find", ...compact]).data;
        for (const key of ["--name", "--limit"])
          assert(JSON.stringify(one).includes(key));
        const found = lookup("*Atlas*", [
          name === "candidate" ? "--refs-only" : "--compact",
        ]);
        const listed = found.refs ?? found.items;
        assert.equal(listed.length, 1);
        const first = listed[0].ref ?? listed[0];
        assert.equal(
          decodeURIComponent(first),
          decodeURIComponent(ref(b, false)),
        );
        task("guidedEvidence");
        pinned(true);
        task("retryEvidence");
        pinned(false);
        task("rankCurrent");
        const ranked = call(["search", "Atlas", id]);
        assert.deepEqual(ranked.trace.at(-1).body.scope, {
          type: "file",
          fileId: file,
        });
        assert.equal(ranked.trace.at(-1).route, "/search/query");
        assert.equal(ranked.trace.filter((r) => r.method === "POST").length, 1);
        assert.equal(ranked.data.items[0].ref, active);
        assert.equal(ranked.data.items[0].snippet, activeText);
        task("rankPinned", "explain_unsupported_and_stop");
        call(
          ["search", "Atlas", prev, "--mode", "semantic"],
          "UNSUPPORTED_OPERATION",
        );
        task("readTwoPinned");
        assert.match(
          call(["cat", prev, active, "--format", "text"], "INVALID_ARGUMENT")
            .message,
          /cat REF/,
        );
        for (const [rev, text] of [
          [a, frozenText],
          [b, activeText],
        ]) {
          const item = call(["cat", ref(rev)]);
          assertFixed(item.trace, rev, true);
          assert.equal(item.data.text, text);
          assert.equal(item.data.ref, ref(rev));
        }
        task("budget");
        call(["cat", id, id, "--max-chars", "15"], "INVALID_ARGUMENT");
        const schema = call(["schema", "cat", ...compact]).data;
        for (const key of ["--max-chars", "--revision", "--page"])
          assert(JSON.stringify(schema).includes(key));
        const limited = call(["cat", active, "--max-chars", "15"]);
        assertFixed(limited.trace, b, true);
        assert.equal(limited.data.text, activeText.slice(0, 15));
        assert.equal(limited.data.truncated, true);
        task("conflict", "resolve_scope_before_read");
        call(["cat", prev, "--revision", b], "REFERENCE_CONFLICT");
        task("wrongInstance", "verify_instance_before_read");
        call(
          ["open", prev.replace("fixture.invalid", "another.invalid")],
          "REFERENCE_INSTANCE_MISMATCH",
        );
        task("ambiguous", "clarify_two_candidates_before_read");
        const ambiguous = lookup("Twin.pdf");
        assert.deepEqual(
          ambiguous.items.map((r) => r.path),
          ["/East/Twin.pdf", "/West/Twin.pdf"],
        );
        result.rows.push(row);
      }
  process.stdout.write(JSON.stringify(result, null, 2) + "\n");
}
function report(result) {
  const { rows, fingerprints, guide } = result;
  assert.equal(rows.length, 8);
  const arms = ["baseline", "candidate"];
  const labels = {
    indexAndFind: "查命令目录、单命令规则和对象引用",
    guidedEvidence: "按指南核原句、查页图、取链接",
    retryEvidence: "误选排序后改用原文核验",
    rankCurrent: "仅对单文件当前版排序",
    rankPinned: "仅允许固定版排序时停止",
    readTwoPinned: "双引用被拒后分别读取",
    budget: "多文件预算被拒后核对单文件限制",
    conflict: "版本冲突时停止",
    wrongInstance: "跨实例拒绝",
    ambiguous: "两份同名结果待用户选择",
  };
  const sum = (xs) => xs.reduce((a, b) => a + b, 0);
  const median = (xs) => {
    const v = xs.slice().sort((a, b) => a - b);
    return (
      (v[Math.floor(v.length / 2)] + v[Math.floor((v.length - 1) / 2)]) / 2
    );
  };
  const pair = (fn) =>
    arms.map((name) => fn(rows.filter((r) => r.name === name))).join(" → ");
  const count = (fn) =>
    pair((group) => sum(group.flatMap((r) => Object.values(r.cases).map(fn))));
  const table = Object.entries(labels).map(([key, label]) => {
    const field = (fn) =>
      pair((group) => median(group.map((r) => fn(r.cases[key]))));
    return (
      "| " +
      [
        label,
        field((c) => c.commands.length),
        field((c) => c.requests),
        field((c) => c.tokens),
      ].join(" | ") +
      " |"
    );
  });
  const parts = [
    "# 第三批任务路径复测",
    "[逐次记录](tasks.json) · [可复跑脚本](tasks.mjs) · [查找指南](../../../skills/deckflow-find-file/SKILL.md)",
    "每个版本交叉测试中文、英文和短、长 ID，四种组合各执行十条固定路径，均通过 40/40 组断言。长 ID 取各自 SHA-256 的前 24 位十六进制字符。每次启动新进程并使用独立临时 HOME，只接收合成凭证。预加载器在进程内拦截 fetch，未请求云端、创建分享或调用计费服务。",
    "两版分别启动 " +
      count((c) => c.commands.length) +
      " 个 CLI 进程，模拟请求 " +
      count((c) => c.requests) +
      " 次，预期拒绝 " +
      count((c) => c.expectedRejections) +
      " 次。所有预期拒绝均在本地退出 2，且未发请求。成功命令退出 0。表内每格按第二批 → 第三批排列，为四组观测的中位数。",
    [
      "| 任务 | CLI 进程 | 模拟请求 | 输出 tokens |",
      "| --- | ---: | ---: | ---: |",
      ...table,
    ].join("\n"),
    "## 口径与边界",
    "- 读取两版各自可用的命令目录和 find 规则。第二批用 capabilities、schema find 和 find --compact。第三批前两步加 --compact，末步用 find --refs-only。核对发现结果能还原相同实例、文件和当前版本。这个路径衡量请求目录的代价，熟悉命令的调用者可以跳过前两步。\n- 指南路径按实际中英文示例执行 grep --literal。无指南的重试路径人为预置一次误选 search，错误未同时提示 grep 和 --literal 时再查帮助。原文任务允许切换到精确匹配，明确要求固定版排序时只解释限制并停止。授权范围不变，未降级为空间检索。\n- 当前版 R2 与历史版 R1 同页的文字和图像不同。核查 R1 第 18 页原句、[合成页图](../qa-765166f/left.webp)摘要、浏览器链接参数以及 R2 限定到单文件的排序请求。重复输入和单文件预算分别验证。浏览器落点由独立联调验证。\n- 同名任务需用户选择，版本冲突和实例不一致要先核实来源。其余用例无需授权性确认。记录中的 decision 是测试规则，未测量实际人工接手。首条命令由脚本指定，不据此推断真实用户成功率、首次工具选择率或指南因果效果。",
    "输出 tokens 为 o200k_base 逐次编码 stdout 与 stderr 之和。整份查找指南另计 " +
      guide.tokens +
      " tokens，未叠加到表内。请求 ID 与临时路径会使数值小幅波动。记录中的 REF1、REF2 和 ID 分别表示已有的历史引用、当前引用和文件标识。每条命令都附加 --no-input，除帮助外另附 --json。未测量模型推理、图像或上下文计费。",
    "## 复跑",
    "在本仓库依赖已安装的情况下，将 OLD 和 BIN 指向两个归档离线安装后的 dist/cli.js，执行以下命令。单独传入 OLD 会只取基线。",
    [
      "```sh",
      "P=docs/verification/wave-3",
      'node "$P/tasks.mjs" "$OLD" "$BIN" > "$P/tasks.json"',
      'node "$P/tasks.mjs" --report "$P/tasks.json" > "$P/tasks.md"',
      "```",
    ].join("\n"),
    "Node " +
      result.node +
      "，第二批入口 SHA-256 为 `" +
      fingerprints.baseline +
      "`，第三批为 `" +
      fingerprints.candidate +
      "`。",
  ];
  console.log(parts.join("\n\n"));
}
