/**
 * 手动冒烟脚本（会消耗积分/时间，不进 CI）。
 *
 * 用法：
 *   DECKFLOW_API_KEY=... DECKFLOW_SPACE_ID=... npm run smoke            # 连通性：tools/list + list_tasks
 *   DECKFLOW_API_KEY=... DECKFLOW_SPACE_ID=... npm run smoke -- gen "主题"   # 生成 PPT 全流程（分钟级）
 *   DECKFLOW_API_KEY=... DECKFLOW_SPACE_ID=... npm run smoke -- translate <文件> <from> <to>
 *
 * 通过 stdio 传输拉起 dist 产物，验证的是真实安装形态（需先 npm run build）。
 */
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";

async function main(): Promise<void> {
  const [mode = "ping", ...rest] = process.argv.slice(2);

  const client = new Client({ name: "smoke", version: "0.0.1" });
  await client.connect(
    new StdioClientTransport({
      command: process.execPath,
      args: ["dist/entry/stdio.js"],
      env: { ...process.env } as Record<string, string>,
      stderr: "inherit",
    }),
  );

  const { tools } = await client.listTools();
  console.log(`tools/list → ${tools.length} 个工具`);

  const call = async (name: string, args: Record<string, unknown>) => {
    console.log(`\n→ ${name} ${JSON.stringify(args).slice(0, 200)}`);
    // 长任务：拉高客户端超时，并订阅进度通知（服务端等待中会持续推送，配合 resetTimeoutOnProgress 保活）
    const out = await client.callTool({ name, arguments: args }, undefined, {
      timeout: 660_000,
      resetTimeoutOnProgress: true,
      onprogress: (p) => console.log(`  … ${p.message ?? `${p.progress}/${p.total ?? "?"}`}`),
    });
    const text = (out.content as { text?: string }[])[0]?.text ?? "";
    console.log(out.isError ? `✗ ${text}` : text);
    if (out.isError) process.exitCode = 1;
    return text;
  };

  if (mode === "ping") {
    await call("list_tasks", { maxResults: 5 });
  } else if (mode === "gen") {
    const inputText = rest[0] ?? "用三页介绍 Model Context Protocol：是什么、怎么用、生态现状";
    const created = await call("generate_presentation", { inputText, pageCount: 3 });
    const taskId = JSON.parse(created).taskId as string;
    await call("get_task", { taskId, wait: true, timeoutSeconds: 600 });
    await call("download_task_result", { taskId, resultType: "pptx" });
  } else if (mode === "translate") {
    const [file, from = "zh", to = "en"] = rest;
    if (!file) throw new Error("Usage: npm run smoke -- translate <file> <from> <to>");
    const created = await call("translate_document", { file, from, to, model: "Standard" });
    const taskId = JSON.parse(created).taskId as string;
    await call("get_task", { taskId, wait: true, timeoutSeconds: 600 });
    await call("download_task_result", { taskId });
  } else if (mode === "task") {
    const [taskId] = rest;
    if (!taskId) throw new Error("Usage: npm run smoke -- task <taskId>");
    const detail = await call("get_task", { taskId, wait: true, timeoutSeconds: 600 });
    if (JSON.parse(detail).status === "completed") {
      await call("download_task_result", { taskId, resultType: "pptx" });
    }
  } else {
    throw new Error(`Unknown mode: ${mode} (supported: ping / gen / translate / task)`);
  }

  await client.close();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
