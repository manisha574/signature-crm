import dotenv from "dotenv";
dotenv.config({ path: ".env.local" });
import { createClient } from "@supabase/supabase-js";

if (process.env.PHASE2B_SEED_CONFIRM !== "YES") throw new Error("Set PHASE2B_SEED_CONFIRM=YES to run the dev seed.");
const url = process.env.SUPABASE_URL;
const key = process.env.SUPABASE_SECRET_KEY;
if (!url || !key) throw new Error("SUPABASE_URL and SUPABASE_SECRET_KEY are required.");
const actorUserId = "0f367ad8-4c71-4ae5-9161-79ee42b36cab";
const supabase = createClient(url, key, { auth: { autoRefreshToken: false, persistSession: false } });

async function main() {
  const actor = await supabase.from("accounts").select("id,sg_id,office_role,account_status").eq("auth_user_id", actorUserId).maybeSingle();
  if (actor.error) throw actor.error;
  if (!actor.data || actor.data.office_role !== "SUPER_ADMIN" || actor.data.account_status !== "ACTIVE") throw new Error("The supplied user ID is not an active Super Admin in the configured database.");

  const associate = await supabase.from("accounts").select("id,auth_user_id,sg_id,associate_rank,account_status").eq("account_type", "ASSOCIATE").eq("account_status", "ACTIVE").not("associate_rank", "is", null).order("created_at", { ascending: true }).limit(1).maybeSingle();
  if (associate.error) throw associate.error;
  if (!associate.data) throw new Error("No active field Associate is available for the test booking.");

  const suffix = Date.now().toString();
  const email = `phase2b.customer.${suffix}@example.test`;
  const createdUser = await supabase.auth.admin.createUser({ email, password: `Test-${suffix}-Password!`, email_confirm: true });
  if (createdUser.error || !createdUser.data.user) throw createdUser.error ?? new Error("Unable to create test customer auth user.");
  const customerAuthId = createdUser.data.user.id;
  const sgId = await supabase.rpc("generate_sg_id");
  if (sgId.error) throw sgId.error;
  const customer = await supabase.from("accounts").insert({ auth_user_id: customerAuthId, sg_id: sgId.data, account_type: "CUSTOMER", account_status: "ACTIVE", display_name: "Phase 2B Test Customer", mobile: `90000${suffix.slice(-5)}`, created_by_user_id: actorUserId, created_by_sg_id: actor.data.sg_id }).select("id,auth_user_id,sg_id,display_name,mobile").single();
  if (customer.error) throw customer.error;

  const booking = await supabase.from("customer_bookings").insert({ associate_account_id: associate.data.id, customer_details: { accountId: customer.data.id, authUserId: customer.data.auth_user_id, fullName: customer.data.display_name, mobile: customer.data.mobile }, booking_details: { projectName: "Phase 2B Test Project", bookingType: "PLOT", plotNo: `P2B-${suffix.slice(-6)}` }, booking_amount: 100000, eligible_amount: 4000, final_agreed_price_paise: 100000000, payment_status: "VERIFIED", booking_status: "APPROVED", created_by_user_id: actorUserId, verified_by_user_id: actorUserId, verified_at: new Date().toISOString() }).select("id,associate_account_id,booking_amount,final_agreed_price_paise,payment_status,booking_status").single();
  if (booking.error) throw booking.error;
  const contribution = await supabase.from("joining_contributions").insert({ associate_account_id: associate.data.id, customer_booking_id: booking.data.id, eligible_amount: 4000, contribution_amount: 4000, status: "APPROVED", verified_by_user_id: actorUserId, verified_at: new Date().toISOString() }).select("id,status,contribution_amount").single();
  if (contribution.error) throw contribution.error;

  console.log(JSON.stringify({ customer: customer.data, associate: associate.data, booking: booking.data, contribution: contribution.data }, null, 2));
}
main().catch((error: unknown) => { console.error(error instanceof Error ? error.message : error); process.exitCode = 1; });
