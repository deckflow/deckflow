// node contract.cjs /path/to/installed/cli.js > contract.json
// Each CLI runs in a temporary HOME with an in-process synthetic fetch transport.
const fs = require("node:fs"),
  path = require("node:path"),
  os = require("node:os");
const { spawnSync } = require("node:child_process");
if (process.env.DF_SYNTHETIC_HOME) {
  const mode = process.env.DF_MODE,
    size = +process.env.DF_SIZE;
  const file = (i) => ({
    id: "f" + i,
    spaceId: "ws",
    name: "report-" + String(i).padStart(6, "0") + ".pdf",
    kind: "file",
    rowVersion: 1,
    currentRevisionId: "r" + i,
    parentId: null,
    folderId: null,
    format: "pdf",
    status: "active",
    updatedAt: "2026-12-01T01:00:00.000Z",
  });
  global.fetch = async (input, opts = {}) => {
    const url = new URL(input.url || input),
      p = url.pathname.replace("/v1/spaces/ws", ""),
      q = Object.fromEntries(url.searchParams);
    const body = opts.body ? JSON.parse(opts.body) : {};
    const send = (data, code = 200) => {
      const s = JSON.stringify(data);
      fs.appendFileSync(
        process.env.DF_SYNTHETIC_HOME + "/calls",
        JSON.stringify([
          p,
          Buffer.byteLength(s),
          q.page,
          opts.method || "GET",
        ]) + "\n",
      );
      return new Response(s, {
        status: code,
        headers: { "content-type": "application/json" },
      });
    };
    if (p === "/v1/my/spaces")
      return send({ rows: [{ id: "ws", name: "Demo" }], count: 1 });
    if (p === "")
      return send({
        id: "ws",
        name: "Demo",
        memberStatus: "activated",
        status: "enabled",
      });
    if (p === "/folders") return send({ count: 0, rows: [] });
    if (p === "/files") {
      const start = +q._startIndex,
        limit = +q._maxResults;
      return send({
        count: size,
        rows: Array.from(
          { length: Math.max(0, Math.min(size - start, limit)) },
          (_, i) => file(i + start),
        ),
      });
    }
    if (p === "/discovery") {
      const offset = +(body.cursor || 0),
        end = Math.min(size, offset + body.limit);
      return send({
        items: Array.from({ length: end - offset }, (_, i) => {
          const f = file(offset + i);
          return { ...f, path: "/" + f.name };
        }),
        snapshot: "test",
        sortBy: body.sortBy || "name",
        nextCursor: end < size ? String(end) : null,
      });
    }
    const m = p.match(/^\/files\/f(\d+)/);
    if (m) {
      const n = +m[1],
        f = file(n);
      if (n > size || mode === "denied")
        return send({ code: "NOT_FOUND" }, 404);
      if (p.endsWith("/parsed")) {
        const part = mode === "missing" && n === 1;
        let items = part
          ? [
              { page: 1, text: "Section A" },
              { page: 3, text: "Section C" },
            ]
          : [{ page: 1, text: "Section D" }];
        if (mode === "page87")
          items = [
            { page: 86, text: "USD 999" },
            { page: 87, text: "Overseas revenue: USD -1,230.45 million (*1)." },
            { page: 88, text: "USD 888" },
          ].filter((x) => x.page === Number(q.page));
        if (mode === "next-gap") items = [{ page: 1, text: "Section A" }];
        return send({
          fileId: f.id,
          revisionId: f.currentRevisionId,
          source: "parse",
          snapshot: "s",
          status: part ? "partial" : "ready",
          items,
          coverage: {
            total: part || mode === "next-gap" ? 3 : items.length,
            returned: items.length,
            offset: 0,
          },
          missing: part ? [{ page: 2, reason: "not_ready" }] : [],
          nextCursor: null,
        });
      }
      if (p.includes("/revisions/"))
        return send({
          id: f.currentRevisionId,
          fileId: f.id,
          format: "pdf",
          spaceId: "ws",
        });
      return send(f);
    }
    if (p === "/search/find" || p === "/search/query") {
      const hits = [
        {
          fileId: "f1",
          hitId: "h",
          kind: "page",
          revisionId: "r1",
          location: { page: 4 },
          evidence: { matchedText: "自动续约", snippet: "本合同不自动续约。" },
          ref: "deckflow://ws/f1/r1/page/4",
        },
      ];
      return send({
        hits,
        coverage: {
          completeness: "partial",
          eligibleFiles: 3,
          searchedFiles: 1,
        },
        status: "partial",
        requestedMode: body.mode,
        executedModes: [body.mode || "fulltext"],
      });
    }
    return send({ code: "NOT_FOUND" }, 404);
  };
} else {
  const bin = path.resolve(process.argv[2]),
    home = fs.mkdtempSync(path.join(os.tmpdir(), "deckflow-contract-"));
  const results = [];
  function run(label, args, mode = "ready", size = 3, override = {}) {
    fs.writeFileSync(home + "/calls", "");
    const started = performance.now();
    const r = spawnSync(
      process.execPath,
      ["--require", __filename, bin, ...args, "--json", "--no-input"],
      {
        encoding: "utf8",
        timeout: 30000,
        cwd: home,
        env: {
          HOME: home,
          USERPROFILE: home,
          PATH: process.env.PATH,
          DF_SYNTHETIC_HOME: home,
          DF_SIZE: String(size),
          DF_MODE: mode,
          DECKFLOW_TOKEN: "fixture",
          DECKFLOW_WORKSPACE: "ws",
          DECKFLOW_API_URL: "https://fixture.invalid/v1",
          DECKFLOW_LANG: "zh",
          ...override,
        },
      },
    );
    const elapsed = Math.round(performance.now() - started);
    const calls = fs
      .readFileSync(home + "/calls", "utf8")
      .trim()
      .split("\n")
      .filter(Boolean)
      .map((s) => JSON.parse(s));
    const rsp = JSON.parse(r.stdout || r.stderr || "{}");
    const { data, error } = rsp;
    const info = {
      label,
      args: args.map((s, i) =>
        args[i - 1] === "--cursor" || s.length > 180 ? "[continuation]" : s,
      ),
      mode,
      size,
      exit: r.status,
      ms: elapsed,
      ok: rsp.ok,
      code: error?.code,
      message: error?.message,
      calls: calls.length,
      bytes: calls.reduce((a, b) => a + b[1], 0),
      routes: [...new Set(calls.map((x) => x[0]))].slice(0, 12),
      pages: calls.map((x) => x[2]).filter(Boolean),
      stdoutBytes: Buffer.byteLength(r.stdout),
      stderrBytes: Buffer.byteLength(r.stderr),
    };
    if (data?.items)
      Object.assign(info, {
        ids: data.items.map((x) => x.id),
        partial: data.partial,
        coverage: data.coverage,
        next: !!data.next_cursor,
      });
    else info.data = data;
    results.push(info);
    return data;
  }
  try {
    if (process.argv.includes("--check-read")) {
      // A quick regression alarm for silent omission. Full acceptance also
      // requires coverage counts, preserved order and per-input attribution.
      const assert = require("node:assert/strict");
      const a = run("single", ["cat", "id:f1"], "missing");
      assert.equal(a.status, "partial");
      assert.equal(a.missing[0].page, 2);
      for (const [first, second, format] of [
        ["f1", "f2", "text"],
        ["f2", "f1", "text"],
        ["f1", "f2", "markdown"],
      ]) {
        const d = run(
          "multi",
          ["cat", "id:" + first, "id:" + second, "--format", format],
          "missing",
        );
        const objects = [];
        const walk = (o) => {
          if (o && typeof o === "object") {
            objects.push(o);
            Object.values(o).forEach(walk);
          }
        };
        walk(d);
        const reportsMissing = objects.some(
          (o) =>
            Array.isArray(o.missing) && o.missing.some((m) => m?.page === 2),
        );
        const reportsPartial = d?.status === "partial" || d?.partial === true;
        const keptText = ["Section A", "Section C", "Section D"].every((s) =>
          JSON.stringify(d ?? {}).includes(s),
        );
        const exit = results.at(-1).exit;
        console.log(
          JSON.stringify({
            first,
            second,
            format,
            exit,
            reportsMissing,
            reportsPartial,
            keptText,
          }),
        );
        if (
          !reportsMissing ||
          !reportsPartial ||
          !keptText ||
          ![0, 10].includes(exit)
        )
          process.exitCode = 1;
      }
    } else if (process.argv.includes("--scan")) {
      const assert = require("node:assert/strict");
      const a = "deckflow://ws/f1/r1";
      run("skill-search", ["search", "term", a]);
      run("skill-semantic", ["search", "term", a, "--mode", "semantic"]);
      run("skill-grep", ["grep", "Section", a, "--literal"]);
      for (let j = 0; j < 5; j++) {
        for (const glob of ["report-09999?.pdf", "no-match-*.pdf"]) {
          const x = run(
            "sparse-" + j,
            ["find", "/", "--name", glob, "--limit", "20"],
            "ready",
            100000,
          );
          const expected = glob.startsWith("report-")
            ? Array.from({ length: 10 }, (_, i) => "f" + (99990 + i))
            : [];
          assert.deepEqual(
            x.items.map((it) => it.id),
            expected,
          );
          assert(!x.next_cursor);
        }
      }
      for (const typed of [false, true]) {
        let cursor;
        const ids = [];
        do {
          const x = run(
            typed ? "all-typed" : "all-name",
            [
              "find",
              "/",
              "--name",
              "*.pdf",
              "--limit",
              "20",
              ...(typed ? ["--type", "pdf"] : []),
              ...(cursor ? ["--cursor", cursor] : []),
            ],
            "ready",
            1000,
          );
          ids.push(...x.items.map((it) => it.id));
          cursor = x.next_cursor;
          assert(ids.length <= 1000 && x.items.length > 0);
        } while (cursor);
        assert.deepEqual(
          ids,
          Array.from({ length: 1000 }, (_, i) => "f" + i),
        );
      }
      console.log(JSON.stringify(results));
    } else if (process.argv.includes("--measure")) {
      const measurements = [];
      for (let block = 0; block < 3; block++) {
        for (let j = 0; j < 77; j++) {
          const groups = [
            [1000, false],
            [100000, false],
            [1000, true],
            [100000, true],
          ];
          if (j % 2) groups.reverse();
          for (const [n, typed] of groups) {
            const x = run(
              "first",
              [
                "find",
                "/",
                "--name",
                "*.pdf",
                "--limit",
                "20",
                ...(typed ? ["--type", "pdf"] : []),
              ],
              "ready",
              n,
            );
            const r = results.pop();
            if (
              !r.ok ||
              x.items.length !== 20 ||
              x.items.some((it, i) => it.id !== "f" + i)
            )
              throw Error("unexpected results");
            if (j >= 10)
              measurements.push([
                block,
                n,
                typed ? 1 : 0,
                r.ms,
                r.calls,
                r.bytes,
              ]);
          }
        }
        console.error("completed", block, measurements.length);
      }
      console.log(
        JSON.stringify({
          columns: [
            "block",
            "objects",
            "with_type",
            "ms",
            "mock_fetches",
            "response_bytes",
          ],
          measurements,
        }),
      );
    } else {
      const a = "deckflow://ws/f1/r1",
        b = "deckflow://ws/f2/r2";
      run("single-partial", ["cat", "id:f1"], "missing");
      run("multi-partial", ["cat", "id:f1", "id:f2"], "missing");
      run("multi-complete", ["cat", "id:f1", "id:f2"]);
      run("multi-all-missing", ["cat", "id:f1", "id:f2"], "denied");
      run("multi-ref", ["cat", a, b, "--format", "text"]);
      run("multi-ref-budget", ["cat", a, b, "--max-chars", "400"]);
      run("multi-id-dry", ["cat", "id:f1", "id:f2", "--dry-run"], "missing");
      run("page-87", ["cat", "id:f1", "--page", "87"], "page87");
      run("inconsistent-coverage", ["cat", "id:f1"], "next-gap");
      run("grep-negative", ["grep", "自动续约", "--literal", "--compact"]);
      for (const [name, args] of Object.entries({
        "bad-date": ["find", "--after", "2026-02-30"],
        "bad-limit": ["ls", "--limit", "0"],
        "bad-limit-folder": [
          "find",
          "/folder",
          "--type",
          "pdf",
          "--limit",
          "0",
        ],
        "bad-cursor": ["find", "--cursor", "abc"],
        "bad-page": ["cat", "id:f1", "--page", "0"],
        "bad-view": ["view", "id:f1", "--page", "0"],
        "bad-flag": ["find", "--no-such-option"],
        "bad-sort": ["find", "--sort", "name"],
        "bad-filter": ["find", "--type", "not-a-format"],
        "bad-size": ["find", "--size", "-10MB"],
        "bad-ask": ["ask", "test", "--index-policy", "incomplete"],
        "bad-range": [
          "find",
          "--after",
          "2026-02-19",
          "--before",
          "2025-02-19",
        ],
        "bad-workspace": ["ls", "--ws", ""],
        "bad-offset": ["cat", "id:f1", "--page", "1", "--pages", "1-2"],
        unsupported: ["ws", "new", "test"],
      }))
        run(name, args);
      run(
        "auto-choose",
        ["find", "--sort", "updatedAt", "--limit", "1"],
        "ready",
        7,
        { DECKFLOW_WORKSPACE: "" },
      );
      run("empty-env", ["ls", "/", "--limit", "1"], "ready", 7, {
        DECKFLOW_WORKSPACE: " ",
      });
      for (const n of [10, 1000, 20000, 100000]) {
        const name = ["find", "/", "--name", "*.pdf", "--limit", "20"];
        for (const [key, args] of [
          ["name", name],
          ["name-type", [...name, "--type", "pdf"]],
        ]) {
          let cursor;
          for (let j = 0; j < 3; j++) {
            const data = run(
              "directory-" + key + "-" + j,
              [...args, ...(cursor ? ["--cursor", cursor] : [])],
              "ready",
              n,
            );
            cursor = data?.next_cursor;
            if (!cursor) break;
          }
        }
      }
      console.log(JSON.stringify(results, null, 2));
    }
  } finally {
    fs.rmSync(home, { recursive: true, force: true });
  }
}
