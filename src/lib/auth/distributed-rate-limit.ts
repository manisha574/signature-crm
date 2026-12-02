import { createSupabaseAdminClient } from "./supabase";
export async function consumeDistributedRateLimit(key: string, limit: number, windowSeconds: number) { const { data, error } = await createSupabaseAdminClient().rpc("consume_rate_limit", { p_key: key, p_limit: limit, p_window_seconds: windowSeconds }); return !error && data === true; }
