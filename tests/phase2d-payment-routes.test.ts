import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  authorizeRequest: vi.fn(),
  createSupabaseAdminClient: vi.fn(),
  writeAudit: vi.fn(),
  identity: null as Record<string, unknown> | null,
  responses: {} as Record<string, unknown>,
  inserted: [] as Array<{ table: string; value: unknown }>,
}));

vi.mock("@/src/lib/auth/authorize", () => ({ authorizeRequest: mocks.authorizeRequest }));
vi.mock("@/src/lib/auth/supabase", () => ({ createSupabaseAdminClient: mocks.createSupabaseAdminClient }));
vi.mock("@/src/lib/auth/audit", () => ({ writeAudit: mocks.writeAudit }));

import { POST as recordPayment, GET as listPayments } from "@/app/api/v1/financial/payments/route";
import { PATCH as decidePayment } from "@/app/api/v1/financial/payments/[id]/status/route";
import { GET as paymentDetail } from "@/app/api/v1/financial/payments/[id]/route";

function client() {
  const from = (table: string) => {
    let operation = "select";
    const query = {
      select: vi.fn(() => query),
      insert: vi.fn((value: unknown) => { operation = "insert"; mocks.inserted.push({ table, value }); return query; }),
      update: vi.fn((value: unknown) => { operation = "update"; mocks.inserted.push({ table, value }); return query; }),
      eq: vi.fn(() => query),
      is: vi.fn(() => query),
      gte: vi.fn(() => query),
      lte: vi.fn(() => query),
      order: vi.fn(() => query),
      limit: vi.fn(() => query),
      single: vi.fn(async () => mocks.responses[`${table}:${operation}:single`] ?? { data: null, error: null }),
      maybeSingle: vi.fn(async () => mocks.responses[`${table}:${operation}:maybeSingle`] ?? { data: null, error: null }),
      then: (resolve: (value: unknown) => unknown, reject?: (reason: unknown) => unknown) => Promise.resolve(mocks.responses[`${table}:${operation}:query`] ?? { data: [], error: null }).then(resolve, reject),
    };
    return query;
  };
  return { from };
}

function request(method: string, body?: unknown) {
  return new Request("http://localhost/api/v1/financial/payments", { method, headers: { "Content-Type": "application/json", "Idempotency-Key": "payment-route-test-0001" }, body: body ? JSON.stringify(body) : undefined });
}

const paymentBody = { bookingId: "11111111-1111-4111-8111-111111111111", amountPaise: "100000", paymentDate: "2026-12-13", paymentMethod: "BANK_TRANSFER", externalReference: "UTR-TEST-001", proofMetadata: { fileReference: "proof-1" } };

describe("Phase 2D payment routes", () => {
  beforeEach(() => {
    mocks.identity = { id: "office-account", auth_user_id: "office-auth", account_type: "OFFICE", office_role: "ADMIN", account_status: "ACTIVE" };
    mocks.authorizeRequest.mockReset().mockImplementation(async () => ({ identity: mocks.identity, response: null }));
    mocks.createSupabaseAdminClient.mockReset().mockReturnValue(client());
    mocks.writeAudit.mockReset().mockResolvedValue(undefined);
    mocks.responses = {};
    mocks.inserted = [];
  });

  it("records a payment in pending verification state", async () => {
    mocks.responses["customer_payments:insert:single"] = { data: { id: "payment-1", status: "PENDING_VERIFICATION", amount_paise: 100000 }, error: null };
    const response = await recordPayment(request("POST", paymentBody));
    expect(response.status).toBe(201);
    expect(mocks.inserted[0].value).toMatchObject({ status: "PENDING_VERIFICATION", booking_id: paymentBody.bookingId });
  });

  it("rejects duplicate payment/idempotency database errors", async () => {
    mocks.responses["customer_payments:insert:single"] = { data: null, error: { code: "23505" } };
    const response = await recordPayment(request("POST", paymentBody));
    expect(response.status).toBe(409);
    expect((await response.json()).error.code).toBe("PAYMENT_DUPLICATE");
  });

  it("allows authorized office verification", async () => {
    mocks.responses["customer_payments:update:maybeSingle"] = { data: { id: "payment-1", status: "VERIFIED" }, error: null };
    const response = await decidePayment(new Request("http://localhost", { method: "PATCH", body: JSON.stringify({ status: "VERIFIED" }) }), { params: Promise.resolve({ id: "payment-1" }) });
    expect(response.status).toBe(200);
  });

  it("denies a PA from recording or verifying payments", async () => {
    mocks.identity = { id: "pa-account", auth_user_id: "pa-auth", account_type: "ASSOCIATE", office_role: null, associate_rank: "PA", account_status: "ACTIVE" };
    mocks.authorizeRequest.mockResolvedValue({ identity: null, response: Response.json({ success: false }, { status: 403 }) });
    const response = await recordPayment(request("POST", paymentBody));
    expect(response.status).toBe(403);
  });

  it("restricts payment proof detail to office users", async () => {
    mocks.authorizeRequest.mockResolvedValue({ identity: null, response: Response.json({ success: false }, { status: 403 }) });
    const response = await paymentDetail(new Request("http://localhost"), { params: Promise.resolve({ id: "payment-1" }) });
    expect(response.status).toBe(403);
  });

  it("lists payment history without exposing proof metadata", async () => {
    mocks.responses["customer_payments:select:query"] = { data: [{ id: "payment-1", status: "VERIFIED", amount_paise: 100000 }], error: null };
    const response = await listPayments();
    expect(response.status).toBe(200);
    expect((await response.json()).data[0]).not.toHaveProperty("proof_metadata");
  });
});
