import { z } from "zod";
import { PERMISSIONS } from "@/src/config/authorization/authorization";
import { authorizeRequest } from "@/src/lib/auth/authorize";
import { createSupabaseAdminClient } from "@/src/lib/auth/supabase";
import { validateIdempotencyKey } from "@/src/lib/financial/idempotency";
import { writeAudit } from "@/src/lib/auth/audit";
import { jsonError, jsonSuccess } from "@/src/lib/http/response";

const schema = z.object({ transactionType: z.enum(["PAYMENT", "COMMISSION", "PAYOUT", "REFUND", "ADJUSTMENT", "REVERSAL", "INVESTMENT"]), amountPaise: z.string().regex(/^\d+$/), sourceReference: z.string().trim().min(1).max(160), relatedTransactionId: z.string().uuid().optional(), customerAccountId: z.string().uuid().optional(), investorAccountId: z.string().uuid().optional(), associateAccountId: z.string().uuid().optional(), bookingId: z.string().uuid().optional() });

export async function GET() {
  const auth = await authorizeRequest(PERMISSIONS.FINANCIAL_TRANSACTIONS_VIEW);
  if (auth.response) return auth.response;
  const { data, error } = await createSupabaseAdminClient().from("financial_transactions").select("id,transaction_type,status,amount_paise,currency,source_reference,related_transaction_id,customer_account_id,investor_account_id,associate_account_id,booking_id,created_by_user_id,created_at").order("created_at", { ascending: false }).limit(100);
  if (error) return jsonError("FINANCIAL_TRANSACTION_LOOKUP_FAILED", "Unable to load financial transactions.", 500);
  return jsonSuccess(data);
}

export async function POST(request: Request) {
  const auth = await authorizeRequest(PERMISSIONS.FINANCIAL_TRANSACTIONS_CREATE);
  if (auth.response) return auth.response;
  if (auth.identity!.office_role !== "SUPER_ADMIN") return jsonError("FORBIDDEN", "Only Super Admin can create foundation transactions.", 403);
  const key = request.headers.get("Idempotency-Key");
  if (!key) return jsonError("IDEMPOTENCY_KEY_REQUIRED", "Idempotency-Key is required.", 400);
  try { validateIdempotencyKey(key); } catch { return jsonError("INVALID_IDEMPOTENCY_KEY", "Invalid Idempotency-Key.", 400); }
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return jsonError("INVALID_REQUEST", "Invalid financial transaction.", 400);
  const admin = createSupabaseAdminClient();
  const requestHash = JSON.stringify(parsed.data);
  const existing = await admin.from("financial_idempotency_keys").select("request_hash,transaction_id").eq("scope", "financial_transactions.create").eq("idempotency_key", key).maybeSingle();
  if (existing.error) return jsonError("IDEMPOTENCY_LOOKUP_FAILED", "Unable to check request idempotency.", 500);
  if (existing.data) {
    if (existing.data.request_hash !== requestHash) return jsonError("IDEMPOTENCY_KEY_REUSED", "Idempotency-Key was used with different request data.", 409);
    if (existing.data.transaction_id) { const replay = await admin.from("financial_transactions").select("*").eq("id", existing.data.transaction_id).single(); if (replay.data) return jsonSuccess(replay.data); }
    return jsonError("REQUEST_IN_PROGRESS", "The idempotent request is already being processed.", 409);
  }
  const reserved = await admin.from("financial_idempotency_keys").insert({ scope: "financial_transactions.create", idempotency_key: key, request_hash: requestHash, created_by_user_id: auth.identity!.auth_user_id }).select("id").single();
  if (reserved.error) return jsonError(reserved.error.code === "23505" ? "REQUEST_IN_PROGRESS" : "IDEMPOTENCY_RESERVATION_FAILED", "Unable to reserve request.", reserved.error.code === "23505" ? 409 : 500);
  const result = await admin.from("financial_transactions").insert({ transaction_type: parsed.data.transactionType, amount_paise: parsed.data.amountPaise, source_reference: parsed.data.sourceReference, related_transaction_id: parsed.data.relatedTransactionId ?? null, customer_account_id: parsed.data.customerAccountId ?? null, investor_account_id: parsed.data.investorAccountId ?? null, associate_account_id: parsed.data.associateAccountId ?? null, booking_id: parsed.data.bookingId ?? null, created_by_user_id: auth.identity!.auth_user_id }).select("*").single();
  if (result.error) return jsonError(result.error.code === "23505" ? "FINANCIAL_TRANSACTION_EXISTS" : "FINANCIAL_TRANSACTION_CREATE_FAILED", "Unable to create financial transaction.", result.error.code === "23505" ? 409 : 500);
  await admin.from("financial_idempotency_keys").update({ transaction_id: result.data.id }).eq("id", reserved.data.id);
  await writeAudit("FINANCIAL_TRANSACTION_CREATED", auth.identity!.auth_user_id, auth.identity!.auth_user_id, { transactionId: result.data.id, transactionType: result.data.transaction_type });
  return jsonSuccess(result.data, 201);
}
