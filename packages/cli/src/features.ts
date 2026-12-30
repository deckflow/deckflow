import { workspaceApp, workspaceOptions } from "./archive.js";
import { t } from "./i18n.mjs";
import { documentFile, shareCommand, shareDocument } from "./sharing.js";
import { Command } from "commander";
import { apps, runTask, submitApp } from "./apps.js";
import { Context, inputJson, usage } from "./core.js";
import type { Method, Params } from "@deckflow/sdk";

type Options = Record<string, string | undefined>;
type Run = (ctx: Context, args: string[], options: Options) => Promise<unknown>;
type Register = (command: Command, run: Run) => void;
export function featureCommands(root: Command, register: Register) {
  const add = (
    parent: Command,
    syntax: string,
    description: string,
    run: Run,
  ) => {
    const command = parent.command(syntax).description(description);
    const action = syntax.split(" ")[0];
    const fields: Record<string, string> = {
      input: "--input <json-file|->",
      title: "--title <text>",
      type: "--type <type>",
      file: "--file <file>",
      cursor: "--cursor <cursor>",
      idempotencyKey: "--idempotency-key <key>",
    };
    let options: string[] = [];
    if (parent.name() === "item") {
      if (["add", "update", "reorder"].includes(action)) options = ["input"];
      if (["add", "update"].includes(action)) options.push("title");
      if (action === "add") options.push("type", "file");
    }
    if (parent.name() === "app") {
      if (["create", "batch"].includes(action)) options.push("input");
      if (["create", "batch", "delivery"].includes(action))
        options.push("idempotencyKey");
      if (action === "capabilities") command.option("--input-format <format>");
      if (action === "list") options.push("cursor");
      if (action === "create") workspaceOptions(command);
      if (action === "batch")
        command.option(
          "--plan <id>",
          t("执行前核对 --dry-run 返回的 action_id"),
        );
      if (action === "create")
        command.addHelpText(
          "after",
          [
            "",
            '  deckflow app create extract --source-ref "$ZIP_REF" --dry-run',
            '  deckflow app create compress --source-ref "$PDF_REF" --target-size 10MB --dry-run',
            "  deckflow app create merge-docs cover.pdf report.pdf --dry-run",
            "  deckflow app create html-to-office slides.zip --dry-run",
            "  deckflow app create render-web https://example.org --dry-run",
            `  echo '{"params":{"width":800,"height":600}}' | deckflow app create resize-media photo.jpg --input - --dry-run`,
          ].join("\n"),
        );
    }
    for (const option of options) command.option(fields[option]);
    register(command, async (ctx, args, options) => {
      if (options.idempotencyKey !== undefined && !options.idempotencyKey)
        throw usage(t("--idempotency-key 不能为空"));
      return run(ctx, args, options);
    });
  };
  const invoke = async (
    ctx: Context,
    method: Method,
    params: Record<string, unknown>,
    write = false,
  ) => {
    if (write) {
      // Page item payloads may contain arbitrary user-supplied JSON.
      const { spaceId, id, itemId, fileId, rowVersion } = params;
      const preview = await ctx.confirm(method, {
        spaceId,
        id,
        itemId: typeof itemId === "string" ? itemId : undefined,
        fileId: typeof fileId === "string" ? fileId : undefined,
        rowVersion,
      });
      if (preview) return preview;
    }
    return (await ctx.client())(method, params as Params<typeof method>);
  };
  register(shareCommand(root), shareDocument);
  const page = root.commands.find((command) => command.name() === "page")!;
  for (const action of ["add", "remove"]) {
    const cmd = page
      .command(action + " <page> <doc>")
      .description(
        action === "add" ? t("添加文档到分享页") : t("从分享页移除文档"),
      );
    register(cmd, async (ctx, [id, doc]) => {
      const api = await ctx.client();
      const spaceId = await ctx.space();
      const fileId = (await documentFile(ctx, doc)).id;
      const detail = await api("sharePage.detail", { spaceId, id });
      const params = { spaceId, id, rowVersion: detail.page.rowVersion };
      if (action === "add")
        return invoke(
          ctx,
          "sharePage.addItem",
          { ...params, type: "document", fileId },
          true,
        );
      const matches = detail.items.filter(
        (row) => row.type === "document" && row.fileId === fileId,
      );
      if (matches.length !== 1)
        throw usage(t("无法唯一定位页面文档，请用 page item list 核对条目"));
      return invoke(
        ctx,
        "sharePage.removeItem",
        { ...params, itemId: matches[0].id },
        true,
      );
    });
  }
  add(page, "delete <page>", t("删除分享页"), async (ctx, [id]) => {
    const spaceId = await ctx.space();
    const detail = await (
      await ctx.client()
    )("sharePage.detail", { spaceId, id });
    return invoke(
      ctx,
      "sharePage.remove",
      { spaceId, id, rowVersion: detail.page.rowVersion },
      true,
    );
  });
  const item = page.command("item").description(t("管理页面文档和分区"));
  const items = {
    list: t("列出页面条目"),
    get: t("查看单个条目"),
    add: t("新增文档或分区"),
    update: t("编辑条目标题或策略"),
    remove: t("按条目 ID 移除文档或分区"),
    reorder: t("按完整的 itemIds 数组排序"),
  };
  for (const [action, description] of Object.entries(items)) {
    add(
      item,
      `${action} <page>${["get", "update", "remove"].includes(action) ? " <item-id>" : ""}`,
      description,
      async (ctx, [id, itemId], options) => {
        const spaceId = await ctx.space();
        const detail = await (
          await ctx.client()
        )("sharePage.detail", { spaceId, id });
        if (action === "list") return detail.items;
        if (action === "get") {
          const found = detail.items.find((row) => row.id === itemId);
          if (!found) throw usage(t("未找到页面条目"));
          return found;
        }
        const input = await inputJson(
          typeof options.input === "string" ? options.input : undefined,
        );
        const fields = {
          ...input,
          ...(options.title ? { title: options.title } : {}),
          ...(options.type ? { type: options.type } : {}),
          ...(options.file
            ? {
                fileId: (await documentFile(ctx, options.file)).id,
              }
            : {}),
        };
        const method = {
          add: "sharePage.addItem",
          update: "sharePage.modifyItem",
          remove: "sharePage.removeItem",
          reorder: "sharePage.reorder",
        }[action] as Method;
        return invoke(
          ctx,
          method,
          {
            ...fields,
            spaceId,
            id,
            ...(itemId ? { itemId } : {}),
            rowVersion: detail.page.rowVersion,
          },
          true,
        );
      },
    );
  }
  const app = root
    .command("app")
    .description(t("管理应用任务"))
    .addHelpText(
      "after",
      () =>
        `\n${t("可用的 app-id：")}\n` +
        Object.entries(apps)
          .map(([id, description]) => `  ${id.padEnd(16)} ${t(description)}`)
          .join("\n") +
        "\n\n" +
        `${t("使用 deckflow app capabilities <app-id> 查看支持的格式和参数。")}\n` +
        `  deckflow app capabilities ocr-media\n` +
        `  deckflow app capabilities asr-media\n`,
    );
  const actions = {
    "capabilities [app-id]": t("查看应用能力"),
    "create <app-id> [file-or-url...]": t(
      "用工作区引用、本地文件或网页地址创建任务",
    ),
    "batch <app-id>": t("从 JSON 批量提交应用任务"),
    "list <app-id>": t("列出应用任务"),
    "get <app-id> <job-id>": t("查看应用任务"),
    "delete <app-id> <job-id>": t("删除应用任务及产物"),
    "delivery <app-id> <job-id>": t("领取应用任务结果"),
    "format-interest <app-id> <extension>": t("提交文件格式需求"),
  };
  for (const [syntax, description] of Object.entries(actions)) {
    const action = syntax.split(" ")[0];
    add(app, syntax, description, async (ctx, args, options) => {
      const [toolId, ...targets] = args.flat();
      const [target] = targets;
      if (action === "capabilities" && !toolId)
        return {
          items: [
            {
              action: "convert",
              supports_page_range: false,
              supports_idempotency_key: false,
              input_formats: ["docx", "keynote"],
              output_formats: ["pdf"],
            },
            {
              action: "render",
              supports_page_range: false,
              supports_idempotency_key: false,
              input_formats: ["pptx", "docx", "pdf", "keynote"],
              output_formats: ["webp"],
            },
          ].filter(
            (item) =>
              !options.inputFormat ||
              item.input_formats.includes(options.inputFormat),
          ),
          app_ids: Object.keys(apps),
          availability: "unknown",
          next_cursor: null,
        };
      if (toolId === "extract" || toolId === "compress")
        return workspaceApp(ctx, action, toolId, targets, options);
      if (
        action === "create" &&
        (!targets.length ||
          [
            "sourceRef",
            "destination",
            "targetSize",
            "quality",
            "name",
            "wait",
          ].some((k) => options[k] !== undefined))
      )
        throw usage("app create <app-id> <file-or-url...>");
      if (options.inputFormat)
        throw usage("app capabilities --input-format <format>");
      if (action === "create" || action === "batch")
        return submitApp(ctx, action, toolId, targets, options);
      if (action === "capabilities")
        return (await ctx.client())("tool.capabilities", { toolId });
      if (action === "list")
        return (await ctx.client())("tool.list", {
          toolId,
          spaceId: await ctx.space(),
          cursor: options.cursor,
        });
      if (!target?.trim()) throw usage(t("缺少目标参数"));
      if (action === "format-interest") {
        const params = {
          toolId,
          event: "unsupported_format_selected",
          extension: target,
        } as const;
        return (
          (await ctx.confirm("tool.formatInterest", params)) ??
          (await ctx.client())("tool.formatInterest", params)
        );
      }
      const method =
        action === "get"
          ? "tool.detail"
          : action === "delete"
            ? "tool.delete"
            : "tool.delivery";
      return runTask(
        ctx,
        { method, params: { toolId, jobId: target } },
        options.idempotencyKey,
      );
    });
  }
}
