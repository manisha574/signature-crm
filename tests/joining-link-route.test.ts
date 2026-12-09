import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  authorizeRequest: vi.fn(),
  createSupabaseAdminClient: vi.fn(),
  createInvitationToken: vi.fn(),
  writeAudit: vi.fn(),
  inserts: [] as Array<{ table: string; value: unknown }>,
  sponsor: null as Record<string, unknown> | null,
}));

vi.mock("@/src/lib/auth/authorize", () => ({ authorizeRequest: mocks.authorizeRequest }));
vi.mock("@/src/lib/auth/supabase", () => ({ createSupabaseAdminClient: mocks.createSupabaseAdminClient }));
vi.mock("@/src/lib/auth/token", () => ({ createInvitationToken: mocks.createInvitationToken }));
vi.mock("@/src/lib/auth/audit", () => ({ writeAudit: mocks.writeAudit }));

import { GET, POST, PUT } from "@/app/api/v1/associate-joining-links/route";

function request(method: string, body?: unknown, token = "dashboard-token") {
  return new Request(`http://localhost/api/v1/associate-joining-links?token=${token}`, { method, headers: { "Content-Type": "application/json" }, body: body ? JSON.stringify(body) : undefined });
}

function client() {
  const from = (table: string) => {
    const chain = {
      select: vi.fn(() => chain),
      eq: vi.fn(() => chain),
      in: vi.fn(() => chain),
      insert: vi.fn((value: unknown) => { mocks.inserts.push({ table, value }); return chain; }),
      single: vi.fn(async () => table === "associate_joining_links" ? { data: { id: "link-id", expires_at: "2099-01-01T00:00:00Z" }, error: null } : table === "accounts" ? { data: { id: "account-id" }, error: null } : { data: { id: "registration-id", status: "PENDING", proposed_rank: "PA", joining_method: "ONLINE", sponsor_account_id: "sponsor-id" }, error: null }),
      maybeSingle: vi.fn(async () => table === "associate_joining_links" ? { data: { id: "link-id", expires_at: "2099-01-01T00:00:00Z", revoked_at: null, sponsor_account_id: typeof mocks.sponsor?.id === "string" ? mocks.sponsor.id : "sponsor-id", accounts: mocks.sponsor }, error: null } : { data: { sg_id: "SG000372" }, error: null }),
    };
    return chain;
  };
  return { auth: { admin: { createUser: vi.fn().mockResolvedValue({ data: { user: { id: "applicant-auth" } }, error: null }), deleteUser: vi.fn().mockResolvedValue({ error: null }) } }, rpc: vi.fn().mockResolvedValue({ data: "SG000500", error: null }), from };
}

describe("dashboard joining link backend flow", () => {
  beforeEach(() => {
    mocks.inserts = [];
    mocks.sponsor = { auth_user_id: "sponsor-auth", display_name: "Ravi Kumar", sg_id: "SG000372", username: "Ravi.00372", account_type: "ASSOCIATE", office_role: null, associate_rank: "SPA", account_status: "ACTIVE" };
    mocks.authorizeRequest.mockReset().mockResolvedValue({ identity: { id: "sponsor-id", auth_user_id: "sponsor-auth", account_type: "ASSOCIATE", office_role: null, associate_rank: "SPA", account_status: "ACTIVE" }, response: null });
    mocks.createInvitationToken.mockReset().mockReturnValue({ token: "applicant-invitation-token", hash: "invitation-hash" });
    mocks.writeAudit.mockReset().mockResolvedValue(undefined);
    mocks.createSupabaseAdminClient.mockReset().mockReturnValue(client());
  });

  it("creates a sponsor-bound dashboard link", async () => {
    const response = await POST();
    expect(response.status).toBe(201);
    expect((await response.json()).data.path).toContain("/join?token=");
    expect(mocks.inserts[0].value).toMatchObject({ sponsor_account_id: "sponsor-id" });
  });

  it("validates the sponsor and allowed ranks", async () => {
    const response = await GET(request("GET"));
    const body = await response.json();
    expect(response.status).toBe(200);
    expect(body.data.sponsor).toMatchObject({ sgId: "SG000372", rank: "SPA" });
    expect(body.data.allowedRanks).toContain("PA");
  });

  it("rejects a rank above the sponsor", async () => {
    const response = await PUT(request("PUT", { email: "applicant@example.com", displayName: "Applicant", mobile: "+919876543210", proposedRank: "TM", applicantDetails: {}, declarationAccepted: true }));
    expect(response.status).toBe(403);
  });

  it.each(["ADMIN", "SUPER_ADMIN"] as const)("allows %s office sponsors without an associate_rank", async (officeRole) => {
    const officeSponsor = { id: "office-account-id", auth_user_id: "office-auth", display_name: officeRole, sg_id: "SG000001", username: null, account_type: "OFFICE", office_role: officeRole, associate_rank: null, account_status: "ACTIVE" };
    mocks.authorizeRequest.mockResolvedValueOnce({ identity: officeSponsor, response: null });

    const created = await POST();
    expect(created.status).toBe(201);
    expect(mocks.inserts[0]).toMatchObject({ table: "associate_joining_links", value: { sponsor_account_id: "office-account-id" } });

    mocks.sponsor = officeSponsor;
    const validation = await GET(request("GET"));
    const validated = await validation.json();
    expect(validation.status).toBe(200);
    expect(validated.data.sponsor).toMatchObject({ displayName: officeRole, officeRole });
    expect(validated.data.allowedRanks).toEqual(["PA", "SPA", "TM", "AGM", "BM", "RBM", "ZBM", "EBP", "CBP"]);
    const submission = await PUT(request("PUT", { email: "office-applicant@example.com", displayName: "Applicant", mobile: "+919876543210", proposedRank: "PA", applicantDetails: {}, declarationAccepted: true }));
    expect(submission.status).toBe(201);
    expect(mocks.inserts.find((item) => item.table === "associate_registrations")?.value).toMatchObject({ created_by_user_id: "office-auth", sponsor_account_id: "office-account-id" });
    expect(mocks.inserts.find((item) => item.table === "associate_relationships")?.value).toMatchObject({ parent_account_id: "office-account-id" });
  });
});
