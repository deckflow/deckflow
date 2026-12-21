/**
 * 无状态令牌密封：AES-256-GCM 加密任意 JSON 负载 + 过期时间。
 * OAuth 的 client_id / 授权码 / 访问令牌 / 刷新令牌全部用它承载，服务端零存储。
 */
import { createCipheriv, createDecipheriv, createHash, randomBytes } from "node:crypto";

const ALGO = "aes-256-gcm";
const IV_LEN = 12;

export class SealError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "SealError";
  }
}

export function deriveKey(secret: string): Buffer {
  return createHash("sha256").update(secret).digest();
}

export interface SealedPayload {
  /** 业务负载 */
  [key: string]: unknown;
}

/** 加密负载 → base64url(iv | ciphertext | authTag)；ttlMs 为 0 表示不过期 */
export function seal(key: Buffer, payload: SealedPayload, ttlMs: number): string {
  const body = JSON.stringify({ ...payload, _exp: ttlMs > 0 ? Date.now() + ttlMs : 0 });
  const iv = randomBytes(IV_LEN);
  const cipher = createCipheriv(ALGO, key, iv);
  const encrypted = Buffer.concat([cipher.update(body, "utf8"), cipher.final()]);
  return Buffer.concat([iv, encrypted, cipher.getAuthTag()]).toString("base64url");
}

/** 解密并校验过期；失败抛 SealError */
export function unseal<T extends SealedPayload>(key: Buffer, sealed: string): T & { _exp: number } {
  let payload: T & { _exp: number };
  try {
    const raw = Buffer.from(sealed, "base64url");
    const iv = raw.subarray(0, IV_LEN);
    const authTag = raw.subarray(raw.length - 16);
    const ciphertext = raw.subarray(IV_LEN, raw.length - 16);
    const decipher = createDecipheriv(ALGO, key, iv);
    decipher.setAuthTag(authTag);
    const body = Buffer.concat([decipher.update(ciphertext), decipher.final()]).toString("utf8");
    payload = JSON.parse(body);
  } catch {
    throw new SealError("invalid sealed token");
  }
  if (payload._exp > 0 && Date.now() > payload._exp) throw new SealError("sealed token expired");
  return payload;
}
