"use client";

import { useState } from "react";
import { ApiError, createAssociateJoiningLink, getAssociateJoiningLink } from "../lib/api";

function LinkIcon({ kind }: { kind: "link" | "copy" | "whatsapp" | "sms" | "email" }) {
  const props = { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, className: "h-4 w-4 shrink-0", "aria-hidden": true as const };
  if (kind === "link") return <svg {...props}><path d="M10 13.5 14 9.5" /><path d="M7.5 15.5 5 18a4 4 0 0 1-5.7-5.7l4-4A4 4 0 0 1 9 8M16.5 8.5 19 6a4 4 0 0 1 5.7 5.7l-4 4A4 4 0 0 1 15 16" transform="translate(-.35 0)" /></svg>;
  if (kind === "copy") return <svg {...props}><rect x="8" y="8" width="12" height="13" rx="2" /><path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h3" /></svg>;
  if (kind === "whatsapp") return <svg {...props}><path d="M20.5 11.5a8.5 8.5 0 0 1-12.6 7.4L3 20l1.2-4.6A8.5 8.5 0 1 1 20.5 11.5Z" /><path d="M9 8.5c.5 2.6 2.2 4.3 4.8 5l1-1.2 2 .9c-.3 1.7-1.4 2.3-2.5 2.2-3.7-.5-6.9-3.7-7.4-7.4-.1-1.1.5-2.2 2.2-2.5l.9 2L9 8.5Z" /></svg>;
  if (kind === "sms") return <svg {...props}><path d="M4 4h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H9l-5 3v-3a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Z" /><path d="M7 9h10M7 13h7" /></svg>;
  return <svg {...props}><rect x="2.5" y="4.5" width="19" height="15" rx="2" /><path d="m3.5 6 8.5 7 8.5-7" /></svg>;
}

function ShareButton({ label, kind, href, className }: { label: string; kind: "whatsapp" | "sms" | "email"; href?: string; className: string }) {
  if (!href) return <button type="button" disabled className={`${className} cursor-not-allowed opacity-50`}><LinkIcon kind={kind} />{label}</button>;
  return <a href={href} target={kind === "whatsapp" ? "_blank" : undefined} rel={kind === "whatsapp" ? "noreferrer" : undefined} className={className}><LinkIcon kind={kind} />{label}</a>;
}

export default function AssociateJoiningLinkPanel() {
  const [url, setUrl] = useState("");
  const [expiresAt, setExpiresAt] = useState("");
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState("");

  async function generateLink() {
    setLoading(true);
    setError("");
    try {
      const created = await createAssociateJoiningLink();
      const validated = await getAssociateJoiningLink(created.token);
      const link = new URL(created.path, window.location.origin).toString();
      if (!validated.allowedRanks.length) throw new ApiError(403, "NO_ELIGIBLE_RANKS", "Your account is not currently allowed to refer an Associate.");
      setUrl(link);
      setExpiresAt(created.expiresAt);
    } catch (cause) {
      if (cause instanceof ApiError && cause.status === 401) setError("Your session expired. Sign in again to create a joining link.");
      else if (cause instanceof ApiError && cause.status === 403) setError("Your account is not currently permitted to create an Associate joining link.");
      else setError(cause instanceof ApiError ? cause.message : "Unable to create a joining link. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  async function copyLink() {
    if (!url || !navigator.clipboard) return;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      setError("The link could not be copied. Select and copy it from the field.");
    }
  }

  const message = url ? `Complete your Associate joining form using this link: ${url}` : "";
  const whatsappHref = url ? `https://wa.me/?text=${encodeURIComponent(message)}` : undefined;
  const smsHref = url ? `sms:?body=${encodeURIComponent(message)}` : undefined;
  const emailHref = url ? `mailto:?subject=${encodeURIComponent("Associate Joining Link")}&body=${encodeURIComponent(message)}` : undefined;
  const actionClass = "inline-flex min-h-9 items-center justify-center gap-1.5 rounded-lg px-2.5 text-xs font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2";

  return (
    <section aria-labelledby="joining-link-title" className="rounded-card border border-blue-100 bg-white p-4 shadow-sm sm:p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 id="joining-link-title" className="flex items-center gap-2 text-base font-bold text-slate-950 sm:text-lg"><span className="text-primary"><LinkIcon kind="link" /></span>Share Joining Link <span className="text-xs font-normal text-slate-600 sm:text-sm">(Add Associate Remotely)</span></h2>
          <p className="mt-1 text-sm leading-5 text-slate-600">Invite an Associate to submit their details. Their referral is linked to your account.</p>
        </div>
        <button type="button" onClick={() => void generateLink()} disabled={loading || Boolean(url)} className="min-h-10 rounded-lg bg-primary px-4 text-sm font-semibold text-white hover:bg-blue-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-60">
          {loading ? "Creating link…" : url ? "Link created" : "Create Joining Link"}
        </button>
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <div className="flex min-w-0 flex-[1_1_280px] overflow-hidden rounded-lg border border-slate-200 bg-slate-50">
          <label htmlFor="associate-joining-link" className="sr-only">Associate joining link</label>
          <input id="associate-joining-link" readOnly value={url} placeholder="Create a joining link to share with an applicant" className="h-10 min-w-0 flex-1 bg-transparent px-3 text-xs text-slate-800 outline-none placeholder:text-slate-500 sm:text-sm" />
          <button type="button" onClick={() => void copyLink()} disabled={!url} aria-label={copied ? "Joining link copied" : "Copy joining link"} className="inline-flex h-10 w-11 shrink-0 items-center justify-center bg-blue-600 text-white hover:bg-blue-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-blue-900 disabled:cursor-not-allowed disabled:opacity-50">{copied ? "✓" : <LinkIcon kind="copy" />}</button>
        </div>
        <ShareButton label="WhatsApp" kind="whatsapp" href={whatsappHref} className={`${actionClass} bg-[#25D366] text-white hover:bg-[#1DA851] focus-visible:outline-green-800`} />
        <ShareButton label="SMS" kind="sms" href={smsHref} className={`${actionClass} bg-[#1877F2] text-white hover:bg-[#1668D8] focus-visible:outline-blue-900`} />
        <ShareButton label="Email" kind="email" href={emailHref} className={`${actionClass} border border-slate-300 bg-white text-slate-800 hover:bg-slate-50 focus-visible:outline-primary`} />
      </div>
      <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
        <p role={error ? "alert" : undefined}>{error || (url && expiresAt ? `Link expires ${new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeStyle: "short" }).format(new Date(expiresAt))}.` : "The link is tied to your Associate account and rank eligibility.")}</p>
        {url && <span>Link token is shown only in this session.</span>}
      </div>
    </section>
  );
}
