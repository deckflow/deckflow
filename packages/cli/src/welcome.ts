import type { Context } from "./core.js";
import { t } from "./i18n.mjs";
import { safeInstance } from "./instance.js";

// Read only local configuration. A saved credential does not prove that
// the server will accept it or grant access to the selected workspace.
export async function welcome(ctx: Context) {
  await ctx.bindReadContext();
  const config = await ctx.config();
  const api =
    ctx.env.DECKFLOW_API_URL || config.apiUrl ? await ctx.apiUrl() : undefined;
  const account = api ? await ctx.localAccount(api) : undefined;
  const credential = ctx.env.DECKFLOW_TOKEN || account?.token;
  const workspace = await ctx.spaceInfo();
  const id = workspace.id;
  const workspaceId =
    id &&
    /^[a-z0-9_][a-z0-9_-]{0,127}$/i.test(id) &&
    !/dbk_/i.test(id) &&
    !(credential && id.includes(credential))
      ? id
      : null;
  const next = () => {
    if (!api)
      return {
        status: "instance_required",
        guidance: t(
          "请向管理员确认服务地址，设置 DECKFLOW_API_URL 和 DECKFLOW_WEB_URL 后再登录。",
        ),
        next_commands: [
          "deckflow config set --help",
          "deckflow auth login --help",
        ],
      };
    if (!credential) {
      const web = ctx.env.DECKFLOW_WEB_URL || config.webUrl;
      return {
        status: "login_required",
        guidance: web
          ? t("登录后即可列出可访问的工作空间。")
          : t("请先设置 DECKFLOW_WEB_URL 或使用已有的 API Key 登录。"),
        next_commands: web
          ? ["deckflow auth login --no-browser"]
          : ["deckflow auth login --help", "deckflow config set --help"],
      };
    }
    if (!workspaceId)
      return {
        status: "workspace_required",
        guidance: t(
          "列出可访问的工作空间，再用 deckflow ws use 选择默认空间。",
        ),
        next_commands: ["deckflow ws ls --json", "deckflow ws use --help"],
      };
    return {
      status: "configured",
      guidance: t("验证当前身份或查看工作空间根目录。"),
      next_commands: [
        "deckflow auth status --json",
        "deckflow ls / --json" +
          (workspace.source === "flag" ? " --ws " + workspaceId : ""),
      ],
    };
  };
  const data = {
    schema_version: 1,
    purpose: t("用 deckflow 查找、阅读和管理云端工作空间中的文件。"),
    instance: api ? safeInstance(api, credential) : null,
    workspace_id: workspaceId,
    workspace_source: workspaceId ? workspace.source : null,
    credential_source: ctx.env.DECKFLOW_TOKEN
      ? "environment"
      : account
        ? "credential-store"
        : null,
    ...next(),
  };
  const text = [
    data.purpose,
    "",
    t("API 实例  {0}", [data.instance ?? t("未设置")]),
    t("工作空间  {0}", [data.workspace_id ?? t("未设置")]),
    data.credential_source === "environment"
      ? t("已检测到环境变量中的凭据，尚未验证。")
      : data.credential_source === "credential-store"
        ? t("已检测到本地保存的凭据，尚未验证。")
        : t("未检测到登录凭据。"),
    "",
    data.guidance,
    ...data.next_commands.map((cmd) => "  " + cmd),
    "  deckflow --help",
    "",
  ].join("\n");
  return { data, text };
}
