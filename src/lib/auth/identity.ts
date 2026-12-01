import {
  permissionsFor,
  type Permission,
} from "@/src/config/authorization/authorization";
import { createSupabaseServerClient } from "./supabase";
import type { Identity } from "./types";
export async function resolveIdentity(): Promise<Identity | null> {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;
  const { data, error } = await supabase
    .from("accounts")
    .select(
      "id,auth_user_id,username,referral_id,account_type,office_role,associate_rank,account_status,display_name,mobile,created_by_user_id,created_by_sg_id",
    )
    .eq("auth_user_id", user.id)
    .maybeSingle();
  if (error || !data) return null;
  return {
    ...data,
    permissions: permissionsFor(data as Parameters<typeof permissionsFor>[0]),
  } as Identity;
}
export function hasPermission(
  identity: Identity,
  permission: Permission,
): boolean {
  return identity.permissions.includes(permission);
}
