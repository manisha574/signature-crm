"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ApiError, createAssociateJoiningLink, getAssociateJoiningLink } from "../lib/api";

function LinkIcon({ kind }: { kind: "link" | "copy" | "whatsapp" | "sms" | "email" }) {
  const common = { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, className: "h-4 w-4 shrink-0", "aria-hidden": true as const };
  if (kind === "link") return <svg {...common}><path d="M10 13.5 14 9.5"/><path d="M7.5 15.5 5 18a4 4 0 0 1-5.7-5.7l4-4A4 4 0 0 1 9 8M16.5 8.5 19 6a4 4 0 0 1 5.7 5.7l-4 4A4 4 0 0 1 15 16" transform="translate(-.35 0)"/></svg>;
  if (kind === "copy") return <svg {...common}><rect x="8" y="8" width="12" height="13" rx="2"/><path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h3"/></svg>;
  if (kind === "whatsapp") return <svg {...common}><path d="M20.5 11.5a8.5 8.5 0 0 1-12.6 7.4L3 20l1.2-4.6A8.5 8.5 0 1 1 20.5 11.5Z"/><path d="M9 8.5c.5 2.6 2.2 4.3 4.8 5l1-1.2 2 .9c-.3 1.7-1.4 2.3-2.5 2.2-3.7-.5-6.9-3.7-7.4-7.4-.1-1.1.5-2.2 2.2-2.5l.9 2L9 8.5Z"/></svg>;
  if (kind === "sms") return <svg {...common}><path d="M4 4h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H9l-5 3v-3a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Z"/><path d="M7 9h10M7 13h7"/></svg>;
  return <svg {...common}><rect x="2.5" y="4.5" width="19" height="15" rx="2"/><path d="m3.5 6 8.5 7 8.5-7"/></svg>;
}

export default function AssociateJoiningLinkPanel({ sponsorName, sponsorRank, compact = false }: { sponsorName: string; sponsorRank: string; compact?: boolean }) {
  const router = useRouter();
  const [url, setUrl] = useState("");
  const [expiresAt, setExpiresAt] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function generateLink() {
    if (loading) return;
    setLoading(true);
    setError("");
    setMessage("");
    try {
      const created = await createAssociateJoiningLink();
      const validated = await getAssociateJoiningLink(created.token);
      if (!validated.allowedRanks.length) throw new ApiError(403, "NO_ELIGIBLE_RANKS", "Your account is not currently allowed to refer an Associate.");
      if (!created.path.startsWith("/join?token=")) throw new ApiError(500, "INVALID_RESPONSE", "The server returned an invalid joining link.");
      const candidate = new URL(created.path, window.location.origin);
      if (candidate.origin !== window.location.origin || candidate.searchParams.get("token") !== created.token) throw new ApiError(500, "INVALID_RESPONSE", "The server returned an invalid joining link.");
      setUrl(candidate.toString());
      setExpiresAt(created.expiresAt);
      setCopied(false);
    } catch (cause) {
      if (cause instanceof ApiError && cause.status === 401) {
        router.replace("/login");
        return;
      }
      setError(cause instanceof ApiError && cause.status === 403
        ? "Your account is not currently permitted to create Associate registrations."
        : "Unable to generate a joining link. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  async function copyLink() {
    if (!url || !navigator.clipboard) return;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setMessage("Joining link copied.");
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setError("Unable to copy automatically. Select and copy the link manually.");
    }
  }

  const shareText = url ? `Complete your Associate Joining Form using this link: ${url}` : "";
  const encoded = encodeURIComponent(shareText);
  const linkValid = Boolean(url);
  const shareButton = "inline-flex min-h-9 items-center justify-center gap-1.5 rounded-lg px-2.5 text-xs font-semibold shadow-sm transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:opacity-55";

  return (
    <section aria-labelledby="associate-joining-link-title" className={compact ? "min-w-0" : "rounded-card border border-blue-200 bg-white p-4 shadow-sm sm:p-5"}>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <h2 id="associate-joining-link-title" className="flex items-center gap-2 text-lg font-bold text-slate-950"><LinkIcon kind="link"/>Share Joining Link</h2>
          <p className="mt-1 text-sm leading-5 text-slate-700">Invite an Associate to complete the full joining form. The sponsor is verified from your account and cannot be changed by the applicant.</p>
          <p className="mt-1 text-xs text-slate-600">Sponsor: <span className="font-semibold">{sponsorName}</span> · {sponsorRank}</p>
        </div>
        <button type="button" onClick={generateLink} disabled={loading} className="inline-flex min-h-10 shrink-0 items-center justify-center gap-2 rounded-lg bg-primary px-4 text-sm font-semibold text-white transition-colors hover:bg-blue-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-wait disabled:opacity-60">
          <LinkIcon kind="link"/>{loading ? "Generating…" : url ? "Generate New Link" : "Generate Joining Link"}
        </button>
      </div>
      <div className="mt-3 flex min-w-0 flex-col gap-2 sm:flex-row sm:items-center">
        <label htmlFor="dashboard-associate-joining-url" className="sr-only">Associate joining link</label>
        <input id="dashboard-associate-joining-url" readOnly value={url} placeholder="Generate a link to share with an applicant" onFocus={(event) => event.currentTarget.select()} className="min-h-10 min-w-0 flex-1 rounded-lg border border-slate-300 bg-slate-50 px-3 text-xs text-slate-800 outline-none focus-visible:ring-2 focus-visible:ring-primary/20 sm:text-sm" />
        <button type="button" onClick={copyLink} disabled={!linkValid} className={`${shareButton} border border-primary bg-white text-primary hover:bg-blue-50 focus-visible:outline-primary`}><LinkIcon kind="copy"/>{copied ? "Copied" : "Copy Link"}</button>
      </div>
      <div className="mt-2 flex flex-wrap gap-2">
        <a aria-disabled={!linkValid} tabIndex={linkValid ? 0 : -1} href={linkValid ? `https://wa.me/?text=${encoded}` : undefined} target="_blank" rel="noreferrer" className={`${shareButton} bg-[#25D366] text-white hover:bg-[#1DA851] focus-visible:outline-green-700 ${!linkValid ? "pointer-events-none opacity-55" : ""}`}><LinkIcon kind="whatsapp"/>WhatsApp</a>
        <a aria-disabled={!linkValid} tabIndex={linkValid ? 0 : -1} href={linkValid ? `sms:?body=${encoded}` : undefined} className={`${shareButton} bg-[#1877F2] text-white hover:bg-[#1668D8] focus-visible:outline-primary ${!linkValid ? "pointer-events-none opacity-55" : ""}`}><LinkIcon kind="sms"/>SMS</a>
        <a aria-disabled={!linkValid} tabIndex={linkValid ? 0 : -1} href={linkValid ? `mailto:?subject=${encodeURIComponent("Associate Joining Form")}&body=${encoded}` : undefined} className={`${shareButton} border border-slate-300 bg-white text-slate-800 hover:bg-slate-50 focus-visible:outline-primary ${!linkValid ? "pointer-events-none opacity-55" : ""}`}><LinkIcon kind="email"/>Email</a>
      </div>
      {expiresAt && <p className="mt-2 text-xs text-slate-600">Link expires {new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeStyle: "short" }).format(new Date(expiresAt))}.</p>}
      {error && <p role="alert" className="mt-2 text-sm text-red-700">{error}</p>}
      {message && <p role="status" className="mt-2 text-sm text-green-800">{message}</p>}
    </section>
  );
}
