import { afterEach, describe, expect, it } from "vitest";
import { createInvitationToken, decryptInvitationToken, encryptInvitationToken } from "@/src/lib/auth/token";

describe("invitation token persistence encryption", () => {
  const previousKey = process.env.SUPABASE_SECRET_KEY;
  afterEach(() => {
    if (previousKey === undefined) delete process.env.SUPABASE_SECRET_KEY;
    else process.env.SUPABASE_SECRET_KEY = previousKey;
  });

  it("round-trips a token without storing plaintext in ciphertext", () => {
    process.env.SUPABASE_SECRET_KEY = "test-only-service-key";
    const { token } = createInvitationToken();
    const encrypted = encryptInvitationToken(token);

    expect(encrypted).not.toContain(token);
    expect(encrypted.startsWith("v1.")).toBe(true);
    expect(decryptInvitationToken(encrypted)).toBe(token);
  });

  it("rejects ciphertext encrypted with a different key", () => {
    process.env.SUPABASE_SECRET_KEY = "first-test-key";
    const encrypted = encryptInvitationToken("one-time-token");
    process.env.SUPABASE_SECRET_KEY = "second-test-key";
    expect(() => decryptInvitationToken(encrypted)).toThrow();
  });
});
