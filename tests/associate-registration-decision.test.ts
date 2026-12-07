import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  authorizeRequest: vi.fn(),
  createSupabaseAdminClient: vi.fn(),
  createInvitationToken: vi.fn(),
  encryptInvitationToken: vi.fn(),
  writeAudit: vi.fn(),
  inserts: [] as Array<{ table: string; value: unknown }>,
}));

vi.mock("@/src/lib/auth/authorize", () => ({ authorizeRequest: mocks.authorizeRequest }));
vi.mock("@/src/lib/auth/supabase", () => ({ createSupabaseAdminClient: mocks.createSupabaseAdminClient }));
vi.mock("@/src/lib/auth/token", () => ({ createInvitationToken: mocks.createInvitationToken, encryptInvitationToken: mocks.encryptInvitationToken }));
vi.mock("@/src/lib/auth/audit", () => ({ writeAudit: mocks.writeAudit }));

import { POST } from "@/app/api/v1/associate-registrations/[id]/decision/route";

function makeClient() {
  const queryFor = (table: string) => {
    const query = {
      update: vi.fn(() => query),
      insert: vi.fn((value: unknown) => { mocks.inserts.push({ table, value }); return query; }),
      eq: vi.fn(() => query),
      neq: vi.fn(() => query),
      is: vi.fn(() => query),
      select: vi.fn(() => query),
      maybeSingle: vi.fn(async () => table === "associate_registrations"
        ? { data: { id: "registration-id", applicant_auth_user_id: "applicant-auth", status: "APPROVED", joining_method: "ONLINE", proposed_rank: "PA", proposed_office_role: null }, error: null }
        : { data: { id: "account-id" }, error: null }),
      single: vi.fn(async () => ({ data: { id: "invitation-id" }, error: null })),
      then(resolve: (value: unknown) => unknown, reject?: (reason: unknown) => unknown) {
        return Promise.resolve({ data: null, error: null }).then(resolve, reject);
      },
    };
    return query;
  };
  return { from: (table: string) => queryFor(table) };
}

describe("Associate registration approval invitation", () => {
  beforeEach(() => {
    mocks.inserts = [];
    mocks.authorizeRequest.mockReset().mockResolvedValue({ identity: { auth_user_id: "admin-auth" }, response: null });
    mocks.createSupabaseAdminClient.mockReset().mockReturnValue(makeClient());
    mocks.createInvitationToken.mockReset().mockReturnValue({ token: "fresh-token", hash: "fresh-hash" });
    mocks.encryptInvitationToken.mockReset().mockReturnValue("encrypted-fresh-token");
    mocks.writeAudit.mockReset().mockResolvedValue(undefined);
  });

  it("issues and returns a fresh persisted invitation after approval", async () => {
    const response = await POST(new Request("http://localhost", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ decision: "APPROVED" }),
    }), { params: Promise.resolve({ id: "registration-id" }) });
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body.data).toMatchObject({ status: "APPROVED", invitationToken: "fresh-token" });
    expect(body.data.invitationExpiresAt).toEqual(expect.any(String));
    expect(mocks.inserts.find(({ table }) => table === "invitations")?.value).toMatchObject({
      account_id: "account-id",
      token_hash: "fresh-hash",
      token_ciphertext: "encrypted-fresh-token",
    });
  });
});
