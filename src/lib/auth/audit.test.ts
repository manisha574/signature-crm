import { describe, expect, it } from "vitest";
import { sanitizeAuditMetadata } from "./audit";

describe("audit metadata", () => {
  it("removes secrets recursively", () => {
    expect(sanitizeAuditMetadata({ password: "secret", nested: { access_token: "token", safe: "value" } })).toEqual({ nested: { safe: "value" } });
  });
});
