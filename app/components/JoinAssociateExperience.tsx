"use client";

import { useSearchParams } from "next/navigation";
import JoinAssociateForm from "./JoinAssociateForm";

export default function JoinAssociateExperience() {
  const search = useSearchParams();
  const token = search.get("token") ?? "";
  return <main className="min-h-svh bg-slate-50 px-3 py-6 text-slate-900 sm:px-6 sm:py-9">
    <div className="mx-auto max-w-5xl space-y-5">
      <header className="rounded-xl bg-banner px-5 py-5 sm:px-7">
        <p className="text-xs font-bold uppercase tracking-[0.14em] text-primary">Signature Developers CRM</p>
        <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">Associate Joining Form</h1>
        <p className="mt-1.5 text-sm text-slate-700 sm:text-base">Complete your joining details. Your referral information is provided by your Associate.</p>
      </header>
      <JoinAssociateForm token={token} />
      <p className="text-center text-xs text-slate-500">Your personal details are submitted securely to Signature Developers.</p>
    </div>
  </main>;
}
