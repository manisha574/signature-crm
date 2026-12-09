"use client";

import { Suspense, useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { acceptInvitation, ApiError, validateInvitation, type ValidatedInvitation } from "../lib/api";

function InvitationForm() {
  const search = useSearchParams();
  const token = search.get("token") ?? "";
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

  const isAssociate = invitation?.account.account_type === "ASSOCIATE" || invitation?.account.office_role === "IN_OFFICE_ASSOCIATE";
  const rankLabel = invitation?.registration?.proposed_office_role === "IN_OFFICE_ASSOCIATE" || invitation?.account.office_role === "IN_OFFICE_ASSOCIATE"
    ? "In-Office Associate"
    : invitation?.registration?.proposed_rank ?? invitation?.account.associate_rank ?? "Not provided";

  return (
    <main className="flex min-h-svh items-center justify-center bg-background px-4 py-8 text-foreground">
      <section className="w-full max-w-lg rounded-card border border-slate-200 bg-white p-5 shadow-sm sm:p-8">
        <p className="text-xs font-bold uppercase tracking-[0.14em] text-primary">Signature Developers CRM</p>
        <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-950">Set up your password</h1>
        {checking ? <p role="status" className="mt-4 text-sm text-slate-600">Checking invitation…</p> : complete ? (
          <div className="mt-5 space-y-4">
            <p role="status" className="rounded-lg border border-green-200 bg-green-50 p-4 text-sm leading-6 text-green-900">Your password has been set. You can now sign in to your account.</p>
            <Link href="/login" className="inline-flex min-h-11 items-center rounded-lg bg-primary px-5 text-sm font-semibold text-white hover:bg-blue-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary">Go to Sign In</Link>
          </div>
        ) : invitation ? (
          <>
            <p className="mt-2 text-sm text-slate-600">Welcome, {invitation.account.display_name}. Choose a password to finish accepting your invitation.</p>
            {isAssociate && (
              <section aria-labelledby="invitation-account-details" className="mt-5 rounded-lg border border-blue-200 bg-blue-50/70 p-4">
                <h2 id="invitation-account-details" className="text-base font-bold text-slate-900">Your Registered Details</h2>
                <dl className="mt-3 grid gap-x-5 gap-y-3 text-sm sm:grid-cols-2">
                  <div><dt className="font-semibold text-slate-600">Full Name</dt><dd className="mt-0.5 text-slate-950">{invitation.account.display_name}</dd></div>
                  <div><dt className="font-semibold text-slate-600">Associate ID</dt><dd className="mt-0.5 text-slate-950">{invitation.account.sg_id ?? "Not assigned"}</dd></div>
                  <div><dt className="font-semibold text-slate-600">Username</dt><dd className="mt-0.5 text-slate-950">{invitation.account.username ?? "Not assigned"}</dd></div>
                  <div><dt className="font-semibold text-slate-600">Rank</dt><dd className="mt-0.5 text-slate-950">{rankLabel}</dd></div>
                  <div><dt className="font-semibold text-slate-600">Account Status</dt><dd className="mt-0.5 text-slate-950">{invitation.account.account_status.replaceAll("_", " ")}</dd></div>
                  <div><dt className="font-semibold text-slate-600">Referred By</dt><dd className="mt-0.5 text-slate-950">{invitation.sponsor?.display_name ?? "Not applicable"}{invitation.sponsor?.associate_rank ? ` (${invitation.sponsor.associate_rank})` : ""}</dd></div>
                  {invitation.registration && <div className="sm:col-span-2"><dt className="font-semibold text-slate-600">Registration ID</dt><dd className="mt-0.5 break-all text-slate-950">{invitation.registration.id}</dd></div>}
                </dl>
              </section>
            )}
            <form onSubmit={submit} className="mt-6 space-y-4">
              <div>
                <div className="mb-1.5 flex items-center justify-between gap-3"><label htmlFor="invitation-password" className="block text-sm font-semibold text-slate-800">New Password</label><button type="button" aria-pressed={showPassword} onClick={() => setShowPassword((visible) => !visible)} className="rounded text-xs font-semibold text-primary underline underline-offset-2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary">{showPassword ? "Hide" : "Show"}</button></div>
                <input id="invitation-password" type={showPassword ? "text" : "password"} autoComplete="new-password" minLength={8} maxLength={128} required value={password} onChange={(event) => setPassword(event.target.value)} className="h-12 w-full rounded-lg border border-slate-300 px-3 text-base outline-none focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/20" aria-describedby="invitation-password-help" />
                <p id="invitation-password-help" className="mt-1 text-xs text-slate-600">Use 8 to 128 characters.</p>
              </div>
              <div>
                <div className="mb-1.5 flex items-center justify-between gap-3"><label htmlFor="invitation-confirm" className="block text-sm font-semibold text-slate-800">Confirm Password</label><button type="button" aria-pressed={showConfirmation} onClick={() => setShowConfirmation((visible) => !visible)} className="rounded text-xs font-semibold text-primary underline underline-offset-2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary">{showConfirmation ? "Hide" : "Show"}</button></div>
                <input id="invitation-confirm" type={showConfirmation ? "text" : "password"} autoComplete="new-password" minLength={8} maxLength={128} required value={confirmation} onChange={(event) => setConfirmation(event.target.value)} className="h-12 w-full rounded-lg border border-slate-300 px-3 text-base outline-none focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/20" />
              </div>
              {error && <p role="alert" className="text-sm font-medium text-red-700">{error}</p>}
              <button type="submit" disabled={submitting} className="min-h-12 w-full rounded-lg bg-primary px-5 text-sm font-semibold text-white transition-colors hover:bg-blue-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-wait disabled:opacity-60">{submitting ? "Setting password…" : "Set Password"}</button>
            </form>
          </>
        ) : (
          <div className="mt-5 space-y-4">
            <p role="alert" className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-950">{token ? error : "This invitation link is missing its token."}</p>
            <Link href="/login" className="text-sm font-semibold text-primary underline underline-offset-4">Return to sign in</Link>
          </div>
        )}
      </section>
    </main>
  );
}

export default function InvitationAcceptance() {
  return <Suspense fallback={<main className="flex min-h-svh items-center justify-center bg-background px-4 text-sm text-slate-600">Loading invitation…</main>}><InvitationForm /></Suspense>;
}
