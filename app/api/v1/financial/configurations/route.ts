import { z } from "zod";
import { PERMISSIONS } from "@/src/config/authorization/authorization";
import { authorizeRequest } from "@/src/lib/auth/authorize";
import { createSupabaseAdminClient } from "@/src/lib/auth/supabase";
import { writeAudit } from "@/src/lib/auth/audit";
import { jsonError, jsonSuccess } from "@/src/lib/http/response";

const schema = z.object({ version: z.string().trim().min(1).max(64), effectiveFrom: z.string().datetime(), effectiveTo: z.string().datetime().optional(), configuration: z.record(z.string(), z.unknown()).default({}) });

export async function GET() {
  const auth = await authorizeRequest(PERMISSIONS.FINANCIAL_CONFIG_VIEW);
  if (auth.response) return auth.response;
  const { data, error } = await createSupabaseAdminClient().from("financial_configurations").select("id,version,effective_from,effective_to,status,configuration,created_by_user_id,activated_by_user_id,created_at,activated_at").order("effective_from", { ascending: false });
  if (error) {
    // Log only PostgREST's diagnostic code/message; never include auth cookies,
    // API keys, request headers, or account identity in server logs.
    console.error("Financial configuration lookup failed", {
      code: error.code ?? "UNKNOWN",
      message: error.message,
    });
    return jsonError("FINANCIAL_CONFIG_LOOKUP_FAILED", "Unable to load financial configurations.", 500);
  }
  return jsonSuccess(data);
}

export async function POST(request: Request) {
  const auth = await authorizeRequest(PERMISSIONS.FINANCIAL_CONFIG_MANAGE);
  if (auth.response) return auth.response;
  if (auth.identity!.office_role !== "SUPER_ADMIN") return jsonError("FORBIDDEN", "Only Super Admin can manage financial configuration.", 403);
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return jsonError("INVALID_REQUEST", "Invalid financial configuration.", 400);
  const { data, error } = await createSupabaseAdminClient().from("financial_configurations").insert({ version: parsed.data.version, effective_from: parsed.data.effectiveFrom, effective_to: parsed.data.effectiveTo ?? null, configuration: parsed.data.configuration, created_by_user_id: auth.identity!.auth_user_id }).select("id,version,effective_from,effective_to,status,configuration,created_at").single();
  if (error) return jsonError(error.code === "23505" ? "FINANCIAL_CONFIG_VERSION_EXISTS" : "FINANCIAL_CONFIG_CREATE_FAILED", "Unable to create financial configuration.", error.code === "23505" ? 409 : 500);
  await writeAudit("FINANCIAL_CONFIGURATION_CREATED", auth.identity!.auth_user_id, auth.identity!.auth_user_id, { configurationId: data.id, version: data.version });
  return jsonSuccess(data, 201);
}
