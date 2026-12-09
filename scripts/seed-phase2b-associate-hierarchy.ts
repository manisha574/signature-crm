import dotenv from "dotenv";
dotenv.config({ path: ".env.local" });
import { createClient } from "@supabase/supabase-js";

if (process.env.PHASE2B_HIERARCHY_SEED_CONFIRM !== "YES") throw new Error("Set PHASE2B_HIERARCHY_SEED_CONFIRM=YES to run the dev hierarchy seed.");
const url = process.env.SUPABASE_URL;
const key = process.env.SUPABASE_SECRET_KEY;
if (!url || !key) throw new Error("SUPABASE_URL and SUPABASE_SECRET_KEY are required.");
const actorUserId = "0f367ad8-4c71-4ae5-9161-79ee42b36cab";
const supabase = createClient(url, key, { auth: { autoRefreshToken: false, persistSession: false } });
const hierarchy = [
  { rank: "AGM", parentRank: null },
  { rank: "TM", parentRank: "AGM" },
  { rank: "SPA", parentRank: "TM" },
  { rank: "PA", parentRank: "SPA" },
] as const;

async function findOrCreateAuthUser(email: string, password: string) {
  const users = await supabase.auth.admin.listUsers({ perPage: 1000 });
  if (users.error) throw users.error;
  const existing = users.data.users.find((user) => user.email?.toLowerCase() === email.toLowerCase());
  if (existing) return existing;
  const created = await supabase.auth.admin.createUser({ email, password, email_confirm: true });
  if (created.error || !created.data.user) throw created.error ?? new Error(`Unable to create ${email}`);
  return created.data.user;
}

async function main() {
  const actor = await supabase.from("accounts").select("id,sg_id,office_role,account_status").eq("auth_user_id", actorUserId).maybeSingle();
  if (actor.error) throw actor.error;
  if (!actor.data || actor.data.office_role !== "SUPER_ADMIN" || actor.data.account_status !== "ACTIVE") throw new Error("The seed actor is not an active Super Admin in the configured database.");

  const accounts = new Map<string, { id: string; auth_user_id: string; sg_id: string | null; associate_rank: string }>();
  for (const [index, entry] of hierarchy.entries()) {
    const email = `phase2b.${entry.rank.toLowerCase()}.test@example.test`;
    const authUser = await findOrCreateAuthUser(email, `Phase2B-${entry.rank}-Test!2026`);
    const existing = await supabase.from("accounts").select("id,auth_user_id,sg_id,associate_rank").eq("auth_user_id", authUser.id).maybeSingle();
    if (existing.error) throw existing.error;
    let row = existing.data;
    if (!row) {
      const sg = await supabase.rpc("generate_sg_id");
      if (sg.error) throw sg.error;
      const username = await supabase.rpc("generate_username", { p_display_name: `Phase 2B ${entry.rank}`, p_sg_id: sg.data });
      if (username.error) throw username.error;
      const created = await supabase.from("accounts").insert({ auth_user_id: authUser.id, sg_id: sg.data, username: username.data, account_type: "ASSOCIATE", office_role: null, associate_rank: entry.rank, account_status: "ACTIVE", display_name: `Phase 2B ${entry.rank}`, mobile: `91000${String(index + 1).padStart(5, "0")}`, created_by_user_id: actorUserId, created_by_sg_id: actor.data.sg_id }).select("id,auth_user_id,sg_id,associate_rank").single();
      if (created.error) throw created.error;
      row = created.data;
    } else if (row.associate_rank !== entry.rank) {
      throw new Error(`${email} already belongs to rank ${row.associate_rank}; refusing to overwrite it.`);
    }
    accounts.set(entry.rank, row as { id: string; auth_user_id: string; sg_id: string | null; associate_rank: string });
  }

  const relationships = [];
  for (const entry of hierarchy) {
    if (!entry.parentRank) continue;
    const child = accounts.get(entry.rank)!;
    const parent = accounts.get(entry.parentRank)!;
    const relationship = await supabase.from("associate_relationships").upsert({ child_account_id: child.id, parent_account_id: parent.id, relationship_status: "ACTIVE", created_by_user_id: actorUserId, activated_at: new Date().toISOString() }, { onConflict: "child_account_id" }).select("id,child_account_id,parent_account_id,relationship_status").single();
    if (relationship.error) throw relationship.error;
    relationships.push(relationship.data);
  }

  console.log(JSON.stringify({ accounts: [...accounts.values()], relationships }, null, 2));
}
main().catch((error: unknown) => { console.error(error instanceof Error ? error.message : error); process.exitCode = 1; });
