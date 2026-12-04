import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  authorizeRequest: vi.fn(),
  createSupabaseAdminClient: vi.fn(),
  writeAudit: vi.fn(),
  generateUsername: vi.fn(),
  inserts: [] as Array<{ table: string; value: unknown }>,
}));

vi.mock("@/src/lib/auth/authorize", () => ({ authorizeRequest: mocks.authorizeRequest }));
vi.mock("@/src/lib/auth/supabase", () => ({ createSupabaseAdminClient: mocks.createSupabaseAdminClient }));
vi.mock("@/src/lib/auth/audit", () => ({ writeAudit: mocks.writeAudit }));
vi.mock("@/src/lib/auth/username", () => ({ generateUsername: mocks.generateUsername }));

import { POST } from "@/app/api/v1/accounts/in-office-associate/route";

function makeRequest(body: unknown) {
  return new Request("http://localhost/api/v1/accounts/in-office-associate", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

function makeClient() {
  const query = (table: string) => {
    const chain = {
      select: vi.fn(() => chain),
      eq: vi.fn(() => chain),
      maybeSingle: vi.fn(async () => table === "accounts" ? { data: { sg_id: "SG000001" }, error: null } : { data: null, error: null }),
      insert: vi.fn((value: unknown) => { mocks.inserts.push({ table, value }); return chain; }),
      single: vi.fn(async () => ({ data: { id: "account-id", sg_id: "SG000002", username: "Office.00002", account_type: "OFFICE", office_role: "IN_OFFICE_ASSOCIATE", account_status: "ACTIVE", display_name: "Office Associate" }, error: null })),
    };
    return chain;
  };
  return {
    auth: { admin: {
      createUser: vi.fn().mockResolvedValue({ data: { user: { id: "auth-user-id" } }, error: null }),
      deleteUser: vi.fn().mockResolvedValue({ error: null }),
    } },
    rpc: vi.fn().mockResolvedValue({ data: "SG000002", error: null }),
    from: query,
  };
}

describe("POST /api/v1/accounts/in-office-associate", () => {
  beforeEach(() => {
    mocks.inserts = [];
    mocks.authorizeRequest.mockReset().mockResolvedValue({
      identity: { auth_user_id: "super-admin-auth", office_role: "SUPER_ADMIN" },
      response: null,
    });
    mocks.generateUsername.mockReset().mockReturnValue("Office.00002");
    mocks.writeAudit.mockReset().mockResolvedValue(undefined);
    mocks.createSupabaseAdminClient.mockReset().mockReturnValue(makeClient());
  });

  it("creates an active In-Office Associate with SG ID and username", async () => {
    const response = await POST(makeRequest({ email: "office@example.com", displayName: "Office Associate", password: "SecurePass123!" }));
    const body = await response.json();

    expect(response.status).toBe(201);
    expect(body.data).toMatchObject({ account_type: "OFFICE", office_role: "IN_OFFICE_ASSOCIATE", account_status: "ACTIVE" });
    expect(mocks.inserts[0].value).toMatchObject({ account_type: "OFFICE", office_role: "IN_OFFICE_ASSOCIATE", created_by_user_id: "super-admin-auth" });
    expect(mocks.writeAudit).toHaveBeenCalledWith("IN_OFFICE_ASSOCIATE_CREATED", "super-admin-auth", "auth-user-id", expect.any(Object));
  });

  it("rejects non-Super Admin callers", async () => {
    mocks.authorizeRequest.mockResolvedValue({ identity: { auth_user_id: "admin-auth", office_role: "ADMIN" }, response: null });
    const response = await POST(makeRequest({ email: "office@example.com", displayName: "Office Associate", password: "SecurePass123!" }));
    expect(response.status).toBe(403);
    expect(mocks.createSupabaseAdminClient).not.toHaveBeenCalled();
  });

  it("rejects invalid input", async () => {
    const response = await POST(makeRequest({ email: "not-an-email", displayName: "", password: "short" }));
    expect(response.status).toBe(400);
    expect(mocks.createSupabaseAdminClient).not.toHaveBeenCalled();
  });
});
