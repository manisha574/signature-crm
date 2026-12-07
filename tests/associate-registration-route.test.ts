import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  authorizeRequest: vi.fn(),
  createSupabaseAdminClient: vi.fn(),
  createInvitationToken: vi.fn(),
  encryptInvitationToken: vi.fn(),
  writeAudit: vi.fn(),
  generateUsername: vi.fn(),
  creator: null as Record<string, unknown> | null,
  inserts: [] as Array<{ table: string; value: unknown }>,
  failTable: null as string | null,
}));

vi.mock("@/src/lib/auth/authorize", () => ({ authorizeRequest: mocks.authorizeRequest }));
vi.mock("@/src/lib/auth/supabase", () => ({ createSupabaseAdminClient: mocks.createSupabaseAdminClient }));
vi.mock("@/src/lib/auth/token", () => ({ createInvitationToken: mocks.createInvitationToken, encryptInvitationToken: mocks.encryptInvitationToken }));
vi.mock("@/src/lib/auth/audit", () => ({ writeAudit: mocks.writeAudit }));
vi.mock("@/src/lib/auth/username", () => ({ generateUsername: mocks.generateUsername }));

import { POST } from "@/app/api/v1/associate-registrations/route";

const validBody = {
  email: "new.associate@example.com",
  displayName: "New Associate",
  mobile: "+919876543210",
  proposedRank: "PA",
  joiningMethod: "ONLINE",
  applicantDetails: {},
  declarationAccepted: true,
};

function makeQuery(table: string) {
  const result = () => ({
    data: mocks.failTable === table ? null : { id: `${table}-id`, status: "PENDING", sponsor_account_id: null, joining_method: "ONLINE", proposed_rank: "PA" },
    error: mocks.failTable === table ? { message: "database failure" } : null,
  });
  const query = {
    insert(value: unknown) {
      mocks.inserts.push({ table, value });
      return query;
    },
    select() { return query; },
    single() { return Promise.resolve(result()); },
    delete() { return query; },
    eq() { return query; },
    then(resolve: (value: unknown) => unknown, reject?: (reason: unknown) => unknown) {
      return Promise.resolve(result()).then(resolve, reject);
    },
  };
  return query;
}

function makeIdentity(role: "ADMIN" | "SUPER_ADMIN" | "SPA" | "PA") {
  return role === "SPA" || role === "PA"
    ? { id: "creator-account", auth_user_id: "creator-auth", account_type: "ASSOCIATE", office_role: null, associate_rank: role, account_status: "ACTIVE" }
    : { id: "creator-account", auth_user_id: "creator-auth", account_type: "OFFICE", office_role: role, associate_rank: null, account_status: "ACTIVE" };
}

function makeRequest(body: unknown = validBody) {
  return new Request("http://localhost/api/v1/associate-registrations", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

describe("POST /api/v1/associate-registrations", () => {
  beforeEach(() => {
    mocks.creator = makeIdentity("ADMIN");
    mocks.inserts = [];
    mocks.failTable = null;
    mocks.authorizeRequest.mockReset().mockImplementation(async () => ({ identity: mocks.creator, response: null }));
    mocks.createInvitationToken.mockReset().mockReturnValue({ token: "one-time-token", hash: "token-hash" });
    mocks.encryptInvitationToken.mockReset().mockReturnValue("encrypted-token");
    mocks.generateUsername.mockReset().mockReturnValue("New.000001");
    mocks.writeAudit.mockReset().mockResolvedValue(undefined);
    mocks.createSupabaseAdminClient.mockReset().mockReturnValue({
      auth: { admin: {
        createUser: vi.fn().mockResolvedValue({ data: { user: { id: "applicant-auth" } }, error: null }),
        deleteUser: vi.fn().mockResolvedValue({ error: null }),
      } },
      rpc: vi.fn().mockResolvedValue({ data: "SG000001", error: null }),
      from: (table: string) => makeQuery(table),
    });
  });

  it.each(["ADMIN", "SUPER_ADMIN"] as const)("allows %s to create a field Associate with no upfront payment", async (role) => {
    mocks.creator = makeIdentity(role);
    const response = await POST(makeRequest());
    const body = await response.json();

    expect(response.status).toBe(201);
    expect(body.success).toBe(true);
    expect(body.data.invitationToken).toBe("one-time-token");
    expect(mocks.inserts.find((entry) => entry.table === "invitations")?.value).toMatchObject({ token_hash: "token-hash", token_ciphertext: "encrypted-token" });
    expect(mocks.inserts.find((entry) => entry.table === "accounts")?.value).toMatchObject({ associate_rank: "PA", account_status: "PENDING_APPROVAL" });
    expect(mocks.inserts.find((entry) => entry.table === "associate_registrations")?.value).toMatchObject({
      created_by_user_id: "creator-auth",
      sponsor_account_id: null,
      joining_method: "ONLINE",
      plot_booking_details: null,
    });
    expect(mocks.inserts.map((entry) => entry.table)).not.toContain("associate_relationships");
  });

  it("rejects invalid request fields before creating an account", async () => {
    const response = await POST(makeRequest({ ...validBody, declarationAccepted: false }));
    expect(response.status).toBe(400);
    expect(mocks.inserts).toHaveLength(0);
  });

  it("returns the existing unauthorized response without database work", async () => {
    mocks.authorizeRequest.mockResolvedValue({ identity: null, response: Response.json({ success: false }, { status: 401 }) });
    const response = await POST(makeRequest());
    expect(response.status).toBe(401);
    expect(mocks.createSupabaseAdminClient).not.toHaveBeenCalled();
  });

  it("rejects a rank disallowed by the creator's field hierarchy", async () => {
    mocks.creator = makeIdentity("PA");
    const response = await POST(makeRequest({ ...validBody, proposedRank: "CBP" }));
    expect(response.status).toBe(403);
    expect(mocks.createSupabaseAdminClient).not.toHaveBeenCalled();
  });

  it("cleans up the Auth user when the account insert fails", async () => {
    mocks.failTable = "accounts";
    const client = {
      auth: { admin: {
        createUser: vi.fn().mockResolvedValue({ data: { user: { id: "applicant-auth" } }, error: null }),
        deleteUser: vi.fn().mockResolvedValue({ error: null }),
      } },
      rpc: vi.fn().mockResolvedValue({ data: "SG000001", error: null }),
      from: (table: string) => makeQuery(table),
    };
    mocks.createSupabaseAdminClient.mockReturnValue(client);
    const response = await POST(makeRequest());
    expect(response.status).toBe(500);
    expect(client.auth.admin.deleteUser).toHaveBeenCalledWith("applicant-auth");
  });
});
