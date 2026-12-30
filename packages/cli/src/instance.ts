import { redactCredentials } from "./core.js";

// Display only. Scope checks must always use the complete validated endpoint.
export function safeInstance(
  value: string,
  credential = process.env.DECKFLOW_TOKEN,
) {
  const url = new URL(value);
  const sensitive = (part: string) =>
    (credential && part.includes(credential)) ||
    redactCredentials(part) !== part ||
    /dbk_|^eyJ|(?:^|[-_])(token|secret|password|authorization|api[-_]?key)(?:$|[-_=])/i.test(
      part,
    );
  if (sensitive(url.hostname)) return "[REDACTED]";
  const path = url.pathname.replace(/\/$/, "");
  const hidden = path
    .split("/")
    .some(
      (part) =>
        sensitive(part) ||
        !/^[a-z0-9._~-]{0,64}$/i.test(part) ||
        /^(?:content|album-content|_upload|_read|t)$/i.test(part),
    );
  return url.origin + (hidden ? "/[REDACTED]" : path);
}
