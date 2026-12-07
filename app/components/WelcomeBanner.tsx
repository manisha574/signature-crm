"use client";

import { useCallback, useEffect, useState, useSyncExternalStore } from "react";
import type { UserProfile } from "../lib/mock-data";
import { clearInvitationMemory, getCurrentInvitationUrl, retainInvitationToken, storeValidatedInvitationUrl, subscribeToInvitationUrl } from "../lib/invitation-memory";
import { getLatestAssociateInvitation, validateInvitation } from "../lib/api";

type WelcomeBannerProps = {
  user: UserProfile;
  welcome: { subtitle: string; details: { label: string; value: string }[] };
  showMagicLink?: boolean;
  invitationUrl?: string | null;
};

function ShareIcon({ name }: { name: "link" | "copy" | "whatsapp" | "sms" | "email" }) {
  const props = {
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.8,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    className: "h-4 w-4 shrink-0",
    "aria-hidden": true as const,
    focusable: false as const,
  };

  switch (name) {
    case "link": return <svg {...props}><path d="M10 13.5 14 9.5" /><path d="M7.5 15.5 5 18a4 4 0 0 1-5.7-5.7l4-4A4 4 0 0 1 9 8M16.5 8.5 19 6a4 4 0 0 1 5.7 5.7l-4 4A4 4 0 0 1 15 16" transform="translate(-.35 0)" /></svg>;
    case "copy": return <svg {...props}><rect x="8" y="8" width="12" height="13" rx="2" /><path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h3" /></svg>;
    case "whatsapp": return <svg {...props}><path d="M20.5 11.5a8.5 8.5 0 0 1-12.6 7.4L3 20l1.2-4.6A8.5 8.5 0 1 1 20.5 11.5Z" /><path d="M9 8.5c.5 2.6 2.2 4.3 4.8 5l1-1.2 2 .9c-.3 1.7-1.4 2.3-2.5 2.2-3.7-.5-6.9-3.7-7.4-7.4-.1-1.1.5-2.2 2.2-2.5l.9 2L9 8.5Z" /></svg>;
    case "sms": return <svg {...props}><path d="M4 4h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H9l-5 3v-3a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Z" /><path d="M7 9h10M7 13h7" /></svg>;
    case "email": return <svg {...props}><rect x="2.5" y="4.5" width="19" height="15" rx="2" /><path d="m3.5 6 8.5 7 8.5-7" /></svg>;
  }
}

function isUsableInvitationUrl(value?: string | null) {
  if (!value) return false;
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:";
  } catch {
    return false;
  }
}

function ShareAction({
  label,
  icon,
  href,
  tone,
}: {
  label: string;
  icon: "whatsapp" | "sms" | "email";
  href?: string;
  tone: "green" | "blue" | "email";
}) {
  const colorClass = tone === "green"
    ? "bg-[#25D366] hover:bg-[#1DA851] disabled:hover:bg-[#25D366] focus-visible:outline-[#1DA851]"
    : tone === "blue"
      ? "bg-[#1877F2] hover:bg-[#1668D8] disabled:hover:bg-[#1877F2] focus-visible:outline-[#1668D8]"
      : "border border-[#CBD5E1] bg-white text-[#1E293B] hover:bg-[#F8FAFC] disabled:hover:bg-white focus-visible:outline-[#2563EB]";
  const textColorClass = tone === "email" ? "text-[#1E293B]" : "text-white";
  const className = `inline-flex min-h-9 items-center justify-center gap-1.5 rounded-lg px-2.5 text-xs font-semibold ${textColorClass} shadow-sm transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 ${colorClass}`;

  if (!href) {
    return <button type="button" disabled aria-label={`${label} sharing unavailable`} className={`${className} cursor-not-allowed opacity-55`}>
      <ShareIcon name={icon} />{label}
    </button>;
  }

  return <a href={href} target={icon === "whatsapp" ? "_blank" : undefined} rel={icon === "whatsapp" ? "noreferrer" : undefined} className={className}>
    <ShareIcon name={icon} />{label}
  </a>;
}

export default function WelcomeBanner({ user, welcome, showMagicLink = false, invitationUrl }: WelcomeBannerProps) {
  const [copied, setCopied] = useState(false);
  const [serverUrl, setServerUrl] = useState("");
  const [invitationLoading, setInvitationLoading] = useState(false);
  const [invitationError, setInvitationError] = useState("");
  const [invitationDetails, setInvitationDetails] = useState("");
  const [recoveryRequired, setRecoveryRequired] = useState(false);
  const memoryUrl = useSyncExternalStore(subscribeToInvitationUrl, getCurrentInvitationUrl, () => "");
  const candidateUrl = serverUrl || invitationUrl || memoryUrl;
  const hasInvitationUrl = isUsableInvitationUrl(candidateUrl);
  const url = hasInvitationUrl && candidateUrl ? candidateUrl : "";
  const message = url ? `Please complete your Associate registration using this link: ${url}` : "";
  const encodedMessage = encodeURIComponent(message);
  const whatsappHref = url ? `https://wa.me/?text=${encodedMessage}` : undefined;
  const smsHref = url ? `sms:?body=${encodedMessage}` : undefined;
  const emailHref = url
    ? `mailto:?subject=${encodeURIComponent("Associate Registration Invitation")}&body=${encodedMessage}`
    : undefined;

  const refreshInvitation = useCallback(async () => {
    if (!showMagicLink) return;
    setInvitationLoading(true);
    setInvitationError("");
    try {
      const latest = await getLatestAssociateInvitation();
      if (latest.status === "NOT_AVAILABLE") {
        setServerUrl("");
        setInvitationDetails("");
        setRecoveryRequired(false);
        clearInvitationMemory();
        return;
      }
      const accountLabel = [latest.account.display_name, latest.account.sg_id, latest.account.username]
        .filter(Boolean).join(" · ");
      setInvitationDetails(`${accountLabel} · Expires ${new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeStyle: "short" }).format(new Date(latest.expiresAt))}`);
      if (latest.status === "RECOVERY_REQUIRED") {
        setServerUrl("");
        setRecoveryRequired(true);
        clearInvitationMemory();
        return;
      }

      const validated = await validateInvitation(latest.invitationToken);
      if (validated.account.account_status !== "INVITED") {
        setServerUrl("");
        setRecoveryRequired(false);
        return;
      }
      const invitation = new URL("/invitation", window.location.origin);
      invitation.searchParams.set("token", latest.invitationToken);
      const nextUrl = invitation.toString();
      retainInvitationToken(latest.registrationId, latest.invitationToken);
      storeValidatedInvitationUrl(latest.registrationId, nextUrl, validated.expiresAt);
      setServerUrl(nextUrl);
      setRecoveryRequired(false);
    } catch {
      setInvitationError("Could not refresh invitation details. Retry or use the Approved registrations page.");
    } finally {
      setInvitationLoading(false);
    }
  }, [showMagicLink]);

  useEffect(() => {
    if (!showMagicLink) return;
    const initialRefresh = window.setTimeout(() => void refreshInvitation(), 0);
    const refreshWhenVisible = () => {
      if (document.visibilityState === "visible") void refreshInvitation();
    };
    window.addEventListener("focus", refreshWhenVisible);
    document.addEventListener("visibilitychange", refreshWhenVisible);
    return () => {
      window.clearTimeout(initialRefresh);
      window.removeEventListener("focus", refreshWhenVisible);
      document.removeEventListener("visibilitychange", refreshWhenVisible);
    };
  }, [refreshInvitation, showMagicLink]);

  async function copyInvitationUrl() {
    if (!url || !navigator.clipboard) return;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  }

  return (
    <section aria-labelledby="welcome-title" className={`rounded-card bg-banner px-5 py-4 sm:px-7 sm:py-5 ${showMagicLink ? "grid grid-cols-1 gap-4 lg:grid-cols-[minmax(250px,0.9fr)_minmax(0,1.1fr)] lg:items-center lg:gap-0" : ""}`}>
      <div className={showMagicLink ? "min-w-0 lg:pr-5" : ""}>
        <h2 id="welcome-title" className="text-xl font-bold leading-tight tracking-tight text-slate-950 sm:text-[24px]">
          Welcome, {user.name}{showMagicLink && <> <span aria-hidden="true">👋</span></>}
        </h2>
        <p className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-[15px] leading-6 text-slate-900 sm:text-base">
          {welcome.subtitle && <span>{welcome.subtitle}</span>}
          {welcome.details.map((detail, index) => (
            <span key={`${detail.label}-${detail.value}`} className="contents">
              {(index > 0 || welcome.subtitle) && <span aria-hidden="true" className="hidden text-slate-500 sm:inline">|</span>}
              <span>{detail.label ? `${detail.label}: ${detail.value}` : detail.value}</span>
            </span>
          ))}
        </p>
      </div>

      {showMagicLink && (
        <div className="min-w-0 border-t border-blue-300/70 pt-3.5 lg:border-l lg:border-t-0 lg:py-0 lg:pl-5">
          <h3 className="flex flex-wrap items-baseline gap-x-2 gap-y-1 text-base font-bold leading-tight text-slate-950 sm:text-lg">
            <ShareIcon name="link" />
            <span>Share Joining Link</span>
            <span className="text-xs font-normal sm:text-sm">(Add Associate Remotely)</span>
          </h3>
          <div className="mt-2.5 flex min-w-0 flex-wrap items-center gap-2">
            <div className="flex min-w-0 flex-[1_1_250px] items-center overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm">
              <label className="sr-only" htmlFor="associate-invitation-url">Invitation URL</label>
              <input
                id="associate-invitation-url"
                type="url"
                readOnly
                value={url}
                placeholder="Create an Associate to generate an invitation link"
                aria-describedby="associate-invitation-hint"
                className="h-9 min-w-0 flex-1 bg-transparent px-3 text-xs text-slate-800 outline-none placeholder:text-slate-500 sm:text-sm"
              />
              <button
                type="button"
                onClick={copyInvitationUrl}
                disabled={!url}
                aria-label={copied ? "Invitation link copied" : "Copy invitation link"}
                title={copied ? "Copied!" : "Copy invitation link"}
                className="inline-flex h-9 w-10 shrink-0 items-center justify-center bg-blue-600 text-white transition-colors hover:bg-blue-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-blue-900 disabled:cursor-not-allowed disabled:opacity-55"
              >
                {copied ? <span className="text-xs font-bold">✓</span> : <ShareIcon name="copy" />}
              </button>
            </div>
            <ShareAction label="WhatsApp" icon="whatsapp" href={whatsappHref} tone="green" />
            <ShareAction label="SMS" icon="sms" href={smsHref} tone="blue" />
            <ShareAction label="Email" icon="email" href={emailHref} tone="email" />
          </div>
          <p id="associate-invitation-hint" className="mt-1.5 text-[11px] leading-4 text-slate-600">
            {invitationLoading ? "Checking the latest approved Associate invitation…" : invitationError || (recoveryRequired
              ? "An older invitation is active but its original link cannot be recovered. Use Resend Invitation from Approved registrations."
              : url ? "Share this one-time invitation link with the applicant." : "Sharing is available after a valid invitation link is provided.")}
          </p>
          {(invitationDetails || invitationError) && <div className="mt-1 flex flex-wrap items-center justify-between gap-2 text-[11px] leading-4 text-slate-600">
            {invitationDetails && <span>{invitationDetails}</span>}
            {invitationError && <button type="button" onClick={() => void refreshInvitation()} className="font-semibold text-blue-700 underline underline-offset-2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700">Retry</button>}
          </div>}
        </div>
      )}
    </section>
  );
}
