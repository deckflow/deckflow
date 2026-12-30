import type { Command } from "commander";
import { location, validateCat } from "./cat.js";
import { previewRef, validatePreviewRevision } from "./view.js";
import { CliError, integer, unsupported, usage } from "./core.js";
import { t } from "./i18n.mjs";
import { readInput } from "./references.js";
import { file, readRevision, type Add, type Options } from "./runtime.js";

function openLocation(o: Options) {
  validatePreviewRevision(o);
  validateCat(o);
  for (const key of ["at", "start", "end"])
    if (
      o[key] !== undefined &&
      !Number.isSafeInteger(Math.round(Number(o[key]) * 1000))
    )
      throw usage("--" + key);
  if (o.line !== undefined && o.lines !== undefined)
    throw usage("--line / --lines");
  if (o.line !== undefined) {
    o.line = String(integer(o.line, 1));
    return { line: Number(o.line) };
  }
  if (o.lines !== undefined) {
    const pair = /^(\d+)-(\d+)$/.exec(o.lines);
    if (!pair) throw usage("--lines N-M");
    const start = integer(pair[1], 1);
    const end = integer(pair[2], start);
    o.lines = start + "-" + end;
    return { lines: o.lines };
  }
  if (o.path !== undefined) return { path: o.path };
  if (o.page !== undefined) o.page = String(Number(o.page));
  return location(o);
}

export function registerOpen(root: Command, add: Add) {
  add(
    root,
    "open <file>",
    t("生成固定版本的查看器链接，需在浏览器登录"),
    async (ctx, [path], options) => {
      const input = await readInput(ctx, path, options, "open");
      const o = input.options;
      const locator = openLocation(o);
      const row = await file(ctx, input.path);
      const revision = await readRevision(ctx, row, input);
      const revisionId = revision?.id ?? row.currentRevisionId;
      if (!revisionId)
        throw new CliError("CONTENT_NOT_AVAILABLE", t("文件尚无可下载版本"), 6);
      const format = String(revision?.format ?? row.format ?? "").toLowerCase();
      const text = [
        "text",
        "txt",
        "md",
        "markdown",
        "json",
        "csv",
        "tsv",
        "xml",
        "html",
      ].includes(format);
      const media =
        /^(?:audio|video|mp[34]|m4[av]|mov|webm|ogg|wav|flac|aac|opus|mkv)$/.test(
          format,
        ) ||
        (format === "binary" &&
          (revision
            ? /^(audio|video)\//.test(revision.detectedMediaType ?? "")
            : !!row.mediaKind));
      if (
        ((o.at || o.start) && !media) ||
        (o.path && !["json", "txt", "text"].includes(format)) ||
        ((o.line || o.lines) && !text) ||
        (o.sheet && format !== "xlsx") ||
        (o.page && !["pptx", "pdf", "docx", "key", "keynote"].includes(format))
      )
        throw unsupported(t("该版本不支持指定的查看位置"));

      const spaceId = await ctx.space();
      const url = new URL(
        (await ctx.webUrl()) +
          "/s/" +
          encodeURIComponent(spaceId) +
          "/files/" +
          encodeURIComponent(row.id),
      );
      url.searchParams.set("revision", revisionId);
      for (const [key, value] of Object.entries(locator))
        url.searchParams.set(key, String(value));

      const ref = await previewRef(ctx, row, revisionId, format, o, input.ref);
      return {
        url: url.href,
        document_id: row.id,
        revision_id: revisionId,
        locator: Object.keys(locator).length ? locator : null,
        ref,
      };
    },
    (c) =>
      c
        .option("--revision <id>", t("读取指定历史版本"))
        .option("--page <n>", t("按原页码读取，页码从 1 开始"))
        .option("--line <n>", t("读取原文行号，从 1 开始"))
        .option("--lines <N-M>", t("原文行区间，包含两端"))
        .option("--sheet <name>", t("指定工作表名称"))
        .option("--range <A1:B3>", t("选择工作表中的 A1 区域"))
        .option("--at <seconds>", t("定位到媒体中的指定秒数，例如 35s"))
        .option("--start <seconds>", t("媒体起点秒数，包含起点"))
        .option("--end <seconds>", t("媒体终点秒数，不含终点"))
        .option("--path <path>", t("选择 JSON 节点，例如 $.items[0]"))
        .addHelpText(
          "after",
          t(
            "生成链接不会创建分享或启动浏览器。请使用 open FILE 代替 view FILE --url。",
          ),
        ),
  );
}
