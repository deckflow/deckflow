import {
  createHash,
  createHmac,
  createCipheriv,
  createDecipheriv,
  randomBytes,
} from "node:crypto";
import { join } from "node:path";
import { type Context, readJson, saveJson } from "./core.js";
import { invalidReadCursor } from "./read-cursor.js";

export type Tail = {
  start: number;
  units: number;
  digest: string;
  full: string;
};
export type ParsedSeek = {
  cursor?: string;
  snapshot: string;
  shape: string;
  offset: number;
  prefixBytes: number;
  lastPage: number;
  itemDigest: string;
};
export type Seek = {
  parsed?: ParsedSeek;
  part: number;
  prev: number;
  cp: number;
  line: number;
  tail?: Tail;
};
export const cacheLimit = 1024 * 1024;
export const signature = (
  secret: string,
  key: string,
  offset: number,
  seek: Seek,
) =>
  createHmac("sha256", secret)
    .update(JSON.stringify(["grep-v1", key, offset, seek]))
    .digest("base64url");

export function suffix(
  text: string,
  position: number,
  base: Tail | undefined,
  full: string,
): Tail | undefined {
  let from = Math.max(0, position - 80);
  if (from && /[\uDC00-\uDFFF]/.test(text[from])) from--;
  if (!base && !from) return;
  return {
    start: (base?.start ?? 0) + Buffer.byteLength(text.slice(0, from)),
    units: (base?.units ?? 0) + from,
    digest: createHash("sha256").update(text.slice(from)).digest("hex"),
    full,
  };
}

export function checkTail(range: Tail, total: number, response: Response) {
  if (response.status === 200) return false;
  if (
    response.status !== 206 ||
    response.headers.get("content-range") !==
      "bytes " + range.start + "-" + (total - 1) + "/" + total
  ) {
    void response.body?.cancel().catch(() => {});
    invalidReadCursor();
  }
  return true;
}

type Entry = { until: number; iv: string; body: string; tag: string };
// A single replaceable slot. Its contents never appear in a cursor or request.
export async function verifiedText(
  ctx: Context,
  file: string,
  revision: string,
  digest: string,
) {
  const path = join(ctx.stateDir, "grep-cache.json");
  const key = createHmac("sha256", await ctx.credentialScope())
    .update(
      JSON.stringify([
        "grep-cache-v1",
        await ctx.apiUrl(),
        await ctx.space(),
        file,
        revision,
        digest,
      ]),
    )
    .digest();
  return {
    async read() {
      try {
        const cached = await readJson<Entry>(path);
        if (!cached || !(cached.until > Date.now())) return;
        const cipher = createDecipheriv(
          "aes-256-gcm",
          key,
          Buffer.from(cached.iv, "base64"),
        );
        cipher.setAAD(Buffer.from(String(cached.until)));
        cipher.setAuthTag(Buffer.from(cached.tag, "base64"));
        const bytes = Buffer.concat([
          cipher.update(Buffer.from(cached.body, "base64")),
          cipher.final(),
        ]);
        if (createHash("sha256").update(bytes).digest("hex") === digest)
          return bytes.toString("utf8");
      } catch {
        return;
      }
    },
    async write(text: string) {
      const iv = randomBytes(12),
        until = Date.now() + 5 * 60 * 1000;
      const cipher = createCipheriv("aes-256-gcm", key, iv);
      cipher.setAAD(Buffer.from(String(until)));
      const body = Buffer.concat([
        cipher.update(text, "utf8"),
        cipher.final(),
      ]).toString("base64");
      await saveJson(path, {
        until,
        iv: iv.toString("base64"),
        body,
        tag: cipher.getAuthTag().toString("base64"),
      }).catch(() => {});
    },
  };
}
