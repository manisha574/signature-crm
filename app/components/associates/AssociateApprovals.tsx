"use client";

import { useCallback, useEffect, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ApiError, decideAssociateRegistration, getAccountDetails, getAccounts, getAssociateRegistrations, resendInvitation, validateInvitation, type AccountDetails, type AssociateRegistration } from "../../lib/api";
import { mayHavePartiallyCommittedApproval } from "../../lib/associate-approval-recovery";
import { getAdminApprovedAccountMessage } from "../../lib/pending-approval-status";
import { clearInvitationMemory, clearRetainedInvitation, getCurrentInvitationUrl, getRetainedInvitation, retainInvitationToken, storeValidatedInvitationUrl, subscribeToInvitationUrl } from "../../lib/invitation-memory";
import SectionCard from "../SectionCard";

async function findAccountsForAuthUsers(authUserIds: string[]): Promise<Map<string, AccountDetails>> {
  const summaries = await getAccounts();
  const registrationAccounts = summaries.filter((account) =>
    account.account_type === "ASSOCIATE" || (account.account_type === "OFFICE" && account.office_role === "IN_OFFICE_ASSOCIATE"),
  );
  const byAuthUserId = new Map<string, AccountDetails>();
  const requested = new Set(authUserIds);

  // Account list results don't include auth_user_id. Read detail records and compare that exact ID.
  // The backend caps the summary list at 100, so an absent match must be treated as unavailable.
  for (let start = 0; start < registrationAccounts.length; start += 8) {
    const batch = registrationAccounts.slice(start, start + 8);
    const details = await Promise.all(batch.map(async (summary) => {
      try {
        return await getAccountDetails(summary.id);
      } catch (error) {
        if (error instanceof ApiError && error.status === 404) return null;
        throw error;
      }
    }));
    for (const account of details) {
      if (!account) continue;
      if (requested.has(account.auth_user_id)) byAuthUserId.set(account.auth_user_id, account);
    }
  }
  return byAuthUserId;
}

async function findAccountForAuthUser(authUserId: string): Promise<{ account: AccountDetails | null; ambiguous: boolean }> {
  const accounts = await findAccountsForAuthUsers([authUserId]);
  return { account: accounts.get(authUserId) ?? null, ambiguous: false };
}

function applicantsByRegistration(
  registrations: AssociateRegistration[],
  accounts: Map<string, AccountDetails>,
): Record<string, { name: string; associateId: string | null }> {
  return Object.fromEntries(registrations.flatMap((registration) => {
    const account = accounts.get(registration.applicant_auth_user_id);
    return account ? [[registration.id, { name: account.display_name, associateId: account.sg_id }]] : [];
  }));
}

export default function AssociateApprovals() {
  const router = useRouter();
  const [items, setItems] = useState<AssociateRegistration[]>([]);
  const [applicantProfiles, setApplicantProfiles] = useState<Record<string, { name: string; associateId: string | null }>>({});
  const [accountStatuses, setAccountStatuses] = useState<Record<string, string>>({});
  const [statusFilter, setStatusFilter] = useState<"PENDING" | "APPROVED">("PENDING");
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [rejectionReasons, setRejectionReasons] = useState<Record<string, string>>({});
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [retryInvitationId, setRetryInvitationId] = useState<string | null>(null);
  const currentInvitationUrl = useSyncExternalStore(subscribeToInvitationUrl, getCurrentInvitationUrl, () => "");

  const load = useCallback(async (status = statusFilter) => {
    setLoading(true);
    setError("");
    try {
      const registrations = await getAssociateRegistrations(status);
      setItems(registrations);
      const accounts = await findAccountsForAuthUsers(registrations.map((registration) => registration.applicant_auth_user_id));
      setApplicantProfiles(applicantsByRegistration(registrations, accounts));
      if (status !== "APPROVED") {
        setAccountStatuses({});
        return;
      }
      setAccountStatuses(Object.fromEntries(registrations.flatMap((registration) => {
        const account = accounts.get(registration.applicant_auth_user_id);
        return account ? [[registration.id, account.account_status]] : [];
      })));
    } catch (cause) {
      if (cause instanceof ApiError && cause.status === 401) {
        clearInvitationMemory();
        router.replace("/login");
        return;
      }
      setError(cause instanceof ApiError && cause.status === 403 ? "Your account is not allowed to review Associate registrations." : "Unable to load Associate registrations. Please try again.");
    } finally {
      setLoading(false);
    }
  }, [router, statusFilter]);

  useEffect(() => {
    let active = true;
    void getAssociateRegistrations(statusFilter).then(async (registrations) => {
      if (!active) return;
      setItems(registrations);
      const accounts = await findAccountsForAuthUsers(registrations.map((registration) => registration.applicant_auth_user_id));
      if (!active) return;
      setApplicantProfiles(applicantsByRegistration(registrations, accounts));
      if (statusFilter !== "APPROVED") {
        setAccountStatuses({});
        return;
      }
      if (active) setAccountStatuses(Object.fromEntries(registrations.flatMap((registration) => {
        const account = accounts.get(registration.applicant_auth_user_id);
        return account ? [[registration.id, account.account_status]] : [];
      })));
    }).catch((cause: unknown) => {
      if (!active) return;
      if (cause instanceof ApiError && cause.status === 401) {
        clearInvitationMemory();
        router.replace("/login");
        return;
      }
      setError(cause instanceof ApiError && cause.status === 403 ? "Your account is not allowed to review Associate registrations." : "Unable to load Associate registrations. Please try again.");
    }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [router, statusFilter]);

  async function validateAndPublishInvitation(registrationId: string) {
    const retained = getRetainedInvitation(registrationId);
    if (!retained?.token) {
      setRetryInvitationId(null);
      setNotice(`Registration ${registrationId} was approved, but its token is no longer available in this tab. Use Resend Invitation in the Approved list to recover a fresh link.`);
      return;
    }

    try {
      const validated = await validateInvitation(retained.token);
      if (validated.account.account_status !== "INVITED") {
        clearRetainedInvitation(registrationId);
        setRetryInvitationId(null);
        setNotice(`Registration ${registrationId} was approved, but the account is not eligible for invitation setup. No link was generated.`);
        return;
      }
      const invitation = new URL("/invitation", window.location.origin);
      invitation.searchParams.set("token", retained.token);
      const stored = storeValidatedInvitationUrl(registrationId, invitation.toString(), validated.expiresAt);
      setRetryInvitationId(null);
      setNotice(stored
        ? `Registration ${registrationId} approved. Its invitation token is valid; open the dashboard to copy or share the link.`
        : `Registration ${registrationId} was approved and its token validated, but the in-memory token is no longer available to publish the link.`);
    } catch (validationError) {
      if (validationError instanceof ApiError && validationError.status === 400) {
        clearRetainedInvitation(registrationId);
        setRetryInvitationId(null);
        setNotice(`Registration ${registrationId} was approved, but its invitation token is expired or invalid. Use Resend Invitation in the Approved list to recover a fresh link.`);
      } else {
        setRetryInvitationId(registrationId);
        setNotice(`Registration ${registrationId} was approved, but the invitation could not be validated right now. Retry while this tab still has the original token.`);
      }
    }
  }

  async function decide(item: AssociateRegistration, decision: "APPROVED" | "REJECTED") {
    const reason = rejectionReasons[item.id]?.trim();
    if (decision === "REJECTED" && !reason) {
      setError("Enter a rejection reason before rejecting a registration.");
      return;
    }
    setBusyId(item.id);
    setError("");
    setNotice("");
    setRetryInvitationId(null);
    try {
      await decideAssociateRegistration(item.id, decision, reason);
      if (decision === "APPROVED") {
        let account: AccountDetails | null = null;
        try {
          ({ account } = await findAccountForAuthUser(item.applicant_auth_user_id));
        } catch { /* approval already succeeded; show the status lookup as unavailable below */ }
        if (!account) {
          setNotice(`Registration ${item.id} is approved. Account setup status could not be loaded; the approval status remains unchanged.`);
        } else if (account.account_status === "ACTIVE" || account.account_status === "RESTRICTED") {
          setNotice(`Registration ${item.id} is approved. Account status is ${account.account_status}; password setup is already complete.`);
        } else {
          const retained = getRetainedInvitation(item.id);
          if (!retained?.token) {
            setNotice(`Registration ${item.id} is approved and account setup is ${account.account_status}. The invitation link is unavailable in this tab; use Resend Invitation if the account is still INVITED.`);
          } else {
            await validateAndPublishInvitation(item.id);
          }
        }
      } else {
        clearRetainedInvitation(item.id);
        setNotice(`Registration ${item.id} rejected.`);
      }
      if (decision === "APPROVED") {
        setStatusFilter("APPROVED");
        setLoading(true);
      } else {
        await load("PENDING");
      }
    } catch (cause) {
      if (cause instanceof ApiError && cause.status === 401) {
        clearInvitationMemory();
        router.replace("/login");
        return;
      }
      if (decision === "APPROVED" && mayHavePartiallyCommittedApproval(cause)) {
        try {
          const approvedRegistrations = await getAssociateRegistrations("APPROVED");
          if (approvedRegistrations.some((registration) => registration.id === item.id)) {
            setError("");
            setNotice(`Registration ${item.id} was approved, but the server could not finish updating its account or sponsorship status (${cause instanceof ApiError ? cause.code : "unknown error"}). The approved list is refreshed; have an administrator reconcile the account before retrying or resending.`);
            setStatusFilter("APPROVED");
            setLoading(true);
            return;
          }
        } catch {
          // Preserve the original API error below if the status check is also unavailable.
        }
      }
      setError(cause instanceof ApiError ? cause.message : "Unable to record this decision. Please try again.");
    } finally {
      setBusyId(null);
    }
  }

  async function resendForRegistration(item: AssociateRegistration) {
    if (item.status !== "APPROVED") return;
    setBusyId(item.id);
    setError("");
    setNotice("");
    setRetryInvitationId(null);
    try {
      const match = await findAccountForAuthUser(item.applicant_auth_user_id);
      if (match.ambiguous) {
        setError("More than one account matched this registration's Auth user ID. No invitation was resent.");
        return;
      }
      if (!match.account) {
        setError("No matching registration account was found in the API's 100-account list. It may be outside that window. No invitation was resent.");
        return;
      }
      if (match.account.account_status !== "INVITED") {
        setError(`This registration account is ${match.account.account_status}. Invitations can only be resent for accounts with INVITED status.`);
        return;
      }

      const result = await resendInvitation(match.account.id);
      retainInvitationToken(item.id, result.invitationToken);
      await validateAndPublishInvitation(item.id);
      await load("APPROVED");
    } catch (cause) {
      if (cause instanceof ApiError && cause.status === 401) {
        clearInvitationMemory();
        router.replace("/login");
        return;
      }
      if (cause instanceof ApiError && cause.status === 403) {
        setError("Your account does not have permission to look up accounts or resend invitations.");
      } else if (cause instanceof ApiError && cause.status === 409) {
        setError("The account is no longer in INVITED status, so the invitation could not be resent.");
      } else {
        setError(cause instanceof ApiError ? cause.message : "Unable to recover the invitation. Please try again.");
      }
    } finally {
      setBusyId(null);
    }
  }

  return (
    <SectionCard title="Associate Registration Requests" icon="approval">
      <div className="space-y-4">
        <p className="text-sm leading-6 text-slate-600">Review pending registrations. Approval follows the existing server-side permission checks.</p>
        <div className="flex flex-wrap gap-2" role="group" aria-label="Registration status">
          {(["PENDING", "APPROVED"] as const).map((status) => <button key={status} type="button" aria-pressed={statusFilter === status} disabled={statusFilter === status} onClick={() => { setError(""); setNotice(""); setLoading(true); setStatusFilter(status); }} className={`min-h-10 rounded-lg px-4 text-sm font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-default ${statusFilter === status ? "bg-primary text-white" : "border border-slate-300 bg-white text-slate-700 hover:bg-slate-50"}`}>{status === "PENDING" ? "Pending" : "Approved"}</button>)}
        </div>
        {notice && <p role="status" className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm leading-6 text-amber-950">{notice}</p>}
        {retryInvitationId && <button type="button" onClick={() => void validateAndPublishInvitation(retryInvitationId)} className="min-h-10 rounded-lg border border-amber-400 bg-white px-4 text-sm font-semibold text-amber-900 hover:bg-amber-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-700">Retry invitation validation</button>}
        {currentInvitationUrl && <Link href="/" className="inline-flex min-h-10 items-center rounded-lg bg-primary px-4 text-sm font-semibold text-white hover:bg-blue-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary">Open Dashboard to Share Invitation</Link>}
        {error && <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">{error}</p>}
        {loading ? <p role="status" className="py-5 text-sm text-slate-600">Loading requests…</p> : items.length === 0 ? <p className="py-5 text-sm text-slate-600">No {statusFilter.toLowerCase()} Associate registrations.</p> : (
          <ul className="space-y-3">
            {items.map((item) => (
              <li key={item.id} className="space-y-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h3 className="text-lg font-semibold text-slate-900">{applicantProfiles[item.id]?.name ?? "Applicant name unavailable"}</h3>
                    <p className="mt-1 text-sm font-medium text-slate-700">{(item.proposed_office_role ?? item.proposed_rank ?? "Unspecified role").replaceAll("_", " ")} · {item.joining_method.replaceAll("_", " ")}</p>
                    {applicantProfiles[item.id]?.associateId && <p className="mt-1 text-xs text-slate-600">Associate ID: {applicantProfiles[item.id].associateId}</p>}
                    <p className="mt-1 text-xs text-slate-500">Submitted {new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeStyle: "short" }).format(new Date(item.created_at))}</p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className={`rounded-full px-3 py-1 text-xs font-semibold ${item.status === "APPROVED" ? "bg-green-100 text-green-800" : "bg-amber-100 text-amber-800"}`}>Registration: {item.status}</span>
                    {accountStatuses[item.id] && <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700">Account: {accountStatuses[item.id]}</span>}
                  </div>
                </div>
                {item.status === "PENDING" ? <>
                  <label className="block text-sm font-medium text-slate-700" htmlFor={`reject-${item.id}`}>Rejection reason (required to reject)</label>
                  <textarea id={`reject-${item.id}`} rows={2} maxLength={500} value={rejectionReasons[item.id] ?? ""} onChange={(event) => setRejectionReasons((current) => ({ ...current, [item.id]: event.target.value }))} className="min-h-16 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary" />
                  <div className="flex flex-wrap gap-2">
                    <button type="button" onClick={() => void decide(item, "APPROVED")} disabled={busyId !== null} className="min-h-10 rounded-lg bg-primary px-4 text-sm font-semibold text-white hover:bg-blue-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:opacity-60">{busyId === item.id ? "Saving…" : "Approve"}</button>
                    <button type="button" onClick={() => void decide(item, "REJECTED")} disabled={busyId !== null} className="min-h-10 rounded-lg border border-red-300 bg-white px-4 text-sm font-semibold text-red-700 hover:bg-red-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-700 disabled:opacity-60">Reject</button>
                  </div>
                </> : accountStatuses[item.id] === "INVITED" && getRetainedInvitation(item.id)?.invitationUrl ? <p className="text-sm font-medium text-green-800">Invitation link is ready in the dashboard share panel.</p> : accountStatuses[item.id] === "INVITED" ? <button type="button" onClick={() => void resendForRegistration(item)} disabled={busyId !== null} className="min-h-10 rounded-lg bg-primary px-4 text-sm font-semibold text-white hover:bg-blue-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:opacity-60">{busyId === item.id ? "Recovering invitation…" : "Resend Invitation"}</button> : <p className="text-sm text-slate-600">{accountStatuses[item.id] === "ACTIVE" || accountStatuses[item.id] === "RESTRICTED" ? "Password setup complete. No invitation resend is needed." : getAdminApprovedAccountMessage(accountStatuses[item.id])}</p>}
              </li>
            ))}
          </ul>
        )}
        <div className="flex flex-wrap gap-3 border-t border-slate-100 pt-4">
          <button type="button" onClick={() => void load(statusFilter)} disabled={loading} className="min-h-10 rounded-lg border border-slate-300 px-4 text-sm font-semibold text-slate-700 hover:bg-slate-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:opacity-60">Refresh</button>
          <Link href="/" className="inline-flex min-h-10 items-center rounded-lg px-4 text-sm font-semibold text-primary hover:bg-blue-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary">Back to Dashboard</Link>
        </div>
      </div>
    </SectionCard>
  );
}
