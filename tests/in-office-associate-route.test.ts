import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  authorizeRequest: vi.fn(),
  createSupabaseAdminClient: vi.fn(),
  writeAudit: vi.fn(),
  generateUsername: vi.fn(),
  createInvitationToken: vi.fn(),
  inserts: [] as Array<{ table: string; value: unknown }>,
}));

vi.mock("@/src/lib/auth/authorize", () => ({ authorizeRequest: mocks.authorizeRequest }));
vi.mock("@/src/lib/auth/supabase", () => ({ createSupabaseAdminClient: mocks.createSupabaseAdminClient }));
vi.mock("@/src/lib/auth/audit", () => ({ writeAudit: mocks.writeAudit }));
vi.mock("@/src/lib/auth/username", () => ({ generateUsername: mocks.generateUsername }));
vi.mock("@/src/lib/auth/token", () => ({ createInvitationToken: mocks.createInvitationToken }));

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
      single: vi.fn(async () => ({ data: table === "accounts" ? { id: "account-id", sg_id: "SG000002", username: "Office.00002", account_type: "ASSOCIATE", office_role: null, associate_rank: "SPA", account_status: "PENDING_APPROVAL", display_name: "Office Associate", mobile: "+919876543210" } : { id: "registration-id", status: "PENDING", sponsor_account_id: null, joining_method: "IN_PERSON", proposed_rank: "SPA" }, error: null })),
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
    mocks.createInvitationToken.mockReset().mockReturnValue({ token: "one-time-token", hash: "token-hash" });
    mocks.writeAudit.mockReset().mockResolvedValue(undefined);
    mocks.createSupabaseAdminClient.mockReset().mockReturnValue(makeClient());
  });

  it("creates an active In-Office Associate with SG ID and username", async () => {
    const response = await POST(makeRequest({ email: "office@example.com", displayName: "Office Associate", mobile: "+919876543210", proposedRank: "SPA", applicantDetails: { pan: "ABCDE1234F" }, joiningMethod: "IN_PERSON", plotBookingDetails: { project: "Eco Vista" }, declarationAccepted: true }));
    const body = await response.json();

    expect(response.status).toBe(201);
    expect(body.data).toMatchObject({ sgId: "SG000002", username: "Office.00002", invitationToken: "one-time-token" });
    expect(mocks.inserts.find((entry) => entry.table === "accounts")?.value).toMatchObject({ account_type: "ASSOCIATE", office_role: null, associate_rank: "SPA", account_status: "PENDING_APPROVAL" });
    expect(mocks.inserts.find((entry) => entry.table === "associate_registrations")?.value).toMatchObject({ proposed_rank: "SPA", joining_method: "IN_PERSON", sponsor_account_id: null, created_by_user_id: "super-admin-auth" });
    expect(mocks.writeAudit).toHaveBeenCalledWith("ASSOCIATE_REGISTRATION_CREATED", "super-admin-auth", "auth-user-id", expect.objectContaining({ inOffice: true }));
  });

  it("allows Admin and Super Admin creators", async () => {
    mocks.authorizeRequest.mockResolvedValue({ identity: { auth_user_id: "admin-auth", office_role: "ADMIN" }, response: null });
    const response = await POST(makeRequest({ email: "office@example.com", displayName: "Office Associate", mobile: "+919876543210", proposedRank: "SPA", joiningMethod: "IN_PERSON", declarationAccepted: true }));
    expect(response.status).toBe(201);
  });

  it("rejects Associate callers", async () => {
    mocks.authorizeRequest.mockResolvedValue({ identity: { auth_user_id: "associate-auth", office_role: null, account_type: "ASSOCIATE" }, response: null });
    const response = await POST(makeRequest({ email: "office@example.com", displayName: "Office Associate", mobile: "+919876543210", proposedRank: "SPA", joiningMethod: "IN_PERSON", declarationAccepted: true }));
    expect(response.status).toBe(403);
  });

  it("rejects invalid input", async () => {
    const response = await POST(makeRequest({ email: "not-an-email", displayName: "", password: "short" }));
    expect(response.status).toBe(400);
    expect(mocks.createSupabaseAdminClient).not.toHaveBeenCalled();
  });
});
