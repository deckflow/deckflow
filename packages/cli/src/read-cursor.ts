import { usage } from "./core.js";
import { t } from "./i18n.mjs";

export function invalidReadCursor(): never {
  throw usage(t("无效或范围不符的 cursor"));
}

// Buffer accepts padding and even ignores invalid base64url characters.
// Only accept the canonical encoding emitted by the CLI.
export function readCursorPayload(token: string): Record<string, unknown> {
  try {
    const bytes = Buffer.from(token, "base64url");
    if (bytes.toString("base64url") !== token) throw Error();
    const value = JSON.parse(
      new TextDecoder("utf8", { fatal: true }).decode(bytes),
    );
    if (!value || typeof value !== "object" || Array.isArray(value))
      throw Error();
    return value;
  } catch {
    invalidReadCursor();
  }
}
