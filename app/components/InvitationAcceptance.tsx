"use client";

import { Suspense, useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import Logo from "./Logo";
import { acceptInvitation, ApiError, validateInvitation, type ValidatedInvitation } from "../lib/api";
import { getInvitationSponsorLabel } from "../lib/invitation-sponsor";

function InvitationForm() {
  const search = useSearchParams();
  const token = search.get("token") ?? "";
  const fallbackSponsorName = search.get("sponsorName");
  const fallbackSponsorRank = search.get("sponsorRank");
  const fallbackRegistrationId = search.get("registrationId");
  const [invitation, setInvitation] = useState<ValidatedInvitation | null>(null);
  const [checking, setChecking] = useState(Boolean(token));
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [complete, setComplete] = useState(false);

  useEffect(() => {
    let active = true;
    if (!token) return () => { active = false; };
    void validateInvitation(token).then((result) => {
      if (active) setInvitation(result);
    }).catch((cause: unknown) => {
      if (!active) return;
      setError(cause instanceof ApiError && cause.status === 400 ? "This invitation is invalid, expired, or has already been used." : "We could not validate this invitation. Please try again later.");
    }).finally(() => { if (active) setChecking(false); });
    return () => { active = false; };
  }, [token]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    if (password.length < 8 || password.length > 128) {
      setError("Password must be between 8 and 128 characters.");
      return;
    }
    if (password !== confirmation) {
      setError("Passwords do not match.");
      return;
    }
    setSubmitting(true);
    try {
      await acceptInvitation(token, password);
      setPassword("");
      setConfirmation("");
      setComplete(true);
    } catch (cause) {
      setError(cause instanceof ApiError
        ? cause.status === 409 ? "This invitation is not ready or has already been used." : cause.status === 400 ? "The invitation could not be accepted. Check the link and password, then try again." : "Password setup could not be completed. Please try again."
        : "Unable to connect. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  const isAssociate = invitation?.account.account_type === "ASSOCIATE"
    || invitation?.account.office_role === "IN_OFFICE_ASSOCIATE"
    || Boolean(invitation?.account.associate_rank || invitation?.registration?.proposed_rank || invitation?.registration?.proposed_office_role);
  const rankLabel = invitation?.registration?.proposed_office_role === "IN_OFFICE_ASSOCIATE" || invitation?.account.office_role === "IN_OFFICE_ASSOCIATE"
    ? "In-Office Associate"
    : invitation?.registration?.proposed_rank ?? invitation?.account.associate_rank ?? "Not provided";
  // Query values are display-only fallbacks; validated invitation data always takes precedence.
  const sponsorLabel = getInvitationSponsorLabel(invitation?.sponsor, fallbackSponsorName, fallbackSponsorRank);
  const registrationDisplayId = fallbackRegistrationId
    ? invitation?.account.sg_id?.trim() || fallbackRegistrationId.trim()
    : null;

  return (
    <main className="flex min-h-svh items-center justify-center bg-slate-100 px-3 py-5 text-slate-950 sm:px-6 sm:py-10">
      <section className="w-full max-w-3xl overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl shadow-slate-900/10">
        <header className="relative overflow-hidden bg-sidebar px-4 py-5 text-white sm:px-8 sm:py-6">
          <div aria-hidden="true" className="absolute -right-12 -top-28 h-64 w-[65%] rotate-[-18deg] rounded-[50%] bg-blue-900/45" />
          <div className="relative flex items-center gap-3 sm:gap-4">
            <div className="w-32 shrink-0 rounded-md bg-white p-1.5 sm:w-44">
              <Logo priority className="object-contain" />
            </div>
            <div className="border-l border-white/25 pl-3 sm:pl-4">
              <p className="text-xs font-bold leading-tight tracking-wide sm:text-base">SIGNATURE DEVELOPERS</p>
              <p className="mt-1 text-xs text-slate-200 sm:text-sm">Real Estate CRM</p>
            </div>
          </div>
        </header>

        <div className="px-4 pb-6 pt-7 sm:px-10 sm:pb-10 sm:pt-9">
          {checking ? <p role="status" className="py-14 text-center text-sm text-slate-600">Checking invitation…</p> : complete ? (
            <div className="mx-auto max-w-2xl py-2 sm:py-4">
              {isAssociate ? <>
                <div className="text-center">
                  <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-amber-100 text-amber-700 ring-8 ring-amber-50 sm:h-24 sm:w-24">
                    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="h-10 w-10 sm:h-12 sm:w-12"><path d="M7 2h10M7 22h10M8 2c0 5 1 6 4 10-3 4-4 5-4 10m8-20c0 5-1 6-4 10 3 4 4 5 4 10" /><path d="M9 7h6M9 17h6" /></svg>
                  </div>
                  <h1 className="mt-5 text-2xl font-extrabold tracking-tight sm:text-3xl">Account Pending Approval</h1>
                  <p role="status" className="mx-auto mt-2 max-w-xl text-sm leading-6 text-slate-700 sm:text-base">Your registration is under review by the Admin. Full access will be enabled after approval.</p>
                </div>
                <section aria-label="Your registration details" className="mx-auto mt-6 max-w-xl rounded-2xl border border-slate-200 bg-slate-50 px-4 sm:px-6">
                  <dl className="divide-y divide-slate-200">
                    <div className="grid grid-cols-[1.25rem_minmax(5.5rem,0.7fr)_minmax(0,1.3fr)] items-center gap-3 py-3 sm:py-3.5">
                      <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5 text-sidebar"><circle cx="12" cy="8" r="4" /><path d="M5 21a7 7 0 0 1 14 0" /></svg>
                      <dt className="text-sm text-slate-700">Name</dt>
                      <dd className="min-w-0 break-words text-sm font-bold text-slate-950">{invitation?.account.display_name ?? "—"}</dd>
                    </div>
                    <div className="grid grid-cols-[1.25rem_minmax(5.5rem,0.7fr)_minmax(0,1.3fr)] items-center gap-3 py-3 sm:py-3.5">
                      <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5 text-sidebar"><path d="M12 3 14.8 8.7 21 9.6l-4.5 4.4 1.1 6.2-5.6-3-5.6 3 1.1-6.2L3 9.6l6.2-.9L12 3Z" /></svg>
                      <dt className="text-sm text-slate-700">Rank</dt>
                      <dd className="min-w-0 break-words text-sm font-bold text-slate-950">{rankLabel}</dd>
                    </div>
                    <div className="grid grid-cols-[1.25rem_minmax(5.5rem,0.7fr)_minmax(0,1.3fr)] items-center gap-3 py-3 sm:py-3.5">
                      <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5 text-sidebar"><circle cx="9" cy="6" r="3" /><circle cx="17" cy="8" r="2" /><path d="M3 20a6 6 0 0 1 12 0M15 15a4 4 0 0 1 6 3v2" /></svg>
                      <dt className="text-sm text-slate-700">Referred By</dt>
                      <dd className="min-w-0 break-words text-sm font-bold text-slate-950">{sponsorLabel ?? "Not available"}</dd>
                    </div>
                    <div className="grid grid-cols-[1.25rem_minmax(5.5rem,0.7fr)_minmax(0,1.3fr)] items-center gap-3 py-3 sm:py-3.5">
                      <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5 text-amber-700"><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></svg>
                      <dt className="text-sm text-slate-700">Status</dt>
                      <dd><span className="inline-flex rounded-full border border-amber-200 bg-amber-100 px-3 py-1 text-xs font-bold text-amber-900">Pending Approval</span></dd>
                    </div>
                  </dl>
                </section>
                <div className="mx-auto mt-5 grid max-w-xl grid-cols-2 gap-3">
                  <button type="button" disabled aria-disabled="true" className="inline-flex min-h-12 cursor-not-allowed items-center justify-center gap-2 rounded-xl border border-slate-200 bg-slate-100 px-3 text-sm font-semibold text-slate-500 opacity-80">
                    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4"><rect x="5" y="10" width="14" height="11" rx="2" /><path d="M8 10V7a4 4 0 0 1 8 0v3" /></svg>
                    <span className="text-left leading-tight">Add Customer</span>
                  </button>
                  <button type="button" disabled aria-disabled="true" className="inline-flex min-h-12 cursor-not-allowed items-center justify-center gap-2 rounded-xl border border-slate-200 bg-slate-100 px-3 text-sm font-semibold text-slate-500 opacity-80">
                    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4"><rect x="3" y="7" width="18" height="14" rx="2" /><path d="M8 7V5a4 4 0 0 1 8 0v2" /></svg>
                    <span className="text-left leading-tight">Add Investor</span>
                  </button>
                </div>
                <p className="mt-3 text-center text-xs leading-5 text-slate-600">These actions will be available after approval.</p>
              </> : <p role="status" className="mx-auto mt-5 max-w-xl rounded-xl border border-green-200 bg-green-50 p-4 text-left text-sm leading-6 text-green-900">Your password has been set. You can now sign in to your account.</p>}
              <Link href="/login" className="mt-6 mx-auto flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-sidebar px-6 text-base font-bold text-white shadow-md shadow-slate-900/15 transition-colors hover:bg-[#12345a] sm:max-w-sm">
                <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5"><path d="M10 17l5-5-5-5" /><path d="M15 12H3" /><path d="M12 3h6a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-6" /></svg>
                Log In
              </Link>
            </div>
          ) : invitation ? (
            <>
              <div className="text-center">
                <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-emerald-100 sm:h-28 sm:w-28">
                  <div className="flex h-16 w-16 items-center justify-center rounded-full bg-emerald-500 text-white shadow-inner sm:h-[4.5rem] sm:w-[4.5rem]">
                    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="h-10 w-10"><path d="m5 12 4 4L19 6" /></svg>
                  </div>
                </div>
                <h1 className="mt-5 text-3xl font-extrabold tracking-tight sm:text-4xl">Congratulations!</h1>
                <p className="mx-auto mt-2 max-w-xl text-base leading-7 text-slate-700 sm:text-lg">You have successfully joined Signature Developers as a <span className="font-bold">{rankLabel}</span>.</p>
                <p className="mt-2 text-sm text-slate-600">Welcome, {invitation.account.display_name}. Choose a password to finish accepting your invitation.</p>
              </div>

              {isAssociate && (
                <section aria-labelledby="invitation-account-details" className="mx-auto mt-6 max-w-2xl rounded-2xl border border-slate-200 bg-slate-50 px-4 sm:px-6">
                  <h2 id="invitation-account-details" className="sr-only">Your Registered Details</h2>
                  <dl className="divide-y divide-slate-200">
                    <div className="grid grid-cols-[1.25rem_minmax(5rem,0.65fr)_minmax(0,1.35fr)] items-center gap-3 py-3.5 sm:gap-4 sm:py-4">
                      <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5 text-[#a58249]"><circle cx="12" cy="8" r="4" /><path d="M5 21a7 7 0 0 1 14 0" /></svg>
                      <dt className="text-sm text-slate-700 sm:text-base">Name</dt>
                      <dd className="min-w-0 break-words text-sm font-bold text-slate-950 sm:text-base">{invitation.account.display_name}</dd>
                    </div>
                    <div className="grid grid-cols-[1.25rem_minmax(5rem,0.65fr)_minmax(0,1.35fr)] items-center gap-3 py-3.5 sm:gap-4 sm:py-4">
                      <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5 text-[#a58249]"><circle cx="12" cy="8" r="6" /><path d="M8.2 13 7 22l5-3 5 3-1.2-9" /></svg>
                      <dt className="text-sm text-slate-700 sm:text-base">Your Role</dt>
                      <dd className="min-w-0 justify-self-start rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-sm font-bold text-amber-900">{rankLabel}</dd>
                    </div>
                    <div className="grid grid-cols-[1.25rem_minmax(5rem,0.65fr)_minmax(0,1.35fr)] items-center gap-3 py-3.5 sm:gap-4 sm:py-4">
                      <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5 text-[#a58249]"><circle cx="9" cy="6" r="3" /><circle cx="17" cy="8" r="2" /><path d="M3 20a6 6 0 0 1 12 0M15 15a4 4 0 0 1 6 3v2" /></svg>
                      <dt className="text-sm text-slate-700 sm:text-base">Referred By</dt>
                      <dd className="min-w-0 break-words text-sm font-bold text-slate-950 sm:text-base">{sponsorLabel ?? "Not applicable"}</dd>
                    </div>
                    {registrationDisplayId && <div className="grid grid-cols-[1.25rem_minmax(5rem,0.65fr)_minmax(0,1.35fr)] items-center gap-3 py-3.5 sm:gap-4 sm:py-4">
                      <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5 text-[#a58249]"><rect x="4" y="4" width="16" height="16" rx="2" /><path d="M8 8h8M8 12h8M8 16h4" /></svg>
                      <dt className="text-sm text-slate-700 sm:text-base">Registration ID</dt>
                      <dd className="min-w-0 break-all text-sm font-bold text-slate-950 sm:text-base">{registrationDisplayId}</dd>
                    </div>}
                  </dl>
                </section>
              )}

              <section aria-labelledby="create-password-heading" className="mx-auto mt-6 max-w-2xl rounded-2xl border border-slate-200 bg-slate-50/80 p-4 sm:mt-7 sm:p-6">
                <div className="flex gap-3">
                  <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="mt-0.5 h-7 w-7 shrink-0 text-[#a58249]"><rect x="4" y="10" width="16" height="11" rx="2" /><path d="M8 10V7a4 4 0 1 1 8 0v3" /><circle cx="12" cy="15" r="1" /><path d="M12 16v2" /></svg>
                  <div>
                    <h2 id="create-password-heading" className="text-xl font-extrabold tracking-tight sm:text-2xl">Create Your Password</h2>
                    <p className="mt-1 text-sm leading-6 text-slate-700 sm:text-base">Set a password to activate your account and log in to the CRM.</p>
                  </div>
                </div>
                <form onSubmit={submit} className="mt-5 space-y-4">
                  <div>
                    <div className="mb-1.5 flex items-center justify-between gap-3"><label htmlFor="invitation-password" className="block text-sm font-semibold text-slate-800">New Password</label><button type="button" aria-label={showPassword ? "Hide new password" : "Show new password"} aria-pressed={showPassword} onClick={() => setShowPassword((visible) => !visible)} className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-600">{showPassword ? <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5"><path d="M3 3l18 18" /><path d="M10.6 10.6a2 2 0 0 0 2.8 2.8" /><path d="M9.9 5.2A10.8 10.8 0 0 1 12 5c5 0 8.5 4.5 9 7-.2 1-1 2.2-2 3.3M6.2 6.2C3.8 7.7 2.3 10 2 12c.5 2.5 4 7 10 7 1 0 2-.2 2.9-.5" /></svg> : <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" /><circle cx="12" cy="12" r="3" /></svg>}</button></div>
                    <div className="relative">
                      <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-500"><rect x="5" y="10" width="14" height="11" rx="2" /><path d="M8 10V7a4 4 0 0 1 8 0v3" /></svg>
                      <input id="invitation-password" type={showPassword ? "text" : "password"} autoComplete="new-password" minLength={8} maxLength={128} required value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Enter New Password" className="h-12 w-full rounded-xl border border-slate-300 bg-white py-2 pl-11 pr-3 text-base outline-none transition focus-visible:border-amber-600 focus-visible:ring-2 focus-visible:ring-amber-700/15" aria-describedby="invitation-password-help" />
                    </div>
                    <p id="invitation-password-help" className="mt-1 text-xs text-slate-600">Use 8 to 128 characters.</p>
                  </div>
                  <div>
                    <div className="mb-1.5 flex items-center justify-between gap-3"><label htmlFor="invitation-confirm" className="block text-sm font-semibold text-slate-800">Confirm New Password</label><button type="button" aria-label={showConfirmation ? "Hide confirmation password" : "Show confirmation password"} aria-pressed={showConfirmation} onClick={() => setShowConfirmation((visible) => !visible)} className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-600">{showConfirmation ? <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5"><path d="M3 3l18 18" /><path d="M10.6 10.6a2 2 0 0 0 2.8 2.8" /><path d="M9.9 5.2A10.8 10.8 0 0 1 12 5c5 0 8.5 4.5 9 7-.2 1-1 2.2-2 3.3M6.2 6.2C3.8 7.7 2.3 10 2 12c.5 2.5 4 7 10 7 1 0 2-.2 2.9-.5" /></svg> : <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" /><circle cx="12" cy="12" r="3" /></svg>}</button></div>
                    <div className="relative">
                      <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-500"><rect x="5" y="10" width="14" height="11" rx="2" /><path d="M8 10V7a4 4 0 0 1 8 0v3" /></svg>
                      <input id="invitation-confirm" type={showConfirmation ? "text" : "password"} autoComplete="new-password" minLength={8} maxLength={128} required value={confirmation} onChange={(event) => setConfirmation(event.target.value)} placeholder="Confirm New Password" className="h-12 w-full rounded-xl border border-slate-300 bg-white py-2 pl-11 pr-3 text-base outline-none transition focus-visible:border-amber-600 focus-visible:ring-2 focus-visible:ring-amber-700/15" />
                    </div>
                  </div>
                  {error && <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-3 text-sm font-medium text-red-800">{error}</p>}
                  <button type="submit" disabled={submitting} className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-sidebar px-5 py-3 text-base font-bold text-white shadow-md shadow-slate-900/15 transition-colors hover:bg-[#12345a] disabled:cursor-wait disabled:opacity-60">
                    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5"><path d="M10 17l5-5-5-5" /><path d="M15 12H3" /><path d="M12 3h6a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-6" /></svg>
                    {submitting ? "Setting password…" : "Set Password"}
                  </button>
                </form>
              </section>
            </>
          ) : (
            <div className="mx-auto max-w-xl py-5 text-center sm:py-8">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-amber-100 text-amber-800">
                <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="h-7 w-7"><path d="M12 8v4m0 4h.01" /><circle cx="12" cy="12" r="9" /></svg>
              </div>
              <h1 className="mt-4 text-2xl font-bold">Invitation unavailable</h1>
              <p role="alert" className="mt-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-950">{token ? error : "This invitation link is missing its token."}</p>
              <Link href="/login" className="mt-5 inline-flex min-h-11 items-center font-semibold text-primary underline underline-offset-4">Return to sign in</Link>
            </div>
          )}
        </div>
      </section>
    </main>
  );
}

export default function InvitationAcceptance() {
  return <Suspense fallback={<main className="flex min-h-svh items-center justify-center bg-slate-100 px-4 text-sm text-slate-600">Loading invitation…</main>}><InvitationForm /></Suspense>;
}
