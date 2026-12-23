import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  authorizeRequest: vi.fn(),
  createSupabaseAdminClient: vi.fn(),
  queryResult: { data: [] as unknown, error: null as unknown },
}));

vi.mock("@/src/lib/auth/authorize", () => ({ authorizeRequest: mocks.authorizeRequest }));
vi.mock("@/src/lib/auth/supabase", () => ({ createSupabaseAdminClient: mocks.createSupabaseAdminClient }));

import { GET } from "@/app/api/v1/financial/configurations/route";

function queryClient() {
  const query = {
    select: vi.fn(() => query),
    order: vi.fn(async () => mocks.queryResult),
  };
  return { from: vi.fn(() => query), query };
}

describe("GET /api/v1/financial/configurations", () => {
  beforeEach(() => {
    mocks.queryResult = { data: [], error: null };
    mocks.authorizeRequest.mockReset().mockResolvedValue({ identity: { office_role: "ADMIN" }, response: null });
    mocks.createSupabaseAdminClient.mockReset().mockReturnValue(queryClient());
  });

  it.each(["ADMIN", "SUPER_ADMIN"])("allows %s to read configuration versions", async (officeRole) => {
    const result = [{ id: "config-1", version: "policy-test", status: "ACTIVE", configuration: { directRates: { PA: "4.00" } } }];
    mocks.queryResult = { data: result, error: null };
    mocks.authorizeRequest.mockResolvedValue({ identity: { office_role: officeRole }, response: null });

    const response = await GET();
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body.data).toEqual(result);
    expect(mocks.authorizeRequest).toHaveBeenCalledWith("financial_config.view");
  });

  it("returns the documented error envelope and logs safe database diagnostics", async () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => undefined);
    mocks.queryResult = { data: null, error: { code: "42P01", message: "relation financial_configurations does not exist" } };

    const response = await GET();
    const body = await response.json();

    expect(response.status).toBe(500);
    expect(body).toMatchObject({ success: false, data: null, error: { code: "FINANCIAL_CONFIG_LOOKUP_FAILED", message: "Unable to load financial configurations." } });
    expect(log).toHaveBeenCalledWith("Financial configuration lookup failed", { code: "42P01", message: "relation financial_configurations does not exist" });
    log.mockRestore();
  });

  it("returns the authorization response without querying Supabase", async () => {
    const denied = Response.json({ success: false, error: { code: "FORBIDDEN" } }, { status: 403 });
    mocks.authorizeRequest.mockResolvedValue({ identity: null, response: denied });

    const response = await GET();

    expect(response.status).toBe(403);
    expect(mocks.createSupabaseAdminClient).not.toHaveBeenCalled();
  });
});
