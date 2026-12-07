import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  authorizeRequest: vi.fn(),
  createSupabaseAdminClient: vi.fn(),
  decryptInvitationToken: vi.fn(),
}));

vi.mock("@/src/lib/auth/authorize", () => ({ authorizeRequest: mocks.authorizeRequest }));
vi.mock("@/src/lib/auth/supabase", () => ({ createSupabaseAdminClient: mocks.createSupabaseAdminClient }));
vi.mock("@/src/lib/auth/token", () => ({ decryptInvitationToken: mocks.decryptInvitationToken }));

import { GET } from "@/app/api/v1/associate-registrations/latest-invitation/route";

function makeClient() {
  const results: Record<string, unknown[]> = {
    associate_registrations: [{ id: "registration-id", applicant_auth_user_id: "applicant-auth", created_at: "2026-12-08T00:00:00.000Z" }],
    accounts: [{ id: "account-id", auth_user_id: "applicant-auth", sg_id: "SG000123", username: "Applicant.00123", display_name: "Applicant Name", account_status: "INVITED" }],
    invitations: [{ id: "invitation-id", account_id: "account-id", token_ciphertext: "ciphertext", expires_at: new Date(Date.now() + 60_000).toISOString(), created_at: "2026-12-08T00:00:00.000Z" }],
  };
  return {
    from(table: string) {
      const query = {
        select: () => query,
        eq: () => query,
        in: () => query,
        is: () => query,
        order: () => query,
        limit: () => query,
        then(resolve: (value: unknown) => unknown, reject?: (reason: unknown) => unknown) {
          return Promise.resolve({ data: results[table], error: null }).then(resolve, reject);
        },
      };
      return query;
    },
  };
}

describe("GET latest Associate invitation", () => {
  beforeEach(() => {
    mocks.authorizeRequest.mockReset().mockResolvedValue({ identity: { account_type: "OFFICE", office_role: "ADMIN" }, response: null });
    mocks.createSupabaseAdminClient.mockReset().mockReturnValue(makeClient());
    mocks.decryptInvitationToken.mockReset().mockReturnValue("recoverable-one-time-token");
  });

  it("returns the encrypted active invite for an approved invited account", async () => {
    const response = await GET();
    const body = await response.json();
    expect(response.status).toBe(200);
    expect(body.data).toMatchObject({
      status: "READY",
      registrationId: "registration-id",
      invitationToken: "recoverable-one-time-token",
      account: { display_name: "Applicant Name", sg_id: "SG000123", username: "Applicant.00123" },
    });
    expect(mocks.decryptInvitationToken).toHaveBeenCalledWith("ciphertext");
  });

  it("rejects any role outside Admin and Super Admin", async () => {
    mocks.authorizeRequest.mockResolvedValue({ identity: { account_type: "ASSOCIATE", office_role: null, associate_rank: "PA" }, response: null });
    const response = await GET();
    expect(response.status).toBe(403);
    expect(mocks.createSupabaseAdminClient).not.toHaveBeenCalled();
  });
});
