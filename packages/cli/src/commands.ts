import { promptPage } from "./sharing.js";
import { directory } from "./runtime.js";
import { t } from "./i18n.mjs";
import { createHash, randomUUID } from "node:crypto";
import type { Command } from "commander";
import openBrowser from "open";
import { createInterface } from "node:readline/promises";
import { authorizationMode, browserLogin } from "./auth.js";
import {
  CliError,
  Context,
  configFields,
  configKey,
  endpoint,
  inputJson,
  integer,
  page,
  selectAccount,
  stdinText,
  unsupported,
  usage,
} from "./core.js";

type Options = Record<string, string | undefined>;
type Register = (
  cmd: Command,
  run: (ctx: Context, args: string[], opts: Options) => Promise<unknown>,
) => void;
const paginate = (c: Command) =>
  c
    .option("--limit <n>", t("每页条数，1–100"))
    .option("--offset <n>", t("分页偏移"));
const payload = (c: Command) =>
  c.option("--input <json-file|->", t("从文件或标准输入读取 JSON"));
function required(value: string | undefined, option: string): string {
  if (!value?.trim()) throw usage(t("缺少 {0}", [option]));
  return value;
}
function withOptions(
  data: Record<string, unknown>,
  options: Record<string, unknown>,
) {
  return {
    ...data,
    ...Object.fromEntries(
      Object.entries(options).filter(([, v]) => v !== undefined),
    ),
  };
}
const modernPage = (o: Options) => {
  const p = page(o);
  return { limit: p._maxResults, offset: p._startIndex };
};

function configHelp(action: "get" | "set") {
  const fields = Object.entries(configFields);
  const lines = fields.map(([key, field]) => {
    const label = action === "set" ? `${key} <${field.format}>` : key;
    return `  ${label.padEnd(16)} ${t(field.description)}`;
  });
  if (action === "set") {
    lines.push(
      "",
      t(
        "URL 必须是完整的 HTTP(S) 地址，不可包含用户名、密码、查询参数或片段。",
      ),
      t("空间 ID 可从 deckflow ws ls 获取，保存时会验证当前凭据的访问权限。"),
      "",
      t("示例："),
      ...fields.map(
        ([key, field]) => `  deckflow config set ${key} ${field.example}`,
      ),
    );
  }
  return `
${t("支持的配置项（键名区分大小写）：")}
${lines.join("\n")}`;
}

async function openPage(ctx: Context, id: string, o: Options) {
  const web = await ctx.webUrl();
  const spaceId = await ctx.space();
  const api = await ctx.client();
  const { page } = await api("sharePage.detail", { spaceId, id }).catch(
    (error) => {
      if ((error as { status?: number }).status !== 404) throw error;
      throw new CliError("NOT_FOUND", t("当前工作空间找不到资源"), 5);
    },
  );
  const url = `${web}/share/${encodeURIComponent(page.slug)}`;
  const opened = !o.url && ctx.canOpen && !ctx.opts.dryRun;
  if (opened) {
    try {
      await openBrowser(url);
    } catch {
      throw new CliError(
        "BROWSER_OPEN_FAILED",
        t("无法启动浏览器，请使用 --url"),
        8,
        { url },
      );
    }
  }
  return { url, opened };
}

export function commands(root: Command, register: Register) {
  const add = (
    parent: Command,
    syntax: string,
    desc: string,
    run: Parameters<Register>[1],
    configure?: (cmd: Command) => Command,
  ) => {
    const cmd = parent.command(syntax).description(desc);
    register(configure ? configure(cmd) : cmd, run);
  };
  const group = (name: string, description: string) =>
    root.command(name).description(description);
  const config = group("config", t("管理本地配置"));
  add(config, "list", t("列出用户配置"), (ctx) => ctx.config());
  add(
    config,
    "get <key>",
    t("读取配置"),
    async (ctx, [key]) => ({
      key,
      value: (await ctx.config())[configKey(key)] ?? null,
    }),
    (c) => c.addHelpText("after", () => configHelp("get")),
  );
  add(
    config,
    "set <key> <value>",
    t("保存配置"),
    async (ctx, [key, raw]) => {
      const field = configKey(key);
      const value =
        configFields[field].format === "url"
          ? endpoint(raw, key)
          : required(raw, key);
      if (field === "lang" && !["en", "zh", "auto"].includes(value))
        throw usage(t("语言必须是 en、zh 或 auto"));
      if (field === "space")
        await (
          await ctx.client()
        )("space.detail", { id: value });
      if (ctx.opts.dryRun) return { dryRun: true, key, value };
      await ctx.setConfig(field, value);
      return { key, value };
    },
    (c) => c.addHelpText("after", () => configHelp("set")),
  );

  const identity = async (ctx: Context, token?: string, apiUrl?: string) => {
    const api = await ctx.client(token, apiUrl);
    try {
      const user = await api("user.self", { _full: "no" });
      return { id: user.id, name: user.name };
    } catch (error) {
      if ((error as { status?: number }).status !== 403) throw error;
      await api("my.spaces", {});
      return null;
    }
  };
  const credentialExpiry = async (
    ctx: Context,
    token: string,
    apiUrl?: string,
  ) => {
    if (!token || token.startsWith("dbk_")) return null;
    try {
      const detail = (await (
        await ctx.client(token, apiUrl)
      )("auth.detail", undefined)) as unknown as { expiredAt?: unknown };
      return typeof detail?.expiredAt === "string" ? detail.expiredAt : null;
    } catch (error) {
      if ((error as { status?: number }).status === 401) throw error;
      return null;
    }
  };
  const auth = group("auth", t("管理 DeckBase 身份"));
  add(
    auth,
    "login",
    t("通过浏览器授权登录，或导入 API Key / Token"),
    async (ctx, _, o) => {
      if (ctx.env.DECKFLOW_TOKEN)
        throw new CliError(
          "AUTH_ENV_OVERRIDE",
          t(
            "DECKFLOW_TOKEN 当前生效；请清除该环境变量后再登录。本地凭据未修改。",
          ),
          2,
          { source: "environment" },
        );
      const importToken = Boolean(o.withToken || o.tokenStdin);
      const requestedMode = authorizationMode(o.mode);
      if (requestedMode)
        process.stderr.write(
          t(
            "警告：--mode 已弃用。浏览器登录将签发独立的 CLI Token，30 天有效，授权工作空间读写。请使用 --with-token 导入已有凭据。\n",
          ),
        );
      if (requestedMode === "apikey")
        throw usage(
          t("不再支持 --mode apikey；请使用 --with-token 导入 API Key"),
        );
      const mode = "token" as const;
      if (importToken && requestedMode)
        throw usage(t("--mode 不能与 --with-token 或 --token-stdin 同时使用"));
      const apiUrl = await ctx.apiUrl();
      if (ctx.opts.dryRun) return { dryRun: true, apiUrl };
      if (!importToken)
        return browserLogin(
          ctx,
          apiUrl,
          mode,
          o.browser === undefined || Boolean(o.browser),
        );
      const token = (await stdinText()).trim();
      if (!token || /\s/.test(token))
        throw new CliError(
          "AUTH_REQUIRED",
          t("请通过 --with-token 从标准输入提供有效 Token 或 API Key"),
          3,
        );
      const user = await identity(ctx, token, apiUrl);
      await ctx.saveToken(apiUrl, token, {
        id:
          user?.id ||
          "credential-" +
            createHash("sha256").update(token).digest("hex").slice(0, 16),
        name: user?.name,
        expiredAt: await credentialExpiry(ctx, token, apiUrl),
        kind: token.startsWith("dbk_") ? "apikey" : "token",
      });
      return {
        authenticated: true,
        user,
        environmentTokenActive: !!ctx.env.DECKFLOW_TOKEN,
      };
    },
    (c) =>
      c
        .option(
          "--mode <mode>",
          t(
            "已弃用：token 显示警告，apikey 拒绝执行；请使用 --with-token 导入",
          ),
        )
        .option("--no-browser", t("只显示授权链接，不自动打开浏览器"))
        .option("--with-token", t("从标准输入导入 API Key 或 Token"))
        .option("--token-stdin", t("从标准输入读入 API Key 或 Token")),
  );
  add(auth, "accounts", t("列出本地保存的账号，隐藏凭据值"), (ctx) =>
    ctx.accountList(),
  );
  add(
    auth,
    "switch",
    t("切换当前 API 实例的活动账号"),
    async (ctx, _, o) => {
      if (ctx.env.DECKFLOW_TOKEN)
        throw new CliError(
          "AUTH_ENV_OVERRIDE",
          t(
            "DECKFLOW_TOKEN 当前生效；请清除该环境变量后再切换账号。本地凭据未修改。",
          ),
          2,
          { source: "environment" },
        );
      const accounts = await ctx.accountList();
      let selector = o.user;
      if (!selector) {
        const alternatives = accounts.filter((a) => !a.active);
        if (alternatives.length === 1) selector = alternatives[0].id;
        else if (ctx.interactive && accounts.length) {
          const rl = createInterface({
            input: process.stdin,
            output: process.stderr,
          });
          try {
            selector =
              accounts[
                integer(
                  await rl.question(
                    accounts
                      .map((a, i) => `${i + 1}. ${a.name || a.id}`)
                      .join("\n") +
                      "\n" +
                      t("账号序号：") +
                      " ",
                  ),
                  1,
                  accounts.length,
                ) - 1
              ].id;
          } finally {
            rl.close();
          }
        } else
          throw usage(t("请通过 --user 指定账号 ID，可用 auth accounts 查看"));
      }
      if (ctx.opts.dryRun)
        return {
          dryRun: true,
          account_id: selectAccount(accounts, selector).id,
        };
      return {
        api_url: await ctx.apiUrl(),
        source: "credential-store",
        account: await ctx.switchAccount(selector),
      };
    },
    (c) => c.option("--user <id>", t("账号 ID 或唯一名称")),
  );
  add(auth, "status", t("验证当前身份"), async (ctx) => {
    const user = await identity(ctx);
    const local = ctx.env.DECKFLOW_TOKEN ? undefined : await ctx.localAccount();
    return {
      authenticated: true,
      user,
      api_url: await ctx.apiUrl(),
      account_id: user?.id ?? local?.id ?? null,
      expiredAt:
        (await credentialExpiry(
          ctx,
          ctx.env.DECKFLOW_TOKEN || local?.token || "",
        )) ??
        local?.expiredAt ??
        null,
      source: ctx.env.DECKFLOW_TOKEN ? "environment" : "credential-store",
    };
  });
  add(
    auth,
    "logout",
    t("清除本地凭据"),
    async (ctx, _, o) => {
      if (ctx.opts.dryRun) return { dryRun: true, apiUrl: await ctx.apiUrl() };
      if (o.revoke) {
        if (ctx.env.DECKFLOW_TOKEN)
          throw new CliError(
            "AUTH_ENV_OVERRIDE",
            t("请清除 DECKFLOW_TOKEN 环境变量后再撤销本地凭据"),
            2,
          );
        const account = await ctx.localAccount();
        if (!account) throw usage(t("没有活动的本地凭据"));
        if (account.kind === "apikey" || account.token.startsWith("dbk_"))
          throw usage(t("请在 WebUI 的 API Key 设置中撤销密钥"));
        await (
          await ctx.client(account.token)
        )("auth.remove", undefined);
      }
      const removed = await ctx.clearToken(await ctx.apiUrl());
      if (ctx.env.DECKFLOW_TOKEN)
        process.stderr.write(t("DECKFLOW_TOKEN 仍然生效。\n"));
      return {
        localCredentialRemoved: removed,
        environmentTokenActive: !!ctx.env.DECKFLOW_TOKEN,
      };
    },
    (c) => c.option("--revoke", t("先撤销活动 Token，再移除本地凭据")),
  );
  add(root, "status", t("显示身份、地址和工作空间"), async (ctx) => ({
    apiUrl: await ctx.apiUrl(),
    webUrl: ctx.env.DECKFLOW_WEB_URL || (await ctx.config()).webUrl || null,
    space: await ctx.spaceInfo(),
    user: await identity(ctx),
  }));

  const pages = group("page", t("管理分享页"));
  add(
    pages,
    "open <page>",
    t("打开分享页"),
    (ctx, [id], o) => openPage(ctx, id, o),
    (c) => c.option("--url"),
  );
  add(
    pages,
    "ls",
    t("列出分享页"),
    async (ctx, _, o) =>
      (await ctx.client())("sharePage.list", {
        spaceId: await ctx.space(),
        ...modernPage(o),
      }),
    paginate,
  );
  add(pages, "info <page>", t("查看分享页"), async (ctx, [id]) =>
    (await ctx.client())("sharePage.detail", {
      spaceId: await ctx.space(),
      id,
    }),
  );
  add(
    pages,
    "create <title>",
    t("创建分享页草稿并可选添加文档"),
    async (ctx, [name], o) => {
      const title = required(name, "<title>");
      const input = await inputJson(o.input);
      const presentation = input.presentation ?? {};
      if (typeof presentation !== "object" || Array.isArray(presentation))
        throw usage(t("presentation 必须是 JSON 对象"));
      const api = await ctx.client(),
        spaceId = await ctx.space();
      const files = [
        ...new Set(
          (o.files ?? "")
            .split(",")
            .map((s) => s.trim())
            .filter(Boolean),
        ),
      ];
      for (const fileId of files) await api("file.detail", { spaceId, fileId });
      const preview = await ctx.confirm(
        t("创建分享页"),
        { spaceId, title, files },
        true,
      );
      if (preview) return preview;
      const created = await api("sharePage.add", {
        ...input,
        presentation: { ...presentation, lifecycle: "draft" },
        spaceId,
        title,
        idempotencyKey: randomUUID(),
      });
      let rowVersion = created.rowVersion;
      const results = [];
      for (const fileId of files) {
        try {
          const item = await api("sharePage.addItem", {
            spaceId,
            id: created.id,
            fileId,
            rowVersion,
            type: "document",
          });
          rowVersion = item.rowVersion;
          results.push({ fileId, ok: true, result: item.item });
        } catch (error) {
          results.push({ fileId, ok: false, error });
          // A failed request can have committed. Preserve the visible progress and stop.
          for (const remaining of files.slice(results.length))
            results.push({
              fileId: remaining,
              ok: false,
              error: new CliError(
                "NOT_ATTEMPTED",
                t("前序条目失败，未添加此条目"),
                10,
              ),
            });
          break;
        }
      }
      return {
        batch: true as const,
        baseSucceeded: true,
        id: created.id,
        slug: created.slug,
        presentation: created.presentation,
        results,
      };
    },
    (c) => payload(c).option("--files <id,id>"),
  );
  add(
    pages,
    "edit <page>",
    t("更新分享页属性或策略"),
    async (ctx, [id], o) => {
      const interactive =
        o.input === undefined &&
        o.title === undefined &&
        o.description === undefined;
      if (interactive && !ctx.interactive)
        throw usage(t("请通过 --input 或选项指定要更新的属性"));
      const api = await ctx.client(),
        spaceId = await ctx.space();
      const { page: current } = await api("sharePage.detail", { spaceId, id });
      const input = interactive
        ? await promptPage(current)
        : withOptions(await inputJson(o.input), {
            title: o.title,
            description: o.description,
          });
      if (
        "status" in input ||
        (input.presentation &&
          typeof input.presentation === "object" &&
          "lifecycle" in input.presentation)
      )
        throw usage(t("请用 page publish 或 page unpublish 修改发布状态"));
      if (!Object.keys(input).length) {
        if (interactive) return { id, changed: false };
        throw usage(t("请通过 --input 或选项指定要更新的属性"));
      }
      const rowVersion = current.rowVersion;
      return (
        (await ctx.confirm(t("更新分享页"), {
          spaceId,
          id,
          ...(interactive
            ? { changes: input }
            : { fields: Object.keys(input) }),
        })) ?? api("sharePage.modify", { ...input, spaceId, id, rowVersion })
      );
    },
    (c) =>
      payload(c)
        .option("--title <title>")
        .option("--description <text>")
        .addHelpText(
          "after",
          () => "\n" + t("未指定编辑参数时在终端编辑标题和描述。"),
        ),
  );
  for (const action of ["publish", "unpublish"] as const) {
    const label = action === "publish" ? "发布分享页" : "取消发布分享页";
    add(pages, action + " <page>", t(label), async (ctx, [id]) => {
      const api = await ctx.client(),
        spaceId = await ctx.space();
      const {
        page: { rowVersion, slug },
      } = await api("sharePage.detail", { spaceId, id });
      return (
        (await ctx.confirm(t(label), { spaceId, id, slug })) ??
        api("sharePage.modify", {
          spaceId,
          id,
          rowVersion,
          presentation: { lifecycle: action === "publish" ? "live" : "paused" },
        })
      );
    });
  }

  const album = group("album", t("管理文件夹专辑"));
  add(
    album,
    "ls",
    t("列出专辑"),
    async (ctx, _, o) =>
      (await ctx.client())("album.list", {
        spaceId: await ctx.space(),
        ...modernPage(o),
      }),
    paginate,
  );
  add(
    album,
    "subscribers <album>",
    t("列出订阅"),
    async (ctx, [albumId], o) =>
      (await ctx.client())("album.subscriptions", {
        spaceId: await ctx.space(),
        albumId,
        ...modernPage(o),
      }),
    paginate,
  );
  add(
    album,
    "create <title>",
    t("创建专辑草稿"),
    async (ctx, [name], o) => {
      const title = required(name, "<title>");
      const source = required(o.source, "--source");
      const folder = await directory(ctx, source);
      if (folder.id === "root") throw usage(t("非根目录"));
      // album.add currently creates an active album, even with publicEnabled=false.
      if (ctx.opts.dryRun)
        return {
          dryRun: true,
          operation: "album.create",
          title,
          folderId: folder.id,
          draft: true,
          supported: false,
        };
      throw unsupported(t("创建专辑草稿"));
    },
    (c) =>
      c
        .requiredOption(
          "--source <path-or-id>",
          t("工作区目录绝对路径或 id:<id>"),
        )
        .addHelpText(
          "after",
          () => "\n" + t("此操作需要更新的服务端和 SDK，当前不可用。"),
        ),
  );
  for (const action of ["publish", "unpublish"] as const) {
    const label = action === "publish" ? "发布专辑" : "取消发布专辑";
    add(album, action + " <album>", t(label), async (ctx, [albumId]) => {
      const params = { spaceId: await ctx.space(), albumId };
      return (
        (await ctx.confirm(t(label), params)) ??
        (await ctx.client())(
          action === "publish" ? "album.resume" : "album.pause",
          params,
        )
      );
    });
  }
  add(
    album,
    "subscribe <album>",
    t("订阅专辑"),
    async (ctx, [albumId]) =>
      (await ctx.confirm(t("订阅专辑"), { albumId })) ??
      (await ctx.client())("albumPublic.subscribe", { albumId }),
  );
  add(
    album,
    "unsubscribe <album>",
    t("取消订阅专辑"),
    async () => {
      // album.revoke is an administrative action, not self-service.
      throw unsupported(t("取消订阅专辑"));
    },
    (c) =>
      c.addHelpText(
        "after",
        () => "\n" + t("此操作需要更新的服务端和 SDK，当前不可用。"),
      ),
  );
  add(album, "delete <album>", t("删除专辑"), async (ctx, [albumId]) => {
    const api = await ctx.client(),
      spaceId = await ctx.space();
    const current = await api("album.detail", { spaceId, albumId });
    return (
      (await ctx.confirm(t("删除专辑"), {
        spaceId,
        albumId,
        title: current.title,
        affects: ["subscriptions", "public access"],
      })) ?? api("album.remove", { spaceId, albumId })
    );
  });
}
