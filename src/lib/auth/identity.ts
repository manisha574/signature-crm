// 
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
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    console.error("Identity: authenticated user not found", userError?.message);
    return null;
  }

  const { data, error } = await supabase
    .from("accounts")
    .select(
      "id,auth_user_id,sg_id,account_type,office_role,associate_rank,account_status,display_name,mobile",
    )
    .eq("auth_user_id", user.id)
    .maybeSingle();

  if (error) {
    console.error("Identity: accounts lookup failed", {
      code: error.code,
      message: error.message,
    });
    return null;
  }

  if (!data) {
    console.error("Identity: no matching account found for authenticated user");
    return null;
  }

  return {
    ...data,
    permissions: permissionsFor(data),
  } as Identity;
}

export function hasPermission(
  identity: Identity,
  permission: Permission,
): boolean {
  return identity.permissions.includes(permission);
}
