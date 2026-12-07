import { createSupabaseAdminClient } from "./supabase";
const SENSITIVE_KEYS = new Set(["password", "access_token", "refresh_token", "invitation_token", "token", "bank_credentials"]);
export function sanitizeAuditMetadata(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(sanitizeAuditMetadata);
  if (!value || typeof value !== "object") return value;
  return Object.fromEntries(Object.entries(value).filter(([key]) => !SENSITIVE_KEYS.has(key.toLowerCase())).map(([key, child]) => [key, sanitizeAuditMetadata(child)]));
}
export async function writeAudit(eventType: string, actorUserId: string | null, targetUserId: string | null, metadata: Record<string, unknown> = {}, correlationId?: string | null) { const { error } = await createSupabaseAdminClient().from("security_audit_logs").insert({ event_type: eventType, actor_user_id: actorUserId, target_user_id: targetUserId, metadata: sanitizeAuditMetadata(metadata), correlation_id: correlationId ?? null }); if (error) throw error; }
