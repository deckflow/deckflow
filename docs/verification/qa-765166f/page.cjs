// Node >= 18 with Ghostscript. Generates two sparse 200-page synthetic PDFs,
// verifies the printed text using gs, and serves the requested parsed page only.
// node page.cjs /absolute/path/to/cli.js > page.json
const fs = require("node:fs"),
  os = require("node:os"),
  path = require("node:path"),
  { spawnSync } = require("node:child_process"),
  assert = require("node:assert/strict");
const sentence = "Overseas revenue: USD -1,230.45 million (*1).";
if (process.env.QA_PAGE_DATA) {
  global.fetch = async (input, init = {}) => {
    const u = new URL(input.url || input);
    const p = u.pathname.replace("/api/spaces/ws", "");
    const tick = (data, code = 200) => {
      let s = JSON.stringify(data);
      fs.appendFileSync(
        process.env.HOME + "/wire.jsonl",
        JSON.stringify({
          p,
          page: u.searchParams.get("page"),
          bytes: Buffer.byteLength(s),
        }) + "\n",
      );
      return new Response(s, {
        status: code,
        headers: { "content-type": "application/json" },
      });
    };
    const f = {
      id: "report",
      spaceId: "ws",
      name: "Annual report.pdf",
      kind: "file",
      format: "pdf",
      folderId: null,
      currentRevisionId: "r1",
      size: +process.env.QA_PAGE_DATA,
    };
    if (p === "/files/report") return tick(f);
    if (p === "/files/report/revisions/r1")
      return tick({ ...f, id: "r1", fileId: "report" });
    if (
      p === "/files/report/revisions/r1/parsed" &&
      u.searchParams.get("page") === "87"
    ) {
      const text = fs.readFileSync(process.env.HOME + "/source.txt", "utf8");
      const missing = !!process.env.MISSING;
      return tick({
        fileId: "report",
        revisionId: "r1",
        source: "parse",
        snapshot: "s",
        status: missing ? "partial" : "ready",
        items: missing ? [] : [{ page: 87, text }],
        coverage: { total: 1, returned: missing ? 0 : 1, offset: 0 },
        missing: missing ? [{ page: 87, reason: "not_ready" }] : [],
        nextCursor: null,
      });
    }
    return tick({ code: "DENIED" }, 403);
  };
} else {
  const home = fs.mkdtempSync(path.join(os.tmpdir(), "qa-sparse-"));
  const cli = path.resolve(process.argv[2]);
  function make(bytes) {
    const fd = fs.openSync(home + "/report.pdf", "w"),
      table = [0];
    let pos = 0;
    function write(s) {
      let b = Buffer.from(s);
      pos += fs.writeSync(fd, b, 0, b.length, pos);
    }
    function obj(n, s) {
      table[n] = pos;
      write(n + " 0 obj\n" + s + "\nendobj\n");
    }
    write("%PDF-1.4\n");
    obj(1, "<< /Type /Catalog /Pages 2 0 R >>");
    obj(
      2,
      "<< /Type /Pages /Count 200 /Kids [" +
        Array.from({ length: 200 }, (_, j) => 4 + 2 * j + " 0 R").join(" ") +
        "] >>",
    );
    obj(3, "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>");
    for (let i = 0; i < 200; i++) {
      const id = 4 + 2 * i;
      obj(
        id,
        "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 3 0 R >> >> /Contents " +
          (id + 1) +
          " 0 R >>",
      );
      const s = (
        i === 86
          ? sentence
          : "Overseas revenue: USD " + (2000 + i) + ".00 million."
      )
        .replaceAll("(", "\\(")
        .replaceAll(")", "\\)");
      const lines = [
        "Annual report - Page " + (i + 1),
        s,
        ...Array.from(
          { length: 55 },
          (_, k) =>
            "Sample appendix row " +
            (k + 1) +
            " for annual reporting. Forecast and actuals are separate.",
        ),
      ];
      const data =
        "BT /F1 9 Tf 18 763 Td 12 TL " +
        lines.map((x) => "(" + x + ") Tj T*").join(" ") +
        " ET";
      obj(
        id + 1,
        "<< /Length " +
          Buffer.byteLength(data) +
          " >>\nstream\n" +
          data +
          "\nendstream",
      );
    }
    // An unused zero-filled stream represents the large asset. Sparse allocation is intentional.
    table[404] = pos;
    const tail = "\nendstream\nendobj\n";
    const foot = (start) =>
      "xref\n0 405\n0000000000 65535 f \n" +
      table
        .slice(1)
        .map((x) => String(x).padStart(10, "0") + " 00000 n \n")
        .join("") +
      "trailer\n<< /Size 405 /Root 1 0 R >>\nstartxref\n" +
      start +
      "\n%%EOF\n";
    const start = bytes - foot(bytes - 100000).length;
    const header = (n) =>
      "404 0 obj\n<< /Length " + String(n).padStart(10, " ") + " >>\nstream\n";
    const pad = start - pos - header(0).length - tail.length;
    assert(pad > 0);
    write(header(pad));
    pos += pad;
    write(tail);
    write(foot(start));
    fs.closeSync(fd);
    assert.equal(fs.statSync(home + "/report.pdf").size, bytes);
    const r = spawnSync(
      "gs",
      [
        "-q",
        "-dSAFER",
        "-dBATCH",
        "-dNOPAUSE",
        "-sDEVICE=txtwrite",
        "-sOutputFile=" + home + "/p-%d.txt",
        home + "/report.pdf",
      ],
      { encoding: "utf8", cwd: home, timeout: 35000 },
    );
    assert.equal(r.status, 0, r.stderr);
    const read = (i) =>
      fs
        .readFileSync(home + "/p-" + i + ".txt", "utf8")
        .trim()
        .replaceAll(/ +/g, " ");
    assert.equal(
      fs.readdirSync(home).filter((x) => /^p-\d+.txt$/.test(x)).length,
      200,
    );
    const text = read(87);
    assert(
      text.includes(sentence) &&
        read(86).includes("2085.00") &&
        read(88).includes("2087.00"),
    );
    fs.writeFileSync(home + "/source.txt", text);
    for (let i = 1; i <= 200; i++) fs.unlinkSync(home + "/p-" + i + ".txt");
    return text;
  }
  const results = [];
  try {
    for (const bytes of [10000000, 300000000]) {
      const text = make(bytes),
        times = [];
      function run(missing = false) {
        fs.writeFileSync(home + "/wire.jsonl", "");
        const start = performance.now();
        const r = spawnSync(
          process.execPath,
          [
            "--require",
            __filename,
            cli,
            "cat",
            "id:report",
            "--page",
            "87",
            "--no-input",
            "--json",
          ],
          {
            cwd: home,
            encoding: "utf8",
            timeout: 8000,
            env: {
              PATH: process.env.PATH,
              HOME: home,
              USERPROFILE: home,
              QA_PAGE_DATA: String(bytes),
              MISSING: missing ? "1" : "",
              DECKFLOW_TOKEN: "fixture",
              DECKFLOW_WORKSPACE: "ws",
              DECKFLOW_API_URL: "https://fixture.invalid/api",
            },
          },
        );
        const ms = Math.round((performance.now() - start) * 100) / 100;
        const out = JSON.parse(r.stdout);
        const trace = fs
          .readFileSync(home + "/wire.jsonl", "utf8")
          .trim()
          .split("\n")
          .map((x) => JSON.parse(x));
        assert.equal(trace.length, 2);
        assert(
          trace[0].p === "/files/report" &&
            trace[1].p.endsWith("/parsed") &&
            trace[1].page === "87",
        );
        if (missing) {
          assert(r.status !== 0 && !out.ok);
          return { exit: r.status, code: out.error.code };
        }
        assert(
          r.status === 0 &&
            out.ok &&
            out.data.text === text &&
            out.data.locations[0].page === 87,
        );
        return { ms, trace, stdout: Buffer.byteLength(r.stdout) };
      }
      const missing = run(true),
        n = run();
      for (let k = 0; k < 3; k++) {
        for (let j = 0; j < 10; j++) run();
        for (let j = 0; j < 67; j++) times.push(run().ms);
      }
      const sorted = [...times].sort((a, b) => a - b),
        p = (q) => sorted[Math.ceil(q * times.length) - 1];
      results.push({
        bytes,
        pages: 200,
        page: 87,
        sourceBytes: Buffer.byteLength(text),
        excerpt: sentence,
        trace: n.trace,
        stdoutBytes: n.stdout,
        missing,
        successes: times.length,
        p50: p(0.5),
        p95: p(0.95),
        p99: p(0.99),
        times,
      });
      console.error(
        JSON.stringify(results.at(-1), (k, v) =>
          k === "times" ? undefined : v,
        ),
      );
    }
    console.log(JSON.stringify(results));
  } finally {
    fs.rmSync(home, { recursive: true, force: true });
  }
}
