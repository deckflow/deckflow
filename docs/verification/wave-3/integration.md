# 第三批安装包与本地主站联调

2026-12-30 · [结果、入口摘要与专项记录](integration.json) · [第二批基线](../wave-2/integration.md)

两份 CLI 都是 0.6.1。用已安装的第二批和第三批入口，依次对同一主站提交 `b3524080` 运行同一组检查。临时目录中从跟踪文件重建主站，使用 Node.js 24.14.1、PostgreSQL 17.11、pgvector 0.8.1、Redis 8.4、Playwright 1.64.1 和本地对象存储。独立数据库和缓存仅监听本机回环地址。身份、文件和余额均为测试数据。

| 检查范围                                                | 第二批通过 | 第三批通过 |
| ------------------------------------------------------- | ---------: | ---------: |
| 原有 CLI 联调，包括 P0 矩阵、标记、集合、问答引用和列表 |      33/33 |      33/33 |
| Finder 双向协作及融资演示 A、B 的浏览器定位             |        3/3 |        3/3 |
| 首批证据、身份、扩展名、页图、固定检索和生命周期        |        8/8 |        8/8 |
| 目录分页、同名、撤权、换版和身份变更                    |        1/1 |        1/1 |
| 附加的跨端引用检查，含两个命令                          |        1/1 |        1/1 |
| **合计**                                                |  **46/46** |  **46/46** |

每版各 10 个测试文件，均未跳过用例。两列为相同场景的重复执行，不能合并成独立覆盖。只核验本地可观测结果，未验证外部登录、真实计费、云端队列和远程存储。

## 仅交接引用时，仍能定位到旧版本

先在第二批确认 `--refs-only` 返回 `INVALID_ARGUMENT`，再使用其支持的 `--compact`。第三批直接执行 `ls /2025 --refs-only --json` 与 `find /2025 --name '*融资*.pptx' --refs-only --json`。两条命令对应的单条结果大小依次为 **150 → 94 B** 和 **189 → 94 B**。该数字只计算每个 `items[0]` 的 UTF-8 JSON，使用测试生成的文件 ID 和回环地址，未计算信封、游标或模型用量。

- 每条结果里的原始引用可直接交给 `info`。读回的文件版本相同，页数均为 20。新模式未重复回传文件 ID。
- 将新版上传到原文件。新版目标在第 12 页。分别对先前取得的两条旧引用执行 `open REF --page 18`。Chromium 实际载入旧版第 18 页，两次读取的图像均与独立生成的原图 SHA-256 相符。
- 每版把两个引用分别交给另一回环实例的 `info` 和 `open`，4 次均退出 2 并返回 `REFERENCE_INSTANCE_MISMATCH`，另一端收到 0 次 HTTP 请求。此场景没有新建分享或改变本地余额。
- 原有多文件测试在两个版本上均验证了缺页退出 10、逐项覆盖和正文区间。受限用户的旧游标在撤权或换版后各请求一次即被拒绝，更换身份重放在本地被拒绝。

## 复跑说明

按[隔离环境准备](../wave-2/integration.md#如何复跑)创建新的专用空库、Redis 和本地存储，每次验证进程、目录、端口与回环监听。**测试会重建表，不能复用已有工作库。** 使用[融资稿夹具](../../financing-check.md)，开启 `DECKFLOW_FINANCING_BROWSER=yes` 与 `DECKBASE_FINDER_TEST=yes`。为每版设置 `DECKFLOW_TEST_BINARY` 指向实际安装的 `dist/cli.js`。使用 Jest 的 `cli` 项目串行执行 7 个测试文件。

在临时主站副本的 `src/domain/search/spec/integration/` 放入[第一批专项](../wave-1/integration.md#如何复跑)及配套冒烟入口，另放入 [qa-cursors](../wave-2/backend/qa-cursors.test.ts.txt) 和 [qa-probe](../wave-2/backend/qa-probe.ts.txt)，去除文件名末尾的 `.txt`。两批均使用支持授权分页的主站，令 `QA_SLOT=new`。执行 Jest 的 `domain` 项目时仅传入 `qa-wave1.test.ts`、`qa-cursors.test.ts` 和下述 `qa-wave3.test.ts`，使用 `--runInBand --runTestsByPath`。

<details>
<summary>附加的跨端引用检查</summary>

从同目录的 `financing-cli.domain.test.ts` 复制开头至 `async function inspect(` 所在行之前，追加下方用例，保存为 `qa-wave3.test.ts`。第二批执行时设置 `TRY_PREVIOUS=yes`，第三批不设置此变量。

```ts
it("round-trips bound listing references and preserves the old slide in Chromium", async () => {
  f = await domain.fixture();
  const selected = await domain.request(
    f.token,
    "POST",
    f.base + "/folders",
    { name: "2025" },
    201,
  );
  const first = await upload("A/R1/2025/融资演示.pptx", selected.id, 18);
  const before = (await domain.deps.MBilling.snapshot(f.space.id))
    .available_units;
  const alt = require("node:http").createServer((req, res) => {
    n++;
    res.writeHead(404).end("{}");
  });
  let n = 0;
  await new Promise<void>((resolve) => alt.listen(0, "127.0.0.1", resolve));
  const endpoint = "http://127.0.0.1:" + alt.address().port;
  const legacy = process.env.TRY_PREVIOUS === "yes";
  const mode = legacy ? "--compact" : "--refs-only";
  try {
    const entries = [];
    for (const cmd of ["ls", "find"]) {
      const args = [
        cmd,
        "/2025",
        ...(cmd === "ls" ? [] : ["--name", "*融资*.pptx"]),
      ];
      if (legacy) {
        const unsupported = await cli(f.token, false, ...args, "--refs-only");
        expect(unsupported.code).toBe("INVALID_ARGUMENT");
      }
      const listed = await read(...args, mode);
      expect(listed.items).toHaveLength(1);
      const item = listed.items[0];
      if (!legacy) expect(item.id).toBeUndefined();
      expect(item.ref).toContain(
        "/" + first.file.id + "/" + first.file.currentRevisionId + "?instance=",
      );
      expect(new URL(item.ref).searchParams.get("instance")).toBe(origin);
      const info = await read("info", item.ref);
      expect(info.revision_id).toBe(first.file.currentRevisionId);
      expect(info.page_count).toBe(20);
      entries.push({
        cmd,
        ref: item.ref,
        bytes: Buffer.byteLength(JSON.stringify(item)),
      });
      for (const sub of ["info", "open"]) {
        const reject = await promisify(execFile)(
          process.execPath,
          [binary!, sub, item.ref, "--json", "--no-input"],
          {
            cwd: home,
            timeout: 12000,
            env: {
              HOME: home,
              USERPROFILE: home,
              XDG_CONFIG_HOME: home,
              DECKFLOW_LANG: "zh",
              DECKFLOW_API_URL: endpoint,
              DECKFLOW_WEB_URL: endpoint,
              DECKFLOW_WORKSPACE: f.space.id,
              DECKFLOW_TOKEN: f.token,
            },
          },
        ).then(
          () => {
            throw Error("Unexpected cross-instance success");
          },
          (err) => err,
        );
        expect(reject.code).toBe(2);
        expect(JSON.parse(reject.stdout).error.code).toBe(
          "REFERENCE_INSTANCE_MISMATCH",
        );
        expect(n).toBe(0);
      }
    }
    expect(entries[0].ref).toBe(entries[1].ref);
    const second = await upload(
      "A/R2/2025/融资演示.pptx",
      selected.id,
      12,
      first.file,
    );
    expect(second.file.currentRevisionId).not.toBe(
      first.file.currentRevisionId,
    );
    for (const item of entries) {
      const open = await read("open", item.ref, "--page", "18");
      expect(open.document_id).toBe(first.file.id);
      expect(open.revision_id).toBe(first.file.currentRevisionId);
      expect(new URL(open.url).searchParams.get("revision")).toBe(
        first.file.currentRevisionId,
      );
      expect(new URL(open.url).searchParams.get("page")).toBe("18");
      expect(viewer.active).toBe(true);
      await viewer.preview(open.url, f.token, sha(first.webp));
      process.stdout.write(
        JSON.stringify({
          mode,
          command: item.cmd,
          bytes: item.bytes,
          originalPage: 18,
          replacementPage: 12,
          viewerShaMatched: true,
          foreignRequests: n,
          foreignRefusals: 2,
        }) + "\n",
      );
    }
    expect(
      await domain.deps.MSharePage.TempLink.count({
        where: { spaceId: f.space.id },
      }),
    ).toBe(0);
    expect(
      (await domain.deps.MBilling.snapshot(f.space.id)).available_units,
    ).toEqual(before);
  } finally {
    alt.close();
  }
}, 80000);
```

</details>
