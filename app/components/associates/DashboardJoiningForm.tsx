"use client";

import { useEffect, useState } from "react";
import { ApiError, validateAssociateJoiningLink, type ValidatedAssociateJoiningLink } from "../../lib/api";
import { mockAssociateProjects, mockAssociateRanks } from "../../lib/associate-form-data";
import AddAssociateForm from "./AddAssociateForm";

export default function DashboardJoiningForm({ token }: { token: string }) {
  const [joiningLink, setJoiningLink] = useState<ValidatedAssociateJoiningLink | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let current = true;
    if (!token) return () => { current = false; };

    validateAssociateJoiningLink(token).then((validated) => {
      if (current) setJoiningLink(validated);
    }).catch((cause: unknown) => {
      if (!current) return;
      setError(cause instanceof ApiError && cause.status === 400
        ? "This Associate joining link is invalid, expired, revoked, or no longer available. Ask the sponsor for a current link."
        : "Unable to verify this Associate joining link. Please try again later.");
    }).finally(() => {
      if (current) setLoading(false);
    });

    return () => { current = false; };
  }, [token]);

  const rankOptions = joiningLink
    ? mockAssociateRanks.filter((option) => joiningLink.allowedRanks.includes(option.value))
    : [];
  const sponsorRoleLabels: Record<string, string> = { ADMIN: "Admin", SUPER_ADMIN: "Super Admin", IN_OFFICE_ASSOCIATE: "In-Office Associate" };
  const sponsorRank = joiningLink?.sponsor.rank ?? (joiningLink?.sponsor.officeRole ? sponsorRoleLabels[joiningLink.sponsor.officeRole] ?? joiningLink.sponsor.officeRole : null);
  const missingToken = !token;

  return (
    <main className="min-h-svh bg-background px-4 py-8 text-foreground sm:px-6">
      <div className="mx-auto max-w-6xl space-y-5">
        <header className="rounded-card bg-banner px-5 py-4 sm:px-7 sm:py-5">
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-primary">Signature Developers CRM</p>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">Associate Joining Form</h1>
          <p className="mt-1.5 text-sm text-slate-700 sm:text-base">Complete your Associate joining details. Your sponsor and permitted ranks are verified from this link.</p>
        </header>

        {missingToken ? (
          <section className="rounded-xl border border-amber-200 bg-white p-5 shadow-sm" aria-labelledby="joining-link-missing">
            <h2 id="joining-link-missing" className="text-lg font-bold text-amber-950">Joining link unavailable</h2>
            <p role="alert" className="mt-2 text-sm leading-6 text-slate-700">This Associate joining link is missing its token.</p>
          </section>
        ) : loading ? <p role="status" className="rounded-xl border border-blue-200 bg-white p-5 text-sm text-slate-700">Verifying joining link…</p> : error ? (
          <section className="rounded-xl border border-amber-200 bg-white p-5 shadow-sm" aria-labelledby="joining-link-error">
            <h2 id="joining-link-error" className="text-lg font-bold text-amber-950">Joining link unavailable</h2>
            <p role="alert" className="mt-2 text-sm leading-6 text-slate-700">{error}</p>
          </section>
        ) : joiningLink && rankOptions.length ? (
          <AddAssociateForm
            sponsor={{ name: joiningLink.sponsor.displayName, id: joiningLink.sponsor.sgId ?? "Not assigned", rank: sponsorRank }}
            rankOptions={rankOptions}
            canCreateInOfficeAssociate={false}
            projects={mockAssociateProjects}
            applicationDate={new Intl.DateTimeFormat("en-GB", { day: "2-digit", month: "2-digit", year: "numeric", timeZone: "Asia/Kolkata" }).format(new Date())}
            joiningLinkToken={token}
          />
        ) : (
          <section className="rounded-xl border border-amber-200 bg-white p-5 shadow-sm" aria-labelledby="joining-ranks-unavailable">
            <h2 id="joining-ranks-unavailable" className="text-lg font-bold text-amber-950">No Associate ranks are available</h2>
            <p role="alert" className="mt-2 text-sm leading-6 text-slate-700">This sponsor is not currently permitted to create a registration through this link.</p>
          </section>
        )}
      </div>
    </main>
  );
}
