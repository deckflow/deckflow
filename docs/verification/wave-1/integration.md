# 第一批修复的本地主站回归

2026-12-30 对照同一组独立合成数据，使用临时 PostgreSQL 17.11、pgvector 0.8.1、pg_trgm 1.6、Redis 8.4.0、主站与 Web `dd46c58f`、Node 24.14.1 及 Playwright 1.64.1。主站 API、数据库、文件存储及浏览器均使用本机隔离环境。测试只使用新建的模拟用户、临时文件和本地测试余额，没有使用云端账号、外部计费或远程处理队列。完成后已分别核对 PostgreSQL 和 Redis 的正常关闭记录。

修复前使用 `765166f` 的 CLI 入口 `181b7318…d9da`，修复后使用 `dcc6092790d2…cb50`。两个入口各自运行下方同一份 8 项脚本。完整摘要、独立用例结果和计数见[脱敏记录](integration.json)。多个套件覆盖相同流程，数字按组报告，未合并成独立用户任务数。

## 新增验收

| 项目             | 修复前                                                  | 修复后独立核验                                                                                                                                                                                                                           |
| ---------------- | ------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| R1 多文件正文    | 两份 PDF 合读少一页且退出 0，未标明部分结果             | A 缺第 2 页，B 完整。按 A/B、B/A、B/A/B 分别读取 text 和 markdown，6 种组合均退出 10，保留 2/3、3/3 覆盖、缺失原因、固定引用与版本。用每个 UTF-16 区间从顶层正文重取页标记，顺序和原文一致。全部输入不存在时退出 4，错误信封包含两项错误 |
| R2 引用来源      | 精简列表的引用跨服务时向第二个地址发出了请求            | 完整、精简、只选名称三个输出均能在原主站回读，在第二个回环地址均返回 `REFERENCE_INSTANCE_MISMATCH`、退出 2、零请求。另一地址仅用于计数。相同 ID 和不同内容的对照另见[双实例验证](origin.md)                                              |
| R3 空间及预检    | 显式空间与位置目标不一致，预检仍成功                    | 为同一用户授予两个空间操作权。两种参数顺序、空白名称、65 个汉字、环境身份撤销在预检和执行时均退出 2，合计 10 次调用零请求。另验 1 个汉字、64 个表情字符均能预检并各执行一次，主站读回一致                                                |
| R4a 按扩展名查找 | 依次检索 txt、md、pdf、PDF、TXT，命中数为 1、1、3、0、0 | 6 个由 API 创建的无原始后缀标题和 3 个 CLI 文件。5 组普通检索分别命中 3、2、2、1、1 项。逐项比对原件扩展名与 ID，追加格式限制得到相同集合。含 `multi.part.txt` 及 `finance.v2.PDF`                                                       |
| R4a 改名         | 无后缀标题在同后缀目标上误报改类型                      | 给 notes 输入 renamed.txt 时，预检与执行均明确给出标题 renamed。随后直接改成 changed，主站确认版本不变。异后缀和两种已有目标冲突在预检和执行时均拒绝，原对象名不变                                                                       |
| R4a 同名异格式   | 候选包追加验收                                          | 同目录内创建同名 TXT、MD，主站拒绝后者并返回 409。分到三个目录的同标题 TXT、MD、PDF，6 次查找均仅返回目标 ID，含后缀的虚构路径均不能直接读。按 ID 逐份核对预检和实际标题，未改变版本，跨后缀操作均退出 2                                 |
| R7 固定范围      | 原包的字面检索能力可用，旧指南曾推荐不兼容的 search     | 预置两份含相同关键词的文件，中文、英文环境按固定引用执行 grep 各只命中目标文件。固定版本 search 仍在本地拒绝且零请求。这里检查已修订示例的命令路径                                                                                       |
| R9 页图          | 像素流损坏但与保存摘要一致时退出 0，落盘不可读文件      | 通过主站本地对象存储保存故障图，Sharp 读到 320 像素宽的图头，原始像素解码失败。CLI 返回 `PREVIEW_DECODE_FAILED`、退出 5，定位到第 1 页，未留下坏图                                                                                       |
| 文件生命周期     | 原包通过                                                | 重新跑[冒烟脚本](../../../packages/cli/scripts/live-smoke.mjs)，核对上传、下载字节、覆盖版本、恢复、复制、改名、回收和清除。数据库内两份文件及一个目录均为 deleted，两份文件再读均为 404                                                 |

每项结束时均对照主站测试余额与临时分享数。8 个专项场景余额均未变，均无新分享。表中不含有意模拟计费的独立账本测试。用例会在首个失败断言处停止，因此旧包每组的记录长度可能较短。临时构建的初次改名测试把内部状态 6 当成了进程退出码。按[公开映射](../../../packages/cli/src/exit-status.ts)修正为 4 后，同时断言 `OBJECT_EXISTS` 和现有文件未变，再对两个入口复测。

## 各套件结果

| 组别         | 测试套件 | 通过 / 总数 | 跳过 | 核验内容                                                     |
| ------------ | -------: | ----------: | ---: | ------------------------------------------------------------ |
| 修复前专项   |        1 |       2 / 8 |    0 | 原包对照，6 个反例失败，指南命令与常规冒烟通过               |
| 修复前浏览器 |        2 |       3 / 3 |    0 | 融资稿 A / B、Finder 双向协作                                |
| 修复后专项   |        1 |       8 / 8 |    0 | R1、R2、R3、R4a 查找和改名、R7、R9、生命周期冒烟             |
| 同标题补测   |        1 |       1 / 1 |    0 | 同目录拒绝重复，分目录相同标题的 TXT、MD、PDF 查找和逐个改名 |
| 安装包与主站 |        7 |     36 / 36 |    0 | 融资稿、Finder、列表、筛选、回答引用、标记和 9 项综合任务    |
| 主站领域     |        9 |     92 / 92 |    0 | 权限、正文、问答、退款、同键重放、生命周期和标记             |
| 归档接手     |        1 |     10 / 10 |    0 | 任务状态、压缩、受控费用及丢失响应恢复                       |
| 关联领域     |        7 |     23 / 23 |    0 | 设备授权、临时链接、复制恢复、个人标记及作业                 |
| 批量确认     |        2 |       3 / 3 |    0 | 星标、标签、移动和权限恢复后部分重试                         |
| 大目录       |        1 |       4 / 4 |    0 | 从 205 项至 10 万项，授权、排序和前三页                      |

**真实浏览器。** 使用同一批融资稿检验两组象限图。先点开固定引用，在改名、移动和换版后继续核验 R1 的第 18 页，确认 R2 第 12 页是单独的目标。核对缺图、旧版本删除和撤权的拒绝路径。Finder 与 CLI 双向操作复查标记、权限、复制、回收、恢复、下载和临时链接。浏览器在隔离登录会话中运行，使用本地授权，不代表外部身份提供商已通过。

**恢复与费用。** 主站问答账本和归档分别验证一次扣款、同键重放、失败退款及断开后接手，模型与压缩节点的响应受控。103 项贴标和移动在确认前变更两项并添加同名替代和新对象，首次完成 101 项。恢复权限再次确认只补一个标签和一次移动，改名的原件仍阻塞，替代和新增文件未动。另核验 1、10、103 和 250 项星标的确认与回放。

**仍有的成本。** 本次同目录 9 份原件，其中 6 份由 API 创建，3 份由 CLI 上传。普通名称查询需向主站核实扩展名，获取版本元数据令单次请求数从旧包的 2 次变为 10 至 11 次，附加格式时均为 2 次。两种调用在这个样本中结果一致。批量接口及目录翻页的性能优化仍属第二批。大目录套件 10 万项、12 层目录前三页分别用了 640、652、646 ms，每次 50 项。此处只计本地 API，不含 CLI 启动，未扫描 10 万项的全部页面。

**同标题样本。** 首次把两种格式放在同一目录时，主站在创建第二份文件前就以 `resourceDuplicateAdd` 拒绝重复标题。补测保留该拒绝断言，随后让三份原件分处三个不同目录。共运行 21 次 CLI，主站记录 204 次请求，余额未变、分享数为零。仅按用户实际输入和规范化后的目标路径查重，显式输入不带后缀的路径时不额外推导带后缀路径。

**数据口径。** `groups.wave.observations` 和 `groups.titles.observations` 中每个测试的 calls 为直接启动 CLI 的次数。生命周期冒烟由子脚本启动 CLI，未逐条计入 calls。requests 计入所有流经本机 HTTP 服务器的请求，各验收项的处理成本不可直接相加。原包与日常套件的重复场景不重复计为新覆盖。凡需要原件字节的场景都使用本机对象存储。

## 如何复跑

沿用[本地联调准备](../qa-765166f/integration.md#怎样复查)，先创建独占临时数据库及 Redis，核对数据目录、监听端口、进程和测试库名。**测试会重建表，只能连接专用空库。** 本次临时 PostgreSQL 的数据库字符分类为 `en_US.UTF-8`。在 macOS 上使用同一有效的 LANG 和 LC_ALL 启动数据库。使用干净 HOME 和合成认证信息，禁用远程对象存储。主站副本只复制跟踪文件，使用已安装的开发依赖。

- 按[融资演示准备步骤](../../financing-check.md)生成 6 份 20 页 PPTX。所附脚本调用本地演示稿解析器和 Quick Look，提供正文及目标页图。单独验证[处理节点的解码检查](worker.md)。
- 在主站临时副本设置 `DECKFLOW_TEST_BINARY` 为实际安装包的 `dist/cli.js` 绝对路径。按主站 `docs/cli-tests.md` 打开 Finder、融资稿浏览器和基准开关。主站 CLI 用例使用 Jest 的 `cli` project，大目录使用 `benchmark`。独立领域场景列表见 JSON 的 `service`、`related` 和 `archives`。后者需要 CLI 入口，前两组单独执行。
- 将下方 TypeScript 脚本存放到临时主站 `src/domain/search/spec/integration/qa-wave1.test.ts`。在临时主站同级的 `smoke/` 中按原布局放置 CLI 的 `scripts/live-smoke.mjs`、`src/i18n.mjs`、`src/messages.mjs` 和同一份 `dist/cli.js`。脚本会校验入口字节。安装前后的测试分别使用空白目录。
- 将上一轮的[标星与混合操作](../qa-765166f/backend/qa-batch-local.test.ts.txt)和[批量恢复](../qa-765166f/backend/qa-recovery-local.test.ts.txt)去掉 `.txt` 后置于同一路径。仅在已确认隔离的主站副本运行 `pnpm test:domain --runTestsByPath`，逐项传入 `.test.ts` 路径。保留测试状态和汇总数据，不保存凭据或签名资源地址。

<details>
<summary>主站复跑脚本 qa-wave1.test.ts</summary>

```ts
import { execFile } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdtemp, rm, readFile, writeFile, access } from "node:fs/promises";
import { join, resolve } from "node:path";
import { tmpdir } from "node:os";
import { promisify } from "node:util";
import { createServer } from "node:http";
import { PDFDocument } from "pdf-lib";
import sharp from "sharp";
import {
  bootDomain,
  type Fixture,
  type TestDomain,
} from "../../support/domain";
import { searchArtifacts } from "../../adapter/artifacts";
import { recordSlide } from "../../support/pinned-viewer";

const binary = process.env.DECKFLOW_TEST_BINARY!;
const log = (event: object) =>
  process.stdout.write(JSON.stringify(event) + "\n");
const hash = (bytes: Buffer) =>
  createHash("sha256").update(bytes).digest("hex");
let d: TestDomain,
  f: Fixture,
  home: string,
  api: string,
  before: string,
  hits = 0,
  calls = 0;
const balance = async () =>
  String((await d.deps.MBilling.snapshot(f.space.id)).available_units);
async function invoke(args: string[], url = api) {
  const n = hits;
  calls++;
  const env = {
    HOME: home,
    USERPROFILE: home,
    XDG_CONFIG_HOME: home,
    DECKFLOW_API_URL: url,
    DECKFLOW_WEB_URL: url,
    DECKFLOW_WORKSPACE: f.space.id,
    DECKFLOW_TOKEN: f.token,
    DECKFLOW_LANG: "en",
  };
  const r = await promisify(execFile)(
    process.execPath,
    [binary, ...args, "--json", "--no-input"],
    { env, cwd: home, timeout: 30000, maxBuffer: 8 * 1024 * 1024 },
  )
    .then(({ stdout }) => ({ exit: 0, stdout }))
    .catch((e) => ({ exit: e.code, stdout: e.stdout }));
  const v = JSON.parse(r.stdout || "{}");
  return {
    exit: r.exit,
    requests: hits - n,
    ok: v.ok,
    data: v.data,
    error: v.error,
  };
}
const info = (id: string) => d.request(f.token, "GET", f.base + "/files/" + id);
const pdf = async (title: string) => {
  const doc = await PDFDocument.create();
  for (let page = 1; page <= 3; page++)
    doc.addPage([600, 400]).drawText(title + "-P" + page);
  return Buffer.from(await doc.save());
};
beforeAll(async () => {
  if (!binary || !process.env.DECKBASE_TEST_DB_NAME?.endsWith("_integration"))
    throw Error("Refusing non-test environment");
  d = await bootDomain();
  api = await d.server.listen({ host: "127.0.0.1", port: 0 });
  d.deps.Assets.storageConfigs.local!.publicRoot = api + "/objects";
  d.server.server.on("request", () => {
    hits++;
  });
}, 90000);
beforeEach(async () => {
  home = await mkdtemp(join(tmpdir(), "wave-cli-"));
  f = await d.fixture();
  before = await balance();
  hits = 0;
  calls = 0;
});
afterEach(async () => {
  const unchanged = before === (await balance());
  const shares = await d.deps.MSharePage.TempLink.count({
    where: { spaceId: f.space.id },
  });
  log({
    test: expect.getState().currentTestName,
    calls,
    requests: hits,
    unchanged,
    shares,
  });
  if (home) await rm(home, { recursive: true, force: true });
  expect(unchanged).toBe(true);
  expect(shares).toBe(0);
});
afterAll(async () => {
  await d?.close();
});
it("R1 ordered coverage and fixed sources", async () => {
  const docs = [];
  for (const title of ["A", "B"]) {
    const bytes = await pdf(title),
      file = await d.createFile(f, title + ".pdf", bytes);
    docs.push(file);
    const pages = [1, 2, 3].map((index) =>
      index === 2 && title === "A" ? { index, status: "failed" } : { index },
    );
    const elements = pages
      .filter((x) => !x.status)
      .map(({ index: page }) => ({
        page,
        order: 1,
        type: "text",
        text: title + "-P" + page,
      }));
    const data = Buffer.from(
      JSON.stringify({
        format: "pdf",
        schemaVersion: "result.v3",
        source: { sha256: hash(bytes), bytes: bytes.length },
        pages: 3,
        document: { pages, elements },
        resources: [],
      }),
    );
    await searchArtifacts(d.deps).record(
      {
        spaceId: f.space.id,
        fileId: file.id,
        revisionId: file.currentRevisionId,
      },
      "extractedContent",
      "slave:result.v3",
      { name: "extractedContent", data, mediaType: "application/json" },
      "replace",
    );
  }
  const ids = docs.map((o) => "id:" + o.id);
  const one = await invoke(["cat", ids[0]]);
  expect(one.data.missing).toEqual([{ page: 2, reason: "page_missing" }]);
  for (const format of ["text", "markdown"]) {
    for (const order of [
      [0, 1],
      [1, 0],
      [1, 0, 1],
    ]) {
      const { data, ok, exit } = await invoke([
        "cat",
        ...order.map((i) => ids[i]),
        "--format",
        format,
      ]);
      log({
        r: "R1",
        format,
        order,
        ok,
        exit,
        status: data?.status,
        items: data?.items?.map((it: any) => ({
          status: it.status,
          missing: it.missing,
          coverage: it.coverage,
          span: it.span,
        })),
      });
      expect(exit).toBe(10);
      expect(ok).toBe(true);
      expect(data.partial).toBe(true);
      expect(data.status).toBe("partial");
      expect(data.items).toHaveLength(order.length);
      let cursor = 0;
      for (const [k, i] of order.entries()) {
        const x = data.items[k],
          file = docs[i];
        expect(x).toMatchObject({
          input: ids[i],
          file_id: file.id,
          revision_id: file.currentRevisionId,
          source: "parse",
          status: i === 0 ? "partial" : "ready",
          coverage: { total: 3, returned: i === 0 ? 2 : 3 },
          missing: i === 0 ? one.data.missing : [],
          span: { start: cursor, unit: "utf16" },
        });
        expect(x.ref).toContain(
          "/" + file.id + "/" + file.currentRevisionId + "?instance=",
        );
        expect(
          data.text.slice(x.span.start, x.span.end).match(/[AB]-P\d/g),
        ).toEqual(i === 0 ? ["A-P1", "A-P3"] : ["B-P1", "B-P2", "B-P3"]);
        cursor = x.span.end;
      }
      expect(cursor).toBe(data.text.length);
    }
  }
  const all = await invoke(["cat", "id:missingA", "id:missingB"]);
  expect(all.exit).toBe(4);
  expect(all.ok).toBe(false);
  expect(all.error.details.errors).toHaveLength(2);
}, 65000);
it("R2 references keep instance across output modes", async () => {
  const file = await d.createFile(f, "row.pdf", await pdf("Ref"));
  let otherRequests = 0;
  const other = createServer((req, res) => {
    otherRequests++;
    res.writeHead(404).end("{}");
  });
  await new Promise<void>((r) => other.listen(0, "127.0.0.1", r));
  const endpoint =
    "http://127.0.0.1:" + (other.address() as { port: number }).port;
  try {
    for (const flags of [[], ["--compact"], ["--fields", "name"]]) {
      const list = await invoke(["ls", "/", "--limit", "20", ...flags]);
      const ref = list.data.items[0].ref;
      const same = await invoke(["info", ref]);
      const diff = await invoke(["info", ref], endpoint);
      log({
        r: "R2",
        flags,
        same: same.exit,
        cross: diff.exit,
        code: diff.error?.code,
        otherRequests,
      });
      expect(same.data.name).toBe(file.name);
      expect(diff.exit).toBe(2);
      expect(diff.error.code).toBe("REFERENCE_INSTANCE_MISMATCH");
      expect(otherRequests).toBe(0);
    }
  } finally {
    other.close();
  }
}, 45000);
it("R3 conflicting workspaces and invalid requests stay local", async () => {
  const b = await d.fixture();
  await d.join(b, f.user, "manager");
  const first = f.space.id,
    second = b.space.id;
  const detail = (scope: string) => d.request(f.token, "GET", scope);
  const old = (await detail(b.base)).name;
  const edit = ["ws", "edit", second, "--name", "Unexpected"];
  let refused = 0;
  for (const args of [
    ["--ws", first, ...edit],
    [...edit, "--ws", first],
    ["ws", "edit", first, "--name", "   "],
    ["ws", "edit", first, "--name", "文".repeat(65)],
    ["auth", "logout", "--revoke"],
  ]) {
    for (const opts of [["--dry-run"], []]) {
      const r = await invoke([...args, ...opts]);
      if (r.exit !== 2 || r.requests)
        log({ r: "R3", refused, exit: r.exit, requests: r.requests });
      expect(r.exit).toBe(2);
      expect(r.requests).toBe(0);
      refused++;
    }
  }
  expect((await detail(b.base)).name).toBe(old);
  for (const name of ["文", "😀".repeat(64)]) {
    const args = ["ws", "edit", first, "--ws", first, "--name", name];
    const p = await invoke([...args, "--dry-run"]);
    expect(p.data.action_id).toBeTruthy();
    const r = await invoke([...args, "--plan", p.data.action_id]);
    log({
      r: "R3",
      length: [...name].length,
      exit: r.exit,
      code: r.error?.code,
      requests: r.requests,
      refused,
    });
    expect(r.exit).toBe(0);
    expect((await detail(f.base)).name).toBe(name);
  }
}, 45000);
async function withWorker(run: () => Promise<void>) {
  let pumping = true;
  const worker = (async () => {
    while (pumping) {
      await d.work(1);
      await new Promise((r) => setTimeout(r, 140));
    }
  })();
  try {
    await run();
  } finally {
    pumping = false;
    await worker;
  }
}
it("R4a extension lookup across sources", async () => {
  const files = [
    ["notes.txt", "Revenue"],
    ["notes-v2.md", "# Another header"],
    ["fin.pdf", await pdf("Finance")],
    ["finance.v2.PDF", await pdf("Multi-PDF")],
    ["multi.part.txt", "Part"],
    ["CAPS.TXT", "Upper"],
  ] as const;
  const expected = new Map<string, string[]>();
  for (const [name, body] of files) {
    const file = await d.createFile(f, name, body);
    const rev = await d.request(
      f.token,
      "GET",
      f.base + "/files/" + file.id + "/revisions/" + file.currentRevisionId,
    );
    const ext = rev.extension.replace(/^\./, "");
    log({ r: "R4a source", name: file.name, ext, format: rev.format });
    expected.set(ext, [...(expected.get(ext) || []), file.id]);
  }
  await withWorker(async () => {
    for (const ext of ["txt", "md", "pdf"]) {
      const path = "via-cli." + ext;
      await writeFile(
        join(home, path),
        ext === "pdf" ? await pdf("CLI") : ext === "md" ? "# Weekly" : "Text",
      );
      expect((await invoke(["put", path, "/" + path])).exit).toBe(0);
      const item = (await invoke(["info", "/" + path])).data;
      expect(item.name).toBe(path);
      expect(item.id).toBeTruthy();
      expected.set(ext, [...(expected.get(ext) || []), item.id]);
    }
  });
  const failures: string[] = [];
  for (const [ext, ids] of expected) {
    const q = ["find", "--name", "*." + ext];
    const a = await invoke(q),
      b = await invoke([...q, "--format", ext]);
    const same = (data: any) =>
      JSON.stringify(data?.items?.map((x: any) => x.id).sort()) ===
      JSON.stringify([...ids].sort());
    const pa = same(a.data),
      pb = same(b.data);
    log({
      r: "R4a find",
      ext,
      expected: ids.length,
      plain: a.data?.items?.length,
      filtered: b.data?.items?.length,
      same: [pa, pb],
      requests: [a.requests, b.requests],
    });
    if (!pa || !pb) failures.push(ext);
  }
  expect(failures).toEqual([]);
  expect((await invoke(["info", "/notes.txt"])).exit).toBe(4);
}, 95000);
it("R4a rename checks both candidate forms and actual type", async () => {
  const doc = await d.createFile(f, "notes.txt", "Original");
  await d.createFile(f, "taken.txt", "Existing");
  await withWorker(async () => {
    await writeFile(join(home, "reserved.txt"), "CLI");
    expect((await invoke(["put", "reserved.txt", "/reserved.txt"])).exit).toBe(
      0,
    );
  });
  const args = ["mv", "id:" + doc.id];
  for (const [name, code] of [
    ["/forbidden.md", 2],
    ["/taken.txt", 4],
    ["/reserved.txt", 4],
  ] as const) {
    for (const mode of ["--dry-run", "--yes"]) {
      const r = await invoke([...args, name, mode]);
      log({ r: "R4a guarded", name, mode, exit: r.exit, code: r.error?.code });
      expect(r.exit).toBe(code);
      expect(r.error.code).toBe(
        code === 4 ? "OBJECT_EXISTS" : "INVALID_ARGUMENT",
      );
      expect((await info(doc.id)).name).toBe("notes");
    }
  }
  for (const [selector, name] of [
    ["/renamed.txt", "renamed"],
    ["/changed", "changed"],
  ]) {
    const p = await invoke([...args, selector, "--dry-run"]);
    log({
      r: "R4a preview",
      selector,
      exit: p.exit,
      destination: p.data?.destination,
    });
    expect(p.exit).toBe(0);
    expect(p.data.destination).toBe("/" + name);
    const applied = await invoke([
      ...args,
      selector,
      "--plan",
      p.data.action_id,
    ]);
    log({
      r: "R4a execute",
      selector,
      exit: applied.exit,
      name: applied.data?.name,
      code: applied.error?.code,
    });
    expect(applied.exit).toBe(0);
    expect(applied.data.name).toBe(name);
    expect(await info(doc.id)).toMatchObject({
      name,
      currentRevisionId: doc.currentRevisionId,
    });
  }
}, 75000);
it("R7 literal grep maintains the supplied scope", async () => {
  const title = "terms.txt";
  const file = await d.createFile(f, title, "This agreement mentions renewal.");
  await d.createFile(f, "other.txt", "Another renewal.");
  const fixed = (await invoke(["info", "id:" + file.id])).data.ref;
  expect(fixed).toContain(file.currentRevisionId);
  for (const lang of ["zh", "en"]) {
    const g = await invoke([
      "grep",
      "renewal",
      fixed,
      "--literal",
      "--lang",
      lang,
    ]);
    log({
      r: "R7",
      lang,
      exit: g.exit,
      hits: g.data?.items?.length,
      code: g.error?.code,
    });
    expect(g.exit).toBe(0);
    expect(g.data.items).toHaveLength(1);
    expect(g.data.items[0].ref).toContain(
      "/" + file.id + "/" + file.currentRevisionId,
    );
    const ranked = await invoke(["search", "renewal", fixed, "--lang", lang]);
    expect(ranked.exit).toBe(2);
    expect(ranked.requests).toBe(0);
    expect(ranked.error?.code).toBe("UNSUPPORTED_OPERATION");
  }
}, 45000);
it("R9 cannot deliver unreadable WebP even with matching digest", async () => {
  const input = await pdf("broken"),
    file = await d.createFile(f, "preview.pdf", input);
  const image = await sharp({
    create: { width: 320, height: 180, channels: 3, background: "#869cff" },
  })
    .webp({ lossless: true })
    .toBuffer();
  expect(image.toString("ascii", 12, 16)).toBe("VP8L");
  image.fill(0, 25);
  expect((await sharp(image).metadata()).width).toBe(320);
  await expect(sharp(image).raw().toBuffer()).rejects.toThrow();
  await recordSlide(d, f, file, hash(input), 1, image);
  const out = join(home, "broken.webp");
  const r = await invoke([
    "view",
    "id:" + file.id,
    "--page",
    "1",
    "--output",
    out,
  ]);
  const saved = await access(out).then(
    () => true,
    () => false,
  );
  log({
    r: "R9",
    exit: r.exit,
    code: r.error?.code,
    page: r.error?.details?.page,
    saved,
  });
  expect(r.exit).not.toBe(0);
  expect(r.error.code).toBe("PREVIEW_DECODE_FAILED");
  expect(r.error.details.page).toBe(1);
  expect(saved).toBe(false);
}, 35000);
it("lifecycle smoke in a new isolated workspace", async () => {
  const cwd = resolve("../smoke");
  expect(hash(await readFile(binary))).toBe(
    hash(await readFile(join(cwd, "dist/cli.js"))),
  );
  await withWorker(async () => {
    const env = {
      HOME: home,
      TMPDIR: home,
      DECKFLOW_SMOKE_SPACE: f.space.id,
      DECKFLOW_API_URL: api,
      DECKFLOW_WEB_URL: api,
      DECKFLOW_TOKEN: f.token,
      DECKFLOW_LANG: "en",
    };
    await promisify(execFile)(process.execPath, ["scripts/live-smoke.mjs"], {
      cwd,
      env,
      timeout: 115000,
    }).catch((e) => {
      throw Error("Smoke " + e.code + " " + e.stderr?.split("\n")[0]);
    });
  });
  const files = await d.models.File.findAll({ where: { spaceId: f.space.id } });
  const folders = await d.models.Folder.findAll({
    where: { spaceId: f.space.id },
  });
  expect(files.map((r: any) => r.status)).toEqual(["deleted", "deleted"]);
  expect(folders.map((r: any) => r.status)).toEqual(["deleted"]);
  for (const row of files)
    await d.request(
      f.token,
      "GET",
      f.base + "/files/" + row.id,
      undefined,
      404,
    );
  log({
    r: "smoke",
    files: files.length,
    folders: folders.length,
    readAfterDelete: 404,
  });
}, 125000);
```

</details>

<details>
<summary>同标题补测 qa-titles.test.ts</summary>

复制上方脚本中首个 `it("R1 ordered…` 之前的所有导入和公共初始化代码，然后仅追加下方用例。以相同方式单独执行本文件。

```ts
it("R4a same title and distinct original types", async () => {
  const rows = [];
  for (const [ext, bytes] of [
    ["txt", "Overview"],
    ["md", "# Outline"],
    ["pdf", await pdf("Signed")],
  ] as const) {
    const file = await d.createFile(f, "same." + ext, bytes);
    expect(file.name).toBe("same");
    const revision = await d.request(
      f.token,
      "GET",
      f.base + "/files/" + file.id + "/revisions/" + file.currentRevisionId,
    );
    expect(revision.extension.replace(/^\./, "")).toBe(ext);
    if (ext === "txt") {
      await expect(d.createFile(f, "same.md", "# Another")).rejects.toThrow(
        /got 409: .*resourceDuplicateAdd/,
      );
      log({
        r: "R4a same directory",
        status: 409,
        code: "resourceDuplicateAdd",
      });
    }
    const folder = await d.request(
      f.token,
      "POST",
      f.base + "/folders",
      { name: "type-" + ext },
      201,
    );
    const dir = "/type-" + ext + "/";
    const move = await invoke(["mv", "id:" + file.id, dir, "--yes"]);
    log({ r: "R4a move", ext, exit: move.exit, code: move.error?.code });
    expect(move.exit).toBe(0);
    expect(await info(file.id)).toMatchObject({
      name: "same",
      folderId: folder.id,
      currentRevisionId: file.currentRevisionId,
    });
    rows.push({ ext, file, dir });
  }
  expect(new Set(rows.map(({ file }) => file.id)).size).toBe(3);
  for (const { ext, file, dir } of rows) {
    const args = ["find", "--name", "same." + ext];
    for (const filter of [[], ["--format", ext]]) {
      const check = await invoke([...args, ...filter]);
      const ids = check.data?.items?.map((item: any) => item.id);
      log({
        r: "R4a same",
        ext,
        filtered: filter.length > 0,
        exit: check.exit,
        matched: ids?.length,
        idCheck: ids?.[0] === file.id,
      });
      expect(check.exit).toBe(0);
      expect(ids).toEqual([file.id]);
    }
    expect((await invoke(["info", dir + "same." + ext])).exit).toBe(4);
  }
  for (const { ext, file, dir } of rows) {
    const key = "id:" + file.id,
      name = "revised-" + ext;
    const args = ["mv", key, dir + name + "." + ext];
    const wrong = await invoke([
      "mv",
      key,
      dir + name + (ext === "txt" ? ".md" : ".txt"),
      "--yes",
    ]);
    expect(wrong.exit).toBe(2);
    expect(wrong.error.code).toBe("INVALID_ARGUMENT");
    const plan = await invoke([...args, "--dry-run"]);
    expect(plan.data?.destination).toBe(dir + name);
    const applied = await invoke([...args, "--plan", plan.data.action_id]);
    expect(applied.exit).toBe(0);
    expect(applied.data.name).toBe(name);
    expect(await info(file.id)).toMatchObject({
      name,
      currentRevisionId: file.currentRevisionId,
    });
    log({
      r: "R4a id rename",
      ext,
      wrong: wrong.exit,
      preview: plan.exit,
      applied: applied.exit,
      sameVersion: true,
    });
  }
}, 55000);
```

</details>
