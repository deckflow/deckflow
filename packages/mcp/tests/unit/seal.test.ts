import { describe, expect, it } from "vitest";

import { deriveKey, seal, unseal, SealError } from "../../src/auth/seal.js";

const key = deriveKey("test-secret");

describe("seal/unseal", () => {
  it("往返一致", () => {
    const sealed = seal(key, { a: 1, b: "x" }, 60_000);
    const out = unseal<{ a: number; b: string }>(key, sealed);
    expect(out.a).toBe(1);
    expect(out.b).toBe("x");
    expect(out._exp).toBeGreaterThan(Date.now());
  });

  it("ttl=0 永不过期", () => {
    const sealed = seal(key, { a: 1 }, 0);
    expect(unseal(key, sealed)._exp).toBe(0);
  });

  it("过期后拒绝", async () => {
    const sealed = seal(key, { a: 1 }, 1);
    await new Promise((resolve) => setTimeout(resolve, 15));
    expect(() => unseal(key, sealed)).toThrow(SealError);
    expect(() => unseal(key, sealed)).toThrow(/expired/);
  });

  it("篡改内容拒绝（GCM 校验）", () => {
    const sealed = seal(key, { a: 1 }, 60_000);
    const raw = Buffer.from(sealed, "base64url");
    raw[14] ^= 0xff;
    expect(() => unseal(key, raw.toString("base64url"))).toThrow(/invalid sealed token/);
  });

  it("错误密钥拒绝", () => {
    const sealed = seal(key, { a: 1 }, 60_000);
    expect(() => unseal(deriveKey("other-secret"), sealed)).toThrow(SealError);
  });

  it("非法输入拒绝", () => {
    expect(() => unseal(key, "not-a-token")).toThrow(SealError);
    expect(() => unseal(key, "")).toThrow(SealError);
  });
});
