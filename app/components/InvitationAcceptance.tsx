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
            <dl className="mt-5 grid grid-cols-2 gap-x-4 rounded-lg border border-slate-200 bg-slate-50 p-4 text-sm">
              <InvitationDetail label="Associate ID" value={invitation.account.sg_id ?? "—"} />
              <InvitationDetail label="Username" value={invitation.account.username ?? "—"} />
              <InvitationDetail label="Proposed rank" value={invitation.account.associate_rank ?? "—"} />
              <InvitationDetail label="Account status" value={invitation.account.account_status.replaceAll("_", " ").toLowerCase().replace(/^\w/, (letter) => letter.toUpperCase())} />
            </dl>
            <form onSubmit={submit} className="mt-6 space-y-4">
              <div>
                <label htmlFor="invitation-password" className="mb-1.5 block text-sm font-semibold text-slate-800">Password</label>
                <input id="invitation-password" type="password" autoComplete="new-password" minLength={8} maxLength={128} required value={password} onChange={(event) => setPassword(event.target.value)} className="h-12 w-full rounded-lg border border-slate-300 px-3 text-base outline-none focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/20" />
              </div>
              <div>
                <label htmlFor="invitation-confirm" className="mb-1.5 block text-sm font-semibold text-slate-800">Confirm password</label>
                <input id="invitation-confirm" type="password" autoComplete="new-password" minLength={8} maxLength={128} required value={confirmation} onChange={(event) => setConfirmation(event.target.value)} className="h-12 w-full rounded-lg border border-slate-300 px-3 text-base outline-none focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/20" />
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

function InvitationDetail({ label, value }: { label: string; value: string }) {
  return <div className="min-w-0 py-1"><dt className="text-xs text-slate-500">{label}</dt><dd className="mt-0.5 break-words font-semibold text-slate-900">{value}</dd></div>;
}

export default function InvitationAcceptance() {
  return <Suspense fallback={<main className="flex min-h-svh items-center justify-center bg-background px-4 text-sm text-slate-600">Loading invitation…</main>}><InvitationForm /></Suspense>;
}
