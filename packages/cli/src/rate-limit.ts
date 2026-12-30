import { t } from "./i18n.mjs";

export function retryAfterSeconds(value: string | null, now = Date.now()) {
  if (!value) return;
  if (/^\d+$/.test(value)) {
    const seconds = Number(value);
    return Number.isSafeInteger(seconds) ? seconds : undefined;
  }
  // Date.parse also accepts signed numbers, fractions and impossible dates.
  const time = Date.parse(value);
  if (!Number.isFinite(time) || new Date(time).toUTCString() !== value) return;
  return Math.max(0, Math.ceil((time - now) / 1000));
}

export async function rateLimitDetails(
  response: Response,
  readOnly: boolean,
  includeServerReason: boolean,
) {
  const seconds = retryAfterSeconds(response.headers.get("Retry-After"));
  // Signed storage URLs and browser authorization responses can carry secrets.
  if (!includeServerReason) await response.body?.cancel().catch(() => {});
  const body = includeServerReason
    ? await response.json().catch(() => undefined)
    : undefined;
  return {
    status: 429,
    server_code: typeof body?.code === "string" ? body.code : undefined,
    server_reason: includeServerReason
      ? (body?.data ?? body?.message ?? response.statusText)
      : undefined,
    retry_after_seconds: seconds,
    retryable: readOnly,
    retry_action: readOnly ? "retry_read" : "check_status",
    ...(readOnly ? {} : { submission_status: "unknown" }),
    retry_hint: readOnly
      ? t("等待限流解除后重试该读取请求。")
      : t(
          "提交状态未知，请先核对操作结果。确需重试时，沿用原参数及原有的幂等键。",
        ),
  };
}
